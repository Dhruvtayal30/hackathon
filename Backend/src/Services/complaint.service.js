const pool = require("../config/db");



const getMyComplaints = async (userId, filters = {}) => {
  const values = [userId];
  const conditions = ["uc.user_id = $1"];

  if (filters.status) {
    values.push(filters.status);
    conditions.push(`c.status = $${values.length}`);
  }

  if (filters.search) {
    values.push(`%${filters.search}%`);
    conditions.push(`(c.description ILIKE $${values.length} OR c.title ILIKE $${values.length} OR d.name ILIKE $${values.length})`);
  }

  const query = `
    SELECT
      c.id,
      c.title,
      c.description,
      c.category,
      c.status,
      c.image_path,
      c.address,
      c.created_at,
      uc.relation,
      d.name AS department
    FROM user_complaints uc
    INNER JOIN complaints c
      ON uc.complaint_id = c.id
    LEFT JOIN departments d
      ON c.department_id = d.id
    WHERE ${conditions.join(" AND ")}
    ORDER BY c.created_at DESC
  `;

  const { rows } = await pool.query(query, values);

  return rows;
};

const getComplaintById = async (
  complaintId,
  userId
) => {
  const query = `
    SELECT
      c.id,
      c.title,
      c.description,
      c.category,
      c.status,
      c.image_path,
      c.latitude,
      c.longitude,
      c.address,
      c.created_at,
      c.updated_at,
      c.department_id,
      d.name AS department,
      creator.full_name AS citizen_name,
      COALESCE(affected.citizens, '[]'::json) AS affected_citizens
    FROM complaints c
    INNER JOIN user_complaints uc
      ON c.id = uc.complaint_id
    LEFT JOIN departments d
      ON c.department_id = d.id
    LEFT JOIN user_complaints creator_link
      ON creator_link.complaint_id = c.id AND creator_link.relation = 'creator'
    LEFT JOIN users creator
      ON creator.id = creator_link.user_id
    LEFT JOIN LATERAL (
      SELECT json_agg(json_build_object('id', u.id, 'full_name', u.full_name, 'relation', linked.relation) ORDER BY linked.joined_at) AS citizens
      FROM user_complaints linked
      INNER JOIN users u ON u.id = linked.user_id
      WHERE linked.complaint_id = c.id
    ) affected ON TRUE
    WHERE c.id = $1
      AND uc.user_id = $2
  `;

  const { rows } = await pool.query(
    query,
    [complaintId, userId]
  );

  return rows[0];
};


const getStatusHistory = async (
  complaintId,
  userId
) => {
  const query = `
    SELECT
      sh.status,
      sh.remarks,
      sh.created_at,
      u.full_name AS updated_by
    FROM status_history sh

    INNER JOIN complaints c
      ON c.id = sh.complaint_id

    INNER JOIN user_complaints uc
      ON uc.complaint_id = c.id

    LEFT JOIN users u
      ON u.id = sh.changed_by

    WHERE c.id = $1
      AND uc.user_id = $2

    ORDER BY sh.created_at ASC
  `;

  const { rows } = await pool.query(
    query,
    [complaintId, userId]
  );

  return rows;
};


const getDashboardStats = async (userId) => {
  const query = `
    SELECT

      COUNT(*) AS total,

      COUNT(*) FILTER (
        WHERE c.status = 'pending'
      ) AS pending,

      COUNT(*) FILTER (
        WHERE c.status = 'assigned'
      ) AS assigned,

      COUNT(*) FILTER (
        WHERE c.status = 'in_progress'
      ) AS in_progress,

      COUNT(*) FILTER (
        WHERE c.status = 'resolved'
      ) AS resolved,

      COUNT(*) FILTER (
        WHERE c.status = 'closed'
      ) AS closed

    FROM user_complaints uc

    INNER JOIN complaints c
      ON c.id = uc.complaint_id

    WHERE uc.user_id = $1
  `;

  const { rows } = await pool.query(
    query,
    [userId]
  );

  return rows[0];
};


module.exports = {
  getMyComplaints,
  getComplaintById,
  getStatusHistory,
  getDashboardStats,
};
