import { useState, useEffect } from 'react'
import { generateVariants, normalizeOptionValues } from '../utils/variant'

function ProductForm({ product, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    description: '',
    category: '',
    basePrice: '',
    options: {
      colors: [],
      sizes: [],
    },
    brand: 'UA',
    status: 'ACTIVE',
    variants: [],
  })

  // Common product categories
  const categories = [
    'Apparel',
    'T-Shirts',
    'Polo Shirts',
    'Hoodies',
    'Jackets',
    'Pants',
    'Shorts',
    'Accessories',
    'Bags',
    'Hats',
    'Shoes',
    'Electronics',
    'Other',
  ]
  const [colorInput, setColorInput] = useState('')
  const [sizeInput, setSizeInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const parseNumberOrDefault = (value, defaultValue = 0) => {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : defaultValue
  }

  const parseOptionalNumber = (value) => {
    if (value === '' || value === null || value === undefined) return undefined
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : undefined
  }

  const mapIncomingVariants = (incomingVariants = [], basePrice = 0) => {
    const seen = new Set()
    const normalized = []

    for (const variant of incomingVariants) {
      const color = variant.color || 'Default'
      const size = variant.size || 'Default'
      const key = `${String(color).toLowerCase()}::${String(size).toLowerCase()}`
      if (seen.has(key)) continue
      seen.add(key)
      normalized.push({
        _id: variant._id ? String(variant._id) : undefined,
        color,
        size,
        stock: Number.isFinite(Number(variant.stock)) ? Number(variant.stock) : 0,
        price: variant.price ?? basePrice ?? '',
        sku: variant.sku || variant.variantSku || '',
      })
    }

    return normalized
  }

  useEffect(() => {
    if (product) {
      const initialColors =
        product.options?.colors?.length > 0
          ? product.options.colors
          : normalizeOptionValues((product.variants || []).map((v) => v.color).filter(Boolean))
      const initialSizes =
        product.options?.sizes?.length > 0
          ? product.options.sizes
          : normalizeOptionValues((product.variants || []).map((v) => v.size).filter(Boolean))

      setFormData({
        name: product.name || '',
        sku: product.sku || '',
        description: product.description || '',
        category: product.category || '',
        basePrice: product.basePrice ?? '',
        options: {
          colors: initialColors,
          sizes: initialSizes,
        },
        brand: product.brand || 'UA',
        status: product.status || 'ACTIVE',
        variants: mapIncomingVariants(product.variants || [], product.basePrice),
      })
    } else {
      setFormData({
        name: '',
        sku: '',
        description: '',
        category: '',
        basePrice: '',
        options: {
          colors: [],
          sizes: [],
        },
        brand: 'UA',
        status: 'ACTIVE',
        variants: [],
      })
    }
  }, [product])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const addOptionValue = (optionType) => {
    const rawValue = optionType === 'colors' ? colorInput : sizeInput
    const value = String(rawValue || '').trim()
    if (!value) return

    setFormData((prev) => ({
      ...prev,
      options: {
        ...prev.options,
        [optionType]: normalizeOptionValues([...(prev.options?.[optionType] || []), value]),
      },
    }))

    if (optionType === 'colors') setColorInput('')
    if (optionType === 'sizes') setSizeInput('')
  }

  const removeOptionValue = (optionType, valueToRemove) => {
    setFormData((prev) => ({
      ...prev,
      options: {
        ...prev.options,
        [optionType]: (prev.options?.[optionType] || []).filter((value) => value !== valueToRemove),
      },
    }))
  }

  const handleGenerateVariants = () => {
    const generated = generateVariants(formData.options.colors, formData.options.sizes)

    const existingByKey = new Map(
      formData.variants.map((variant) => [
        `${String(variant.color || '').toLowerCase()}::${String(variant.size || '').toLowerCase()}`,
        variant,
      ])
    )

    const merged = generated.map((generatedVariant) => {
      const key = `${generatedVariant.color.toLowerCase()}::${generatedVariant.size.toLowerCase()}`
      const existing = existingByKey.get(key)
      if (!existing) return { ...generatedVariant, price: formData.basePrice || '' }
      return {
        ...generatedVariant,
        ...existing,
      }
    })

    setFormData((prev) => ({ ...prev, variants: merged }))
    setError('')
  }

  const removeVariant = (variantKey) => {
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.filter(
        (variant) =>
          `${String(variant.color || '').toLowerCase()}::${String(variant.size || '').toLowerCase()}` !== variantKey
      ),
    }))
  }

  const updateVariantField = (variantKey, field, value) => {
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.map((variant) => {
        const key = `${String(variant.color || '').toLowerCase()}::${String(variant.size || '').toLowerCase()}`
        if (key !== variantKey) return variant
        return { ...variant, [field]: value }
      }),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!formData.name || !formData.sku) {
      setError('Name and SKU are required')
      return
    }

    const normalizedColors = normalizeOptionValues(formData.options.colors)
    const normalizedSizes = normalizeOptionValues(formData.options.sizes)

    if (formData.variants.length === 0) {
      setError('Generate at least one variant')
      return
    }

    setLoading(true)
    try {
      const dataToSave = {
        ...formData,
        basePrice: parseNumberOrDefault(formData.basePrice, 0),
        options: {
          colors: normalizedColors,
          sizes: normalizedSizes,
        },
        variants: formData.variants.map((v) => {
          const variantData = {
            size: v.size,
            color: v.color,
            stock: parseNumberOrDefault(v.stock, 0),
            price: parseOptionalNumber(v.price),
            sku: String(v.sku || '').trim() || undefined,
          }
          if (v._id && String(v._id).trim() !== '') {
            variantData._id = String(v._id)
          }
          return variantData
        }),
      }
      await onSave(dataToSave)
      // Success - form will be closed by parent component
    } catch (err) {
      console.error('Save error:', err)
      setError(err.response?.data?.message || err.message || 'Failed to save product')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Product Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">SKU</label>
          <input
            type="text"
            name="sku"
            value={formData.sku}
            onChange={handleInputChange}
            className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          className="w-full border rounded px-3 py-2 text-sm"
          rows="2"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Base Price</label>
          <input
            type="number"
            step="0.01"
            min="0"
            name="basePrice"
            value={formData.basePrice}
            onChange={handleInputChange}
            className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Brand</label>
          <input
            type="text"
            name="brand"
            value={formData.brand}
            readOnly
            className="w-full border rounded px-3 py-2 text-sm bg-slate-50 text-slate-600 cursor-not-allowed"
          />
          <p className="text-xs text-slate-500 mt-1">Brand is set to UA</p>
        </div>
      </div>

      {/* Status Field - Only show when editing */}
      {product && (
        <div>
          <label className="block text-sm font-medium mb-1">Status</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleInputChange}
            className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="ARCHIVED">ARCHIVED</option>
          </select>
          <p className="text-xs text-slate-500 mt-1">
            {formData.status === 'ARCHIVED' 
              ? 'Archived products are hidden from order creation' 
              : 'Active products can be used in orders'}
          </p>
        </div>
      )}

      {/* Variants Section */}
      <div>
        <label className="block text-sm font-medium mb-2">Variant Options</label>
        <div className="grid grid-cols-2 gap-4 mb-3">
          <div>
            <p className="text-xs font-semibold mb-2">Colors</p>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={colorInput}
                onChange={(e) => setColorInput(e.target.value)}
                className="flex-1 border-2 border-black rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="Add color (e.g. Black)"
              />
              <button
                type="button"
                onClick={() => addOptionValue('colors')}
                className="px-3 py-1 border-2 border-black rounded text-xs font-semibold hover:bg-black hover:text-white transition-all"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.options.colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => removeOptionValue('colors', color)}
                  className="px-2 py-1 bg-black text-white rounded text-xs"
                >
                  {color} ×
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold mb-2">Sizes</p>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={sizeInput}
                onChange={(e) => setSizeInput(e.target.value)}
                className="flex-1 border-2 border-black rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="Add size (e.g. M)"
              />
              <button
                type="button"
                onClick={() => addOptionValue('sizes')}
                className="px-3 py-1 border-2 border-black rounded text-xs font-semibold hover:bg-black hover:text-white transition-all"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.options.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => removeOptionValue('sizes', size)}
                  className="px-2 py-1 bg-black text-white rounded text-xs"
                >
                  {size} ×
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerateVariants}
          className="mb-3 text-sm bg-black text-white border-2 border-black hover:bg-black/90 px-3 py-2 rounded font-semibold transition-all"
        >
          Generate Variants
        </button>

        <div className="overflow-x-auto border rounded">
          {formData.variants.length > 0 && (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-black text-white">
                  <th className="px-3 py-2 text-left">Color</th>
                  <th className="px-3 py-2 text-left">Size</th>
                  <th className="px-3 py-2 text-left">Stock</th>
                  <th className="px-3 py-2 text-left">Price</th>
                  <th className="px-3 py-2 text-left">SKU (Optional)</th>
                  <th className="px-3 py-2 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {formData.variants.map((variant, index) => {
                  const variantKey = `${String(variant.color || '').toLowerCase()}::${String(variant.size || '').toLowerCase()}`
                  return (
                    <tr key={variant._id || `${variantKey}-${index}`} className="border-t">
                      <td className="px-3 py-2">{variant.color}</td>
                      <td className="px-3 py-2">{variant.size}</td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min="0"
                          value={variant.stock}
                          onChange={(e) => updateVariantField(variantKey, 'stock', e.target.value)}
                          className="w-24 border rounded px-2 py-1"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={variant.price}
                          onChange={(e) => updateVariantField(variantKey, 'price', e.target.value)}
                          className="w-28 border rounded px-2 py-1"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={variant.sku || ''}
                          onChange={(e) => updateVariantField(variantKey, 'sku', e.target.value)}
                          className="w-36 border rounded px-2 py-1"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => removeVariant(variantKey)}
                          className="text-black hover:bg-black hover:text-white px-3 py-1 rounded border-2 border-black text-xs font-semibold transition-all"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
          {formData.variants.length === 0 && (
            <div className="text-slate-500 text-sm text-center py-4 border rounded bg-slate-50">
              No variants yet. Add colors and sizes, then click "Generate Variants".
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-4 border-t-2 border-black">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border-2 border-black rounded text-sm font-semibold hover:bg-black hover:text-white transition-all"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-black text-white rounded text-sm font-semibold hover:bg-black/90 disabled:opacity-50 transition-all"
        >
          {loading ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  )
}

export default ProductForm

