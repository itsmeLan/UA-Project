const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authMiddleware, requireRole } = require('../middleware/auth');

router.use(authMiddleware);

// Route accessible by all authenticated users
router.put('/preferences', userController.updatePreferences);

// All other routes require admin role
router.use(requireRole(['ADMIN']));

router.get('/', userController.listUsers);
router.post('/', userController.createUser);
router.put('/:id', userController.updateUser);
router.patch('/:id/password', userController.updateUserPassword);
router.delete('/:id', userController.deleteUser);

module.exports = router;

