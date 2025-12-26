// ============================================================
// TOKEN TESTS - Omri
// ============================================================
// Test user login (authentication)
// Run with: npm test
// ============================================================

const request = require('supertest');
const app = require('../app');
const UserService = require('../services/UserService');

beforeEach(() => {
    UserService.resetStorage();
});

describe('POST /api/tokens', () => {
    // TODO: Add tests for login
});
