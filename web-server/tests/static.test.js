// static file serving tests - yuval
// tests that React app is served correctly

const request = require('supertest');
const app = require('../app');

describe('Static File Serving', () => {
    
    test('GET / should serve React HTML', async () => {
        const res = await request(app).get('/');
        
        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toMatch(/html/);
        expect(res.text).toContain('<div id="root"></div>');
        expect(res.text).toContain('CS Drive');
    });
    
    test('GET /login should serve React HTML (React Router)', async () => {
        const res = await request(app).get('/login');
        
        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toMatch(/html/);
        expect(res.text).toContain('<div id="root"></div>');
    });
    
    test('GET /register should serve React HTML (React Router)', async () => {
        const res = await request(app).get('/register');
        
        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toMatch(/html/);
        expect(res.text).toContain('<div id="root"></div>');
    });
    
    test('API routes should NOT be caught by React catch-all', async () => {
        const res = await request(app).post('/api/tokens');
        
        // should hit the API endpoint, not React
        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('error');
        expect(res.body.error).toBe('email is required');
    });
    
    test('CORS headers should be present', async () => {
        const res = await request(app)
            .get('/')
            .set('Origin', 'http://localhost:3001');
        
        expect(res.headers['access-control-allow-origin']).toBe('*');
    });
});
