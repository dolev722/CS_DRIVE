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
    
    it('should list all root files for the user and return proper JSON format', async () => {
        const userId = 'user-123';        
        await FileService.createFile({ name: 'root_file.txt', type: 'file', ownerId: userId, parentId: null });
        await FileService.createFile({ name: 'my_folder', type: 'folder', ownerId: userId, parentId: null });        
        await FileService.createFile({ name: 'other.txt', type: 'file', ownerId: 'other-user', parentId: null });        
        await FileService.createFile({ name: 'nested.txt', type: 'file', ownerId: userId, parentId: 'some-folder-id' });
        const res = await request(app)
            .get('/api/files')
            .set('X-User-Id', userId);         
        expect(res.status).toBe(200);
        expect(res.header['content-type']).toContain('application/json');
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBe(2); // רק root_file.txt ו-my_folder ששייכים למשתמש ב-Root
        const names = res.body.map(f => f.name);
        expect(names).toContain('root_file.txt');
        expect(names).toContain('my_folder');
        expect(names).not.toContain('nested.txt');
    });
    it('should return 200 and an empty array for a user with no files', async () => {
        const newUser = 'new-user-999'; 
        await FileService.createFile({ name: 'someone_else_file.txt', ownerId: 'other-user', parentId: null });
        const res = await request(app)
            .get('/api/files')
            .set('X-User-Id', newUser);
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBe(0);
    });
    it('should return 400 if X-User-Id header is missing', async () => {
        const res = await request(app).get('/api/files'); 
        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('error');
    });
});

describe('POST /api/files', () => {
    
    it('should create a new file and return 201 with Location header and empty body', async () => {
        const filePayload = {
            name: 'my_report.txt',
            type: 'file',
            content: 'This is the content that goes to C++'
        };
        const res = await request(app)
            .post('/api/files')
            .set('X-User-Id', 'user-uuid-123')
            .send(filePayload);
        expect(res.status).toBe(201); 
        expect(res.header['location']).toBeDefined();
        expect(res.header['location']).toContain('/api/files/');        
        expect(res.body).toEqual({});
    });

    it('should return 400 and "Name is required" when name is missing', async () => {
        const res = await request(app)
            .post('/api/files')
            .set('X-User-Id', 'user-123')
            .send({ type: 'file', content: 'some content' });
        expect(res.status).toBe(400);
        expect(res.body.error).toBe('Name is required');
    });
    it('should create a folder successfully and return 201', async () => {
        const folderPayload = {
            name: 'Documents',
            type: 'folder',
            parentId: null
        };
        const res = await request(app)
            .post('/api/files')
            .set('X-User-Id', 'user-123')
            .send(folderPayload);
        expect(res.status).toBe(201);
        expect(res.header['location']).toBeDefined();
    });
    it('should return 500 if the C++ storage server is unreachable', async () => {
        // הדמיית שגיאה ב-Service שנובעת מה-TCPClient
        const spy = jest.spyOn(FileService, 'createFile').mockImplementationOnce(() => {
            throw new Error("Connection refused");
        });      
        const res = await request(app)
            .post('/api/files')
            .set('X-User-Id', 'user-123')
            .send({ name: 'broken_connection.txt', type: 'file', content: 'hello' });
            
        expect(res.status).toBe(500);
        expect(res.body).toHaveProperty('error');
        spy.mockRestore(); 
    });
    it('should return 400 if X-User-Id header is missing', async () => {
        const res = await request(app)
            .post('/api/files')
            .send({ name: 'no_header.txt', type: 'file' });
            
        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/header is required/i);
    });
});

describe('GET /api/files/:id', () => {
    it('should return 200 and JSON object with metadata and content', async () => {
        const createRes = await request(app)
            .post('/api/files')
            .set('X-User-Id', 'dolev_user')
            .send({ name: 'success.txt', content: 'TDD is working!', type: 'file' });
        const fileId = createRes.header['location'].split('/').pop();
        const res = await request(app)
            .get(`/api/files/${fileId}`)
            .set('X-User-Id', 'dolev_user');
        expect(res.status).toBe(200);
        expect(res.header['content-type']).toContain('application/json'); 
        expect(res.body.name).toBe('success.txt');
        expect(res.body.id).toBe(fileId);
        expect(res.body.content).toMatch(/TDD is working!/); 
    });

    it('should return 200 and metadata for a folder (as per requirement 68)', async () => {
        const createRes = await request(app)
            .post('/api/files')
            .set('X-User-Id', 'dolev_user')
            .send({ name: 'MyFolder', type: 'folder' });
        const folderId = createRes.header['location'].split('/').pop();
        const res = await request(app)
            .get(`/api/files/${folderId}`)
            .set('X-User-Id', 'dolev_user');
        expect(res.status).toBe(200);  
        expect(res.body.type).toBe('folder');
    });

    it('should return 404 if the file ID does not exist', async () => {
        const res = await request(app)
            .get('/api/files/non-existent-id')
            .set('X-User-Id', 'dolev_user');
        expect(res.status).toBe(404);
        expect(res.body).toHaveProperty('error'); // חזרה כ-JSON [cite: 79, 259]
    });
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
