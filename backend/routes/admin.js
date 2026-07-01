// backend-API/routes/admin.js
// All routes require Bearer token of an admin user.
// For now, any user with email ending in @cinebook.in is treated as admin
// (replace with a proper `role` column when you build the admin panel).
//
// POST /api/admin/movies         - add a movie
// PUT  /api/admin/movies/:id     - update a movie
// DELETE /api/admin/movies/:id   - delete a movie
// POST /api/admin/cinemas        - add a cinema
// POST /api/admin/shows          - add a show

const express = require('express');
const router  = express.Router();
const pool    = require('../db/pool');
const { requireAuth } = require('../utils/auth');
const { ok, fail }    = require('../utils/result');

// Admin guard middleware
function requireAdmin(req, res, next) {
  if (!req.user?.email?.endsWith('@cinebook.in')) {
    return fail(res, 'Admin access required.', 403);
  }
  next();
}

router.use(requireAuth, requireAdmin);

// ── POST /api/admin/movies ───────────────────────────────────
router.post('/movies', async (req, res) => {
  const { title, language, genre, format, duration_min, rating, poster_url, trailer_url, description, release_date, status } = req.body;
  if (!title) return fail(res, 'Title is required.');
  try {
    const [result] = await pool.query(
      `INSERT INTO movies (title,language,genre,format,duration_min,rating,poster_url,trailer_url,description,release_date,status)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [title, language, genre, format, duration_min, rating, poster_url, trailer_url, description, release_date, status || 'NOW_SHOWING']
    );
    return ok(res, { movieId: result.insertId }, 201);
  } catch (err) {
    console.error(err);
    return fail(res, 'Server error.', 500);
  }
});

// ── PUT /api/admin/movies/:id ────────────────────────────────
router.put('/movies/:id', async (req, res) => {
  const fields = ['title','language','genre','format','duration_min','rating','poster_url','trailer_url','description','release_date','status'];
  const updates = [];
  const values  = [];
  for (const f of fields) {
    if (req.body[f] !== undefined) { updates.push(`${f} = ?`); values.push(req.body[f]); }
  }
  if (!updates.length) return fail(res, 'Nothing to update.');
  values.push(req.params.id);
  try {
    await pool.query(`UPDATE movies SET ${updates.join(',')} WHERE id = ?`, values);
    return ok(res, { message: 'Movie updated.' });
  } catch (err) {
    return fail(res, 'Server error.', 500);
  }
});

// ── DELETE /api/admin/movies/:id ─────────────────────────────
router.delete('/movies/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM movies WHERE id = ?', [req.params.id]);
    return ok(res, { message: 'Movie deleted.' });
  } catch (err) {
    return fail(res, 'Server error.', 500);
  }
});

// ── POST /api/admin/cinemas ──────────────────────────────────
router.post('/cinemas', async (req, res) => {
  const { name, city, address } = req.body;
  if (!name || !city) return fail(res, 'Name and city are required.');
  try {
    const [[cityRow]] = await pool.query('SELECT id FROM cities WHERE name = ?', [city]);
    if (!cityRow) return fail(res, `City "${city}" not found.`, 404);

    const [result] = await pool.query(
      'INSERT INTO cinemas (name, city_id, address) VALUES (?,?,?)',
      [name, cityRow.id, address || null]
    );
    return ok(res, { cinemaId: result.insertId }, 201);
  } catch (err) {
    return fail(res, 'Server error.', 500);
  }
});

// ── POST /api/admin/shows ────────────────────────────────────
router.post('/shows', async (req, res) => {
  const { movie_id, screen_id, show_date, show_time, language, format } = req.body;
  if (!movie_id || !screen_id || !show_date || !show_time) {
    return fail(res, 'movie_id, screen_id, show_date, show_time are required.');
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO shows (movie_id,screen_id,show_date,show_time,language,format) VALUES (?,?,?,?,?,?)',
      [movie_id, screen_id, show_date, show_time, language, format || '2D']
    );
    return ok(res, { showId: result.insertId }, 201);
  } catch (err) {
    return fail(res, 'Server error.', 500);
  }
});

module.exports = router;
