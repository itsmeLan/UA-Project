const mongoose = require('mongoose');
const Product = require('../models/Product');
const Inventory = require('../models/Inventory');
const { adjustStock } = require('../services/inventory.service');
const { createAuditLog } = require('../utils/audit');
const { normalizeOptionValues, generateVariants } = require('../utils/variant');

function normalizeVariants(inputVariants = [], basePrice = 0) {
  const combinationMap = new Map();

  for (const variant of inputVariants) {
    const color = String(variant?.color || '').trim() || 'Default';
    const size = String(variant?.size || '').trim() || 'Default';
    const key = `${color.toLowerCase()}::${size.toLowerCase()}`;

    if (combinationMap.has(key)) continue;

    const normalized = {
      color,
      size,
      stock: Number.isFinite(Number(variant?.stock)) ? Math.max(0, Number(variant.stock)) : 0,
      price: Number.isFinite(Number(variant?.price)) ? Number(variant.price) : Number(basePrice || 0),
    };

    const sku = String(variant?.sku || variant?.variantSku || '').trim();
    if (sku) normalized.sku = sku;

    if (variant?._id && mongoose.Types.ObjectId.isValid(String(variant._id))) {
      normalized._id = new mongoose.Types.ObjectId(String(variant._id));
    }

    combinationMap.set(key, normalized);
  }

  return Array.from(combinationMap.values());
}

async function createProduct(req, res) {
  try {
    const { name, sku, description, category, brand, basePrice, options, variants } = req.body;

    if (!name || !sku) {
      return res.status(400).json({ message: 'name and sku are required' });
    }

    const existing = await Product.findOne({ sku });
    if (existing) {
      return res.status(400).json({ message: 'SKU already exists' });
    }

    const product = await Product.create({
      name,
      sku,
      description,
      category,
      brand,
      basePrice: Number.isFinite(Number(basePrice)) ? Number(basePrice) : 0,
      options: {
        colors: normalizeOptionValues(options?.colors),
        sizes: normalizeOptionValues(options?.sizes),
      },
      variants: normalizeVariants(
        Array.isArray(variants) && variants.length > 0
          ? variants
          : generateVariants(options?.colors, options?.sizes),
        basePrice
      ),
    });

    // Initialize inventory docs for variants
    if (product.variants && product.variants.length > 0) {
      const inventoryDocs = product.variants.map((v) => ({
        product: product._id,
        variantId: v._id,
        currentStock: Number(v.stock || 0),
        reorderLevel: 0,
      }));
      await Inventory.insertMany(inventoryDocs);
    }

    await createAuditLog({
      req,
      action: 'PRODUCT_CREATE',
      resourceType: 'Product',
      resourceId: product._id,
      details: { name: product.name, sku: product.sku },
    });

    return res.status(201).json(product);
  } catch (err) {
    console.error('[products/createProduct]', err);
    return res.status(500).json({ message: 'Failed to create product' });
  }
}

async function listProducts(req, res) {
  try {
    const { search, status, page = 1, pageSize = 20 } = req.query;
    const query = {};

    if (status) {
      query.status = status;
    }

    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [{ name: regex }, { sku: regex }];
    }

    const skip = (Number(page) - 1) * Number(pageSize);

    const [items, total] = await Promise.all([
      Product.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(pageSize)),
      Product.countDocuments(query),
    ]);

    return res.json({
      items,
      total,
      page: Number(page),
      pageSize: Number(pageSize),
    });
  } catch (err) {
    console.error('[products/listProducts]', err);
    return res.status(500).json({ message: 'Failed to list products' });
  }
}

async function getProductById(req, res) {
  try {
    const { id } = req.params;
    const product = await Product.findById(id).lean();
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Fetch inventory for this product
    const inventories = await Inventory.find({ product: id }).lean();
    const invMap = {};
    for (const inv of inventories) {
      invMap[String(inv.variantId)] = inv.currentStock;
    }

    // Inject current stock into variants
    if (product.variants) {
      for (const v of product.variants) {
        if (invMap[String(v._id)] !== undefined) {
          v.stock = invMap[String(v._id)];
        } else {
          v.stock = 0;
        }
      }
    }

    return res.json(product);
  } catch (err) {
    console.error('[products/getProductById]', err);
    return res.status(500).json({ message: 'Failed to fetch product' });
  }
}

async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const { name, sku, description, category, brand, status, basePrice, options, variants } = req.body;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // If SKU is being changed, check for uniqueness
    if (sku !== undefined && sku !== null && sku !== product.sku) {
      const existing = await Product.findOne({ sku, _id: { $ne: id } });
      if (existing) {
        return res.status(400).json({ message: 'SKU already exists' });
      }
      product.sku = sku;
    }

    // Update fields only if they are provided (not undefined)
    if (name !== undefined) {
      product.name = name;
    }
    if (description !== undefined) {
      product.description = description;
    }
    if (category !== undefined) {
      product.category = category;
    }
    if (brand !== undefined) {
      product.brand = brand;
    }
    if (status !== undefined) {
      product.status = status;
    }
    if (basePrice !== undefined) {
      product.basePrice = Number.isFinite(Number(basePrice)) ? Number(basePrice) : product.basePrice;
    }
    if (options !== undefined) {
      product.options = {
        colors: normalizeOptionValues(options?.colors),
        sizes: normalizeOptionValues(options?.sizes),
      };
    }

    if (Array.isArray(variants)) {
      product.variants = normalizeVariants(variants, product.basePrice);
    } else if (options !== undefined) {
      // Regenerate only when options change and variants are not explicitly sent.
      product.variants = normalizeVariants(
        generateVariants(product.options?.colors, product.options?.sizes),
        product.basePrice
      );
    }

    const saved = await product.save();

    // Sync inventory records
    const existingInventory = await Inventory.find({ product: saved._id });
    const existingInvMap = {};
    for (const inv of existingInventory) {
      existingInvMap[String(inv.variantId)] = inv.currentStock;
    }

    // Delete inventory for variants that were removed
    const currentVariantIds = saved.variants.map((v) => v._id);
    await Inventory.deleteMany({
      product: saved._id,
      variantId: { $nin: currentVariantIds },
    });

    // Sync inventory for current variants
    for (const variant of saved.variants) {
      const variantIdStr = String(variant._id);
      const submittedStock = Number(variant.stock || 0);
      const currentStock = existingInvMap[variantIdStr] !== undefined ? existingInvMap[variantIdStr] : 0;
      
      const quantityChange = submittedStock - currentStock;
      
      if (quantityChange !== 0) {
        await adjustStock({
          productId: saved._id,
          variantId: variant._id,
          quantityChange,
          changeType: 'ADJUSTMENT',
          reason: 'Product edited via form',
          referenceType: 'MANUAL',
          performedBy: req.user?.id || null
        });
      } else if (existingInvMap[variantIdStr] === undefined) {
        // New variant but submitted stock is 0, adjustStock won't be called. Create manually.
        await Inventory.create({
          product: saved._id,
          variantId: variant._id,
          currentStock: 0,
          reorderLevel: 0
        });
      }
    }

    await createAuditLog({
      req,
      action: 'PRODUCT_UPDATE',
      resourceType: 'Product',
      resourceId: saved._id,
      details: { name: saved.name, sku: saved.sku, status: saved.status },
    });

    return res.json(saved);
  } catch (err) {
    console.error('[products/updateProduct]', err);
    if (err.code === 11000) {
      // MongoDB duplicate key error
      return res.status(400).json({ message: 'SKU already exists' });
    }
    return res.status(500).json({ message: err.message || 'Failed to update product' });
  }
}

async function archiveProduct(req, res) {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndUpdate(
      id,
      { status: 'ARCHIVED' },
      { new: true }
    );
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await createAuditLog({
      req,
      action: 'PRODUCT_ARCHIVE',
      resourceType: 'Product',
      resourceId: product._id,
      details: { name: product.name, sku: product.sku },
    });

    return res.json(product);
  } catch (err) {
    console.error('[products/archiveProduct]', err);
    return res.status(500).json({ message: 'Failed to archive product' });
  }
}

async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const name = product.name;
    const sku = product.sku;

    await Inventory.deleteMany({ product: id });
    await Product.findByIdAndDelete(id);

    await createAuditLog({
      req,
      action: 'PRODUCT_DELETE',
      resourceType: 'Product',
      resourceId: id,
      details: { name, sku },
    });

    return res.status(200).json({ message: 'Product deleted successfully' });
  } catch (err) {
    console.error('[products/deleteProduct]', err);
    return res.status(500).json({ message: 'Failed to delete product' });
  }
}

module.exports = {
  createProduct,
  listProducts,
  getProductById,
  updateProduct,
  archiveProduct,
  deleteProduct,
};


