// backend-API/routes/cinema.js
// GET /api/cinemas          - list all (?city=)
// GET /api/cinemas/:id      - single cinema
// GET /api/cities           - list all cities

const express = require('express');
const router  = express.Router();
const pool    = require('../db/pool');
const { ok, fail } = require('../utils/result');

// ── GET /api/cities ──────────────────────────────────────────
router.get('/cities', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM cities ORDER BY name');
    return ok(res, { cities: rows.map(r => r.name) });
  } catch (err) {
    return fail(res, 'Server error.', 500);
  }
});

// ── GET /api/cinemas ─────────────────────────────────────────
router.get('/', async (req, res) => {
  const { city } = req.query;
  try {
    const [rows] = await pool.query(`
      SELECT ci.id, ci.name, ci.address, ct.name AS city
      FROM cinemas ci
      JOIN cities ct ON ct.id = ci.city_id
      ${city ? 'WHERE ct.name = ?' : ''}
      ORDER BY ci.name
    `, city ? [city] : []);
    return ok(res, { cinemas: rows });
  } catch (err) {
    return fail(res, 'Server error.', 500);
  }
});

// ── GET /api/cinemas/:id ─────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const [[cinema]] = await pool.query(
      `SELECT ci.*, ct.name AS city FROM cinemas ci
       JOIN cities ct ON ct.id = ci.city_id WHERE ci.id = ?`,
      [req.params.id]
    );
    if (!cinema) return fail(res, 'Cinema not found.', 404);

    const [screens] = await pool.query(
      'SELECT * FROM screens WHERE cinema_id = ? ORDER BY name',
      [req.params.id]
    );
    return ok(res, { cinema: { ...cinema, screens } });
  } catch (err) {
    return fail(res, 'Server error.', 500);
  }
});

module.exports = router;
