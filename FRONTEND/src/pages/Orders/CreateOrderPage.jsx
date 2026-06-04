import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { fetchProducts } from '../../services/productService'
import { fetchInventory } from '../../services/inventoryService'
import { createOrder } from '../../services/orderService'
import Layout from '../../components/Layout'

function CreateOrderPage() {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(true)
  const [orderForm, setOrderForm] = useState({
    channel: 'MANUAL',
    customerName: '',
    customerContact: '',
    items: [],
  })
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [itemQuantity, setItemQuantity] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [productsData, inventoryData] = await Promise.all([
          fetchProducts({ pageSize: 100 }),
          fetchInventory({ pageSize: 100 }),
        ])
        setProducts(productsData.items || [])
        setInventory(inventoryData.items || [])
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load data')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const getAvailableStock = (productId, variantId) => {
    const inv = inventory.find(
      (i) => String(i.product?._id) === String(productId) && String(i.variantId) === String(variantId)
    )
    return inv?.currentStock || 0
  }

  const handleAddItem = () => {
    if (!selectedProduct || !selectedVariant || !itemQuantity || itemQuantity < 1) {
      alert('Please select a product variant and enter quantity')
      return
    }

    const variant = selectedProduct.variants.find((v) => String(v._id) === String(selectedVariant))
    if (!variant) return

    const availableStock = getAvailableStock(selectedProduct._id, selectedVariant)
    if (itemQuantity > availableStock) {
      alert(`Insufficient stock. Available: ${availableStock}`)
      return
    }

    const existingItemIndex = orderForm.items.findIndex(
      (item) => item.productId === selectedProduct._id && item.variantId === selectedVariant
    )

    if (existingItemIndex >= 0) {
      const updatedItems = [...orderForm.items]
      updatedItems[existingItemIndex].quantity += itemQuantity
      setOrderForm({ ...orderForm, items: updatedItems })
    } else {
      setOrderForm({
        ...orderForm,
        items: [
          ...orderForm.items,
          {
            productId: selectedProduct._id,
            variantId: selectedVariant,
            quantity: itemQuantity,
          },
        ],
      })
    }

    setSelectedProduct(null)
    setSelectedVariant(null)
    setItemQuantity(1)
  }

  const removeItem = (index) => {
    setOrderForm({
      ...orderForm,
      items: orderForm.items.filter((_, i) => i !== index),
    })
  }

  const updateItemQuantity = (index, newQuantity) => {
    const updatedItems = [...orderForm.items]
    updatedItems[index].quantity = Math.max(1, parseInt(newQuantity) || 1)
    setOrderForm({ ...orderForm, items: updatedItems })
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(amount || 0);
  };

  const calculateTotal = () => {
    return orderForm.items.reduce((total, item) => {
      const product = products.find((p) => String(p._id) === String(item.productId))
      const variant = product?.variants?.find((v) => String(v._id) === String(item.variantId))
      return total + (variant?.price || 0) * item.quantity
    }, 0)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (orderForm.items.length === 0) {
      alert('Please add at least one item to the order')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await createOrder(orderForm)
      navigate('/orders')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create order')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div>Loading...</div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        {error && (
          <div className="bg-white border-2 border-black text-black px-4 py-2 rounded mb-4 text-sm font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Order Info */}
          <div className="bg-white p-6 rounded-lg border-2 border-black shadow-lg">
            <h2 className="text-lg font-bold mb-4 text-black">Order Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Channel *</label>
                <select
                  value={orderForm.channel}
                  onChange={(e) => setOrderForm({ ...orderForm, channel: e.target.value })}
                  className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  required
                >
                  <option value="MANUAL">Manual</option>
                  <option value="WEBSITE">Website</option>
                  <option value="POS">POS</option>
                  <option value="INSTAGRAM">Instagram</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Customer Name</label>
                <input
                  type="text"
                  value={orderForm.customerName}
                  onChange={(e) => setOrderForm({ ...orderForm, customerName: e.target.value })}
                  className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium mb-1">Customer Contact</label>
              <input
                type="text"
                value={orderForm.customerContact}
                onChange={(e) => setOrderForm({ ...orderForm, customerContact: e.target.value })}
                className="w-full border rounded px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Add Items */}
          <div className="bg-white p-6 rounded-lg border-2 border-black shadow-lg">
            <h2 className="text-lg font-bold mb-4 text-black">Add Items</h2>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-1">Product</label>
                <select
                  value={selectedProduct?._id || ''}
                  onChange={(e) => {
                    const product = products.find((p) => String(p._id) === e.target.value)
                    setSelectedProduct(product || null)
                    setSelectedVariant(null)
                  }}
                  className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                >
                  <option value="">Select Product</option>
                  {products
                    .filter((p) => p.status === 'ACTIVE')
                    .map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Variant</label>
                <select
                  value={selectedVariant || ''}
                  onChange={(e) => setSelectedVariant(e.target.value)}
                  className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  disabled={!selectedProduct}
                >
                        <option value="">Select Variant</option>
                  {selectedProduct?.variants?.map((v) => {
                      const stock = getAvailableStock(selectedProduct._id, v._id)
                      return (
                        <option key={v._id} value={v._id}>
                          {[v.size, v.color].filter(Boolean).join(' / ')} - Stock: {stock} - {formatCurrency(v.price)}
                        </option>
                      )
                    })}
                </select>
              </div>
              <div className="flex items-end">
                <div className="flex-1 mr-2">
                  <label className="block text-sm font-medium mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={itemQuantity}
                    onChange={(e) => setItemQuantity(parseInt(e.target.value) || 1)}
                    className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="bg-black text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-black/90 border-2 border-black transition-all"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="bg-white p-6 rounded-lg border-2 border-black shadow-lg">
            <h2 className="text-lg font-bold mb-4 text-black">Order Items</h2>
            {orderForm.items.length === 0 ? (
              <div className="text-center text-slate-500 py-8">No items added yet</div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-black bg-black">
                    <th className="text-center px-6 py-3 text-white font-bold">Product</th>
                    <th className="text-center px-6 py-3 text-white font-bold">Variant</th>
                    <th className="text-center px-6 py-3 text-white font-bold">Price</th>
                    <th className="text-center px-6 py-3 text-white font-bold">Quantity</th>
                    <th className="text-center px-6 py-3 text-white font-bold">Total</th>
                    <th className="text-center px-6 py-3 text-white font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orderForm.items.map((item, index) => {
                    const product = products.find((p) => String(p._id) === String(item.productId))
                    const variant = product?.variants?.find((v) => String(v._id) === String(item.variantId))
                    const lineTotal = (variant?.price || 0) * item.quantity
                    return (
                      <tr key={index} className="border-b border-black/10">
                        <td className="px-6 py-4 text-center text-black font-medium">{product?.name || 'N/A'}</td>
                        <td className="px-6 py-4 text-center text-black">
                          {variant ? [variant.size, variant.color].filter(Boolean).join(' / ') : 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-center text-black font-semibold">{formatCurrency(variant?.price || 0)}</td>
                        <td className="px-6 py-4 text-center">
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => updateItemQuantity(index, e.target.value)}
                            className="w-20 border-2 border-black rounded px-2 py-1 text-sm mx-auto focus:outline-none focus:ring-2 focus:ring-black"
                          />
                        </td>
                        <td className="px-6 py-4 font-bold text-center text-black">{formatCurrency(lineTotal)}</td>
                        <td className="px-6 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => removeItem(index)}
                            className="text-black hover:bg-black hover:text-white px-3 py-1 rounded border-2 border-black text-xs font-semibold transition-all"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-black font-bold bg-black/5">
                    <td colSpan="4" className="px-6 py-3 text-right text-black">Total:</td>
                    <td className="px-6 py-3 text-center text-black">{formatCurrency(calculateTotal())}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            )}
          </div>

          {/* Submit */}
          <div className="flex justify-end space-x-3">
            <Link
              to="/orders"
              className="px-6 py-2 border-2 border-black rounded-lg text-sm font-semibold hover:bg-black hover:text-white transition-all"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting || orderForm.items.length === 0}
              className="px-6 py-2 bg-black text-white rounded-lg text-sm font-semibold hover:bg-black/90 disabled:opacity-50 transition-all"
            >
              {submitting ? 'Creating Order...' : 'Create Order'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  )
}

export default CreateOrderPage

