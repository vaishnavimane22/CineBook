// backend-API/server.js
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { PORT, CORS_ORIGIN } = require('./utils/config');

const userRoutes = require('./routes/user');
const movieRoutes = require('./routes/movie');
const bookingRoutes = require('./routes/booking');
const cinemaRoutes = require('./routes/cinema');
const adminRoutes = require('./routes/admin');

const app = express();

// ── Middleware ───────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:5173" }))
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Health check ─────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// ── Routes ───────────────────────────────────────────────────
app.use('/api', userRoutes);          // /api/auth/login, /api/auth/register, /api/users/:id
app.use('/api/movies', movieRoutes);   // /api/movies, /api/movies/:id/shows
app.use('/api/bookings', bookingRoutes); // /api/bookings
app.use('/api', cinemaRoutes);           // /api/cinemas, /api/cities
app.use('/api/admin', adminRoutes);   // /api/admin/movies etc.

// ── 404 handler ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// ── Global error handler ─────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

// ── Start ────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`CineBook API running on http://localhost:${PORT}`);
});
