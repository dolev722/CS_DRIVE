// ============================================================
// USER TESTS - Yuval
// ============================================================
// Test user registration and profile retrieval
// Run with: npm test
// ============================================================

const request = require('supertest');
const app = require('../app');
const UserService = require('../services/UserService');

beforeEach(() => {
    UserService.resetStorage();
});

describe('POST /api/users', () => {
    // TODO: Add tests for user registration
});

describe('GET /api/users/:id', () => {
    // TODO: Add tests for getting user profile
});
