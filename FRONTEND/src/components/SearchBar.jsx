import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { fetchProducts } from '../services/productService';
import { fetchOrders } from '../services/orderService';
import { fetchInventory } from '../services/inventoryService';

function SearchBar() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const currentPath = location.pathname;

  useEffect(() => {
    if (searchQuery.trim().length > 2) {
      performSearch();
    } else {
      setSearchResults([]);
      setShowResults(false);
    }
  }, [searchQuery, currentPath]);

  const performSearch = async () => {
    setLoading(true);
    try {
      let results = [];

      if (currentPath.startsWith('/products') || currentPath === '/dashboard') {
        // Search products
        const data = await fetchProducts({ search: searchQuery, pageSize: 5 });
        results = (data.items || []).map((item) => ({
          type: 'product',
          id: item._id,
          title: item.name,
          subtitle: `SKU: ${item.sku}`,
          status: item.status,
          path: '/products',
        }));
      } else if (currentPath.startsWith('/orders')) {
        // Search orders
        const data = await fetchOrders({ pageSize: 5 });
        const filtered = (data.items || []).filter(
          (order) =>
            order.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.customerName?.toLowerCase().includes(searchQuery.toLowerCase())
        );
        results = filtered.slice(0, 5).map((item) => ({
          type: 'order',
          id: item._id,
          title: `Order ${item.orderNumber}`,
          subtitle: `Customer: ${item.customerName || 'N/A'}`,
          status: item.status,
          path: '/orders',
        }));
      } else if (currentPath.startsWith('/inventory')) {
        // Search inventory
        const data = await fetchInventory({ pageSize: 50 });
        const filtered = (data.items || []).filter(
          (item) =>
            item.product?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.product?.sku?.toLowerCase().includes(searchQuery.toLowerCase())
        );
        results = filtered.slice(0, 5).map((item) => ({
          type: 'inventory',
          id: item._id,
          title: item.product?.name || 'Product',
          subtitle: `Stock: ${item.currentStock}`,
          status: item.currentStock === 0 ? 'out' : item.currentStock === 1 ? 'low' : 'ok',
          path: '/inventory',
        }));
      }

      setSearchResults(results);
      setShowResults(results.length > 0);
    } catch (err) {
      console.error('Search error:', err);
      setSearchResults([]);
      setShowResults(false);
    } finally {
      setLoading(false);
    }
  };

  const handleResultClick = (result) => {
    setSearchQuery('');
    setShowResults(false);
    navigate(result.path);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setShowResults(false);
      setSearchQuery('');
    }
  };

  return (
    <div className="relative hidden md:block">
      <input
        type="text"
        placeholder="Search..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onFocus={() => searchResults.length > 0 && setShowResults(true)}
        onBlur={() => setTimeout(() => setShowResults(false), 200)}
        onKeyDown={handleKeyDown}
        className="pl-10 pr-4 py-2 border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm bg-white w-64"
      />
      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black">🔍</span>
      
      {showResults && (
        <div className="absolute top-full mt-2 w-96 bg-white border-2 border-black rounded-lg shadow-2xl z-50 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="p-4 text-center text-black/50">Searching...</div>
          ) : searchResults.length > 0 ? (
            <>
              <div className="p-2 border-b-2 border-black bg-black text-white text-xs font-bold px-4 py-2">
                Search Results ({searchResults.length})
              </div>
              {searchResults.map((result) => (
                <button
                  key={result.id}
                  onClick={() => handleResultClick(result)}
                  className="w-full text-left p-4 hover:bg-black/5 transition-colors border-b border-black/10 last:border-0"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-black text-sm">{result.title}</p>
                      <p className="text-xs text-black/60 mt-1">{result.subtitle}</p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-bold border-2 ${
                        result.status === 'ACTIVE' || result.status === 'ok'
                          ? 'bg-white text-black border-black'
                          : result.status === 'ARCHIVED' || result.status === 'low' || result.status === 'out'
                          ? 'bg-black text-white border-black'
                          : 'bg-white text-black border-black'
                      }`}
                    >
                      {result.status}
                    </span>
                  </div>
                </button>
              ))}
            </>
          ) : (
            <div className="p-4 text-center text-black/50">No results found</div>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchBar;

