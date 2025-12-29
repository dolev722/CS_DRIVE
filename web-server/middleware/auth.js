// ============================================================
// AUTH MIDDLEWARE - SKELETON
// ============================================================
// TODO: Omri - Implement X-User-Id header validation
// ============================================================

const UserService = require('../services/UserService');

exports.requireAuth = (req, res, next) => {
    // TODO: Implement
    return res.status(501).json({ error: 'Not implemented - Omri' });
};
