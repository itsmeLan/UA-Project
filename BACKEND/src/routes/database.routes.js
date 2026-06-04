const express = require('express');
const router = express.Router();
const databaseController = require('../controllers/database.controller');
const { authMiddleware, requireRole } = require('../middleware/auth');

router.use(authMiddleware);
router.use(requireRole(['ADMIN']));

router.get('/collections', databaseController.listCollections);
router.get('/collections/:name', databaseController.getCollectionDocuments);

module.exports = router;
