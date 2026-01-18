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
        // Call with undefined to get ALL files (not just root)
        const allFiles = FileService.getAllFiles(undefined);
        // Return ALL files owned by the user (not just root files)
        // The frontend will filter by parentId as needed
        const userFiles = allFiles.filter(file => file.ownerId === userId);
        return res.status(200).json(userFiles);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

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
        return res.status(201).json(newFile); 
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
        
        // allow access if owner OR has permission
        const isOwner = fileData.ownerId === userId;
        const hasPermission = PermissionService.userHasPermission(id, userId);
        
        if (!isOwner && !hasPermission) {
            return res.status(403).json({ error: 'Access denied' });
        }
        return res.status(200).json(fileData); 
    } catch (error) {
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

// =========================
// Yuval section - implemented
// =========================

// PATCH /api/files/:id - update file name, content, or move to different folder
exports.updateFile = async (req, res) => {
    const { name, parentId, content } = req.body;
    
    // check if any update data provided
    if (!name && parentId === undefined && content === undefined) {
        return res.status(400).json({ error: 'no update data provided' });
    }
    
    try {
        const userId = req.header('X-User-Id');
        const file = await FileService.getFileById(req.params.id);
        
        if (!file) {
            return res.status(404).json({ error: 'file not found' });
        }
        
        // Check if user has permission to update (owner OR write permission)
        const isOwner = file.ownerId === userId;
        const hasWritePermission = PermissionService.userHasWritePermission(req.params.id, userId);
        
        if (!isOwner && !hasWritePermission) {
            return res.status(403).json({ error: 'access denied - you need write permission to update this file' });
        }
        
        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (parentId !== undefined) updateData.parentId = parentId;
        if (content !== undefined) updateData.content = content;
        
        const updatedFile = await FileService.updateFile(req.params.id, updateData);
        if (!updatedFile) {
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
        // clean up permissions when file is deleted
        PermissionService.deletePermissionsByFileId(req.params.id);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// =========================
// Yuval section - permissions
// =========================

const PermissionService = require('../services/PermissionService');

// GET /api/search/:query - search files by name or content
exports.search = async (req, res) => {
    try {
        const { query } = req.params;
        const userId = req.header('X-User-Id');
        
        // auth check
        if (!userId) {
            return res.status(400).json({ error: 'X-User-Id header is required' });
        }
        
        const UserService = require('../services/UserService');
        const user = UserService.getUserById(userId);
        if (!user) {
            return res.status(401).json({ error: 'user not found' });
        }
        
        // search via FileService (calls C++ backend)
        const allResults = await FileService.searchFiles(query);
        
        // filter to only files user can access (owned or has permission)
        const accessibleResults = allResults.filter(file => {
            const isOwner = file.ownerId === userId;
            const hasPermission = PermissionService.userHasPermission(file.id, userId);
            return isOwner || hasPermission;
        });
        
        res.status(200).json(accessibleResults);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET /api/files/:id/permissions - list who has access to file
exports.getPermissions = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        
        // check file exists
        const file = await FileService.getFileById(id);
        if (!file) {
            return res.status(404).json({ error: 'file not found' });
        }
        
        const isOwner = file.ownerId === userId;
        
        // If user is owner, return all permissions
        if (isOwner) {
            const permissions = PermissionService.getPermissionsByFileId(id);
            return res.status(200).json(permissions);
        }
        
        // If user is NOT owner, check for THEIR permission (direct or inherited)
        let userPermission = PermissionService.getUserPermissionForFile(id, userId);
        
        // If no direct permission, check if parent folder has permission (inheritance)
        if (!userPermission && file.parentId) {
            userPermission = PermissionService.getUserPermissionForFile(file.parentId, userId);
        }
        
        if (!userPermission) {
            return res.status(403).json({ error: 'access denied' });
        }
        
        // Return array with just their permission
        res.status(200).json([userPermission]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// POST /api/files/:id/permissions - share file with another user
exports.createPermission = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const { userId: targetUserId, permission } = req.body;
        
        // validate input
        if (!targetUserId || !permission) {
            return res.status(400).json({ error: 'userId and permission are required' });
        }
        
        if (!['read', 'write'].includes(permission)) {
            return res.status(400).json({ error: 'permission must be read or write' });
        }
        
        // check file exists
        const file = await FileService.getFileById(id);
        if (!file) {
            return res.status(404).json({ error: 'file not found' });
        }
        
        // only owner can share
        if (file.ownerId !== userId) {
            return res.status(403).json({ error: 'access denied' });
        }
        
        // check if user already has permission
        if (PermissionService.hasExistingPermission(id, targetUserId)) {
            return res.status(400).json({ error: 'user already has permission on this file' });
        }
        
        const newPerm = PermissionService.createPermission({
            fileId: id,
            userId: targetUserId,
            permission
        });
        
        // If sharing a folder, recursively share all children with same permission
        if (file.type === 'folder') {
            console.log(`[PROPAGATE] Sharing folder ${file.name} with user ${targetUserId}, permission: ${permission}`);
            const allFiles = FileService.getAllFiles(undefined);
            const propagatePermissions = (parentId) => {
                const children = allFiles.filter(f => f.parentId === parentId && !f.deleted);
                console.log(`[PROPAGATE] Found ${children.length} children for parent ${parentId}`);
                children.forEach(child => {
                    // Only add permission if user doesn't already have one
                    if (!PermissionService.hasExistingPermission(child.id, targetUserId)) {
                        console.log(`[PROPAGATE] Creating ${permission} permission for child: ${child.name} (${child.id})`);
                        PermissionService.createPermission({
                            fileId: child.id,
                            userId: targetUserId,
                            permission
                        });
                    } else {
                        console.log(`[PROPAGATE] SKIPPED (already exists): ${child.name}`);
                    }
                    // Recursively propagate to subfolders
                    if (child.type === 'folder') {
                        propagatePermissions(child.id);
                    }
                });
            };
            propagatePermissions(id);
        }
        
        res.setHeader('Location', `/api/files/${id}/permissions/${newPerm.id}`);
        res.status(201).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// PATCH /api/files/:id/permissions/:pId - update permission level
exports.updatePermission = async (req, res) => {
    try {
        const { id, pId } = req.params;
        const userId = req.user.id;
        const { permission } = req.body;
        
        if (!permission) {
            return res.status(400).json({ error: 'permission is required' });
        }
        
        if (!['read', 'write'].includes(permission)) {
            return res.status(400).json({ error: 'permission must be read or write' });
        }
        
        // check file exists
        const file = await FileService.getFileById(id);
        if (!file) {
            return res.status(404).json({ error: 'file not found' });
        }
        
        // only owner can update permissions
        if (file.ownerId !== userId) {
            return res.status(403).json({ error: 'access denied' });
        }
        
        // check permission exists
        const perm = PermissionService.getPermissionById(pId);
        if (!perm || perm.fileId !== id) {
            return res.status(404).json({ error: 'permission not found' });
        }
        
        PermissionService.updatePermission(pId, { permission });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE /api/files/:id/permissions/:pId - revoke access
exports.deletePermission = async (req, res) => {
    try {
        const { id, pId } = req.params;
        const userId = req.user.id;
        
        // check file exists
        const file = await FileService.getFileById(id);
        if (!file) {
            return res.status(404).json({ error: 'file not found' });
        }
        
        // only owner can delete permissions
        if (file.ownerId !== userId) {
            return res.status(403).json({ error: 'access denied' });
        }
        
        // check permission exists
        const perm = PermissionService.getPermissionById(pId);
        if (!perm || perm.fileId !== id) {
            return res.status(404).json({ error: 'permission not found' });
        }
        
        PermissionService.deletePermission(pId);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET /api/files/shared - get files shared with current user
exports.getSharedFiles = async (req, res) => {
    try {
        const userId = req.user.id;
        const sharedFiles = FileService.getSharedWithUser(userId, PermissionService);
        res.status(200).json(sharedFiles);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET /api/files/trash - get deleted files for current user
exports.getTrashedFiles = async (req, res) => {
    try {
        const userId = req.user.id;
        const trashedFiles = FileService.getTrashedFiles(userId);
        res.status(200).json(trashedFiles);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// POST /api/files/:id/restore - restore file from trash
exports.restoreFile = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        
        const file = await FileService.getFileById(id);
        if (!file) {
            return res.status(404).json({ error: 'file not found' });
        }
        
        // only owner can restore
        if (file.ownerId !== userId) {
            return res.status(403).json({ error: 'access denied' });
        }
        
        const restored = FileService.restoreFile(id);
        if (!restored) {
            return res.status(404).json({ error: 'file not found' });
        }
        
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE /api/files/:id/permanent - permanently delete file
exports.permanentlyDeleteFile = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        
        const file = await FileService.getFileById(id);
        if (!file) {
            return res.status(404).json({ error: 'file not found' });
        }
        
        // only owner can permanently delete
        if (file.ownerId !== userId) {
            return res.status(403).json({ error: 'access denied' });
        }
        
        const deleted = await FileService.permanentlyDeleteFile(id);
        if (!deleted) {
            return res.status(404).json({ error: 'file not found' });
        }
        
        // clean up permissions
        PermissionService.deletePermissionsByFileId(id);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
