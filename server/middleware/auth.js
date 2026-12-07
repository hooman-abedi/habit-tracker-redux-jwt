// JWT authentication middleware.
// Every protected route runs this first. It reads the header
//   Authorization: Bearer <token>
// verifies the token's signature and expiry, and puts the decoded
// payload on req.user. If anything is wrong, the request stops with 401.
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'habit-hero-dev-secret-change-me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

function signToken(user) {
  // The payload is readable by anyone (it is only base64url-encoded),
  // so put identifiers in it, never secrets like passwords.
  return jwt.sign({ sub: user.id, username: user.username, name: user.name }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Token expired, please log in again' : 'Invalid token';
    res.status(401).json({ error: message });
  }
}

module.exports = { signToken, requireAuth };
