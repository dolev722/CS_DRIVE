// ================
// FILE CONTROLLER
// ================

// =========================
// Dolev section - implement
// =========================

const FileService = require('../services/FileService');


// GET /api/files
exports.listFiles = async (req, res) => {
    try {
        const userId = req.header('X-User-Id');
        if (!userId) {
            return res.status(400).json({ error: 'X-User-Id header is required' });
        }
        const allFiles = await FileService.getAllFiles();
        const userRootFiles = allFiles.filter(file => 
            file.ownerId === userId && (file.parentId === null || file.parentId === undefined)
        );
        return res.status(200).json(userRootFiles);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

// POST /api/files
// POST /api/files
exports.createFile = async (req, res) => {
    try {
        const userId = req.header('X-User-Id'); 
        if (!userId) {
            return res.status(400).json({ error: 'X-User-Id header is required' });
        }
        const { name, type, content, parentId } = req.body;
        if (!name) return res.status(400).json({ error: 'Name is required' });
        const newFile = await FileService.createFile({
            name, type, content, parentId, ownerId: userId
        });
        res.setHeader('Location', `/api/files/${newFile.id}`); 
        return res.status(201).send(); 
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

// GET /api/files/:id
exports.getFile = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.header('X-User-Id');
        const fileData = await FileService.getFileById(id);
        if (!fileData) return res.status(404).json({ error: 'File not found' }); 
        if (fileData.ownerId !== userId) return res.status(403).json({ error: 'Access denied' });
        return res.status(200).json(fileData); 
    } catch (error) {
        return res.status(500).json({ error: 'Internal Server Error' });
    }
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
