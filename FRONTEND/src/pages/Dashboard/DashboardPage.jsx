import { useEffect, useState } from 'react';
import { fetchDashboardSummary } from '../../services/dashboardService';
import Layout from '../../components/Layout';

function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchDashboardSummary();
        setSummary(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const formatCurrency = (amount) => {
    const numeric = Number(amount);
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(
      Number.isFinite(numeric) ? numeric : 0
    );
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Layout>
      {loading && (
        <div className="flex items-center justify-center h-64">
          <div className="text-slate-500">Loading dashboard...</div>
        </div>
      )}
      {error && (
        <div className="mb-4 p-4 bg-white border-2 border-black rounded-lg text-black text-sm font-semibold">{error}</div>
      )}
      {!loading && !error && summary && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="bg-white p-6 rounded-lg shadow-lg border-2 border-black">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-black/60 text-sm mb-1 font-medium">Total Products</p>
                  <p className="text-3xl font-bold text-black">{summary.totalProducts || 0}</p>
                  <p className="text-xs text-black/40 mt-1">Total Products</p>
                </div>
                <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center text-white text-2xl">
                  📦
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-lg border-2 border-black">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-black/60 text-sm mb-1 font-medium">Orders</p>
                  <p className="text-3xl font-bold text-black">{summary.ordersTodayCount || 0}</p>
                  <p className="text-xs text-black/40 mt-1">Orders Today</p>
                </div>
                <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center text-white text-2xl">
                  🛒
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-lg border-2 border-black">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-black/60 text-sm mb-1 font-medium">Total Stock</p>
                  <p className="text-3xl font-bold text-black">{summary.totalStock || 0}</p>
                  <p className="text-xs text-black/40 mt-1">Total Stock</p>
                </div>
                <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center text-white text-2xl">
                  📊
                </div>
              </div>
            </div>

            <div className="bg-black p-6 rounded-lg shadow-lg border-2 border-black">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/60 text-sm mb-1 font-medium">Out of Stock</p>
                  <p className="text-3xl font-bold text-white">{summary.outOfStockCount || 0}</p>
                  <p className="text-xs text-white/40 mt-1">
                    Low Stock (1 unit): {summary.lowStockCount || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center text-black text-2xl">
                  ⚠️
                </div>
              </div>
            </div>
          </div>

          {/* Sales Today Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div className="bg-black p-6 rounded-lg shadow-lg border-2 border-black">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/60 text-sm mb-1 font-medium">Sales Today</p>
                  <p className="text-3xl font-bold text-white">{formatCurrency(summary.salesTodayAmount)}</p>
                  <p className="text-xs text-white/40 mt-1">
                    {summary.ordersTodayCount || 0} order{(summary.ordersTodayCount || 0) === 1 ? '' : 's'} today
                  </p>
                </div>
                <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center text-black text-2xl">
                  💰
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-white/20">
                <div className="flex items-center justify-between text-xs text-white/70">
                  <span>Avg / order</span>
                  <span className="font-semibold text-white">
                    {formatCurrency(
                      (Number(summary.salesTodayAmount) || 0) / Math.max(1, Number(summary.ordersTodayCount) || 0)
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-lg shadow-lg border-2 border-black col-span-2">
              <div className="p-6 border-b-2 border-black">
                <h2 className="text-xl font-bold text-black">Recent Orders</h2>
              </div>
              <div className="max-h-[420px] overflow-y-auto overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-black bg-black sticky top-0 z-10">
                      <th className="text-left px-6 py-3 text-white font-bold">Order #</th>
                      <th className="text-left px-6 py-3 text-white font-bold">Channel</th>
                      <th className="text-left px-6 py-3 text-white font-bold">Status</th>
                      <th className="text-left px-6 py-3 text-white font-bold">Total</th>
                      <th className="text-left px-6 py-3 text-white font-bold">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.recentOrders && summary.recentOrders.length > 0 ? (
                      summary.recentOrders.map((order) => (
                        <tr key={order._id} className="border-b border-black/10 last:border-0 hover:bg-black/5 transition-colors">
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
                          <td className="px-6 py-4 font-bold text-black">
                            {formatCurrency(order.totalAmount)}
                          </td>
                          <td className="px-6 py-4 text-black/70">{formatDate(order.createdAt)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="px-6 py-8 text-center text-black/50" colSpan={5}>
                          No orders yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}

export default DashboardPage;

