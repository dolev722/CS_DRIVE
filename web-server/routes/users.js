const express = require('express');
const router = express.Router();
const UserController = require('../controllers/UserController');
const { requireAuth } = require('../middleware/jwtAuth'); // supports both JWT and legacy

// POST /api/users - register new user (NO auth - creating account)
router.post('/', UserController.createUser);

// GET /api/users/:id - get user profile (requires auth)
router.get('/:id', requireAuth, UserController.getUser);

module.exports = router;
