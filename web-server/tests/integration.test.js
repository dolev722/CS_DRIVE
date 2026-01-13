// INTEGRATION TESTS
// ============================================================
// Tests full user flow: register -> login -> create file -> get file
// These tests require both servers running
// Run with: npm test -- integration.test.js
// TODO: Expand integration tests when adding search and stuff 
// ============================================================

const request = require('supertest');

// mock FileService before importing app
jest.mock('../services/FileService', () => {
    let files = [];
    return {
        getAllFiles: jest.fn(() => files),
        getFileById: jest.fn(async (id) => files.find(f => f.id === id) || null),
        createFile: jest.fn(async (data) => {
            const file = { 
                id: `file-${Date.now()}`, 
                name: data.name, 
                type: data.type || 'file', 
                parentId: data.parentId || null,
                ownerId: data.ownerId,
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

// mock UserService
jest.mock('../services/UserService', () => {
    let users = [];
    return {
        getUserById: jest.fn((id) => users.find(u => u.id === id) || null),
        getUserByEmail: jest.fn((email) => users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null),
        createUser: jest.fn((data) => {
            const user = {
                id: `user-${Date.now()}`,
                email: data.email.trim().toLowerCase(),
                password: data.password,
                name: data.name || null
            };
            users.push(user);
            return user;
        }),
        isEmailTaken: jest.fn((email) => users.some(u => u.email.toLowerCase() === email.toLowerCase())),
        isValidEmail: jest.fn((email) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)),
        _resetForTests: () => { users = []; }
    };
});

const app = require('../app');
const UserService = require('../services/UserService');
const FileService = require('../services/FileService');

beforeEach(() => {
    UserService._resetForTests();
    FileService.resetStorage();
    jest.clearAllMocks();
});

describe('Full User Flow Integration', () => {
    
    test('register -> login -> list files (empty)', async () => {
        // 1. Register
        const registerRes = await request(app)
            .post('/api/users')
            .send({ email: 'flow@test.com', password: 'secret123', name: 'Flow Test' });
        expect(registerRes.status).toBe(201);
        expect(registerRes.header['location']).toContain('/api/users/');
        
        // Extract user id from location header
        const userId = registerRes.header['location'].split('/').pop();
        
        // 2. Login
        const loginRes = await request(app)
            .post('/api/tokens')
            .send({ email: 'flow@test.com', password: 'secret123' });
        expect(loginRes.status).toBe(200);
        expect(loginRes.body.token).toBeDefined();
        
        // 3. List files (should be empty) - use legacy X-User-Id for backward compat
        const filesRes = await request(app)
            .get('/api/files')
            .set('X-User-Id', userId);
        expect(filesRes.status).toBe(200);
        expect(filesRes.body).toEqual([]);
    });

    test('register -> login -> create file -> get file', async () => {
        // 1. Register
        const registerRes = await request(app)
            .post('/api/users')
            .send({ email: 'fileflow@test.com', password: 'pass', name: 'File User' });
        expect(registerRes.status).toBe(201);
        const userId = registerRes.header['location'].split('/').pop();
        
        // 2. Login
        const loginRes = await request(app)
            .post('/api/tokens')
            .send({ email: 'fileflow@test.com', password: 'pass' });
        expect(loginRes.status).toBe(200);
        
        // 3. Create file
        const createRes = await request(app)
            .post('/api/files')
            .set('X-User-Id', userId)
            .send({ name: 'myfile.txt', type: 'file', content: 'Hello World' });
        expect(createRes.status).toBe(201);
        expect(createRes.header['location']).toContain('/api/files/');
        
        const fileId = createRes.header['location'].split('/').pop();
        
        // 4. Get file
        const getRes = await request(app)
            .get(`/api/files/${fileId}`)
            .set('X-User-Id', userId);
        expect(getRes.status).toBe(200);
        expect(getRes.body.name).toBe('myfile.txt');
    });

    test('register -> login -> create folder -> create file in folder', async () => {
        // 1. Register & Login
        const registerRes = await request(app).post('/api/users')
            .send({ email: 'folder@test.com', password: 'pass' });
        const userId = registerRes.header['location'].split('/').pop();
        const loginRes = await request(app).post('/api/tokens')
            .send({ email: 'folder@test.com', password: 'pass' });
        expect(loginRes.body.token).toBeDefined();
        
        // 2. Create folder
        const folderRes = await request(app)
            .post('/api/files')
            .set('X-User-Id', userId)
            .send({ name: 'Documents', type: 'folder' });
        expect(folderRes.status).toBe(201);
        const folderId = folderRes.header['location'].split('/').pop();
        
        // 3. Create file in folder
        const fileRes = await request(app)
            .post('/api/files')
            .set('X-User-Id', userId)
            .send({ name: 'doc.txt', type: 'file', parentId: folderId });
        expect(fileRes.status).toBe(201);
        
        // 4. List root files - should only see folder
        const listRes = await request(app)
            .get('/api/files')
            .set('X-User-Id', userId);
        expect(listRes.status).toBe(200);
        expect(listRes.body.length).toBe(1);
        expect(listRes.body[0].name).toBe('Documents');
    });

    test('login with wrong password fails', async () => {
        // Register
        await request(app).post('/api/users')
            .send({ email: 'wrongpass@test.com', password: 'correct' });
        
        // Login with wrong password
        const loginRes = await request(app)
            .post('/api/tokens')
            .send({ email: 'wrongpass@test.com', password: 'wrong' });
        expect(loginRes.status).toBe(401);
    });

    test('file operations without X-User-Id fail', async () => {
        const res = await request(app).get('/api/files');
        expect(res.status).toBe(401);
        expect(res.body.error).toMatch(/header|authorization/i);
    });

    test('cannot access other user files', async () => {
        // User 1 creates a file
        const register1 = await request(app).post('/api/users').send({ email: 'user1@test.com', password: 'pass' });
        const userId1 = register1.header['location'].split('/').pop();
        const login1 = await request(app).post('/api/tokens').send({ email: 'user1@test.com', password: 'pass' });
        expect(login1.body.token).toBeDefined();
        
        const createRes = await request(app)
            .post('/api/files')
            .set('X-User-Id', userId1)
            .send({ name: 'private.txt', type: 'file' });
        const fileId = createRes.header['location'].split('/').pop();
        
        // User 2 tries to access it
        const register2 = await request(app).post('/api/users').send({ email: 'user2@test.com', password: 'pass' });
        const userId2 = register2.header['location'].split('/').pop();
        const login2 = await request(app).post('/api/tokens').send({ email: 'user2@test.com', password: 'pass' });
        expect(login2.body.token).toBeDefined();
        
        const getRes = await request(app)
            .get(`/api/files/${fileId}`)
            .set('X-User-Id', userId2);
        expect(getRes.status).toBe(403);
    });

    test('register -> create file -> search finds file', async () => {
        // 1. Register & Login
        const registerRes = await request(app).post('/api/users')
            .send({ email: 'search@test.com', password: 'pass' });
        const userId = registerRes.header['location'].split('/').pop();
        const loginRes = await request(app).post('/api/tokens')
            .send({ email: 'search@test.com', password: 'pass' });
        expect(loginRes.body.token).toBeDefined();
        
        // 2. Create a file
        await request(app)
            .post('/api/files')
            .set('X-User-Id', userId)
            .send({ name: 'report.txt', type: 'file', content: 'Hello' });
        
        // 3. Mock searchFiles to return the file
        FileService.searchFiles.mockResolvedValueOnce([
            { id: 'file-1', name: 'report.txt', ownerId: userId }
        ]);
        
        // 4. Search for file
        const searchRes = await request(app)
            .get('/api/search/report')
            .set('X-User-Id', userId);
        expect(searchRes.status).toBe(200);
        expect(searchRes.body.length).toBe(1);
        expect(searchRes.body[0].name).toBe('report.txt');
    });

    test('search only returns files user has access to', async () => {
        // User 1 creates file
        const register1 = await request(app).post('/api/users').send({ email: 'owner@test.com', password: 'pass' });
        const userId1 = register1.header['location'].split('/').pop();
        const login1 = await request(app).post('/api/tokens').send({ email: 'owner@test.com', password: 'pass' });
        expect(login1.body.token).toBeDefined();
        
        // User 2 searches
        const register2 = await request(app).post('/api/users').send({ email: 'searcher@test.com', password: 'pass' });
        const userId2 = register2.header['location'].split('/').pop();
        const login2 = await request(app).post('/api/tokens').send({ email: 'searcher@test.com', password: 'pass' });
        expect(login2.body.token).toBeDefined();
        
        // searchFiles returns file owned by user1
        FileService.searchFiles.mockResolvedValueOnce([
            { id: 'file-1', name: 'report.txt', ownerId: userId1 }
        ]);
        
        // User 2 searches - should not see user1's file (no permission)
        const searchRes = await request(app)
            .get('/api/search/report')
            .set('X-User-Id', userId2);
        expect(searchRes.status).toBe(200);
        expect(searchRes.body.length).toBe(0); // filtered out
    });
});
