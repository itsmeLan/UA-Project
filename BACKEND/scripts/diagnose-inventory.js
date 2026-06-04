/**
 * Diagnostic script: check all products and their inventory records.
 * Run: node scripts/diagnose-inventory.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../src/models/Product');
const Inventory = require('../src/models/Inventory');

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ua_inventory';
  await mongoose.connect(uri);
  console.log('[diagnose] Connected to MongoDB');

  const products = await Product.find().lean();
  console.log(`\n=== Found ${products.length} product(s) ===\n`);

  for (const product of products) {
    console.log(`Product: "${product.name}" (ID: ${product._id}, SKU: ${product.sku})`);
    console.log(`  Status: ${product.status}`);
    console.log(`  Variants in Product doc: ${product.variants?.length || 0}`);

    if (product.variants && product.variants.length > 0) {
      for (const v of product.variants) {
        const inv = await Inventory.findOne({
          product: product._id,
          variantId: v._id,
        }).lean();

        const hasInventory = inv ? 'YES' : 'NO  <-- MISSING!';
        console.log(`    Variant: ${v.color}/${v.size} (ID: ${v._id}) - Inventory record: ${hasInventory}`);
        if (inv) {
          console.log(`      Inventory ID: ${inv._id}, Stock: ${inv.currentStock}, Reorder: ${inv.reorderLevel}`);
        }
      }
    } else {
      console.log('  WARNING: No variants on this product!');
    }

    // Check for orphan inventory records (inventory pointing to variants that don't exist)
    const allInv = await Inventory.find({ product: product._id }).lean();
    const variantIdSet = new Set((product.variants || []).map((v) => String(v._id)));
    const orphans = allInv.filter((inv) => !variantIdSet.has(String(inv.variantId)));
    if (orphans.length > 0) {
      console.log(`  ORPHAN inventory records (no matching variant): ${orphans.length}`);
      for (const o of orphans) {
        console.log(`    Orphan Inv ID: ${o._id}, variantId: ${o.variantId}`);
      }
    }

    console.log('');
  }

  // Check total inventory records
  const totalInventory = await Inventory.countDocuments();
  console.log(`\n=== Total Inventory records in DB: ${totalInventory} ===`);

  await mongoose.disconnect();
  console.log('\n[diagnose] Done.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
