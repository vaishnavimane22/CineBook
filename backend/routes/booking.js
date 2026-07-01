// backend-API/routes/booking.js
// POST /api/bookings               - create a new booking
// GET  /api/bookings               - get user's bookings (?userId=)
// GET  /api/bookings/:id           - single booking detail
// GET  /api/shows/:showId/seats    - seat availability for a show

const express = require('express');
const router  = express.Router();
const pool    = require('../db/pool');
const { requireAuth } = require('../utils/auth');
const { ok, fail }    = require('../utils/result');
const { CONVENIENCE_FEE_PERCENT } = require('../utils/config');

// ── Booking ID generator ─────────────────────────────────────
function generateBookingId() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// ── POST /api/bookings ───────────────────────────────────────
router.post('/', requireAuth, async (req, res) => {
  const { showId, seats } = req.body;
  // seats: [{ row, num }]  e.g. [{ row: 'B', num: 16 }]

  if (!showId || !seats?.length) {
    return fail(res, 'showId and seats are required.');
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Get show info
    const [[show]] = await conn.query('SELECT * FROM shows WHERE id = ?', [showId]);
    if (!show) { await conn.rollback(); return fail(res, 'Show not found.', 404); }

    // 2. Resolve seat IDs and check availability
    const seatIds = [];
    let ticketPrice = 0;

    for (const { row, num } of seats) {
      const [[seat]] = await conn.query(
        `SELECT s.id, sc.price
         FROM seats s
         JOIN seat_categories sc ON sc.id = s.category_id
         WHERE s.screen_id = ? AND s.row_label = ? AND s.seat_number = ?`,
        [show.screen_id, row, num]
      );
      if (!seat) {
        await conn.rollback();
        return fail(res, `Seat ${row}${num} not found.`);
      }

      // Check not already booked for this show
      const [[taken]] = await conn.query(
        `SELECT bs.id FROM booking_seats bs
         JOIN bookings b ON b.id = bs.booking_id
         WHERE bs.seat_id = ? AND b.show_id = ? AND b.status = 'SUCCESS'`,
        [seat.id, showId]
      );
      if (taken) {
        await conn.rollback();
        return fail(res, `Seat ${row}${num} is already booked.`, 409);
      }

      seatIds.push(seat.id);
      ticketPrice += parseFloat(seat.price);
    }

    // 3. Calculate fees
    const convFee   = parseFloat((ticketPrice * CONVENIENCE_FEE_PERCENT).toFixed(2));
    const amtPaid   = parseFloat((ticketPrice + convFee).toFixed(2));
    const bookingId = generateBookingId();

    // 4. Insert booking
    await conn.query(
      `INSERT INTO bookings (id, user_id, show_id, payment_method, ticket_price, convenience_fee, amount_paid, status)
       VALUES (?, ?, ?, 'UPI', ?, ?, ?, 'SUCCESS')`,
      [bookingId, req.user.id, showId, ticketPrice, convFee, amtPaid]
    );

    // 5. Insert booking_seats
    for (const seatId of seatIds) {
      await conn.query(
        'INSERT INTO booking_seats (booking_id, seat_id) VALUES (?,?)',
        [bookingId, seatId]
      );
    }

    await conn.commit();
    return ok(res, { bookingId, ticketPrice, convenienceFee: convFee, amountPaid: amtPaid }, 201);
  } catch (err) {
    await conn.rollback();
    console.error(err);
    return fail(res, 'Booking failed. Please try again.', 500);
  } finally {
    conn.release();
  }
});

// ── GET /api/bookings  (requireAuth) ────────────────────────
// Returns the logged-in user's booking history
router.get(['/', '/my-bookings'], requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        b.id, b.status, b.payment_method, b.ticket_price,
        b.convenience_fee, b.amount_paid, b.booked_at,
        MAX(m.title) AS movie_title, MAX(m.poster_url) AS movie_poster,
        MAX(m.language) AS language, MAX(m.format) AS format,
        MAX(sh.show_date) AS show_date, MAX(sh.show_time) AS show_time, MAX(sh.format) AS show_format,
        MAX(ci.name) AS cinema_name,
        MAX(sc.name) AS screen_name,
        GROUP_CONCAT(CONCAT(s.row_label, s.seat_number) ORDER BY s.row_label, s.seat_number) AS seats,
        MAX(cat.name) AS category
      FROM bookings b
      JOIN shows            sh   ON sh.id  = b.show_id
      JOIN movies           m    ON m.id   = sh.movie_id
      JOIN screens          sc   ON sc.id  = sh.screen_id
      JOIN cinemas          ci   ON ci.id  = sc.cinema_id
      JOIN booking_seats    bs   ON bs.booking_id = b.id
      JOIN seats            s    ON s.id   = bs.seat_id
      JOIN seat_categories  cat  ON cat.id = s.category_id
      WHERE b.user_id = ?
      GROUP BY b.id
      ORDER BY b.booked_at DESC
    `, [req.user.id]);

    const bookings = rows.map(r => ({
      id:            r.id,
      status:        r.status,
      movieTitle:    r.movie_title,
      moviePoster:   r.movie_poster,
      language:      r.language,
      format:        r.show_format || r.format,
      date:          formatDate(r.show_date),
      time:          formatTime(r.show_time),
      cinemaName:    r.cinema_name,
      screen:        r.screen_name?.replace('Screen ', ''),
      seats:         r.seats ? r.seats.split(',') : [],
      category:      r.category,
      ticketPrice:   parseFloat(r.ticket_price),
      convenienceFee:parseFloat(r.convenience_fee),
      amountPaid:    parseFloat(r.amount_paid),
      bookingDate:   new Date(r.booked_at).toLocaleString('en-IN'),
      paymentMethod: r.payment_method,
    }));

    return ok(res, { bookings });
  } catch (err) {
    console.error(err);
    return fail(res, 'Server error.', 500);
  }
});

// ── GET /api/bookings/:id ────────────────────────────────────
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const [[booking]] = await pool.query(
      `SELECT b.*, m.title, m.poster_url, ci.name AS cinema_name, sc.name AS screen_name,
              sh.show_date, sh.show_time, sh.format
       FROM bookings b
       JOIN shows sh ON sh.id = b.show_id
       JOIN movies m ON m.id = sh.movie_id
       JOIN screens sc ON sc.id = sh.screen_id
       JOIN cinemas ci ON ci.id = sc.cinema_id
       WHERE b.id = ? AND b.user_id = ?`,
      [req.params.id, req.user.id]
    );
    if (!booking) return fail(res, 'Booking not found.', 404);

    const [seatRows] = await pool.query(
      `SELECT CONCAT(s.row_label, s.seat_number) AS seat, cat.name AS category
       FROM booking_seats bs
       JOIN seats s ON s.id = bs.seat_id
       JOIN seat_categories cat ON cat.id = s.category_id
       WHERE bs.booking_id = ?`,
      [req.params.id]
    );

    return ok(res, {
      booking: {
        ...booking,
        seats:    seatRows.map(r => r.seat),
        category: seatRows[0]?.category,
      }
    });
  } catch (err) {
    return fail(res, 'Server error.', 500);
  }
});

// ── GET /api/shows/:showId/seats ─────────────────────────────
router.get('/shows/:showId/seats', async (req, res) => {
  try {
    const [[show]] = await pool.query('SELECT * FROM shows WHERE id = ?', [req.params.showId]);
    if (!show) return fail(res, 'Show not found.', 404);

    // All seats for the screen
    const [allSeats] = await pool.query(
      `SELECT s.id, s.row_label, s.seat_number, cat.name AS category, cat.price
       FROM seats s
       JOIN seat_categories cat ON cat.id = s.category_id
       WHERE s.screen_id = ?
       ORDER BY cat.name, s.row_label, s.seat_number`,
      [show.screen_id]
    );

    // Already booked seat IDs for this show
    const [booked] = await pool.query(
      `SELECT bs.seat_id FROM booking_seats bs
       JOIN bookings b ON b.id = bs.booking_id
       WHERE b.show_id = ? AND b.status = 'SUCCESS'`,
      [req.params.showId]
    );
    const bookedIds = new Set(booked.map(r => r.seat_id));

    // Group by category → rows
    const sections = {};
    for (const seat of allSeats) {
      const cat = seat.category;
      if (!sections[cat]) sections[cat] = { name: cat, price: seat.price, rows: {} };
      const r = seat.row_label;
      if (!sections[cat].rows[r]) sections[cat].rows[r] = { label: r, seats: [], sold: [] };
      sections[cat].rows[r].seats.push(seat.seat_number);
      if (bookedIds.has(seat.id)) sections[cat].rows[r].sold.push(seat.seat_number);
    }

    const layout = Object.values(sections).map(sec => ({
      ...sec,
      rows: Object.values(sec.rows),
    }));

    return ok(res, { layout });
  } catch (err) {
    console.error(err);
    return fail(res, 'Server error.', 500);
  }
});

// ── Helpers ───────────────────────────────────────────────────
function formatDate(d) {
  if (!d) return '';
  const date = new Date(d);
  return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
}

function formatTime(t) {
  if (!t) return '';
  const [h, m] = t.split(':');
  const hour = parseInt(h);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  return `${hour % 12 || 12}:${m} ${ampm}`;
}

module.exports = router;
