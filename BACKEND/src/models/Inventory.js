const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: mongoose.Schema.Types.ObjectId, required: true },
    currentStock: { type: Number, required: true, default: 0 },
    reorderLevel: { type: Number, required: true, default: 0 },
    location: { type: String, trim: true },
  },
  { timestamps: true }
);

inventorySchema.index({ product: 1, variantId: 1 }, { unique: true });

module.exports = mongoose.model('Inventory', inventorySchema);


