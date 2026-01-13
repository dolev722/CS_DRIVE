// token tests - yuval (taking over from omri)
// test user login
// run with: npm test

const request = require('supertest');
const app = require('../app');

// mock UserService for isolated testing
jest.mock('../services/UserService', () => {
    let users = [];
    return {
        getUserById: jest.fn((id) => users.find(u => u.id === id) || null),
        getUserByEmail: jest.fn((email) => users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null),
        createUser: jest.fn((data) => {
            const user = {
                id: `test-${Date.now()}`,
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

const UserService = require('../services/UserService');

beforeEach(() => {
    UserService._resetForTests();
    jest.clearAllMocks();
});

describe('POST /api/tokens', () => {
    test('returns 400 if email missing', async () => {
        const res = await request(app).post('/api/tokens').send({ password: 'secret' });
        expect(res.status).toBe(400);
        expect(res.body.error).toBeDefined();
    });

    test('returns 400 if password missing', async () => {
        const res = await request(app).post('/api/tokens').send({ email: 'test@test.com' });
        expect(res.status).toBe(400);
        expect(res.body.error).toBeDefined();
    });

    test('returns 404 if user not found', async () => {
        const res = await request(app).post('/api/tokens').send({ 
            email: 'notexist@test.com', 
            password: 'secret' 
        });
        expect(res.status).toBe(404);
        expect(res.body.error).toBeDefined();
    });

    test('returns 401 if password incorrect', async () => {
        // create user first
        UserService.createUser({ email: 'user@test.com', password: 'correctpass' });
        
        const res = await request(app).post('/api/tokens').send({ 
            email: 'user@test.com', 
            password: 'wrongpass' 
        });
        expect(res.status).toBe(401);
        expect(res.body.error).toBeDefined();
    });

    test('returns 200 with JWT token on successful login', async () => {
        // create user first
        const user = UserService.createUser({ email: 'valid@test.com', password: 'secret123', name: 'Valid User' });
        
        const res = await request(app).post('/api/tokens').send({ 
            email: 'valid@test.com', 
            password: 'secret123' 
        });
        expect(res.status).toBe(200);
        expect(res.body.token).toBeDefined();
        expect(typeof res.body.token).toBe('string');
        
        // verify we can decode the JWT and it contains user info
        const jwt = require('jsonwebtoken');
        const JWT_SECRET = process.env.JWT_SECRET || 'cs-drive-dev-secret';
        const payload = jwt.verify(res.body.token, JWT_SECRET);
        expect(payload.id).toBe(user.id);
        expect(payload.email).toBe(user.email);
        expect(payload.name).toBe(user.name);
    });

    test('login is case-insensitive for email', async () => {
        UserService.createUser({ email: 'User@Test.COM', password: 'pass', name: 'Test' });
        
        const res = await request(app).post('/api/tokens').send({ 
            email: 'user@test.com', 
            password: 'pass' 
        });
        expect(res.status).toBe(200);
        expect(res.body.token).toBeDefined();
    });

    test('JWT does not contain password', async () => {
        UserService.createUser({ email: 'secure@test.com', password: 'supersecret', name: 'Secure' });
        
        const res = await request(app).post('/api/tokens').send({ 
            email: 'secure@test.com', 
            password: 'supersecret' 
        });
        expect(res.body.password).toBeUndefined();
        
        // also verify password not in JWT payload
        const jwt = require('jsonwebtoken');
        const JWT_SECRET = process.env.JWT_SECRET || 'cs-drive-dev-secret';
        const payload = jwt.verify(res.body.token, JWT_SECRET);
        expect(payload.password).toBeUndefined();
        expect(JSON.stringify(res.body)).not.toContain('supersecret');
    });
});
