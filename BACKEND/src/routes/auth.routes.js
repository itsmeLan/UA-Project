const express = require('express');
const { bootstrapAdmin, login, me } = require('../controllers/auth.controller');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// For first-time setup only; you can disable/remove in production
router.post('/bootstrap-admin', bootstrapAdmin);

router.post('/login', login);
router.get('/me', authMiddleware, me);

module.exports = router;


