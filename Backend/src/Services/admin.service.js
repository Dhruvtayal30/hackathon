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
  
};
