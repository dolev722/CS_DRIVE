const express = require('express');
const router = express.Router();
const FileController = require('../controllers/FileController');
const { requireAuth } = require('../middleware/auth');

// all file routes require authentication
router.use(requireAuth);

// GET /api/files - list all files at root
router.get('/', FileController.listFiles);

// GET /api/files/shared - get files shared with user (must be before /:id)
router.get('/shared', FileController.getSharedFiles);

// GET /api/files/trash - get deleted files (must be before /:id)
router.get('/trash', FileController.getTrashedFiles);

// POST /api/files - create new file/folder
router.post('/', FileController.createFile);

// GET /api/files/:id - get file details
router.get('/:id', FileController.getFile);

// PATCH /api/files/:id - edit file
router.patch('/:id', FileController.updateFile);

// DELETE /api/files/:id - delete file (soft delete)
router.delete('/:id', FileController.deleteFile);

// POST /api/files/:id/restore - restore from trash
router.post('/:id/restore', FileController.restoreFile);

// DELETE /api/files/:id/permanent - permanently delete
router.delete('/:id/permanent', FileController.permanentlyDeleteFile);

// GET /api/files/:id/permissions - get permissions
router.get('/:id/permissions', FileController.getPermissions);

// POST /api/files/:id/permissions - create permission
router.post('/:id/permissions', FileController.createPermission);

// PATCH /api/files/:id/permissions/:pId - update permission
router.patch('/:id/permissions/:pId', FileController.updatePermission);

// DELETE /api/files/:id/permissions/:pId - delete permission
router.delete('/:id/permissions/:pId', FileController.deletePermission);

module.exports = router;
