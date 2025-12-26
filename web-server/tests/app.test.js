const request = require('supertest');
const app = require('../app');

// ============================================================
// NODE.JS SETUP TESTS
// ============================================================
// These tests verify the server structure is correct.
// All endpoints should return 501 Not Implemented until implemented.
// ============================================================

describe('Express App', () => {
    test('GET / returns 200 with welcome message', async () => {
        const response = await request(app).get('/');
        expect(response.status).toBe(200);
    });
});

describe('Files API endpoints exist', () => {
    test('GET /api/files returns 501', async () => {
        const response = await request(app).get('/api/files');
        expect(response.status).toBe(501);
    });

    test('POST /api/files returns 501', async () => {
        const response = await request(app).post('/api/files');
        expect(response.status).toBe(501);
    });

    test('GET /api/files/:id returns 501', async () => {
        const response = await request(app).get('/api/files/some-id');
        expect(response.status).toBe(501);
    });

    test('PATCH /api/files/:id returns 501', async () => {
        const response = await request(app).patch('/api/files/some-id');
        expect(response.status).toBe(501);
    });

    test('DELETE /api/files/:id returns 501', async () => {
        const response = await request(app).delete('/api/files/some-id');
        expect(response.status).toBe(501);
    });
});

describe('Users API endpoints exist', () => {
    test('POST /api/users returns 501', async () => {
        const response = await request(app).post('/api/users');
        expect(response.status).toBe(501);
    });

    test('GET /api/users/:id returns 501', async () => {
        const response = await request(app).get('/api/users/some-id');
        expect(response.status).toBe(501);
    });
});

describe('Tokens API endpoints exist', () => {
    test('POST /api/tokens returns 501', async () => {
        const response = await request(app).post('/api/tokens');
        expect(response.status).toBe(501);
    });
});

describe('Search API endpoints exist', () => {
    test('GET /api/search/:query returns 501', async () => {
        const response = await request(app).get('/api/search/test');
        expect(response.status).toBe(501);
    });
});
