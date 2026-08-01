const pool = require("../config/db");



const getMyComplaints = async (userId) => {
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
      uc.relation
    FROM user_complaints uc
    INNER JOIN complaints c
      ON uc.complaint_id = c.id
    WHERE uc.user_id = $1
    ORDER BY c.created_at DESC
  `;

  const { rows } = await pool.query(query, [userId]);

  return rows;
};

const getComplaintById = async (
  complaintId,
  userId
) => {
  const query = `
    SELECT
      c.*
    FROM complaints c
    INNER JOIN user_complaints uc
      ON c.id = uc.complaint_id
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
        WHERE c.status = 'submitted'
      ) AS submitted,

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

