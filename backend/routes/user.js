// backend-API/routes/user.js
// Handles: POST /api/auth/register, POST /api/auth/login,
//          GET  /api/auth/me,        PATCH /api/users/:id

const express  = require('express');
const router   = express.Router();
const pool     = require('../db/pool');
const { hashPassword, comparePassword, signToken, requireAuth } = require('../utils/auth');
const { ok, fail } = require('../utils/result');

// ── POST /api/auth/register ──────────────────────────────────
router.post('/auth/register', async (req, res) => {
  const { name, email, password, mobile } = req.body;
  if (!email || !password) return fail(res, 'Email and password are required.');

  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) return fail(res, 'Email already registered.', 409);

    const hashed = await hashPassword(password);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, mobile) VALUES (?,?,?,?)',
      [name || email.split('@')[0], email, hashed, mobile || null]
    );
    const user = { id: result.insertId, name: name || email.split('@')[0], email, mobile, phone: mobile };
    const token = signToken({ id: user.id, email: user.email });
    return ok(res, { user, token }, 201);
  } catch (err) {
    console.error(err);
    return fail(res, 'Server error.', 500);
  }
});

// ── POST /api/auth/login ─────────────────────────────────────
router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return fail(res, 'Email and password are required.');

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (!rows.length) return fail(res, 'Invalid email or password.', 401);

    const dbUser = rows[0];
    const match  = await comparePassword(password, dbUser.password);
    if (!match) return fail(res, 'Invalid email or password.', 401);

    const user  = { id: dbUser.id, name: dbUser.name, email: dbUser.email, mobile: dbUser.mobile, phone: dbUser.mobile, avatar: dbUser.avatar_url };
    const token = signToken({ id: user.id, email: user.email });
    return ok(res, { user, token });
  } catch (err) {
    console.error(err);
    return fail(res, 'Server error.', 500);
  }
});

// ── GET /api/auth/me  (requires Bearer token) ────────────────
router.get('/auth/me', requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, mobile, mobile AS phone, avatar_url AS avatar, created_at AS createdAt FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!rows.length) return fail(res, 'User not found.', 404);
    return ok(res, { user: rows[0] });
  } catch (err) {
    console.error(err);
    return fail(res, 'Server error.', 500);
  }
});

// ── PATCH /api/users/:id  (update profile) ───────────────────
router.patch('/users/:id', requireAuth, async (req, res) => {
  if (parseInt(req.params.id) !== req.user.id) {
    return fail(res, 'Forbidden.', 403);
  }
  const { name, mobile, firstName, lastName } = req.body;
  const fullName = firstName && lastName
    ? `${firstName} ${lastName}`
    : (name || null);

  try {
    await pool.query(
      'UPDATE users SET name = COALESCE(?,name), mobile = COALESCE(?,mobile) WHERE id = ?',
      [fullName, mobile || null, req.user.id]
    );
    const [rows] = await pool.query(
      'SELECT id, name, email, mobile, avatar_url AS avatar FROM users WHERE id = ?',
      [req.user.id]
    );
    return ok(res, { user: rows[0] });
  } catch (err) {
    console.error(err);
    return fail(res, 'Server error.', 500);
  }
});

// ── GET /api/users/profile (get profile) ──────────────────────
router.get('/users/profile', requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, mobile, mobile AS phone, avatar_url AS avatar, created_at AS createdAt FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!rows.length) return fail(res, 'User not found.', 404);
    return ok(res, { user: rows[0] });
  } catch (err) {
    console.error(err);
    return fail(res, 'Server error.', 500);
  }
});

// ── PUT /api/users/profile (update profile) ───────────────────
router.put('/users/profile', requireAuth, async (req, res) => {
  const { name, mobile, phone, firstName, lastName } = req.body;
  const fullName = firstName && lastName
    ? `${firstName} ${lastName}`
    : (name || null);
  const updateMobile = phone || mobile || null;

  try {
    await pool.query(
      'UPDATE users SET name = COALESCE(?,name), mobile = COALESCE(?,mobile) WHERE id = ?',
      [fullName, updateMobile, req.user.id]
    );
    const [rows] = await pool.query(
      'SELECT id, name, email, mobile, mobile AS phone, avatar_url AS avatar, created_at AS createdAt FROM users WHERE id = ?',
      [req.user.id]
    );
    return ok(res, { user: rows[0] });
  } catch (err) {
    console.error(err);
    return fail(res, 'Server error.', 500);
  }
});

// ── PUT /api/users/change-password ────────────────────────────
router.put('/users/change-password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) return fail(res, 'Both passwords are required.');
  
  try {
    const [rows] = await pool.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
    const match = await comparePassword(currentPassword, rows[0].password);
    if (!match) return fail(res, 'Incorrect current password.', 401);
    
    const hashed = await hashPassword(newPassword);
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);
    return ok(res, { message: 'Password updated successfully' });
  } catch(err) {
    console.error(err);
    return fail(res, 'Server error', 500);
  }
});

module.exports = router;
