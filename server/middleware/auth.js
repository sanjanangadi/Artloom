// middleware/auth.js
// JWT verification and role-based access control

const jwt = require('jsonwebtoken');

const getJwtSecret = () => process.env.JWT_SECRET || 'artloom_dev_fallback_secret_change_in_prod';

/**
 * Verify JWT token from Authorization header.
 * Sets req.user = { id, role, artisanStatus } on success.
 */
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided. Please log in.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded; // { id, role, artisanStatus }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token. Please log in again.' });
  }
};

/**
 * Role guard middleware factory.
 * Usage: requireRole('admin') or requireRole('artisan', 'admin')
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: `Access denied. Required role: ${roles.join(' or ')}.` });
    }
    next();
  };
};

/**
 * Checks that an artisan is approved before allowing sensitive operations.
 */
const requireApprovedArtisan = (req, res, next) => {
  if (req.user.role !== 'artisan') {
    return res.status(403).json({ success: false, message: 'Only artisans can perform this action.' });
  }
  if (req.user.artisanStatus !== 'approved') {
    return res.status(403).json({ success: false, message: 'Your artisan account is pending approval by admin.' });
  }
  next();
};

module.exports = { verifyToken, requireRole, requireApprovedArtisan };
