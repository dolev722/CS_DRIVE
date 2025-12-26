// ================
// FILE CONTROLLER
// ================

// =========================
// Dolev section - implement
// =========================

// GET /api/files
exports.listFiles = (req, res) => {
    // TODO: Implement. Add tests to tests/files.test.js
    res.status(501).json({ error: 'Not implemented - Dolev' });
};

// POST /api/files
exports.createFile = (req, res) => {
    // TODO: Implement. Add tests to tests/files.test.js
    res.status(501).json({ error: 'Not implemented - Dolev' });
};

// GET /api/files/:id
exports.getFile = (req, res) => {
    // TODO: Implement. Add tests to tests/files.test.js
    res.status(501).json({ error: 'Not implemented - Dolev' });
};

// =========================
// Yuval section - implement
// =========================

// PATCH /api/files/:id
exports.updateFile = (req, res) => {
    // TODO: Implement. Add tests to tests/files.test.js
    res.status(501).json({ error: 'Not implemented - Yuval' });
};

// DELETE /api/files/:id
exports.deleteFile = (req, res) => {
    // TODO: Implement. Add tests to tests/files.test.js
    res.status(501).json({ error: 'Not implemented - Yuval' });
};

// =========================
// Omri section - implement
// =========================

// GET /api/search/:query
exports.search = (req, res) => {
    // TODO: Implement. Add tests to tests/files.test.js
    res.status(501).json({ error: 'Not implemented - Omri' });
};

// GET /api/files/:id/permissions
exports.getPermissions = (req, res) => {
    // TODO: Implement. Add tests to tests/files.test.js
    res.status(501).json({ error: 'Not implemented - Omri' });
};

// POST /api/files/:id/permissions
exports.createPermission = (req, res) => {
    // TODO: Implement. Add tests to tests/files.test.js
    res.status(501).json({ error: 'Not implemented - Omri' });
};

// PATCH /api/files/:id/permissions/:pId
exports.updatePermission = (req, res) => {
    // TODO: Implement. Add tests to tests/files.test.js
    res.status(501).json({ error: 'Not implemented - Omri' });
};

// DELETE /api/files/:id/permissions/:pId
exports.deletePermission = (req, res) => {
    // TODO: Implement. Add tests to tests/files.test.js
    res.status(501).json({ error: 'Not implemented - Omri' });
};
