// ============================================================
// FILE TESTS - Dolev
// ============================================================
// Test file CRUD operations: list, create, get, update, delete
// Run with: npm test
// ============================================================

const request = require('supertest');
const app = require('../app');
const FileService = require('../services/FileService');

beforeEach(() => {
    FileService.resetStorage();
});

describe('GET /api/files', () => {
    // TODO: Add tests for listing files
});

describe('POST /api/files', () => {
    // TODO: Add tests for creating files
});

describe('GET /api/files/:id', () => {
    // TODO: Add tests for getting a single file
});

// ============================================================
// FILE TESTS - Yuval (File Modification)
// ============================================================

// mock FileService for PATCH/DELETE tests
jest.mock('../services/FileService', () => {
    let files = [];
    return {
        getAllFiles: jest.fn(() => files),
        getFileById: jest.fn(async (id) => files.find(f => f.id === id) || null),
        createFile: jest.fn(async (data) => {
            const file = { id: `test-${Date.now()}`, name: data.name, type: data.type || 'file', parentId: data.parentId || null };
            files.push(file);
            return file;
        }),
        updateFile: jest.fn(async (id, data) => {
            const file = files.find(f => f.id === id);
            if (!file) return null;
            if (data.name) file.name = data.name;
            if (data.parentId !== undefined) file.parentId = data.parentId;
            return file;
        }),
        deleteFile: jest.fn(async (id) => {
            const index = files.findIndex(f => f.id === id);
            if (index === -1) return false;
            files.splice(index, 1);
            return true;
        }),
        searchFiles: jest.fn(async () => []),
        resetStorage: () => { files = []; }
    };
});

describe('PATCH /api/files/:id', () => {
    test('returns 404 if file not found', async () => {
        const res = await request(app).patch('/api/files/nonexistent').send({ name: 'new' });
        expect(res.status).toBe(404);
    });

    test('returns 400 if no update data provided', async () => {
        const file = await FileService.createFile({ name: 'test.txt' });
        const res = await request(app).patch(`/api/files/${file.id}`).send({});
        expect(res.status).toBe(400);
    });

    test('returns 204 on successful update', async () => {
        const file = await FileService.createFile({ name: 'old.txt' });
        const res = await request(app).patch(`/api/files/${file.id}`).send({ name: 'new.txt' });
        expect(res.status).toBe(204);
    });

    test('can move file to different folder', async () => {
        const folder = await FileService.createFile({ name: 'folder', type: 'folder' });
        const file = await FileService.createFile({ name: 'file.txt' });
        const res = await request(app).patch(`/api/files/${file.id}`).send({ parentId: folder.id });
        expect(res.status).toBe(204);
    });
});

describe('DELETE /api/files/:id', () => {
    test('returns 404 if file not found', async () => {
        const res = await request(app).delete('/api/files/nonexistent');
        expect(res.status).toBe(404);
    });

    test('returns 204 on successful delete', async () => {
        const file = await FileService.createFile({ name: 'todelete.txt' });
        const res = await request(app).delete(`/api/files/${file.id}`);
        expect(res.status).toBe(204);
    });

    test('calls deleteFile with correct id', async () => {
        const file = await FileService.createFile({ name: 'todelete.txt' });
        await request(app).delete(`/api/files/${file.id}`);
        expect(FileService.deleteFile).toHaveBeenCalledWith(file.id);
    });
});

// ============================================================
// FILE SEARCH TESTS - Omri
// ============================================================

describe('GET /api/search/:query', () => {
    // TODO: Add tests for searching files
});

// ============================================================
// FILE PERMISSION TESTS - Omri
// ============================================================

describe('GET /api/files/:id/permissions', () => {
    // TODO: Add tests for getting permissions
});

describe('POST /api/files/:id/permissions', () => {
    // TODO: Add tests for creating permissions
});

describe('PATCH /api/files/:id/permissions/:pId', () => {
    // TODO: Add tests for updating permissions
});

describe('DELETE /api/files/:id/permissions/:pId', () => {
    // TODO: Add tests for deleting permissions
});
