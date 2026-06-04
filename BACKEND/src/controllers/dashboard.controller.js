const Product = require('../models/Product');
const Inventory = require('../models/Inventory');
const Order = require('../models/Order');

async function getSummary(req, res) {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    // Total products (active only)
    const totalProducts = await Product.countDocuments({ status: 'ACTIVE' });

    // Total stock across all inventory
    const totalStockResult = await Inventory.aggregate([
      { $group: { _id: null, total: { $sum: '$currentStock' } } },
    ]);
    const totalStock = totalStockResult[0]?.total || 0;

    // Alert rules:
    // - Out of stock: currentStock === 0
    // - Low stock: currentStock === 1
    const [outOfStockCount, lowStockCount] = await Promise.all([
      Inventory.countDocuments({ currentStock: 0 }),
      Inventory.countDocuments({ currentStock: 1 }),
    ]);

    // Orders today
    const ordersToday = await Order.find({
      createdAt: { $gte: todayStart, $lte: todayEnd },
    });

    const ordersTodayCount = ordersToday.length;
    const salesTodayAmount = ordersToday.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    // Recent orders (last 10)
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('createdBy', 'name email')
      .lean();

    res.json({
      totalProducts,
      totalStock,
      outOfStockCount,
      lowStockCount,
      ordersTodayCount,
      salesTodayAmount,
      recentOrders: recentOrders.map((o) => ({
        _id: o._id,
        orderNumber: o.orderNumber,
        status: o.status,
        channel: o.channel,
        totalAmount: o.totalAmount,
        createdAt: o.createdAt,
        createdBy: o.createdBy,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function getSalesStats(req, res) {
  try {
    const {
      startDate,
      endDate,
      groupBy = 'day', // 'day' | 'month' | 'year' | 'none'
      status = 'PAID,FULFILLED',
    } = req.query;

    // Build date range
    const now = new Date();
    const defaultStart = new Date(now);
    defaultStart.setDate(defaultStart.getDate() - 6); // last 7 days by default
    defaultStart.setHours(0, 0, 0, 0);

    const start = startDate ? new Date(startDate) : defaultStart;
    const end = endDate ? new Date(endDate) : new Date(now);
    end.setHours(23, 59, 59, 999);

    const allowedStatuses = status
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const matchStage = {
      createdAt: { $gte: start, $lte: end },
    };

    if (allowedStatuses.length) {
      matchStage.status = { $in: allowedStatuses };
    }

    const pipeline = [{ $match: matchStage }];

    if (groupBy !== 'none') {
      let format = '%Y-%m-%d';
      if (groupBy === 'month') {
        format = '%Y-%m';
      } else if (groupBy === 'year') {
        format = '%Y';
      }

      pipeline.push(
        {
          $group: {
            _id: { $dateToString: { format, date: '$createdAt' } },
            totalSales: { $sum: '$totalAmount' },
            orderCount: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } }
      );
    }

    const [orders, buckets] = await Promise.all([
      Order.find(matchStage).select('totalAmount').lean(),
      groupBy === 'none' ? Promise.resolve([]) : Order.aggregate(pipeline),
    ]);

    const orderCount = orders.length;
    const totalSales = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const avgOrderValue = orderCount ? totalSales / orderCount : 0;

    res.json({
      startDate: start,
      endDate: end,
      groupBy,
      totalSales,
      orderCount,
      avgOrderValue,
      buckets: buckets.map((b) => ({
        key: b._id,
        totalSales: b.totalSales,
        orderCount: b.orderCount,
      })),
    });
  } catch (error) {
    console.error('[dashboard/getSalesStats]', error);
    res.status(500).json({ message: error.message || 'Failed to load sales stats' });
  }
}

module.exports = {
  getSummary,
  getSalesStats,
};

