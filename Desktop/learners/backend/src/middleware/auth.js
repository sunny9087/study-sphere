// src/middleware/auth.js
// Lightweight auth middleware + requireRole helper for routes.
// Usage in route files:
// const { auth, requireRole } = require('../middleware/auth');

const jwt = require('jsonwebtoken');
const { User } = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

// Attach req.user when a valid Bearer token is provided.
// If token missing/invalid -> call next() without req.user (route handlers decide).
async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || req.headers.Authorization || '';
    const token = header && header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return next();

    // verify token
    const payload = jwt.verify(token, JWT_SECRET);

    // try to load fresh user from DB (so role and name are accurate)
    const user = await User.findByPk(payload.id);
    if (user) {
      // Skip email verification check for now to allow access
      req.user = { id: user.id, role: user.role, name: user.name, email: user.email, collegeId: user.collegeId };
    } else {
      // fallback to payload (minimal)
      req.user = { id: payload.id, role: payload.role };
    }
  } catch (err) {
    // token invalid/expired -> don't attach user; routes will treat as unauthenticated
    console.warn('auth middleware: token invalid/expired or other error');
  }
  next();
}

// requireRole(['teacher','admin']) -> middleware that ensures req.user exists and has allowed role(s)
function requireRole(allowed = []) {
  // allow either a single string or an array
  const roles = Array.isArray(allowed) ? allowed : [allowed];

  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ msg: 'Unauthorized' });
    if (!roles.includes(req.user.role)) return res.status(403).json({ msg: 'Forbidden' });
    next();
  };
}

module.exports = { auth, requireRole };
