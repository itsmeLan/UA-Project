const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const InventoryMovement = require('../models/InventoryMovement');
const AuditLog = require('../models/AuditLog');

const COLLECTIONS = [
  { name: 'users', label: 'Users', model: User, stripFields: ['passwordHash'] },
  { name: 'products', label: 'Products', model: Product },
  { name: 'orders', label: 'Orders', model: Order },
  { name: 'inventories', label: 'Inventory', model: Inventory },
  { name: 'inventorymovements', label: 'Inventory Movements', model: InventoryMovement },
  { name: 'auditlogs', label: 'Audit Logs', model: AuditLog },
];

const COLLECTION_MAP = Object.fromEntries(COLLECTIONS.map((c) => [c.name, c]));

async function listCollections(req, res) {
  try {
    const result = await Promise.all(
      COLLECTIONS.map(async (col) => {
        const count = await col.model.countDocuments();
        return { name: col.name, label: col.label, count };
      })
    );
    return res.json({ collections: result });
  } catch (err) {
    console.error('[database/listCollections]', err);
    return res.status(500).json({ message: 'Failed to list collections' });
  }
}

async function getCollectionDocuments(req, res) {
  try {
    const { name } = req.params;
    const { page = 1, pageSize = 50 } = req.query;

    const col = COLLECTION_MAP[name];
    if (!col) {
      return res.status(400).json({ message: 'Unknown collection' });
    }

    const skip = (Number(page) - 1) * Number(pageSize);
    const limit = Math.min(Number(pageSize), 100);

    let query = col.model.find().sort({ _id: -1 }).skip(skip).limit(limit).lean();

    const [items, total] = await Promise.all([
      query.exec(),
      col.model.countDocuments(),
    ]);

    const stripFields = col.stripFields || [];
    const sanitized = items.map((doc) => {
      const obj = { ...doc, _id: String(doc._id) };
      stripFields.forEach((f) => {
        if (obj[f] !== undefined) obj[f] = '[REDACTED]';
      });
      return obj;
    });

    return res.json({
      collection: name,
      label: col.label,
      items: sanitized,
      total,
      page: Number(page),
      pageSize: limit,
    });
  } catch (err) {
    console.error('[database/getCollectionDocuments]', err);
    return res.status(500).json({ message: 'Failed to fetch documents' });
  }
}

module.exports = {
  listCollections,
  getCollectionDocuments,
};
