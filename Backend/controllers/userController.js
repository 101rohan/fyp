const jwt = require('jsonwebtoken');
const {
  createUser,
  findUserByEmail,
  findUserByEmailWithPassword,
  comparePassword,
} = require('../repositories/userRepository');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const DEFAULT_JWT_EXPIRES_IN = '7d';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const parseDurationToMs = (duration) => {
  if (typeof duration !== 'string') return SEVEN_DAYS_MS;

  const match = duration.trim().match(/^(\d+)([smhd])$/i);
  if (!match) return SEVEN_DAYS_MS;

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * multipliers[unit];
};

const getCookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
});

const signToken = (publicId) => {
  if (!process.env.JWT_SECRET) {
    const err = new Error('JWT secret is not configured on the server');
    err.statusCode = 500;
    throw err;
  }

  return jwt.sign({ sub: publicId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || DEFAULT_JWT_EXPIRES_IN,
  });
};

const setAuthCookie = (res, token) => {
  const maxAge = parseDurationToMs(process.env.JWT_EXPIRES_IN || DEFAULT_JWT_EXPIRES_IN);
  res.cookie('token', token, {
    ...getCookieOptions(),
    maxAge,
  });
};

const formatUser = (row) => ({
  id: row.public_id,
  name: row.name,
  email: row.email,
  role: row.role,
  isActive: row.is_active,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const registerUser = async (req, res, next) => {
  try {
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const rawEmail =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!rawName || !rawEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
        data: null,
      });
    }

    if (rawName.length < 2 || rawName.length > 80) {
      return res.status(400).json({
        success: false,
        message: 'Name must be between 2 and 80 characters',
        data: null,
      });
    }

    if (!EMAIL_REGEX.test(rawEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address',
        data: null,
      });
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`,
        data: null,
      });
    }

    const existingUser = await findUserByEmail(rawEmail);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
        data: null,
      });
    }

    const user = await createUser({
      name: rawName,
      email: rawEmail,
      password,
    });

    const token = signToken(user.public_id);
    setAuthCookie(res, token);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: formatUser(user),
        token,
      },
    });
  } catch (err) {
    next(err);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const rawEmail =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!rawEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
        data: null,
      });
    }

    const user = await findUserByEmailWithPassword(rawEmail);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        data: null,
      });
    }

    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Account is inactive. Please contact support.',
        data: null,
      });
    }

    const isMatch = await comparePassword(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        data: null,
      });
    }

    const token = signToken(user.public_id);
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: formatUser(user),
        token,
      },
    });
  } catch (err) {
    next(err);
  }
};

const logoutUser = (req, res) => {
  res.clearCookie('token', getCookieOptions());
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
    data: null,
  });
};

const getCurrentUser = (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Authenticated user retrieved',
    data: {
      user: formatUser(req.user),
    },
  });
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
};
