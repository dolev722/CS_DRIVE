// permission service - yuval
// manages file sharing permissions (persistent storage)

const { v4: uuidv4 } = require('uuid');
const PersistenceService = require('./PersistenceService');

// Load permissions from persistent storage on startup
let permissions = PersistenceService.loadPermissions();
console.log(`[PermissionService] Loaded ${permissions.length} permissions from persistent storage`);

// Helper to save permissions after each modification
const savePermissions = () => {
    PersistenceService.savePermissions(permissions);
};

// get all permissions for a file
const getPermissionsByFileId = (fileId) => {
    return permissions.filter(p => p.fileId === fileId);
};

// get all permissions for a user (files shared with them)
const getPermissionsByUserId = (userId) => {
    return permissions.filter(p => p.userId === userId);
};

// get permission by id
const getPermissionById = (permissionId) => {
    return permissions.find(p => p.id === permissionId) || null;
};

// check if user already has permission on file
const hasExistingPermission = (fileId, userId) => {
    return permissions.some(p => p.fileId === fileId && p.userId === userId);
};

// create new permission
const createPermission = ({ fileId, userId, permission }) => {
    const newPermission = {
        id: uuidv4(),
        fileId,
        userId,
        permission // 'read' or 'write'
    };
    permissions.push(newPermission);
    savePermissions(); // Persist to storage
    return newPermission;
};

// update permission
const updatePermission = (permissionId, { permission }) => {
    const perm = permissions.find(p => p.id === permissionId);
    if (!perm) return null;
    if (permission) perm.permission = permission;
    savePermissions(); // Persist to storage
    return perm;
};

// delete permission
const deletePermission = (permissionId) => {
    const index = permissions.findIndex(p => p.id === permissionId);
    if (index === -1) return false;
    permissions.splice(index, 1);
    savePermissions(); // Persist to storage
    return true;
};

// delete all permissions for a file (when file is deleted)
const deletePermissionsByFileId = (fileId) => {
    const before = permissions.length;
    permissions = permissions.filter(p => p.fileId !== fileId);
    savePermissions(); // Persist to storage
    return before - permissions.length; // returns count of deleted
};

// check if user has any permission on file
const userHasPermission = (fileId, userId) => {
    return permissions.some(p => p.fileId === fileId && p.userId === userId);
};

// check if user has write permission on file
const userHasWritePermission = (fileId, userId) => {
    const perm = permissions.find(p => p.fileId === fileId && p.userId === userId);
    return perm && perm.permission === 'write';
};

// get user's specific permission for a file (returns the permission object or null)
const getUserPermissionForFile = (fileId, userId) => {
    return permissions.find(p => p.fileId === fileId && p.userId === userId) || null;
};

// reset storage (for tests)
const resetStorage = () => {
    permissions = [];
};

module.exports = {
    getPermissionsByFileId,
    getPermissionsByUserId,
    getPermissionById,
    hasExistingPermission,
    createPermission,
    updatePermission,
    deletePermission,
    deletePermissionsByFileId,
    userHasPermission,
    userHasWritePermission,
    getUserPermissionForFile,
    resetStorage
};
