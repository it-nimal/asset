import crypto from 'crypto';
import { User } from '../models/User.js';
import { recordAuditLog } from '../utils/auditService.js';

import dotenv from 'dotenv';
dotenv.config();

/**
 * Validate that JWT_SECRET is configured and sufficiently strong.
 * Never prints or leaks the secret in log messages.
 */
export const validateJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || typeof secret !== 'string' || secret.trim().length < 32) {
    console.error('[FATAL] JWT_SECRET environment variable is missing or insufficiently strong (minimum 32 characters required). Server cannot start securely.');
    return false;
  }
  return true;
};

/**
 * Retrieve validated JWT_SECRET.
 * Throws immediately if missing or insufficiently strong.
 */
export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || typeof secret !== 'string' || secret.trim().length < 32) {
    throw new Error('JWT_SECRET environment variable is missing or insufficiently strong (minimum 32 characters required).');
  }
  return secret.trim();
};

// Helper functions for base64url encoding/decoding
const base64UrlEncode = (str) => {
  return Buffer.from(str)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
};

const base64UrlDecode = (str) => {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  return Buffer.from(base64, 'base64').toString('utf8');
};

export const normalizeRole = (role) => {
  const r = (role || '').trim();
  if (r === 'Super Admin') return 'Super Admin';
  if (r === 'Admin' || r === 'IT Admin') return 'Admin';
  return 'User';
};

/**
 * Generate a cryptographically signed HMAC-SHA256 JWT
 */
export const generateToken = (user) => {
  const secret = getJwtSecret();
  const header = { alg: 'HS256', typ: 'JWT' };
  const role = normalizeRole(user.role);
  const username = user.username || user.email?.split('@')[0] || user.name;
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    userId: String(user._id || user.id),
    name: user.name,
    username: username,
    email: user.email,
    role: role,
    department: user.department || 'IT',
    employeeId: user.employeeId || null,
    iat: now,
    exp: now + 7 * 24 * 60 * 60, // 7 days validity
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
};

/**
 * Verify HMAC-SHA256 JWT with strict header and payload validation
 */
export const verifyJwtToken = (token) => {
  if (!token || typeof token !== 'string') return null;

  // 1. Require exactly three non-empty components
  const parts = token.trim().split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    return null;
  }

  const [encodedHeader, encodedPayload, signature] = parts;

  // 2. Decode and validate header
  let header;
  try {
    const decodedHeaderStr = base64UrlDecode(encodedHeader);
    header = JSON.parse(decodedHeaderStr);
  } catch {
    return null; // Malformed header
  }

  if (!header || typeof header !== 'object' || Array.isArray(header)) {
    return null;
  }

  // Enforce HS256 algorithm only
  if (header.alg !== 'HS256') {
    return null;
  }

  // Enforce JWT type
  if (header.typ !== 'JWT') {
    return null;
  }

  // 3. Verify cryptographic HMAC signature using timing-safe comparison
  let secret;
  try {
    secret = getJwtSecret();
  } catch {
    return null;
  }

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null; // Invalid or tampered signature
  }

  // 4. Decode and validate payload structure
  let payload;
  try {
    const decodedPayloadStr = base64UrlDecode(encodedPayload);
    payload = JSON.parse(decodedPayloadStr);
  } catch {
    return null; // Malformed payload
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return null;
  }

  // 5. Require a valid userId
  if (!payload.userId || typeof payload.userId !== 'string' || !payload.userId.trim()) {
    return null;
  }

  // 6. Require numeric valid exp and reject expired tokens
  if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
    return null; // Missing or non-numeric exp
  }

  const now = Math.floor(Date.now() / 1000);
  if (payload.exp <= now) {
    return null; // Expired
  }

  // 7. Validate iat where present
  if (payload.iat !== undefined) {
    if (typeof payload.iat !== 'number' || !Number.isFinite(payload.iat)) {
      return null;
    }
    if (payload.iat > now + 300) {
      return null; // Token from unreasonable future
    }
    if (payload.exp <= payload.iat) {
      return null; // exp must exceed iat
    }
  }

  return payload;
};

/**
 * Extract token from request headers, query, or cookies
 */
export const extractToken = (req) => {
  const authHeader = req.headers['authorization'] || req.headers['x-access-token'];
  if (authHeader) {
    if (authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7).trim();
    }
    return authHeader.trim();
  }
  if (req.query && req.query.token) {
    return String(req.query.token).trim();
  }
  return null;
};

/**
 * Authenticate Token Middleware
 * Enforces valid credentials, loads user from database, and attaches to req.user
 */
export const authenticateToken = async (req, res, next) => {
  const token = extractToken(req);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. No authorization token provided.',
    });
  }

  try {
    const verifiedPayload = verifyJwtToken(token);
    const userId = verifiedPayload?.userId;

    if (!verifiedPayload || !userId) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authorization token.',
      });
    }

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account associated with this token no longer exists.',
      });
    }

    if (user.active === false) {
      return res.status(403).json({
        success: false,
        message: 'User account has been deactivated. Please contact your Super Administrator.',
      });
    }

    // Attach sanitized authenticated user context to request
    req.user = {
      _id: user._id,
      id: String(user._id),
      name: user.name,
      username: user.username || user.email.split('@')[0],
      email: user.email,
      role: normalizeRole(user.role),
      rawRole: user.role,
      department: user.department,
      employeeId: user.employeeId,
      active: user.active,
      permissions: user.permissions || {},
      loginCount: user.loginCount || 0,
      lastLogin: user.lastLogin,
      lastLoginIp: user.lastLoginIp,
    };

    next();
  } catch (err) {
    console.error('[Auth Middleware] Verification error:', err.message);
    return res.status(401).json({
      success: false,
      message: 'Failed to authenticate token.',
    });
  }
};

/**
 * Optional Authentication Middleware
 * Populates req.user if token is present, but doesn't block request if absent
 */
export const optionalAuth = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    return next();
  }

  try {
    const verifiedPayload = verifyJwtToken(token);
    const userId = verifiedPayload?.userId;

    if (userId) {
      const user = await User.findById(userId).select('-password');
      if (user && user.active !== false) {
        req.user = {
          _id: user._id,
          id: String(user._id),
          name: user.name,
          username: user.username || user.email.split('@')[0],
          email: user.email,
          role: normalizeRole(user.role),
          rawRole: user.role,
          department: user.department,
          employeeId: user.employeeId,
          active: user.active,
          permissions: user.permissions || {},
        };
      }
    }
  } catch {
    // Continue unauthenticated
  }

  next();
};

/**
 * RBAC Role Authorization Middleware
 * Denies unauthorized API requests with HTTP 403 Forbidden
 * Logs rejected authorization attempts to the audit trail
 */
export const requireRole = (...allowedRoles) => {
  const normalizedAllowed = allowedRoles.map(normalizeRole);

  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required before checking permissions.',
      });
    }

    if (req.user.active === false) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated. Access denied.',
      });
    }

    const userRole = normalizeRole(req.user.role);

    if (!normalizedAllowed.includes(userRole)) {
      // Record rejected authorization attempt in Audit Log
      try {
        await recordAuditLog({
          req,
          action: 'UNAUTHORIZED_ACCESS',
          module: 'Auth',
          status: 'FAILED',
          details: `Role "${req.user.role}" attempted forbidden access to ${req.method} ${req.originalUrl || req.baseUrl}. Required: [${allowedRoles.join(', ')}]`,
          description: `Access Denied: Role "${req.user.role}" attempted unauthorized access to ${req.method} ${req.originalUrl || req.baseUrl}. Required roles: [${allowedRoles.join(', ')}]`,
        });
      } catch (logErr) {
        console.warn('[Audit Warning] Failed to log access denial:', logErr.message);
      }

      return res.status(403).json({
        success: false,
        message: `Forbidden: Insufficient privileges. Required role: ${allowedRoles.join(' or ')}. Your role: ${req.user.role}`,
      });
    }

    next();
  };
};

export const requireSuperAdmin = requireRole('Super Admin');
export const requireAdmin = requireRole('Super Admin', 'Admin');

export default {
  authenticateToken,
  optionalAuth,
  requireRole,
  requireSuperAdmin,
  requireAdmin,
  generateToken,
  verifyJwtToken,
  normalizeRole,
  validateJwtSecret,
  getJwtSecret,
};
