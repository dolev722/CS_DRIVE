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

// Files API implemented - see files.test.js for tests

// users endpoints implemented - see users.test.js for tests

// tokens endpoint implemented - see tokens.test.js for tests

describe('Search API endpoints exist', () => {
    test('GET /api/search/:query returns 501', async () => {
        const response = await request(app).get('/api/search/test');
        expect(response.status).toBe(501);
    });
});
