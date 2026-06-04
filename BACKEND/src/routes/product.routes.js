const express = require('express');
const {
  createProduct,
  listProducts,
  getProductById,
  updateProduct,
  archiveProduct,
  deleteProduct,
} = require('../controllers/product.controller');
const { authMiddleware, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

router.post('/', requireRole(['ADMIN']), createProduct);
router.get('/', listProducts);
router.get('/:id', getProductById);
router.put('/:id', requireRole(['ADMIN']), updateProduct);
router.patch('/:id/archive', requireRole(['ADMIN']), archiveProduct);
router.delete('/:id', requireRole(['ADMIN']), deleteProduct);

module.exports = router;


