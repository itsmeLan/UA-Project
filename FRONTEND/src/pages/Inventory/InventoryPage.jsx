import { useEffect, useState } from 'react'
import { fetchInventory, adjustInventory, deleteInventory } from '../../services/inventoryService'
import { useAuthContext } from '../../store/authContext'
import Layout from '../../components/Layout'

function InventoryPage() {
  const { user } = useAuthContext()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [adjustingItem, setAdjustingItem] = useState(null)
  const [adjustForm, setAdjustForm] = useState({
    quantity: '',
    changeType: 'IN',
    reason: '',
    reorderLevel: 0,
  })
  const [page, setPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const pageSize = 5000

  const filteredItems = items.filter((inv) => {
    if (!searchQuery) return true;
    const term = searchQuery.toLowerCase();
    const productName = (inv.product?.name || '').toLowerCase();
    const productSku = (inv.product?.sku || '').toLowerCase();
    const variant = inv.product?.variants?.find((v) => String(v._id) === String(inv.variantId));
    const variantColor = (variant?.color || '').toLowerCase();
    const variantSize = (variant?.size || '').toLowerCase();
    return (
      productName.includes(term) ||
      productSku.includes(term) ||
      variantColor.includes(term) ||
      variantSize.includes(term)
    );
  });

  const loadInventory = async (targetPage = page) => {
    try {
      const data = await fetchInventory({ page: targetPage, pageSize })
      setItems(data.items || [])
      setTotalItems(data.total || 0)
      setPage(data.page || targetPage)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load inventory')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadInventory()
  }, [])

  const handleAdjustStock = async (e) => {
    e.preventDefault()
    if (!adjustingItem || !adjustForm.quantity || !adjustForm.reason) {
      alert('Please fill all fields')
      return
    }

    // Ensure variantId is properly formatted
    const variantId = String(adjustingItem.variantId)
    const productId = String(adjustingItem.product._id)

    // Verify variant exists in product before sending
    try {
      await adjustInventory({
        productId: adjustingItem.product._id,
        variantId: adjustingItem.variantId,
        quantity: Number(adjustForm.quantity),
        changeType: adjustForm.changeType,
        reason: adjustForm.reason,
        reorderLevel: Number(adjustForm.reorderLevel),
      })
      setAdjustingItem(null)
      setAdjustForm({ quantity: '', changeType: 'IN', reason: '', reorderLevel: 0 })
      await loadInventory()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to adjust stock')
    }
  }

  const handleDeleteInventory = async (inventoryId) => {
    if (!window.confirm('Are you sure you want to delete this inventory record? This action cannot be undone and will remove all stock information for this product variant.')) {
      return
    }

    try {
      console.log('Deleting inventory record:', inventoryId)
      await deleteInventory(inventoryId)
      await loadInventory()
    } catch (err) {
      console.error('Delete inventory error:', err)
      console.error('Error response:', err.response)
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete inventory record'
      alert(errorMessage)
    }
  }

  return (
    <Layout>
      <div className="mb-4">
        <div className="relative w-full md:w-1/3">
          <input
            type="text"
            placeholder="Search variants, products, SKU..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm"
          />
          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black">🔍</span>
        </div>
      </div>
        {loading && <div>Loading inventory...</div>}
        {error && <div className="text-red-600 mb-2 text-sm">{error}</div>}
        {!loading && !error && (
          <div className="bg-white shadow-lg rounded-lg border-2 border-black overflow-hidden">
            <div className="max-h-[70vh] overflow-y-auto overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-black bg-black sticky top-0 z-10">
                    <th className="text-center px-6 py-3 text-white font-bold">Product</th>
                    <th className="text-center px-6 py-3 text-white font-bold">Variant</th>
                    <th className="text-center px-6 py-3 text-white font-bold">Current Stock</th>
                    <th className="text-center px-6 py-3 text-white font-bold">Reorder Level</th>
                    <th className="text-center px-6 py-3 text-white font-bold">Status</th>
                    {user?.role === 'ADMIN' && <th className="text-center px-6 py-3 text-white font-bold">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((inv) => {
                    const variant =
                      inv.product?.variants?.find((v) => String(v._id) === String(inv.variantId)) ||
                      null
                    const variantLabel = variant
                      ? [variant.size, variant.color].filter(Boolean).join(' / ')
                      : 'Variant'
                    const isOutOfStock = inv.currentStock === 0
                    const isLowStock = inv.currentStock > 0 && inv.currentStock <= (inv.reorderLevel || 0)
                    return (
                      <tr key={inv._id} className="border-b border-black/10 last:border-0 hover:bg-black/5 transition-colors">
                        <td className="px-6 py-4 text-center text-black font-medium">{inv.product?.name || 'Product'}</td>
                        <td className="px-6 py-4 text-center text-black">{variantLabel}</td>
                        <td className="px-6 py-4 font-bold text-center text-black">{inv.currentStock}</td>
                        <td className="px-6 py-4 text-center text-black">{inv.reorderLevel}</td>
                        <td className="px-6 py-4 text-center">
                          {isOutOfStock ? (
                            <span className="px-3 py-1 bg-black text-white rounded-full text-xs font-bold inline-block border-2 border-black">
                              Out of Stock
                            </span>
                          ) : isLowStock ? (
                            <span className="px-3 py-1 bg-black text-white rounded-full text-xs font-bold inline-block border-2 border-black">
                              Low Stock
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-white text-black rounded-full text-xs font-bold inline-block border-2 border-black">
                              OK
                            </span>
                          )}
                        </td>
                        {user?.role === 'ADMIN' && (
                          <td className="px-6 py-4 text-center">
                            <div className="flex space-x-2 justify-center">
                              <button
                                onClick={() => {
                                  setAdjustingItem(inv)
                                  setAdjustForm(prev => ({
                                    ...prev,
                                    reorderLevel: inv.reorderLevel || 0
                                  }))
                                }}
                                className="text-black hover:bg-black hover:text-white px-3 py-1 rounded border-2 border-black text-xs font-semibold transition-all"
                              >
                                Adjust Stock
                              </button>
                              <button
                                onClick={() => handleDeleteInventory(inv._id)}
                                className="text-black hover:bg-red-600 hover:text-white px-3 py-1 rounded border-2 border-black text-xs font-semibold transition-all"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    )
                  })}
                  {filteredItems.length === 0 && (
                    <tr>
                      <td className="px-6 py-8 text-center text-black/50" colSpan={user?.role === 'ADMIN' ? 6 : 5}>
                        No inventory records yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination Controls */}
        {!loading && !error && filteredItems.length > 0 && (
          <div className="flex justify-between items-center mt-4 px-2">
            <p className="text-sm text-black/60">
              Showing {filteredItems.length} records
            </p>
            {totalItems > pageSize && (
              <div className="flex space-x-2">
                <button
                  onClick={() => { setLoading(true); loadInventory(page - 1) }}
                  disabled={page <= 1}
                  className="px-3 py-1 border-2 border-black rounded text-xs font-semibold hover:bg-black hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="px-3 py-1 text-sm font-semibold">
                  Page {page} of {Math.ceil(totalItems / pageSize)}
                </span>
                <button
                  onClick={() => { setLoading(true); loadInventory(page + 1) }}
                  disabled={page >= Math.ceil(totalItems / pageSize)}
                  className="px-3 py-1 border-2 border-black rounded text-xs font-semibold hover:bg-black hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}

        {/* Stock Adjustment Modal */}
        {adjustingItem && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6 border-2 border-black shadow-2xl">
              <h2 className="text-xl font-bold mb-4 text-black">Adjust Stock</h2>
              <div className="mb-4 p-4 bg-black/5 rounded-lg border-2 border-black">
                <p className="text-sm text-black font-semibold mb-2">
                  <span className="font-bold">Product:</span> {adjustingItem.product?.name}
                </p>
                <p className="text-sm text-black font-semibold mb-2">
                  <span className="font-bold">Variant:</span>{' '}
                  {(() => {
                    const variant = adjustingItem.product?.variants?.find(
                      (v) => String(v._id) === String(adjustingItem.variantId)
                    )
                    return variant
                      ? [variant.color, variant.size].filter(Boolean).join(' / ')
                      : 'N/A'
                  })()}
                </p>
                <p className="text-sm text-black font-semibold">
                  <span className="font-bold">Current Stock:</span> {adjustingItem.currentStock} units
                </p>
              </div>
              <form onSubmit={handleAdjustStock} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2 text-black">Change Type</label>
                  <select
                    value={adjustForm.changeType}
                    onChange={(e) => setAdjustForm({ ...adjustForm, changeType: e.target.value })}
                    className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  >
                    <option value="IN">Stock In (Add)</option>
                    <option value="OUT">Stock Out (Remove)</option>
                  </select>
                  <p className="text-xs text-black/50 mt-1">
                    Stock In: Add items to inventory | Stock Out: Remove items from inventory
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-black">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={adjustForm.quantity}
                    onChange={(e) => setAdjustForm({ ...adjustForm, quantity: e.target.value })}
                    className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-black">Reorder Level</label>
                  <input
                    type="number"
                    min="0"
                    value={adjustForm.reorderLevel}
                    onChange={(e) => setAdjustForm({ ...adjustForm, reorderLevel: e.target.value })}
                    className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    required
                  />
                  <p className="text-xs text-black/50 mt-1">
                    System will notify you when stock drops to or below this level.
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-black">Reason</label>
                  <textarea
                    value={adjustForm.reason}
                    onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })}
                    className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    rows="3"
                    placeholder="e.g., Initial stock, Return, Damage, Restock, etc."
                    required
                  />
                </div>
                <div className="flex justify-end space-x-3 pt-4 border-t-2 border-black">
                  <button
                    type="button"
                    onClick={() => {
                      setAdjustingItem(null)
                      setAdjustForm({ quantity: '', changeType: 'IN', reason: '', reorderLevel: 0 })
                    }}
                    className="px-4 py-2 border-2 border-black rounded text-sm font-semibold hover:bg-black hover:text-white transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-black text-white rounded text-sm font-semibold hover:bg-black/90 transition-all"
                  >
                    Adjust Stock
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
    </Layout>
  )
}

export default InventoryPage


