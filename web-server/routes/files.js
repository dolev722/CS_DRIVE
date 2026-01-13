const express = require('express');
const router = express.Router();
const FileController = require('../controllers/FileController');
const { requireAuth } = require('../middleware/jwtAuth'); // supports both JWT and legacy

// all file routes require authentication
router.use(requireAuth);

// GET /api/files - list all files at root
router.get('/', FileController.listFiles);

// POST /api/files - create new file/folder
router.post('/', FileController.createFile);

// GET /api/files/:id - get file details
router.get('/:id', FileController.getFile);

// PATCH /api/files/:id - edit file
router.patch('/:id', FileController.updateFile);

// DELETE /api/files/:id - delete file
router.delete('/:id', FileController.deleteFile);

// GET /api/files/:id/permissions - get permissions
router.get('/:id/permissions', FileController.getPermissions);

// POST /api/files/:id/permissions - create permission
router.post('/:id/permissions', FileController.createPermission);

// PATCH /api/files/:id/permissions/:pId - update permission
router.patch('/:id/permissions/:pId', FileController.updatePermission);

// DELETE /api/files/:id/permissions/:pId - delete permission
router.delete('/:id/permissions/:pId', FileController.deletePermission);

module.exports = router;
