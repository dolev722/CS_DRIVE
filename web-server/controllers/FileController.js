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
// Yuval section - implemented
// =========================

const FileService = require('../services/FileService');

// PATCH /api/files/:id - update file name or move to different folder
exports.updateFile = async (req, res) => {
    const { name, parentId } = req.body;
    
    // check if any update data provided
    if (!name && parentId === undefined) {
        return res.status(400).json({ error: 'no update data provided' });
    }
    
    try {
        const file = await FileService.updateFile(req.params.id, { name, parentId });
        if (!file) {
            return res.status(404).json({ error: 'file not found' });
        }
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE /api/files/:id - delete file or folder
exports.deleteFile = async (req, res) => {
    try {
        const deleted = await FileService.deleteFile(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'file not found' });
        }
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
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
