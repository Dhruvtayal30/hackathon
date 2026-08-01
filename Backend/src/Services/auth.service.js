const pool = require("../config/db");

const createUser = async ({
  full_name,
  email,
  phone,
  password_hash,
  role,
  department_id,
}) => {
  const query = `
    INSERT INTO users
    (
      full_name,
      email,
      phone,
      password_hash,
      role,
      department_id
    )
    VALUES ($1,$2,$3,$4,$5,$6)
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
    role,
    department_id,
  ];

  const result = await pool.query(query, values);

  return result.rows[0];
};

const findUserByEmail = async (email) => {
  const result = await pool.query(
    `SELECT * FROM users WHERE email = $1`,
    [email]
  );

  return result.rows[0];
};

const findUserById = async (id) => {
  const result = await pool.query(
    `
    SELECT
      u.id,
      u.full_name,
      u.email,
      u.phone,
      u.role,
      u.department_id,
      d.name AS department,
      u.created_at
    FROM users u
    LEFT JOIN departments d ON d.id = u.department_id
    WHERE u.id=$1
    `,
    [id]
  );

  return result.rows[0];
};

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
};
