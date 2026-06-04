import { useEffect, useState } from 'react'
import { fetchProducts, createProduct, updateProduct, archiveProduct, deleteProduct } from '../../services/productService'
import { useAuthContext } from '../../store/authContext'
import Layout from '../../components/Layout'
import ProductForm from '../../components/ProductForm'

function ProductsPage() {
  const { user } = useAuthContext()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  const filteredProducts = products.filter(p => {
    if (!searchQuery) return true;
    const term = searchQuery.toLowerCase();
    return (p.name || '').toLowerCase().includes(term) || (p.sku || '').toLowerCase().includes(term);
  });

  const loadProducts = async () => {
    try {
      const data = await fetchProducts()
      setProducts(data.items || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  const handleSave = async (formData) => {
    try {
      if (editingProduct) {
        await updateProduct(editingProduct._id, formData)
        alert('Product updated successfully')
      } else {
        await createProduct(formData)
        alert('Product created successfully')
      }
      setShowForm(false)
      setEditingProduct(null)
      await loadProducts()
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to save product'
      alert(errorMessage)
      throw err // Re-throw so ProductForm can handle it
    }
  }

  const handleArchive = async (productId) => {
    if (window.confirm('Are you sure you want to archive this product?')) {
      try {
        await archiveProduct(productId)
        await loadProducts()
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to archive product')
      }
    }
  }

  const handleDelete = async (productId) => {
    if (!window.confirm('Permanently delete this product? This will also remove all inventory records for this product and cannot be undone.')) {
      return
    }
    try {
      await deleteProduct(productId)
      await loadProducts()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete product')
    }
  }

  return (
    <Layout>
        <div className="mb-4 flex justify-between items-center">
          <div className="flex-1 mr-4">
            <div className="relative w-full md:w-1/2">
              <input
                type="text"
                placeholder="Search products by name or SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm"
              />
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black">🔍</span>
            </div>
            {error && <div className="text-red-600 mt-2 text-sm">{error}</div>}
          </div>
          {user?.role === 'ADMIN' && (
            <button
              onClick={() => {
                setEditingProduct(null)
                setShowForm(true)
              }}
              className="bg-black text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-black/90 border-2 border-black transition-all"
            >
              + Create Product
            </button>
          )}
        </div>

        {loading && <div>Loading products...</div>}
        {!loading && (
          <div className="bg-white shadow-lg rounded-lg border-2 border-black overflow-hidden">
            <div className="max-h-[70vh] overflow-y-auto overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-black bg-black sticky top-0 z-10">
                    <th className="text-center px-6 py-3 text-white font-bold">Name</th>
                    <th className="text-center px-6 py-3 text-white font-bold">SKU</th>
                    <th className="text-center px-6 py-3 text-white font-bold">Status</th>
                    <th className="text-center px-6 py-3 text-white font-bold">Variants</th>
                    {user?.role === 'ADMIN' && <th className="text-center px-6 py-3 text-white font-bold">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p._id} className="border-b border-black/10 last:border-0 hover:bg-black/5 transition-colors">
                      <td className="px-6 py-4 text-center text-black font-medium">{p.name}</td>
                      <td className="px-6 py-4 font-mono text-xs text-center text-black">{p.sku}</td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold inline-block border-2 ${
                            p.status === 'ACTIVE' ? 'bg-white text-black border-black' : 'bg-black text-white border-black'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center text-black font-semibold">{p.variants?.length || 0}</td>
                      {user?.role === 'ADMIN' && (
                        <td className="px-6 py-4 text-center">
                          <div className="flex space-x-2 justify-center">
                            <button
                              onClick={() => {
                                setEditingProduct(p)
                                setShowForm(true)
                              }}
                              className="text-black hover:bg-black hover:text-white px-3 py-1 rounded border-2 border-black text-xs font-semibold transition-all"
                            >
                              Edit
                            </button>
                            {p.status === 'ACTIVE' && (
                              <button
                                onClick={() => handleArchive(p._id)}
                                className="text-black hover:bg-black hover:text-white px-3 py-1 rounded border-2 border-black text-xs font-semibold transition-all"
                              >
                                Archive
                              </button>
                            )}
                            <button
                              onClick={() => handleDelete(p._id)}
                              className="text-black hover:bg-red-600 hover:text-white px-3 py-1 rounded border-2 border-black text-xs font-semibold transition-all"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td className="px-6 py-8 text-center text-black/50" colSpan={user?.role === 'ADMIN' ? 5 : 4}>
                        No products yet. {user?.role === 'ADMIN' && 'Click \"Create Product\" to add one.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Product Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 border-2 border-black shadow-2xl">
              <h2 className="text-xl font-bold mb-4 text-black">
                {editingProduct ? 'Edit Product' : 'Create New Product'}
              </h2>
              <ProductForm
                product={editingProduct}
                onSave={handleSave}
                onCancel={() => {
                  setShowForm(false)
                  setEditingProduct(null)
                }}
              />
            </div>
          </div>
        )}
    </Layout>
  )
}

export default ProductsPage


