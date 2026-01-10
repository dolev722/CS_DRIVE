// user tests - yuval
// run with: npm test
// tests user registration (POST) and profile retrieval (GET)

const request = require('supertest');
const app = require('../app');

// mock UserService so tests don't affect real storage
jest.mock('../services/UserService', () => {
    let users = [];
    
    const validateEmail = (email) => {
        const pattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return pattern.test(email);
    };
    
    return {
        getUserById: jest.fn((id) => users.find(u => u.id === id) || null),
        getUserByEmail: jest.fn((email) => users.find(u => u.email?.toLowerCase() === email?.toLowerCase()) || null),
        createUser: jest.fn((data) => {
            const user = {
                id: `test-id-${Date.now()}-${Math.random()}`,
                email: data.email.trim().toLowerCase(),
                password: data.password,
                name: data.name || null,
                picture: data.picture || null
            };
            users.push(user);
            return user;
        }),
        isEmailTaken: jest.fn((email) => users.some(u => u.email.toLowerCase() === email.toLowerCase())),
        isValidEmail: jest.fn(validateEmail),
        _resetForTests: () => { users = []; },
        _addUser: (user) => { users.push(user); }
    };
});

const UserService = require('../services/UserService');

// test user for authenticated requests
const TEST_USER = { id: 'auth-user-123', email: 'auth@test.com', name: 'Auth User' };

beforeEach(() => {
    UserService._resetForTests();
    UserService._addUser(TEST_USER);
    jest.clearAllMocks();
});

describe('POST /api/users', () => {
    test('returns 400 if email missing', async () => {
        const res = await request(app).post('/api/users').send({ password: 'pass123', name: 'Test' });
        expect(res.status).toBe(400);
    });

    test('returns 400 if password missing', async () => {
        const res = await request(app).post('/api/users').send({ email: 'test@test.com', name: 'Test' });
        expect(res.status).toBe(400);
    });

    test('returns 400 if email format invalid', async () => {
        const res = await request(app).post('/api/users').send({ 
            email: 'not-an-email', 
            password: 'pass123',
            name: 'Test User'
        });
        expect(res.status).toBe(400);
        expect(res.body.error).toBeDefined();
    });

    test('returns 201 with location header on success', async () => {
        const res = await request(app).post('/api/users').send({ 
            email: 'test@example.com', 
            password: 'pass123',
            name: 'Test User'
        });
        expect(res.status).toBe(201);
        expect(res.headers.location).toMatch(/^\/api\/users\/.+/);
    });

    test('returns 400 if email already taken', async () => {
        await request(app).post('/api/users').send({ email: 'taken@test.com', password: 'pass', name: 'First' });
        const res = await request(app).post('/api/users').send({ email: 'taken@test.com', password: 'pass2', name: 'Second' });
        expect(res.status).toBe(400);
        expect(res.body.error).toBeDefined();
    });

    test('rejects empty email string', async () => {
        const res = await request(app).post('/api/users').send({ 
            email: '', 
            password: 'pass123'
        });
        expect(res.status).toBe(400);
    });

    test('rejects empty password string', async () => {
        const res = await request(app).post('/api/users').send({ 
            email: 'test@test.com', 
            password: ''
        });
        expect(res.status).toBe(400);
    });

    test('accepts user with only email and password', async () => {
        const res = await request(app).post('/api/users').send({ 
            email: 'minimal@test.com', 
            password: 'pass123'
        });
        expect(res.status).toBe(201);
        
        const userId = res.headers.location.split('/').pop();
        const getRes = await request(app)
            .get(`/api/users/${userId}`)
            .set('X-User-Id', TEST_USER.id);
        expect(getRes.body.name).toBeNull();
        expect(getRes.body.picture).toBeNull();
    });

    test('stores name and picture when provided', async () => {
        const res = await request(app).post('/api/users').send({ 
            email: 'full@test.com', 
            password: 'pass123',
            name: 'Full User',
            picture: 'http://example.com/pic.jpg'
        });
        expect(res.status).toBe(201);
        
        const userId = res.headers.location.split('/').pop();
        const getRes = await request(app)
            .get(`/api/users/${userId}`)
            .set('X-User-Id', TEST_USER.id);
        expect(getRes.body.name).toBe('Full User');
        expect(getRes.body.picture).toBe('http://example.com/pic.jpg');
    });

    test('email comparison is case-insensitive', async () => {
        await request(app).post('/api/users').send({ 
            email: 'Test@Example.COM', 
            password: 'pass1'
        });
        
        const res = await request(app).post('/api/users').send({ 
            email: 'test@example.com', 
            password: 'pass2'
        });
        expect(res.status).toBe(400);
        expect(res.body.error).toContain('already taken');
    });

    test('does not return password in any response', async () => {
        const res = await request(app).post('/api/users').send({ 
            email: 'secure@test.com', 
            password: 'secretpassword123',
            name: 'Secure User'
        });
        
        expect(res.text).not.toContain('secretpassword123');
        
        const userId = res.headers.location.split('/').pop();
        const getRes = await request(app)
            .get(`/api/users/${userId}`)
            .set('X-User-Id', TEST_USER.id);
        expect(getRes.body.password).toBeUndefined();
        expect(JSON.stringify(getRes.body)).not.toContain('secretpassword123');
    });

    test('rejects malformed email formats', async () => {
        const badEmails = ['test@', '@test.com', 'test@@test.com', 'test.com'];
        
        for (const email of badEmails) {
            const res = await request(app).post('/api/users').send({ 
                email, 
                password: 'pass123'
            });
            expect(res.status).toBe(400);
        }
    });

    test('handles special characters in name', async () => {
        const res = await request(app).post('/api/users').send({ 
            email: 'special@test.com', 
            password: 'pass123',
            name: "O'Brien-Smith 李明"
        });
        expect(res.status).toBe(201);
    });
});

describe('GET /api/users/:id', () => {
    test('returns 400 if X-User-Id header missing', async () => {
        const res = await request(app).get('/api/users/some-id');
        expect(res.status).toBe(400);
    });

    test('returns 401 if X-User-Id is invalid', async () => {
        const res = await request(app)
            .get('/api/users/some-id')
            .set('X-User-Id', 'invalid-user');
        expect(res.status).toBe(401);
    });

    test('returns 404 for non-existent user', async () => {
        const res = await request(app)
            .get('/api/users/fake-id')
            .set('X-User-Id', TEST_USER.id);
        expect(res.status).toBe(404);
        expect(res.body.error).toBeDefined();
    });

    test('returns user data without password', async () => {
        const createRes = await request(app).post('/api/users').send({ 
            email: 'getme@test.com', 
            password: 'secret',
            name: 'Get Me'
        });
        const userId = createRes.headers.location.split('/').pop();
        
        const res = await request(app)
            .get(`/api/users/${userId}`)
            .set('X-User-Id', TEST_USER.id);
        expect(res.status).toBe(200);
        expect(res.body.id).toBe(userId);
        expect(res.body.email).toBe('getme@test.com');
        expect(res.body.name).toBe('Get Me');
        expect(res.body.password).toBeUndefined();
    });
});
