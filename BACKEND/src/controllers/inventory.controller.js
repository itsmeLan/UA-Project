const Inventory = require('../models/Inventory');
const Product = require('../models/Product');
const { adjustStock } = require('../services/inventory.service');
const { createAuditLog } = require('../utils/audit');

async function listInventory(req, res) {
  try {
    const { lowStockOnly, page = 1, pageSize = 5000 } = req.query;
    const query = {};

    if (lowStockOnly === 'true') {
      // Low stock alert rule: include items where current stock is <= their specific reorderLevel
      // Also always include items that are 0 stock just in case reorderLevel is missing
      query.$or = [
        { $expr: { $lte: ['$currentStock', '$reorderLevel'] } },
        { currentStock: { $lte: 0 } }
      ];
    }

    const skip = (Number(page) - 1) * Number(pageSize);

    const [items, total] = await Promise.all([
      Inventory.find(query)
        .populate('product')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(Number(pageSize)),
      Inventory.countDocuments(query),
    ]);

    return res.json({
      items,
      total,
      page: Number(page),
      pageSize: Number(pageSize),
    });
  } catch (err) {
    console.error('[inventory/listInventory]', err);
    return res.status(500).json({ message: 'Failed to list inventory' });
  }
}

async function adjustInventory(req, res) {
  try {
    const { productId, variantId, color, size, quantity, changeType, reason, reorderLevel } = req.body;

    if (!productId || !quantity || !changeType) {
      return res
        .status(400)
        .json({ message: 'productId, quantity, changeType are required' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Try to find variant using .id() method first, then fallback to find()
    let variant = null;
    if (variantId) {
      variant = product.variants.id(variantId);
      if (!variant) {
        variant = product.variants.find((v) => String(v._id) === String(variantId));
      }
    } else if (color || size) {
      variant = product.variants.find(
        (v) =>
          String(v.color || '').toLowerCase() === String(color || '').trim().toLowerCase() &&
          String(v.size || '').toLowerCase() === String(size || '').trim().toLowerCase()
      );
    }
    
    if (!variant) {
      return res.status(404).json({ 
        message: 'Variant not found. The variant may have been removed or the product was updated.' 
      });
    }

    const quantityChange =
      changeType === 'IN' || changeType === 'ADJUSTMENT_IN'
        ? Math.abs(Number(quantity))
        : -Math.abs(Number(quantity));

    const { inventory, movement } = await adjustStock({
      productId,
      variantId: variant?._id || variantId,
      variantColor: color,
      variantSize: size,
      quantityChange,
      changeType,
      reason,
      reorderLevel,
      referenceType: 'MANUAL',
      performedBy: req.user?.id,
    });

    await createAuditLog({
      req,
      action: 'INVENTORY_ADJUST',
      resourceType: 'Inventory',
      resourceId: inventory._id,
      details: {
        productId,
        variantId,
        changeType,
        quantity: quantityChange,
        reason: reason || null,
        newStock: inventory.currentStock,
      },
    });

    return res.status(200).json({ inventory, movement });
  } catch (err) {
    console.error('[inventory/adjustInventory]', err);
    return res.status(400).json({ message: err.message || 'Failed to adjust inventory' });
  }
}

async function deleteInventory(req, res) {
  try {
    const { id } = req.params;
    
    console.log('[inventory/deleteInventory] Attempting to delete inventory:', id);
    
    const inventory = await Inventory.findById(id);
    if (!inventory) {
      console.log('[inventory/deleteInventory] Inventory record not found:', id);
      return res.status(404).json({ message: 'Inventory record not found' });
    }
    
    console.log('[inventory/deleteInventory] Found inventory record:', {
      id: inventory._id,
      productId: inventory.product,
      variantId: inventory.variantId,
    });
    
    await createAuditLog({
      req,
      action: 'INVENTORY_DELETE',
      resourceType: 'Inventory',
      resourceId: id,
      details: {
        productId: String(inventory.product),
        variantId: String(inventory.variantId),
      },
    });

    await Inventory.findByIdAndDelete(id);
    
    console.log('[inventory/deleteInventory] Successfully deleted inventory:', id);
    return res.status(200).json({ message: 'Inventory record deleted successfully' });
  } catch (err) {
    console.error('[inventory/deleteInventory] Error:', err);
    return res.status(500).json({ message: err.message || 'Failed to delete inventory record' });
  }
}

module.exports = {
  listInventory,
  adjustInventory,
  deleteInventory,
};


