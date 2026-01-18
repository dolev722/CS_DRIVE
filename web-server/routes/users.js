const express = require('express');
const router = express.Router();
const UserController = require('../controllers/UserController');
const { requireAuth } = require('../middleware/jwtAuth'); // supports both JWT and legacy

// POST /api/users - register new user (NO auth - creating account)
router.post('/', UserController.createUser);

// GET /api/users?email=xxx - find user by email (requires auth)
router.get('/', requireAuth, UserController.getUserByEmail);

// GET /api/users/:id - get user profile (requires auth)
router.get('/:id', requireAuth, UserController.getUser);

// PATCH /api/users/:id - update user profile (requires auth)
router.patch('/:id', requireAuth, UserController.updateUser);

module.exports = router;
