const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema(
  {
    sku: { type: String, trim: true, alias: 'variantSku' },
    size: { type: String, trim: true },
    color: { type: String, trim: true },
    stock: { type: Number, min: 0, default: 0 },
    price: { type: Number, min: 0 },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true },
    description: { type: String, trim: true },
    category: { type: String, trim: true },
    basePrice: { type: Number, min: 0, default: 0 },
    options: {
      colors: [{ type: String, trim: true }],
      sizes: [{ type: String, trim: true }],
    },
    brand: { type: String, trim: true },
    status: {
      type: String,
      enum: ['ACTIVE', 'ARCHIVED'],
      default: 'ACTIVE',
    },
    variants: [variantSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);


