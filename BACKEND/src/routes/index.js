const express = require('express');
const authRoutes = require('./auth.routes');
const productRoutes = require('./product.routes');
const inventoryRoutes = require('./inventory.routes');
const dashboardRoutes = require('./dashboard.routes');
const orderRoutes = require('./order.routes');
const userRoutes = require('./user.routes');
const auditRoutes = require('./audit.routes');
const databaseRoutes = require('./database.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/orders', orderRoutes);
router.use('/users', userRoutes);
router.use('/audit', auditRoutes);
router.use('/database', databaseRoutes);

module.exports = router;


