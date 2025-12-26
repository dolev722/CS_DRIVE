// ============================================================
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
    // TODO: Add tests for listing files
});

describe('POST /api/files', () => {
    // TODO: Add tests for creating files
});

describe('GET /api/files/:id', () => {
    // TODO: Add tests for getting a single file
});

// ============================================================
// FILE TESTS - Yuval (File Modification)
// ============================================================

describe('PATCH /api/files/:id', () => {
    // TODO: Add tests for updating files
});

describe('DELETE /api/files/:id', () => {
    // TODO: Add tests for deleting files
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
