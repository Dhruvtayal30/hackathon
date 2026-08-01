const pool = require("../config/db");

const getDashboard = async () => {
  const [statsResult, departmentsResult, activityResult] = await Promise.all([
    pool.query(`
      SELECT
        COUNT(*) AS total_complaints,
        COUNT(*) FILTER (
        WHERE status = 'pending'
      ) AS pending_complaints,
        COUNT(*) FILTER (WHERE status = 'assigned') AS assigned_complaints,
        COUNT(*) FILTER (WHERE status = 'in_progress') AS in_progress_complaints,
        COUNT(*) FILTER (
          WHERE status = 'resolved'
      ) AS resolved_complaints
      , COUNT(*) FILTER (WHERE status = 'closed') AS closed_complaints
      FROM complaints
    `),
    pool.query(`
      SELECT
        d.id,
        d.name,
        COUNT(DISTINCT c.id) AS complaints,
        COUNT(DISTINCT c.id) FILTER (
          WHERE c.status = 'resolved'
        ) AS resolved,
        COUNT(DISTINCT u.id) FILTER (
          WHERE u.role = 'officer'
        ) AS officers
      FROM departments d
      LEFT JOIN complaints c
        ON c.department_id = d.id
      LEFT JOIN users u
        ON u.department_id = d.id
      GROUP BY d.id, d.name
      ORDER BY d.name ASC
    `),
    pool.query(`
      SELECT
        c.id,
        c.description,
        c.status,
        c.created_at,
        d.name AS department
      FROM complaints c
      LEFT JOIN departments d
        ON d.id = c.department_id
      ORDER BY c.updated_at DESC
      LIMIT 3
    `),
  ]);

  const stats = statsResult.rows[0];

  return {
    stats: {
      totalComplaints: Number(stats.total_complaints),
      pending: Number(stats.pending_complaints),
      assigned: Number(stats.assigned_complaints),
      inProgress: Number(stats.in_progress_complaints),
      resolved: Number(stats.resolved_complaints),
      closed: Number(stats.closed_complaints),
      officers: departmentsResult.rows.reduce(
        (total, department) => total + Number(department.officers),
        0
      ),
    },
    departments: departmentsResult.rows.map((department) => ({
      ...department,
      complaints: Number(department.complaints),
      resolved: Number(department.resolved),
      officers: Number(department.officers),
    })),
    recentActivity: activityResult.rows,
  };
};

const getComplaints = async (filters = {}) => {
  const values = [];
  const conditions = [];
  ["department_id", "status", "priority"].forEach((field) => {
    if (filters[field]) {
      values.push(filters[field]);
      conditions.push(`c.${field} = $${values.length}`);
    }
  });

  if (filters.search) {
    values.push(`%${filters.search}%`);
    conditions.push(`(c.description ILIKE $${values.length} OR c.title ILIKE $${values.length} OR creator.full_name ILIKE $${values.length})`);
  }

  const { rows } = await pool.query(`
    SELECT c.id, c.description, c.category, c.priority, c.status, c.created_at,
      d.name AS department, creator.full_name AS citizen_name
    FROM complaints c
    LEFT JOIN departments d ON d.id = c.department_id
    LEFT JOIN user_complaints creator_link
      ON creator_link.complaint_id = c.id AND creator_link.relation = 'creator'
    LEFT JOIN users creator ON creator.id = creator_link.user_id
    ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""}
    ORDER BY c.created_at DESC
    LIMIT 50
  `, values);
  return rows;
};

const getDepartments = async () => {
  const { rows } = await pool.query("SELECT id, name FROM departments ORDER BY name ASC");
  return rows;
};

const departmentExists = async (id) => {
  const { rows } = await pool.query("SELECT 1 FROM departments WHERE id = $1", [id]);
  return Boolean(rows[0]);
};

const getComplaintById = async (id) => {
  const { rows } = await pool.query(`
    SELECT c.*, d.name AS department, creator.full_name AS citizen_name,
      COALESCE(affected.citizens, '[]'::json) AS affected_citizens
    FROM complaints c
    LEFT JOIN departments d ON d.id = c.department_id
    LEFT JOIN user_complaints creator_link
      ON creator_link.complaint_id = c.id AND creator_link.relation = 'creator'
    LEFT JOIN users creator ON creator.id = creator_link.user_id
    LEFT JOIN LATERAL (
      SELECT json_agg(json_build_object('id', u.id, 'full_name', u.full_name, 'relation', uc.relation) ORDER BY uc.joined_at) AS citizens
      FROM user_complaints uc INNER JOIN users u ON u.id = uc.user_id
      WHERE uc.complaint_id = c.id
    ) affected ON TRUE
    WHERE c.id = $1
  `, [id]);
  return rows[0];
};

const updateComplaint = async (id, { status, department_id, remarks, changed_by }) => {
  const values = [];
  const updates = [];
  if (status) { values.push(status); updates.push(`status = $${values.length}`); }
  if (department_id) { values.push(department_id); updates.push(`department_id = $${values.length}`); }
  if (!updates.length) return getComplaintById(id);
  updates.push("updated_at = CURRENT_TIMESTAMP");
  values.push(id);
  const { rows } = await pool.query(`UPDATE complaints SET ${updates.join(", ")} WHERE id = $${values.length} RETURNING *`, values);
  const complaint = rows[0];
  if (complaint && status) {
    await pool.query(`INSERT INTO status_history (complaint_id, status, changed_by, remarks) VALUES ($1, $2, $3, $4)`, [id, status, changed_by, remarks || null]);
  }
  return complaint;
};

const deleteOfficer = async (id) => {
  const { rows } = await pool.query("DELETE FROM users WHERE id = $1 AND role = 'officer' RETURNING id", [id]);
  return rows[0];
};

const deleteComplaint = async (id) => {
  const { rows } = await pool.query("DELETE FROM complaints WHERE id = $1 RETURNING id", [id]);
  return rows[0];
};


const createOfficer = async ({
  full_name,
  email,
  phone,
  password_hash,
  department_id,
}) => {
  const query = `
    INSERT INTO users (
      full_name,
      email,
      phone,
      password_hash,
      role,
      department_id
    )
    VALUES ($1, $2, $3, $4, 'officer', $5)
    RETURNING
      id,
      full_name,
      email,
      phone,
      role,
      department_id,
      created_at
  `;

  const values = [
    full_name,
    email,
    phone,
    password_hash,
    department_id,
  ];

  const { rows } = await pool.query(query, values);

  return rows[0];
};


const findOfficerByEmail = async (email) => {
  const query = `
    SELECT *
    FROM users
    WHERE email = $1
      AND role = 'officer'
  `;

  const { rows } = await pool.query(query, [email]);

  return rows[0];
};



const getAllOfficers = async () => {
  const query = `
    SELECT
      u.id,
      u.full_name,
      u.email,
      u.phone,
      u.department_id,
      d.name AS department,
      u.created_at
    FROM users u
    LEFT JOIN departments d
      ON u.department_id = d.id
    WHERE u.role = 'officer'
    ORDER BY u.created_at DESC
  `;

  const { rows } = await pool.query(query);

  return rows;
};




const getOfficerById = async (id) => {
  const query = `
    SELECT
      u.id,
      u.full_name,
      u.email,
      u.phone,
      u.department_id,
      d.name AS department,
      u.created_at
    FROM users u
    LEFT JOIN departments d
      ON u.department_id = d.id
    WHERE u.id = $1
      AND u.role = 'officer'
  `;

  const { rows } = await pool.query(query, [id]);

  return rows[0];
};



const updateOfficer = async (
  id,
  full_name,
  phone,
  department_id
) => {
  const query = `
    UPDATE users
    SET
      full_name = $1,
      phone = $2,
      department_id = $3,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $4
      AND role = 'officer'
    RETURNING
      id,
      full_name,
      email,
      phone,
      department_id
  `;

  const values = [
    full_name,
    phone,
    department_id,
    id,
  ];

  const { rows } = await pool.query(query, values);

  return rows[0];
};



module.exports = {
  getDashboard,
  createOfficer,
  findOfficerByEmail,
  getAllOfficers,
  getOfficerById,
  updateOfficer,
  getComplaints,
  getDepartments,
  departmentExists,
  getComplaintById,
  updateComplaint,
  deleteOfficer,
  deleteComplaint,
  
};
