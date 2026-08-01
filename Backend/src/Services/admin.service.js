const pool = require("../config/db");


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
  createOfficer,
  findOfficerByEmail,
  getAllOfficers,
  getOfficerById,
  updateOfficer,
  
};