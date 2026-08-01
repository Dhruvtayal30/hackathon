const pool = require("../config/db");

const getOfficerDepartment = async (officerId) => {
  const query = `
    SELECT u.department_id, d.name AS department
    FROM users u
    LEFT JOIN departments d ON d.id = u.department_id
    WHERE u.id = $1
      AND u.role = 'officer'
  `;

  const { rows } = await pool.query(query, [officerId]);

  return rows[0];
};



const getDepartmentComplaints = async (officerId, filters = {}) => {
  const values = [officerId];
  const conditions = ["u.id = $1"];

  ["status", "priority", "category"].forEach((field) => {
    if (filters[field]) {
      values.push(filters[field]);
      conditions.push(`c.${field} = $${values.length}`);
    }
  });

  if (filters.search) {
    values.push(`%${filters.search}%`);
    conditions.push(`(c.description ILIKE $${values.length} OR c.title ILIKE $${values.length} OR creator.full_name ILIKE $${values.length})`);
  }

  const query = `
    SELECT
      c.id,
      c.title,
      c.description,
      c.category,
      c.priority,
      c.status,
      c.image_path,
      c.address,
      c.created_at,
      d.name AS department,
      creator.full_name AS citizen_name
    FROM complaints c
    INNER JOIN users u
      ON c.department_id = u.department_id
    LEFT JOIN departments d
      ON d.id = c.department_id
    LEFT JOIN user_complaints creator_link
      ON creator_link.complaint_id = c.id AND creator_link.relation = 'creator'
    LEFT JOIN users creator ON creator.id = creator_link.user_id
    WHERE ${conditions.join(" AND ")}
    ORDER BY c.created_at DESC;
  `;

  const { rows } = await pool.query(query, values);

  return rows;
};



const getComplaintById = async (complaintId, officerId) => {

  const query = `
    SELECT c.*, d.name AS department,
      creator.full_name AS citizen_name,
      COALESCE(affected.citizens, '[]'::json) AS affected_citizens
    FROM complaints c
    INNER JOIN users u
      ON c.department_id = u.department_id
    LEFT JOIN departments d ON d.id = c.department_id
    LEFT JOIN user_complaints creator_link
      ON creator_link.complaint_id = c.id AND creator_link.relation = 'creator'
    LEFT JOIN users creator ON creator.id = creator_link.user_id
    LEFT JOIN LATERAL (
      SELECT json_agg(json_build_object('id', linked_user.id, 'full_name', linked_user.full_name, 'relation', linked.relation) ORDER BY linked.joined_at) AS citizens
      FROM user_complaints linked
      INNER JOIN users linked_user ON linked_user.id = linked.user_id
      WHERE linked.complaint_id = c.id
    ) affected ON TRUE
    WHERE
      c.id = $1
      AND u.id = $2
  `;

  const { rows } = await pool.query(query, [
    complaintId,
    officerId,
  ]);

  return rows[0];
};



const updateComplaintStatus = async (
  complaintId,
  officerId,
  status
) => {

  const query = `
    UPDATE complaints c
    SET
      status = $1,
      updated_at = CURRENT_TIMESTAMP
    FROM users u
    WHERE
      c.department_id = u.department_id
      AND c.id = $2
      AND u.id = $3
    RETURNING c.*;
  `;

  const { rows } = await pool.query(query, [
    status,
    complaintId,
    officerId,
  ]);

  return rows[0];
};



const addStatusHistory = async ({
  complaint_id,
  status,
  changed_by,
  remarks,
}) => {
  const query = `
    INSERT INTO status_history
    (
      complaint_id,
      status,
      changed_by,
      remarks
    )
    VALUES ($1,$2,$3,$4)
    RETURNING *
  `;

  const values = [
    complaint_id,
    status,
    changed_by,
    remarks,
  ];

  const { rows } = await pool.query(
    query,
    values
  );

  return rows[0];
};


const getDashboardStats = async (officerId) => {

  const query = `
    SELECT

      COUNT(*) AS total,

      COUNT(*) FILTER (
        WHERE c.status='pending'
      ) AS pending,

      COUNT(*) FILTER (
        WHERE c.status='assigned'
      ) AS assigned,

      COUNT(*) FILTER (
        WHERE c.status='in_progress'
      ) AS in_progress,

      COUNT(*) FILTER (
        WHERE c.status='resolved'
      ) AS resolved,

      COUNT(*) FILTER (
        WHERE c.status='closed'
      ) AS closed

    FROM complaints c
    INNER JOIN users u
      ON c.department_id = u.department_id
    WHERE u.id = $1;
  `;

  const { rows } = await pool.query(query, [officerId]);

  return rows[0];
};

const getStatusHistory = async (complaintId, officerId) => {
  const { rows } = await pool.query(`
    SELECT sh.status, sh.remarks, sh.created_at, u.full_name AS updated_by
    FROM status_history sh
    INNER JOIN complaints c ON c.id = sh.complaint_id
    INNER JOIN users officer ON officer.department_id = c.department_id
    LEFT JOIN users u ON u.id = sh.changed_by
    WHERE sh.complaint_id = $1 AND officer.id = $2
    ORDER BY sh.created_at ASC
  `, [complaintId, officerId]);
  return rows;
};


module.exports = {
  getOfficerDepartment,
  getDepartmentComplaints,
  getComplaintById,
  updateComplaintStatus,
  addStatusHistory,
  getDashboardStats,
  getStatusHistory,
};
