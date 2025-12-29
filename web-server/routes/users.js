const express = require('express');
const router = express.Router();
const UserController = require('../controllers/UserController');

// POST /api/users - register new user
router.post('/', UserController.createUser);

// GET /api/users/:id - get user profile
router.get('/:id', UserController.getUser);

module.exports = router;
