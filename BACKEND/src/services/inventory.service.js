const mongoose = require('mongoose');
const Inventory = require('../models/Inventory');
const InventoryMovement = require('../models/InventoryMovement');
const Product = require('../models/Product');

/**
 * Adjust stock for a given product + variant atomically.
 * quantityChange can be positive (IN) or negative (OUT).
 */
async function adjustStock({
  session,
  productId,
  variantId,
  variantColor,
  variantSize,
  quantityChange,
  changeType,
  reason,
  referenceType,
  referenceId,
  performedBy,
  reorderLevel,
}) {
  if (!quantityChange || !Number.isFinite(quantityChange)) {
    throw new Error('quantityChange must be a non-zero number');
  }

  let targetVariantId = variantId;
  if (!targetVariantId && productId && (variantColor || variantSize)) {
    const product = await Product.findById(productId).session(session || null).select('variants');
    const matched = product?.variants?.find(
      (variant) =>
        String(variant.color || '').toLowerCase() === String(variantColor || '').trim().toLowerCase() &&
        String(variant.size || '').toLowerCase() === String(variantSize || '').trim().toLowerCase()
    );
    if (!matched) {
      throw new Error('Variant combination not found');
    }
    targetVariantId = matched._id;
  }

  if (!targetVariantId) {
    throw new Error('variantId or variant combination is required');
  }

  const opts = session ? { session, new: true } : { new: true };

  // Ensure inventory doc exists
  let inventory = await Inventory.findOne({ product: productId, variantId: targetVariantId }).session(session || null);
  if (!inventory) {
    inventory = await Inventory.create(
      [
        {
          product: productId,
          variantId: targetVariantId,
          currentStock: 0,
          reorderLevel: 0,
        },
      ],
      session ? { session } : {}
    );
    inventory = Array.isArray(inventory) ? inventory[0] : inventory;
  }

  const filter = {
    _id: inventory._id,
  };

  if (quantityChange < 0) {
    filter.currentStock = { $gte: Math.abs(quantityChange) };
  }

  const updateData = { $inc: { currentStock: quantityChange } };
  if (reorderLevel !== undefined) {
    updateData.$set = { reorderLevel: Number(reorderLevel) };
  }

  const updated = await Inventory.findOneAndUpdate(
    filter,
    updateData,
    opts
  );

  if (!updated) {
    throw new Error('Insufficient stock or inventory not found');
  }

  const previousStock = updated.currentStock - quantityChange;
  const movement = await InventoryMovement.create(
    [
      {
        inventory: updated._id,
        product: productId,
        variantId: targetVariantId,
        changeType,
        quantityChange,
        previousStock,
        newStock: updated.currentStock,
        reason,
        referenceType,
        referenceId: referenceId ? String(referenceId) : undefined,
        performedBy: performedBy ? new mongoose.Types.ObjectId(performedBy) : undefined,
      },
    ],
    session ? { session } : {}
  );

  return {
    inventory: updated,
    movement: Array.isArray(movement) ? movement[0] : movement,
  };
}

module.exports = {
  adjustStock,
};


