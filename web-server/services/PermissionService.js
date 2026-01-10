// permission service - yuval
// manages file sharing permissions (in-memory storage)

const { v4: uuidv4 } = require('uuid');

// in-memory storage
let permissions = [];

// get all permissions for a file
const getPermissionsByFileId = (fileId) => {
    return permissions.filter(p => p.fileId === fileId);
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
    return newPermission;
};

// update permission
const updatePermission = (permissionId, { permission }) => {
    const perm = permissions.find(p => p.id === permissionId);
    if (!perm) return null;
    if (permission) perm.permission = permission;
    return perm;
};

// delete permission
const deletePermission = (permissionId) => {
    const index = permissions.findIndex(p => p.id === permissionId);
    if (index === -1) return false;
    permissions.splice(index, 1);
    return true;
};

// reset storage (for tests)
const resetStorage = () => {
    permissions = [];
};

module.exports = {
    getPermissionsByFileId,
    getPermissionById,
    hasExistingPermission,
    createPermission,
    updatePermission,
    deletePermission,
    resetStorage
};
