// middleware/auth.js
// JWT verification and strict 4-role RBAC middleware:
// Roles: 'customer' | 'artisan_unverified' | 'artisan_verified' | 'admin'

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');

const ARTISAN_ROLES = ['artisan_unverified', 'artisan_verified'];

const getJwtSecret = () => process.env.JWT_SECRET || 'artloom_dev_fallback_secret_change_in_prod';

/**
 * Verifies JWT Bearer token and loads authoritative user role/status from DB
 * so admin role upgrades (artisan_unverified -> artisan_verified) take effect immediately.
 */
const requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided. Please log in.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id).select('role artisanStatus phone isPhoneVerified name email');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Account not found. Please log in again.' });
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
      artisanStatus: user.artisanStatus,
      phone: user.phone,
      isPhoneVerified: user.isPhoneVerified,
    };
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token. Please log in again.' });
  }
};

/**
 * Role guard middleware factory.
 * Usage: requireRole('admin') or requireRole('artisan_verified', 'admin')
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}.`,
      });
    }
    next();
  };
};

/**
 * Strictly requires an admin-approved, verified artisan (`artisan_verified`).
 * Unverified artisans (`artisan_unverified`) receive 403 Forbidden.
 */
const requireVerifiedArtisan = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Not authenticated.' });
  }

  if (req.user.role === 'artisan_unverified') {
    return res.status(403).json({
      success: false,
      code: 'ARTISAN_UNVERIFIED',
      message: 'Access denied. Complete Aadhaar + craft proof verification and wait for admin approval before listing products.',
    });
  }

  if (req.user.role !== 'artisan_verified') {
    return res.status(403).json({
      success: false,
      message: 'Only verified local artisans can perform this action.',
    });
  }

  const profile = await ArtisanProfile.findOne({ userId: req.user.id }).select('verificationStatus status');
  if (profile && profile.verificationStatus !== 'APPROVED') {
    return res.status(403).json({
      success: false,
      code: 'ARTISAN_NOT_APPROVED',
      message: 'Your artisan verification is not approved yet.',
    });
  }

  next();
};

module.exports = {
  ARTISAN_ROLES,
  requireAuth,
  verifyToken: requireAuth,
  requireRole,
  requireVerifiedArtisan,
  requireApprovedArtisan: requireVerifiedArtisan,
};
