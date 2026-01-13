// auth middleware - yuval
// validates X-User-Id header and verifies user exists

const UserService = require('../services/UserService');

// require X-User-Id header and verify user exists
exports.requireAuth = (req, res, next) => {
    const userId = req.header('X-User-Id');
    
    if (!userId) {
        return res.status(401).json({ error: 'X-User-Id header is required' });
    }
    
    // verify user exists
    const user = UserService.getUserById(userId);
    if (!user) {
        return res.status(401).json({ error: 'invalid user id' });
    }
    
    // attach user to request for downstream handlers
    req.user = user;
    next();
};
