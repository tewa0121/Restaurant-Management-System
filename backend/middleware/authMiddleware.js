const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/auth');
const UserModel = require('../models/userModel');

const reject = (res, code, message) => res.status(401).json({ success: false, code, message });

// Verifies the Bearer token and the server-side session behind it.
// Returns { user } on success or { error: { code, message } } on failure.
async function authenticate(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { error: { code: 'NO_TOKEN', message: 'Access denied. No token provided.' } };
  }

  let decoded;
  try {
    // Pin the algorithm: tokens are signed with HS256 (jsonwebtoken's default).
    decoded = jwt.verify(authHeader.split(' ')[1], jwtSecret, { algorithms: ['HS256'] });
  } catch (err) {
    const code = err.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN';
    return { error: { code, message: 'Invalid or expired token.' } };
  }

  // Every token we issue carries a jti that maps to a row in user_sessions.
  // A token without one cannot be revoked, so it is not accepted.
  if (!decoded.jti) {
    return { error: { code: 'INVALID_TOKEN', message: 'Invalid or expired token.' } };
  }

  // The session must be unrevoked, unexpired and belong to an ACTIVE user.
  if (!(await UserModel.isSessionActive(decoded.jti))) {
    return { error: { code: 'SESSION_REVOKED', message: 'Session expired or revoked.' } };
  }

  return {
    user: {
      id: decoded.sub,
      roles: decoded.roles,
      role: decoded.role,
      sessionId: decoded.jti,
    },
  };
}

const verifyToken = async (req, res, next) => {
  try {
    const result = await authenticate(req);
    if (result.error) return reject(res, result.error.code, result.error.message);
    req.user = result.user;
    return next();
  } catch (err) {
    return next(err);
  }
};

// For public endpoints that behave differently when signed in (menu prices, customer
// dashboard). A missing, expired or revoked token means "anonymous guest" here and must
// not produce a 401: the browser would treat that as a dead session and send a guest
// who merely has a stale token to the staff login page.
const optionalAuth = async (req, res, next) => {
  try {
    const result = await authenticate(req);
    if (result.user) req.user = result.user;
    return next();
  } catch (err) {
    return next(err);
  }
};

module.exports = verifyToken;
module.exports.verifyToken = verifyToken;
module.exports.optionalAuth = optionalAuth;
