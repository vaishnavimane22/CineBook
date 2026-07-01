// backend-API/utils/auth.js
const jwt     = require('jsonwebtoken');
const bcrypt  = require('bcryptjs');

const SECRET = process.env.JWT_SECRET || 'cinebook_jwt_secret_change_in_prod';

/**
 * Hash a plain-text password
 */
async function hashPassword(plain) {
  return bcrypt.hash(plain, 10);
}

/**
 * Compare plain-text password against hash
 */
async function comparePassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

/**
 * Sign a JWT token for a user
 */
function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '7d' });
}

/**
 * Verify a JWT token — throws if invalid/expired
 */
function verifyToken(token) {
  return jwt.verify(token, SECRET);
}

/**
 * Express middleware: protect a route with JWT
 */
function requireAuth(req, res, next) {
  const header = req.headers['authorization'];
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided.' });
  }
  const token = header.split(' ')[1];
  try {
    req.user = verifyToken(token);
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

module.exports = { hashPassword, comparePassword, signToken, verifyToken, requireAuth };
