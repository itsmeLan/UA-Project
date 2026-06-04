const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const { authMiddleware, requireRole } = require('../middleware/auth');

router.get('/summary', authMiddleware, dashboardController.getSummary);
router.get(
  '/sales-stats',
  authMiddleware,
  requireRole(['ADMIN']),
  dashboardController.getSalesStats
);

module.exports = router;

