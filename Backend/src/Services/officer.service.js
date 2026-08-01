const pool = require("../config/db");

const getOfficerDepartment = async (officerId) => {
  const query = `
    SELECT department_id
    FROM users
    WHERE id = $1
      AND role = 'officer'
  `;

  const { rows } = await pool.query(query, [officerId]);

  return rows[0];
};



const getDepartmentComplaints = async (officerId) => {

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
      c.created_at
    FROM complaints c
    INNER JOIN users u
      ON c.department_id = u.department_id
    WHERE u.id = $1
    ORDER BY c.created_at DESC;
  `;

  const { rows } = await pool.query(query, [officerId]);

  return rows;
};



const getComplaintById = async (complaintId, officerId) => {

  const query = `
    SELECT c.*
    FROM complaints c
    INNER JOIN users u
      ON c.department_id = u.department_id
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
        WHERE c.status='submitted'
      ) AS submitted,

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


module.exports = {
  getOfficerDepartment,
  getDepartmentComplaints,
  getComplaintById,
  updateComplaintStatus,
  addStatusHistory,
  getDashboardStats,
};