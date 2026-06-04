const orderService = require('../services/order.service');
const { createAuditLog } = require('../utils/audit');

async function createOrder(req, res) {
  try {
    const { items, channel, customerName, customerContact } = req.body;
    const userId = req.user.id;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Order must have at least one item' });
    }

    // Create order and adjust inventory without MongoDB multi-document transactions
    // (suitable for standalone MongoDB instances)
    const order = await orderService.createOrder({
      items,
      channel,
      customerName,
      customerContact,
      createdBy: userId,
      session: null,
    });

    await createAuditLog({
      req,
      action: 'ORDER_CREATE',
      resourceType: 'Order',
      resourceId: order._id,
      details: {
        orderNumber: order.orderNumber,
        status: order.status,
        itemCount: order.items?.length,
      },
    });

    res.status(201).json(order);
  } catch (error) {
    console.error('[orders/createOrder]', error);
    res.status(400).json({ message: error.message });
  }
}

async function listOrders(req, res) {
  try {
    const { page = 1, pageSize = 20, status, channel, startDate, endDate } = req.query;
    const result = await orderService.listOrders({
      page: Number(page),
      pageSize: Number(pageSize),
      status,
      channel,
      startDate,
      endDate,
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function getOrder(req, res) {
  try {
    const order = await orderService.getOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body;
    const validStatuses = ['PENDING', 'PAID', 'FULFILLED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${validStatuses.join(', ')}` });
    }

    const order = await orderService.updateOrderStatus(req.params.id, status, req.user.id);
    await createAuditLog({
      req,
      action: 'ORDER_STATUS_UPDATE',
      resourceType: 'Order',
      resourceId: order._id,
      details: { orderNumber: order.orderNumber, newStatus: status },
    });
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

module.exports = {
  createOrder,
  listOrders,
  getOrder,
  updateOrderStatus,
};

