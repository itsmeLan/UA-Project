require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const Product = require('../src/models/Product');
const { normalizeOptionValues } = require('../src/utils/variant');

function normalizeVariants(inputVariants = [], basePrice = 0) {
  const map = new Map();

  for (const variant of inputVariants) {
    const color = String(variant?.color || '').trim() || 'Default';
    const size = String(variant?.size || '').trim() || 'Default';
    const key = `${color.toLowerCase()}::${size.toLowerCase()}`;
    if (map.has(key)) continue;

    const normalized = {
      color,
      size,
      stock: Number.isFinite(Number(variant?.stock)) ? Math.max(0, Number(variant.stock)) : 0,
      price: Number.isFinite(Number(variant?.price)) ? Number(variant.price) : Number(basePrice || 0),
    };

    const sku = String(variant?.sku || variant?.variantSku || '').trim();
    if (sku) normalized.sku = sku;

    if (variant?._id && mongoose.Types.ObjectId.isValid(String(variant._id))) {
      normalized._id = variant._id;
    }

    map.set(key, normalized);
  }

  return Array.from(map.values());
}

async function migrateProduct(product) {
  const currentVariants = Array.isArray(product.variants) ? product.variants : [];
  const basePrice = Number.isFinite(Number(product.basePrice)) ? Number(product.basePrice) : 0;

  const colorsFromVariants = currentVariants.map((v) => v?.color).filter(Boolean);
  const sizesFromVariants = currentVariants.map((v) => v?.size).filter(Boolean);

  const nextOptions = {
    colors: normalizeOptionValues([...(product.options?.colors || []), ...colorsFromVariants]),
    sizes: normalizeOptionValues([...(product.options?.sizes || []), ...sizesFromVariants]),
  };

  const normalizedVariants = normalizeVariants(currentVariants, basePrice);
  const nextBasePrice = basePrice;

  const before = {
    basePrice: Number.isFinite(Number(product.basePrice)) ? Number(product.basePrice) : 0,
    options: {
      colors: product.options?.colors || [],
      sizes: product.options?.sizes || [],
    },
    variants: currentVariants.map((v) => ({
      _id: v?._id ? String(v._id) : undefined,
      color: v?.color,
      size: v?.size,
      stock: v?.stock,
      price: v?.price,
      sku: v?.sku || v?.variantSku,
    })),
  };

  const after = {
    basePrice: nextBasePrice,
    options: nextOptions,
    variants: normalizedVariants.map((v) => ({
      _id: v?._id ? String(v._id) : undefined,
      color: v?.color,
      size: v?.size,
      stock: v?.stock,
      price: v?.price,
      sku: v?.sku,
    })),
  };

  const changed = JSON.stringify(before) !== JSON.stringify(after);
  if (!changed) return false;

  product.basePrice = nextBasePrice;
  product.options = nextOptions;
  product.variants = normalizedVariants;
  await product.save();
  return true;
}

async function run() {
  await connectDB();

  const products = await Product.find({});
  let updatedCount = 0;

  for (const product of products) {
    const changed = await migrateProduct(product);
    if (changed) {
      updatedCount += 1;
      console.log(`[migrate] Updated product: ${product._id} (${product.name})`);
    }
  }

  console.log(`[migrate] Done. Updated ${updatedCount} of ${products.length} products.`);
  await mongoose.connection.close();
}

run().catch(async (err) => {
  console.error('[migrate] Failed:', err);
  try {
    await mongoose.connection.close();
  } catch (_) {
    // no-op
  }
  process.exit(1);
});
