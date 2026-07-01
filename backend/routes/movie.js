// backend-API/routes/movie.js
// GET /api/movies                - list all now-showing (optional ?city=&language=&genre=&format=)
// GET /api/movies/upcoming       - list coming soon
// GET /api/movies/:id            - single movie detail
// GET /api/movies/:id/shows      - shows for a movie in a city (?city=&date=)

const express = require('express');
const router  = express.Router();
const pool    = require('../db/pool');
const { ok, fail } = require('../utils/result');

// ── GET /api/movies ──────────────────────────────────────────
router.get('/', async (req, res) => {
  const { language, genre, format, city, status, search } = req.query;
  try {
    let query = `SELECT DISTINCT m.* FROM movies m`;
    const params = [];

    if (city) {
      query += `
        JOIN shows sh ON sh.movie_id = m.id
        JOIN screens sc ON sc.id = sh.screen_id
        JOIN cinemas ci ON ci.id = sc.cinema_id
        JOIN cities ct ON ct.id = ci.city_id AND ct.name = ?`;
      params.push(city);
    }

    query += ` WHERE 1=1`;

    if (status && status !== 'all') {
      query += ` AND m.status = ?`;
      params.push(status.toUpperCase());
    } else if (!status) {
      query += ` AND m.status = 'NOW_SHOWING'`;
    }

    if (search) {
      query += ` AND m.title LIKE ?`;
      params.push(`%${search}%`);
    }

    if (language) { query += ` AND m.language = ?`; params.push(language); }
    if (genre)    { query += ` AND FIND_IN_SET(?, m.genre)`; params.push(genre); }
    if (format)   { query += ` AND FIND_IN_SET(?, m.format)`; params.push(format); }

    query += ` ORDER BY m.release_date DESC`;
    const [rows] = await pool.query(query, params);
    return ok(res, { movies: rows });
  } catch (err) {
    console.error(err);
    return fail(res, 'Server error.', 500);
  }
});

// ── GET /api/movies/upcoming ─────────────────────────────────
router.get('/upcoming', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM movies WHERE status = 'COMING_SOON' ORDER BY release_date ASC`
    );
    return ok(res, { movies: rows });
  } catch (err) {
    return fail(res, 'Server error.', 500);
  }
});

// ── GET /api/movies/:id ──────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM movies WHERE id = ?', [req.params.id]);
    if (!rows.length) return fail(res, 'Movie not found.', 404);
    return ok(res, { movie: rows[0] });
  } catch (err) {
    return fail(res, 'Server error.', 500);
  }
});

// ── GET /api/movies/:id/shows  (?city=Pune&date=2026-05-03) ─
router.get('/:id/shows', async (req, res) => {
  let { city, date } = req.query;
  console.log("FULL QUERY PARAMS:", req.query);

  // ✅ Fix date (use local format)
 const showDate = date || new Date().toISOString().slice(0, 10);

 console.log("DATE FROM FRONTEND:", date);
console.log("DATE USED IN QUERY:", showDate);

  // ✅ Clean city
  city = city && city.trim() !== "" ? city.trim() : null;

  try {
    let query = `
      SELECT
        sh.id AS show_id, sh.show_date, sh.show_time, sh.language, sh.format,
        ci.id AS cinema_id, ci.name AS cinema_name, ci.address,
        sc.id AS screen_id, sc.name AS screen_name,
        ct.name AS city_name
      FROM shows sh
      JOIN screens sc ON sc.id = sh.screen_id
      JOIN cinemas ci ON ci.id = sc.cinema_id
      JOIN cities ct ON ct.id = ci.city_id
      WHERE sh.movie_id = ?
      AND sh.show_date = ?
    `;

    const params = [req.params.id, showDate];

    // ✅ Apply city only if valid
    if (city) {
      query += ` AND ct.name = ?`;
      params.push(city);
    }

    query += ` ORDER BY ci.name, sh.show_time`;

    const [rows] = await pool.query(query, params);

    // ✅ Handle empty safely
    if (!rows.length) {
      return ok(res, { cinemas: [] });
    }

    // Group by cinema
    const cinemaMap = {};
    for (const row of rows) {
      if (!cinemaMap[row.cinema_id]) {
        cinemaMap[row.cinema_id] = {
          id:      row.cinema_id,
          name:    row.cinema_name,
          address: row.address,
          city:    row.city_name,
          shows:   [],
        };
      }
      cinemaMap[row.cinema_id].shows.push({
        showId:     row.show_id,
        screenId:   row.screen_id,
        screenName: row.screen_name,
        date:       row.show_date,
        time:       row.show_time,
        language:   row.language,
        format:     row.format,
      });
    }

    return ok(res, { cinemas: Object.values(cinemaMap) });

  } catch (err) {
    console.error("SHOW ERROR:", err); // ✅ debug
    return fail(res, err.message, 500);
  }
});

router.get('/search', async (req, res) => {
  const { q } = req.query;
  try {
    const [rows] = await pool.query(
      "SELECT * FROM movies WHERE title LIKE ?", [`%${q}%`]
    );
    return ok(res, { movies: rows });
  } catch (err) {
    return fail(res, 'Server error.', 500);
  }
});

module.exports = router;
