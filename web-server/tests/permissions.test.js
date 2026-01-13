// permissions tests - yuval
// test file sharing/permissions CRUD
// run with: npm test -- permissions.test.js

const request = require('supertest');

// mock UserService before importing app
jest.mock('../services/UserService', () => {
    let users = [];
    return {
        getUserById: jest.fn((id) => users.find(u => u.id === id) || null),
        getUserByEmail: jest.fn((email) => users.find(u => u.email?.toLowerCase() === email?.toLowerCase()) || null),
        createUser: jest.fn((data) => {
            const user = { id: data.id || `user-${Date.now()}`, email: data.email, name: data.name };
            users.push(user);
            return user;
        }),
        isEmailTaken: jest.fn(() => false),
        isValidEmail: jest.fn(() => true),
        _resetForTests: () => { users = []; },
        _addUser: (user) => { users.push(user); }
    };
});

// mock FileService before importing app
jest.mock('../services/FileService', () => {
    let files = [];
    return {
        getAllFiles: jest.fn(() => files),
        getFileById: jest.fn(async (id) => files.find(f => f.id === id) || null),
        createFile: jest.fn(async (data) => {
            const file = { 
                id: data.id || `file-${Date.now()}`, 
                name: data.name, 
                type: data.type || 'file', 
                parentId: data.parentId || null,
                ownerId: data.ownerId || null
            };
            files.push(file);
            return file;
        }),
        resetStorage: jest.fn(() => { files = []; }),
        _addFile: (file) => { files.push(file); }
    };
});

// mock PermissionService
jest.mock('../services/PermissionService', () => {
    let permissions = [];
    return {
        getPermissionsByFileId: jest.fn((fileId) => permissions.filter(p => p.fileId === fileId)),
        getPermissionById: jest.fn((id) => permissions.find(p => p.id === id) || null),
        hasExistingPermission: jest.fn((fileId, userId) => permissions.some(p => p.fileId === fileId && p.userId === userId)),
        createPermission: jest.fn((data) => {
            const perm = { id: `perm-${Date.now()}`, ...data };
            permissions.push(perm);
            return perm;
        }),
        updatePermission: jest.fn((id, data) => {
            const perm = permissions.find(p => p.id === id);
            if (!perm) return null;
            if (data.permission) perm.permission = data.permission;
            return perm;
        }),
        deletePermission: jest.fn((id) => {
            const index = permissions.findIndex(p => p.id === id);
            if (index === -1) return false;
            permissions.splice(index, 1);
            return true;
        }),
        resetStorage: jest.fn(() => { permissions = []; }),
        _addPermission: (perm) => { permissions.push(perm); }
    };
});

const app = require('../app');
const UserService = require('../services/UserService');
const FileService = require('../services/FileService');
const PermissionService = require('../services/PermissionService');

// test users
const OWNER = { id: 'owner-123', email: 'owner@test.com', name: 'Owner' };
const OTHER_USER = { id: 'other-456', email: 'other@test.com', name: 'Other' };
const SHARED_USER = { id: 'shared-789', email: 'shared@test.com', name: 'Shared' };

// test file
const TEST_FILE = { id: 'file-123', name: 'test.txt', type: 'file', ownerId: OWNER.id };

beforeEach(() => {
    UserService._resetForTests();
    FileService.resetStorage();
    PermissionService.resetStorage();
    
    UserService._addUser(OWNER);
    UserService._addUser(OTHER_USER);
    UserService._addUser(SHARED_USER);
    FileService._addFile(TEST_FILE);
    
    jest.clearAllMocks();
});

// ============================================================
// GET /api/files/:id/permissions
// ============================================================

describe('GET /api/files/:id/permissions', () => {
    
    test('returns 200 with empty array when no permissions exist', async () => {
        const res = await request(app)
            .get(`/api/files/${TEST_FILE.id}/permissions`)
            .set('X-User-Id', OWNER.id);
        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });

    test('returns 200 with permissions list', async () => {
        PermissionService._addPermission({ id: 'perm-1', fileId: TEST_FILE.id, userId: SHARED_USER.id, permission: 'read' });
        
        const res = await request(app)
            .get(`/api/files/${TEST_FILE.id}/permissions`)
            .set('X-User-Id', OWNER.id);
        expect(res.status).toBe(200);
        expect(res.body.length).toBe(1);
        expect(res.body[0].userId).toBe(SHARED_USER.id);
        expect(res.body[0].permission).toBe('read');
    });

    test('returns 403 if not file owner', async () => {
        const res = await request(app)
            .get(`/api/files/${TEST_FILE.id}/permissions`)
            .set('X-User-Id', OTHER_USER.id);
        expect(res.status).toBe(403);
    });

    test('returns 404 if file not found', async () => {
        const res = await request(app)
            .get('/api/files/nonexistent/permissions')
            .set('X-User-Id', OWNER.id);
        expect(res.status).toBe(404);
    });

    test('returns 401 if auth header missing', async () => {
        const res = await request(app)
            .get(`/api/files/${TEST_FILE.id}/permissions`);
        expect(res.status).toBe(401);
    });
});

// ============================================================
// POST /api/files/:id/permissions
// ============================================================

describe('POST /api/files/:id/permissions', () => {
    
    test('returns 201 with Location header on success', async () => {
        const res = await request(app)
            .post(`/api/files/${TEST_FILE.id}/permissions`)
            .set('X-User-Id', OWNER.id)
            .send({ userId: SHARED_USER.id, permission: 'read' });
        expect(res.status).toBe(201);
        expect(res.header['location']).toContain('/api/files/');
        expect(res.header['location']).toContain('/permissions/');
    });

    test('returns 400 if userId missing', async () => {
        const res = await request(app)
            .post(`/api/files/${TEST_FILE.id}/permissions`)
            .set('X-User-Id', OWNER.id)
            .send({ permission: 'read' });
        expect(res.status).toBe(400);
        expect(res.body.error).toContain('userId');
    });

    test('returns 400 if permission missing', async () => {
        const res = await request(app)
            .post(`/api/files/${TEST_FILE.id}/permissions`)
            .set('X-User-Id', OWNER.id)
            .send({ userId: SHARED_USER.id });
        expect(res.status).toBe(400);
        expect(res.body.error).toContain('permission');
    });

    test('returns 400 if permission invalid', async () => {
        const res = await request(app)
            .post(`/api/files/${TEST_FILE.id}/permissions`)
            .set('X-User-Id', OWNER.id)
            .send({ userId: SHARED_USER.id, permission: 'invalid' });
        expect(res.status).toBe(400);
        expect(res.body.error).toContain('read or write');
    });

    test('returns 400 if user already has permission', async () => {
        PermissionService._addPermission({ id: 'perm-1', fileId: TEST_FILE.id, userId: SHARED_USER.id, permission: 'read' });
        
        const res = await request(app)
            .post(`/api/files/${TEST_FILE.id}/permissions`)
            .set('X-User-Id', OWNER.id)
            .send({ userId: SHARED_USER.id, permission: 'write' });
        expect(res.status).toBe(400);
        expect(res.body.error).toContain('already has permission');
    });

    test('returns 403 if not file owner', async () => {
        const res = await request(app)
            .post(`/api/files/${TEST_FILE.id}/permissions`)
            .set('X-User-Id', OTHER_USER.id)
            .send({ userId: SHARED_USER.id, permission: 'read' });
        expect(res.status).toBe(403);
    });

    test('returns 404 if file not found', async () => {
        const res = await request(app)
            .post('/api/files/nonexistent/permissions')
            .set('X-User-Id', OWNER.id)
            .send({ userId: SHARED_USER.id, permission: 'read' });
        expect(res.status).toBe(404);
    });

    test('accepts write permission', async () => {
        const res = await request(app)
            .post(`/api/files/${TEST_FILE.id}/permissions`)
            .set('X-User-Id', OWNER.id)
            .send({ userId: SHARED_USER.id, permission: 'write' });
        expect(res.status).toBe(201);
    });
});

// ============================================================
// PATCH /api/files/:id/permissions/:pId
// ============================================================

describe('PATCH /api/files/:id/permissions/:pId', () => {
    const EXISTING_PERM = { id: 'perm-existing', fileId: TEST_FILE.id, userId: SHARED_USER.id, permission: 'read' };

    beforeEach(() => {
        PermissionService._addPermission(EXISTING_PERM);
    });

    test('returns 204 on successful update', async () => {
        const res = await request(app)
            .patch(`/api/files/${TEST_FILE.id}/permissions/${EXISTING_PERM.id}`)
            .set('X-User-Id', OWNER.id)
            .send({ permission: 'write' });
        expect(res.status).toBe(204);
    });

    test('returns 400 if permission missing', async () => {
        const res = await request(app)
            .patch(`/api/files/${TEST_FILE.id}/permissions/${EXISTING_PERM.id}`)
            .set('X-User-Id', OWNER.id)
            .send({});
        expect(res.status).toBe(400);
    });

    test('returns 400 if permission invalid', async () => {
        const res = await request(app)
            .patch(`/api/files/${TEST_FILE.id}/permissions/${EXISTING_PERM.id}`)
            .set('X-User-Id', OWNER.id)
            .send({ permission: 'invalid' });
        expect(res.status).toBe(400);
    });

    test('returns 403 if not file owner', async () => {
        const res = await request(app)
            .patch(`/api/files/${TEST_FILE.id}/permissions/${EXISTING_PERM.id}`)
            .set('X-User-Id', OTHER_USER.id)
            .send({ permission: 'write' });
        expect(res.status).toBe(403);
    });

    test('returns 404 if file not found', async () => {
        const res = await request(app)
            .patch('/api/files/nonexistent/permissions/perm-1')
            .set('X-User-Id', OWNER.id)
            .send({ permission: 'write' });
        expect(res.status).toBe(404);
    });

    test('returns 404 if permission not found', async () => {
        const res = await request(app)
            .patch(`/api/files/${TEST_FILE.id}/permissions/nonexistent`)
            .set('X-User-Id', OWNER.id)
            .send({ permission: 'write' });
        expect(res.status).toBe(404);
    });
});

// ============================================================
// DELETE /api/files/:id/permissions/:pId
// ============================================================

describe('DELETE /api/files/:id/permissions/:pId', () => {
    const EXISTING_PERM = { id: 'perm-del', fileId: TEST_FILE.id, userId: SHARED_USER.id, permission: 'read' };

    beforeEach(() => {
        PermissionService._addPermission(EXISTING_PERM);
    });

    test('returns 204 on successful delete', async () => {
        const res = await request(app)
            .delete(`/api/files/${TEST_FILE.id}/permissions/${EXISTING_PERM.id}`)
            .set('X-User-Id', OWNER.id);
        expect(res.status).toBe(204);
    });

    test('returns 403 if not file owner', async () => {
        const res = await request(app)
            .delete(`/api/files/${TEST_FILE.id}/permissions/${EXISTING_PERM.id}`)
            .set('X-User-Id', OTHER_USER.id);
        expect(res.status).toBe(403);
    });

    test('returns 404 if file not found', async () => {
        const res = await request(app)
            .delete('/api/files/nonexistent/permissions/perm-1')
            .set('X-User-Id', OWNER.id);
        expect(res.status).toBe(404);
    });

    test('returns 404 if permission not found', async () => {
        const res = await request(app)
            .delete(`/api/files/${TEST_FILE.id}/permissions/nonexistent`)
            .set('X-User-Id', OWNER.id);
        expect(res.status).toBe(404);
    });
});
