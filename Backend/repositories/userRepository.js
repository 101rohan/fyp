const bcrypt = require('bcryptjs');
const { query } = require('../config/database');

const SAFE_USER_COLUMNS =
  'public_id, name, email, role, is_active, created_at, updated_at';

const hashPassword = async (plainPassword) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainPassword, salt);
};

const comparePassword = async (candidatePassword, passwordHash) => {
  return bcrypt.compare(candidatePassword, passwordHash);
};

const createUser = async ({ name, email, password, role = 'user' }) => {
  const passwordHash = await hashPassword(password);
  const sql = `
    INSERT INTO users (name, email, password_hash, role)
    VALUES ($1, $2, $3, $4)
    RETURNING ${SAFE_USER_COLUMNS}
  `;
  const { rows } = await query(sql, [name, email, passwordHash, role]);
  return rows[0];
};

const findUserByEmail = async (email) => {
  const sql = `
    SELECT ${SAFE_USER_COLUMNS}
    FROM users
    WHERE email = $1 AND deleted_at IS NULL
    LIMIT 1
  `;
  const { rows } = await query(sql, [email]);
  return rows[0] || null;
};

const findUserByEmailWithPassword = async (email) => {
  const sql = `
    SELECT id, ${SAFE_USER_COLUMNS}, password_hash
    FROM users
    WHERE email = $1 AND deleted_at IS NULL
    LIMIT 1
  `;
  const { rows } = await query(sql, [email]);
  return rows[0] || null;
};

const findUserByPublicId = async (publicId) => {
  const sql = `
    SELECT ${SAFE_USER_COLUMNS}
    FROM users
    WHERE public_id = $1 AND deleted_at IS NULL
    LIMIT 1
  `;
  const { rows } = await query(sql, [publicId]);
  return rows[0] || null;
};

module.exports = {
  hashPassword,
  comparePassword,
  createUser,
  findUserByEmail,
  findUserByEmailWithPassword,
  findUserByPublicId,
};
