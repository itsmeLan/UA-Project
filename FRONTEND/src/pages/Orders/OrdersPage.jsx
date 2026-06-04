import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchOrders, fetchOrderById, updateOrderStatus } from '../../services/orderService';
import Layout from '../../components/Layout';

function OrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOrders = orders.filter((order) => {
    if (!searchQuery) return true;
    const term = searchQuery.toLowerCase();
    const orderNum = (order.orderNumber || '').toLowerCase();
    const customer = (order.customerName || '').toLowerCase();
    return orderNum.includes(term) || customer.includes(term);
  });

  useEffect(() => {
    loadOrders();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(amount || 0);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleViewOrder = async (orderId) => {
    try {
      const order = await fetchOrderById(orderId);
      setOrderDetails(order);
      setSelectedOrder(orderId);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load order details');
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    if (!window.confirm(`Change order status to ${newStatus}?`)) return;
    try {
      await updateOrderStatus(orderId, newStatus);
      await loadOrders();
      if (selectedOrder === orderId) {
        const updated = await fetchOrderById(orderId);
        setOrderDetails(updated);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const loadOrders = async () => {
    try {
      const data = await fetchOrders();
      setOrders(data.items || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
        <div className="mb-4 flex justify-between items-center">
          <div className="flex-1 mr-4">
            <div className="relative w-full md:w-1/2">
              <input
                type="text"
                placeholder="Search orders by order # or customer name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm"
              />
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black">🔍</span>
            </div>
            {error && <div className="text-red-600 mt-2 text-sm">{error}</div>}
          </div>
          <Link
            to="/orders/create"
            className="bg-black text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-black/90 border-2 border-black transition-all"
          >
            + Create Order
          </Link>
        </div>

        {loading && <div>Loading orders...</div>}
        {!loading && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Orders List */}
            <div className={`${orderDetails ? 'lg:col-span-2' : 'lg:col-span-3'} bg-white shadow-lg rounded-lg border-2 border-black overflow-hidden`}>
              <div className="max-h-[70vh] overflow-y-auto overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-black bg-black sticky top-0 z-10">
                      <th className="text-left px-6 py-3 text-white font-bold min-w-[120px]">Order #</th>
                      <th className="text-left px-6 py-3 text-white font-bold min-w-[100px]">Channel</th>
                      <th className="text-left px-6 py-3 text-white font-bold min-w-[100px]">Status</th>
                      <th className="text-left px-6 py-3 text-white font-bold min-w-[100px]">Total</th>
                      <th className="text-left px-6 py-3 text-white font-bold min-w-[120px]">Date</th>
                      <th className="text-left px-6 py-3 text-white font-bold min-w-[80px]">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => (
                      <tr
                        key={order._id}
                        className={`border-b border-black/10 last:border-0 cursor-pointer hover:bg-black/5 transition-colors ${
                          selectedOrder === order._id ? 'bg-black/10' : ''
                        }`}
                        onClick={() => handleViewOrder(order._id)}
                      >
                        <td className="px-6 py-4 font-mono text-xs text-black font-semibold">{order.orderNumber}</td>
                        <td className="px-6 py-4 text-black">{order.channel || 'MANUAL'}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold inline-block border-2 ${
                              order.status === 'FULFILLED'
                                ? 'bg-white text-black border-black'
                                : order.status === 'CANCELLED'
                                ? 'bg-black text-white border-black'
                                : order.status === 'PAID'
                                ? 'bg-white text-black border-black'
                                : 'bg-black text-white border-black'
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold text-black">{formatCurrency(order.totalAmount)}</td>
                        <td className="px-6 py-4 text-black/70">{formatDate(order.createdAt)}</td>
                        <td className="px-6 py-4">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewOrder(order._id);
                            }}
                            className="text-black hover:bg-black hover:text-white px-3 py-1 rounded border-2 border-black text-xs font-semibold transition-all"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredOrders.length === 0 && (
                      <tr>
                        <td className="px-6 py-8 text-center text-black/50" colSpan={6}>
                          No orders found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Order Details Sidebar */}
            {orderDetails && (
              <div className="bg-white shadow-lg rounded-lg border-2 border-black p-6">
                <div className="flex justify-between items-center mb-4 border-b-2 border-black pb-4">
                  <h2 className="text-lg font-bold text-black">Order Details</h2>
                  <button
                    onClick={() => {
                      setOrderDetails(null);
                      setSelectedOrder(null);
                    }}
                    className="text-black hover:bg-black hover:text-white w-8 h-8 rounded border-2 border-black transition-all"
                  >
                    ✕
                  </button>
                </div>
                <div className="space-y-3 text-sm">
                  <div>
                    <strong>Order #:</strong> <span className="font-mono">{orderDetails.orderNumber}</span>
                  </div>
                  <div>
                    <strong className="text-black">Status:</strong>{' '}
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold inline-block border-2 ${
                        orderDetails.status === 'FULFILLED'
                          ? 'bg-white text-black border-black'
                          : orderDetails.status === 'CANCELLED'
                          ? 'bg-black text-white border-black'
                          : orderDetails.status === 'PAID'
                          ? 'bg-white text-black border-black'
                          : 'bg-black text-white border-black'
                      }`}
                    >
                      {orderDetails.status}
                    </span>
                  </div>
                  <div>
                    <strong>Channel:</strong> {orderDetails.channel || 'MANUAL'}
                  </div>
                  {orderDetails.customerName && (
                    <div>
                      <strong>Customer:</strong> {orderDetails.customerName}
                    </div>
                  )}
                  <div>
                    <strong>Date:</strong> {formatDate(orderDetails.createdAt)}
                  </div>
                  <div className="pt-3 border-t">
                    <strong>Items:</strong>
                    <div className="mt-2 space-y-2">
                      {orderDetails.items?.map((item, idx) => (
                        <div key={idx} className="bg-slate-50 p-2 rounded text-xs">
                          <div>{item.productName}</div>
                          {item.variantAttributes && (
                            <div className="text-slate-600">
                              {[item.variantAttributes.size, item.variantAttributes.color]
                                .filter(Boolean)
                                .join(' / ')}
                            </div>
                          )}
                          <div className="flex justify-between mt-1">
                            <span>
                              {item.quantity} × {formatCurrency(item.unitPrice)}
                            </span>
                            <span className="font-semibold">{formatCurrency(item.lineTotal)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="pt-3 border-t">
                    <div className="flex justify-between font-semibold">
                      <span>Total:</span>
                      <span>{formatCurrency(orderDetails.totalAmount)}</span>
                    </div>
                  </div>
                  <div className="pt-3 border-t-2 border-black">
                    <strong className="text-black">Update Status:</strong>
                    <div className="mt-2 space-y-1">
                      {['PENDING', 'PAID', 'FULFILLED', 'CANCELLED'].map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(orderDetails._id, status)}
                          disabled={orderDetails.status === status}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold border-2 transition-all ${
                            orderDetails.status === status
                              ? 'bg-black text-white border-black cursor-not-allowed'
                              : 'bg-white text-black border-black hover:bg-black hover:text-white'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
    </Layout>
  );
}

export default OrdersPage;

