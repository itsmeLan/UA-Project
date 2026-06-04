const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { adjustStock } = require('./inventory.service');

/**
 * Generate a unique order number (e.g., ORD-20240101-001)
 */
function generateOrderNumber() {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0');
  return `ORD-${dateStr}-${random}`;
}

/**
 * Create an order and deduct inventory atomically using transactions.
 */
async function createOrder({ items, channel, customerName, customerContact, createdBy, session }) {
  if (!items || items.length === 0) {
    throw new Error('Order must have at least one item');
  }

  const opts = session ? { session } : {};

  // Fetch products and variants to validate and get pricing
  const productIds = [...new Set(items.map((i) => i.productId))];
  const products = await Product.find({ _id: { $in: productIds } })
    .session(session || null)
    .lean();

  const productMap = {};
  products.forEach((p) => {
    productMap[String(p._id)] = p;
  });

  const orderItems = [];
  let totalAmount = 0;

  // Validate items and prepare order items
  for (const item of items) {
    const product = productMap[String(item.productId)];
    if (!product) {
      throw new Error(`Product ${item.productId} not found`);
    }

    const variant = product.variants.find(
      (v) => String(v._id) === String(item.variantId)
    );
    if (!variant) {
      throw new Error(`Variant ${item.variantId} not found for product ${product.name}`);
    }

    const quantity = Number(item.quantity);
    if (!quantity || quantity < 1) {
      throw new Error(`Invalid quantity for variant ${item.variantId}`);
    }

    const unitPrice = Number.isFinite(Number(variant.price))
      ? Number(variant.price)
      : Number(product.basePrice || 0);
    const lineTotal = unitPrice * quantity;

    orderItems.push({
      product: new mongoose.Types.ObjectId(item.productId),
      variantId: new mongoose.Types.ObjectId(item.variantId),
      productName: product.name,
      variantAttributes: {
        size: variant.size,
        color: variant.color,
      },
      unitPrice,
      quantity,
      lineTotal,
    });

    totalAmount += lineTotal;
  }

  // Deduct inventory for all items (within transaction if provided)
  for (const item of items) {
    await adjustStock({
      session,
      productId: item.productId,
      variantId: item.variantId,
      quantityChange: -item.quantity, // Negative for OUT
      changeType: 'ORDER_DEDUCTION',
      reason: 'Order created',
      referenceType: 'ORDER',
      referenceId: null, // Will update after order creation
      performedBy: createdBy,
    });
  }

  // Create order
  const orderNumber = generateOrderNumber();
  const order = await Order.create(
    [
      {
        orderNumber,
        status: 'PENDING',
        channel: channel || 'MANUAL',
        customerName: customerName || '',
        customerContact: customerContact || '',
        totalAmount,
        currency: 'USD',
        items: orderItems,
        createdBy: createdBy ? new mongoose.Types.ObjectId(createdBy) : undefined,
      },
    ],
    opts
  );

  const createdOrder = Array.isArray(order) ? order[0] : order;

  // Update inventory movements with order reference (optional, can be done later if needed)
  // For now, we'll leave it as-is since the order is created

  return createdOrder;
}

/**
 * List orders with filtering and pagination
 */
async function listOrders({ page = 1, pageSize = 20, status, channel, startDate, endDate } = {}) {
  const query = {};

  if (status) {
    query.status = status;
  }
  if (channel) {
    query.channel = channel;
  }
  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) {
      query.createdAt.$gte = new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query.createdAt.$lte = end;
    }
  }

  const skip = (page - 1) * pageSize;

  const [items, total] = await Promise.all([
    Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .populate('createdBy', 'name email')
      .lean(),
    Order.countDocuments(query),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
  };
}

/**
 * Get order by ID
 */
async function getOrderById(orderId) {
  const order = await Order.findById(orderId)
    .populate('createdBy', 'name email')
    .populate('items.product', 'name sku')
    .lean();
  return order;
}

/**
 * Update order status
 */
async function updateOrderStatus(orderId, newStatus, userId) {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new Error('Order not found');
  }

  // If cancelling, restore inventory
  if (order.status !== 'CANCELLED' && newStatus === 'CANCELLED') {
    for (const item of order.items) {
      await adjustStock({
        session: null,
        productId: item.product,
        variantId: item.variantId,
        quantityChange: item.quantity, // Positive to restore
        changeType: 'ORDER_CANCELLATION',
        reason: 'Order cancelled',
        referenceType: 'ORDER',
        referenceId: String(orderId),
        performedBy: userId,
      });
    }
    order.status = newStatus;
    await order.save();
  } else {
    order.status = newStatus;
    await order.save();
  }

  return order;
}

module.exports = {
  createOrder,
  listOrders,
  getOrderById,
  updateOrderStatus,
};

