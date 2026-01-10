// file tests - dolev/yuval
// test file CRUD operations
// run with: npm test -- files.test.js

const request = require('supertest');

// mock UserService before importing app (for auth middleware)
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
                id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, 
                name: data.name, 
                type: data.type || 'file', 
                parentId: data.parentId || null,
                ownerId: data.ownerId || null,
                content: data.content || ''
            };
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
        resetStorage: jest.fn(() => { files = []; })
    };
});

const app = require('../app');
const FileService = require('../services/FileService');
const UserService = require('../services/UserService');

// test user that exists in mock
const TEST_USER = { id: 'test-user-123', email: 'test@test.com', name: 'Test User' };

beforeEach(() => {
    FileService.resetStorage();
    UserService._resetForTests();
    UserService._addUser(TEST_USER);
    jest.clearAllMocks();
});

// ============================================================
// Dolev - File CRUD
// ============================================================

describe('GET /api/files', () => {
    
    it('should list all root files for the user and return proper JSON format', async () => {
        await FileService.createFile({ name: 'root_file.txt', type: 'file', ownerId: TEST_USER.id, parentId: null });
        await FileService.createFile({ name: 'my_folder', type: 'folder', ownerId: TEST_USER.id, parentId: null });        
        await FileService.createFile({ name: 'other.txt', type: 'file', ownerId: 'other-user', parentId: null });        
        await FileService.createFile({ name: 'nested.txt', type: 'file', ownerId: TEST_USER.id, parentId: 'some-folder-id' });
        const res = await request(app)
            .get('/api/files')
            .set('X-User-Id', TEST_USER.id);         
        expect(res.status).toBe(200);
        expect(res.header['content-type']).toContain('application/json');
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBe(2);
        const names = res.body.map(f => f.name);
        expect(names).toContain('root_file.txt');
        expect(names).toContain('my_folder');
        expect(names).not.toContain('nested.txt');
    });

    it('should return 200 and an empty array for a user with no files', async () => {
        await FileService.createFile({ name: 'someone_else_file.txt', ownerId: 'other-user', parentId: null });
        const res = await request(app)
            .get('/api/files')
            .set('X-User-Id', TEST_USER.id);
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBe(0);
    });

    it('should return 400 if X-User-Id header is missing', async () => {
        const res = await request(app).get('/api/files'); 
        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('error');
    });
    
    it('should return 401 if X-User-Id is invalid', async () => {
        const res = await request(app)
            .get('/api/files')
            .set('X-User-Id', 'nonexistent-user');
        expect(res.status).toBe(401);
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
            .set('X-User-Id', TEST_USER.id)
            .send(filePayload);
        expect(res.status).toBe(201); 
        expect(res.header['location']).toBeDefined();
        expect(res.header['location']).toContain('/api/files/');        
        expect(res.body).toEqual({});
    });

    it('should return 400 and "Name is required" when name is missing', async () => {
        const res = await request(app)
            .post('/api/files')
            .set('X-User-Id', TEST_USER.id)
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
            .set('X-User-Id', TEST_USER.id)
            .send(folderPayload);
        expect(res.status).toBe(201);
        expect(res.header['location']).toBeDefined();
    });

    it('should return 500 if the C++ storage server is unreachable', async () => {
        FileService.createFile.mockImplementationOnce(() => {
            throw new Error("Connection refused");
        });      
        const res = await request(app)
            .post('/api/files')
            .set('X-User-Id', TEST_USER.id)
            .send({ name: 'broken_connection.txt', type: 'file', content: 'hello' });
            
        expect(res.status).toBe(500);
        expect(res.body).toHaveProperty('error');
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
        const file = await FileService.createFile({ 
            name: 'success.txt', 
            content: 'TDD is working!', 
            type: 'file',
            ownerId: TEST_USER.id
        });
        const res = await request(app)
            .get(`/api/files/${file.id}`)
            .set('X-User-Id', TEST_USER.id);
        expect(res.status).toBe(200);
        expect(res.header['content-type']).toContain('application/json'); 
        expect(res.body.name).toBe('success.txt');
        expect(res.body.id).toBe(file.id);
    });

    it('should return 200 and metadata for a folder', async () => {
        const folder = await FileService.createFile({ 
            name: 'MyFolder', 
            type: 'folder',
            ownerId: TEST_USER.id
        });
        const res = await request(app)
            .get(`/api/files/${folder.id}`)
            .set('X-User-Id', TEST_USER.id);
        expect(res.status).toBe(200);  
        expect(res.body.type).toBe('folder');
    });

    it('should return 404 if the file ID does not exist', async () => {
        const res = await request(app)
            .get('/api/files/non-existent-id')
            .set('X-User-Id', TEST_USER.id);
        expect(res.status).toBe(404);
        expect(res.body).toHaveProperty('error');
    });
});

// ============================================================
// Yuval - PATCH/DELETE
// ============================================================

describe('PATCH /api/files/:id', () => {
    test('returns 404 if file not found', async () => {
        const res = await request(app)
            .patch('/api/files/nonexistent')
            .set('X-User-Id', TEST_USER.id)
            .send({ name: 'new' });
        expect(res.status).toBe(404);
    });

    test('returns 400 if no update data provided', async () => {
        const file = await FileService.createFile({ name: 'test.txt' });
        const res = await request(app)
            .patch(`/api/files/${file.id}`)
            .set('X-User-Id', TEST_USER.id)
            .send({});
        expect(res.status).toBe(400);
    });

    test('returns 204 on successful update', async () => {
        const file = await FileService.createFile({ name: 'old.txt' });
        const res = await request(app)
            .patch(`/api/files/${file.id}`)
            .set('X-User-Id', TEST_USER.id)
            .send({ name: 'new.txt' });
        expect(res.status).toBe(204);
    });

    test('can move file to different folder', async () => {
        const folder = await FileService.createFile({ name: 'folder', type: 'folder' });
        const file = await FileService.createFile({ name: 'file.txt' });
        const res = await request(app)
            .patch(`/api/files/${file.id}`)
            .set('X-User-Id', TEST_USER.id)
            .send({ parentId: folder.id });
        expect(res.status).toBe(204);
    });
});

describe('DELETE /api/files/:id', () => {
    test('returns 404 if file not found', async () => {
        const res = await request(app)
            .delete('/api/files/nonexistent')
            .set('X-User-Id', TEST_USER.id);
        expect(res.status).toBe(404);
    });

    test('returns 204 on successful delete', async () => {
        const file = await FileService.createFile({ name: 'todelete.txt' });
        const res = await request(app)
            .delete(`/api/files/${file.id}`)
            .set('X-User-Id', TEST_USER.id);
        expect(res.status).toBe(204);
    });

    test('calls deleteFile with correct id', async () => {
        const file = await FileService.createFile({ name: 'todelete.txt' });
        await request(app)
            .delete(`/api/files/${file.id}`)
            .set('X-User-Id', TEST_USER.id);
        expect(FileService.deleteFile).toHaveBeenCalledWith(file.id);
    });
});

// ============================================================
// Yuval - Search
// ============================================================

describe('GET /api/search/:query', () => {
    
    test('returns 200 with matching files by name', async () => {
        // create files - only user's files should be returned
        await FileService.createFile({ name: 'report.txt', ownerId: TEST_USER.id });
        await FileService.createFile({ name: 'notes.txt', ownerId: TEST_USER.id });
        await FileService.createFile({ name: 'other-report.txt', ownerId: 'other-user' });
        
        // mock searchFiles to return files matching query
        FileService.searchFiles.mockResolvedValueOnce([
            { id: 'f1', name: 'report.txt', ownerId: TEST_USER.id },
            { id: 'f2', name: 'other-report.txt', ownerId: 'other-user' }
        ]);
        
        const res = await request(app)
            .get('/api/search/report')
            .set('X-User-Id', TEST_USER.id);
        
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    test('returns 200 with empty array when no matches', async () => {
        FileService.searchFiles.mockResolvedValueOnce([]);
        
        const res = await request(app)
            .get('/api/search/xyz')
            .set('X-User-Id', TEST_USER.id);
        
        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });

    test('returns 400 if X-User-Id header missing', async () => {
        const res = await request(app).get('/api/search/test');
        expect(res.status).toBe(400);
    });

    test('returns 401 if user not found', async () => {
        const res = await request(app)
            .get('/api/search/test')
            .set('X-User-Id', 'nonexistent');
        expect(res.status).toBe(401);
    });

    test('calls FileService.searchFiles with query', async () => {
        FileService.searchFiles.mockResolvedValueOnce([]);
        
        await request(app)
            .get('/api/search/myquery')
            .set('X-User-Id', TEST_USER.id);
        
        expect(FileService.searchFiles).toHaveBeenCalledWith('myquery');
    });

    test('filters results to only accessible files (owned + shared)', async () => {
        // searchFiles returns all matches, controller should filter
        FileService.searchFiles.mockResolvedValueOnce([
            { id: 'owned-file', name: 'report.txt', ownerId: TEST_USER.id },
            { id: 'other-file', name: 'report2.txt', ownerId: 'other-user' }
        ]);
        
        const res = await request(app)
            .get('/api/search/report')
            .set('X-User-Id', TEST_USER.id);
        
        expect(res.status).toBe(200);
        // should only include files user owns or has permission to
        // (permission check not mocked, so only owned files)
        expect(res.body.every(f => f.ownerId === TEST_USER.id || f.hasPermission)).toBe(true);
    });

    test('returns 500 if searchFiles throws error', async () => {
        FileService.searchFiles.mockRejectedValueOnce(new Error('TCP connection failed'));
        
        const res = await request(app)
            .get('/api/search/test')
            .set('X-User-Id', TEST_USER.id);
        
        expect(res.status).toBe(500);
        expect(res.body.error).toBeDefined();
    });
});

// Note: Permissions tests moved to permissions.test.js
