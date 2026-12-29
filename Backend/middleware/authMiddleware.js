const jwt = require('jsonwebtoken');
const { findUserByPublicId } = require('../repositories/userRepository');

const extractToken = (req) => {
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  return null;
};

const protect = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token missing',
        data: null,
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: 'JWT secret is not configured on the server',
        data: null,
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const publicId = decoded.sub;

    if (!publicId) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, invalid token payload',
        data: null,
      });
    }

    const user = await findUserByPublicId(publicId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, user no longer exists',
        data: null,
      });
    }

    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, account is inactive',
        data: null,
      });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token expired',
        data: null,
      });
    }

    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, invalid token',
        data: null,
      });
    }

    next(err);
  }
};

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: insufficient permissions',
        data: null,
      });
    }
    next();
  };
};

module.exports = {
  protect,
  requireRole,
};
