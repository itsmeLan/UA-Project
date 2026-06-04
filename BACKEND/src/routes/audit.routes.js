const express = require('express');
const router = express.Router();
const auditController = require('../controllers/audit.controller');
const { authMiddleware, requireRole } = require('../middleware/auth');

router.use(authMiddleware);
router.use(requireRole(['ADMIN']));

router.get('/', auditController.listAuditLogs);
router.get('/:id', auditController.getAuditLogById);

module.exports = router;
