const express = require('express');
const {
  listInventory,
  adjustInventory,
  deleteInventory,
} = require('../controllers/inventory.controller');
const { authMiddleware, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

router.get('/', listInventory);
router.post('/adjust', requireRole(['ADMIN']), adjustInventory);
router.delete('/:id', requireRole(['ADMIN']), deleteInventory);

module.exports = router;


