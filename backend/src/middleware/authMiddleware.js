import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured in backend/.env');
  }
  return secret;
}

export function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/**
 * Verifies Bearer JWT and attaches the authenticated user from MongoDB to req.user.
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token missing.',
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.sub);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Account no longer exists. Please sign in again.',
      });
    }

    req.user = user.toSafeJSON();
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session. Please log in again.',
    });
  }
}

/**
 * Attaches req.user when a valid Bearer JWT is provided; otherwise allows
 * public visitors through with req.user = null.
 */
export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      req.user = null;
      return next();
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.sub);
    req.user = user ? user.toSafeJSON() : null;
  } catch {
    req.user = null;
  }
  return next();
}

/**
 * Strictly restricts routes to the 3 team admin accounts (role === 'admin').
 */
export function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Team admin access only.',
    });
  }
  return next();
}

/**
 * Ensures only client accounts access client-scoped portal endpoints.
 */
export function requireClient(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  if (req.user.role !== 'client') {
    return res.status(403).json({
      success: false,
      message: 'Client portal access is restricted to client accounts.',
    });
  }
  return next();
}

/**
 * Builds the mandatory MongoDB isolation filter so a client can ONLY read
 * projects assigned to their authenticated account or email.
 */
export function buildClientProjectFilter(user) {
  return {
    $or: [
      { clientId: user.id },
      { clientEmail: String(user.email).toLowerCase() },
    ],
  };
}
