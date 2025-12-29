const express = require('express');
const router = express.Router();
const TokenController = require('../controllers/TokenController');

// POST /api/tokens - login
router.post('/', TokenController.login);

module.exports = router;
