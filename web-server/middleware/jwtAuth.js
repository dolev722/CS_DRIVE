// JWT auth middleware - yuval
// validates JWT from Authorization Bearer header
// NEW FILE for JWT authentication (extends old auth.js without modifying it)

const jwt = require('jsonwebtoken');
const UserService = require('../services/UserService');
const crypto = require('crypto');

// Generate a new JWT secret on every server start to invalidate old tokens
// This ensures users must re-login after container restarts
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(64).toString('hex');
console.log('[JWT Auth] Generated new JWT secret - all previous sessions invalidated');

// require Authorization: Bearer <token> header and verify JWT
exports.requireJWT = (req, res, next) => {
    const authHeader = req.header('Authorization');
    
    if (!authHeader) {
        return res.status(401).json({ error: 'Authorization header is required' });
    }
    
    // check for Bearer prefix
    if (!authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authorization header must use Bearer scheme' });
    }
    
    // extract token
    const token = authHeader.substring(7); // remove 'Bearer '
    
    try {
        // verify and decode JWT
        const payload = jwt.verify(token, JWT_SECRET);
        
        // verify user still exists
        const user = UserService.getUserById(payload.id);
        if (!user) {
            return res.status(401).json({ error: 'user no longer exists' });
        }
        
        // attach user to request for downstream handlers
        req.user = user;
        next();
    } catch (err) {
        // token invalid, expired, or malformed
        return res.status(401).json({ error: 'invalid or expired token' });
    }
};

// flexible auth - accepts EITHER JWT OR legacy X-User-Id (for transition period)
exports.requireAuth = (req, res, next) => {
    const authHeader = req.header('Authorization');
    const legacyUserId = req.header('X-User-Id');
    
    // try JWT first (preferred)
    if (authHeader && authHeader.startsWith('Bearer ')) {
        return exports.requireJWT(req, res, next);
    }
    
    // fallback to legacy X-User-Id
    if (legacyUserId) {
        const user = UserService.getUserById(legacyUserId);
        if (!user) {
            return res.status(401).json({ error: 'invalid user id' });
        }
        req.user = user;
        return next();
    }
    
    // no valid auth provided
    return res.status(401).json({ error: 'Authorization header or X-User-Id required' });
};
