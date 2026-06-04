/**
 * Count inventory records per product.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../src/models/Product');
const Inventory = require('../src/models/Inventory');

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ua_inventory';
  await mongoose.connect(uri);

  const products = await Product.find().lean();
  for (const p of products) {
    const invCount = await Inventory.countDocuments({ product: p._id });
    console.log(`"${p.name}" => ${p.variants?.length} variants, ${invCount} inventory records`);
  }

  const totalInv = await Inventory.countDocuments();
  console.log(`\nTotal inventory records: ${totalInv}`);
  console.log(`Default pageSize is 20 — if total > 20, some won't show on first page!`);

  await mongoose.disconnect();
}
run().catch(console.error);
