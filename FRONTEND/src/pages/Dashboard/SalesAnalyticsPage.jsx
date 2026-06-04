import { useEffect, useState } from 'react';
import { fetchSalesStats } from '../../services/dashboardService';
import Layout from '../../components/Layout';

const GROUP_OPTIONS = [
  { value: 'day', label: 'Per Day' },
  { value: 'month', label: 'Per Month' },
  { value: 'year', label: 'Per Year' },
  { value: 'none', label: 'No Grouping' },
];

function SalesAnalyticsPage() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [groupBy, setGroupBy] = useState('day');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadStats = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        groupBy,
      };
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const data = await fetchSalesStats(params);
      setStats(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load sales stats');
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatCurrency = (amount) => {
    const numeric = Number(amount);
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
    }).format(Number.isFinite(numeric) ? numeric : 0);
  };

  const formatBucketLabel = (key) => {
    if (!key) return '';
    if (groupBy === 'year') return key;
    if (groupBy === 'month') {
      // key like 2025-02
      const [y, m] = key.split('-');
      const d = new Date(Number(y), Number(m) - 1, 1);
      return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    }
    // day or default: YYYY-MM-DD
    const d = new Date(key);
    if (Number.isNaN(d.getTime())) return key;
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black mb-2">Sales Analytics</h1>
        <p className="text-black/70 text-sm">
          Track how much sales you made over a specific date range, grouped by day, month, or year.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border-2 border-black rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium mb-1">From date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">To date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Group by</label>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value)}
              className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            >
              {GROUP_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button
            type="button"
            onClick={loadStats}
            className="bg-black text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-black/90 border-2 border-black transition-all"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={() => {
              setStartDate('');
              setEndDate('');
              setGroupBy('day');
              setStats(null);
              loadStats();
            }}
            className="bg-white text-black px-4 py-2 rounded-lg text-sm font-semibold border-2 border-black hover:bg-black/5 transition-all"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => {
              const params = new URLSearchParams({ groupBy });
              if (startDate) params.append('startDate', startDate);
              if (endDate) params.append('endDate', endDate);
              window.open(`/sales/report?${params.toString()}`, '_blank');
            }}
            className="ml-auto bg-black text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-black/90 border-2 border-black transition-all flex items-center gap-2"
          >
            📄 Generate Report
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 text-red-600 text-sm border-2 border-red-500 bg-red-50 px-4 py-2 rounded">
          {error}
        </div>
      )}

      {loading && <div className="py-8 text-center text-black/60">Loading sales data...</div>}

      {!loading && stats && (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-white p-6 rounded-lg shadow-lg border-2 border-black">
              <p className="text-black/60 text-sm mb-1 font-medium">Total Sales</p>
              <p className="text-3xl font-bold text-black">{formatCurrency(stats.totalSales)}</p>
              <p className="text-xs text-black/40 mt-1">Sum of all order totals</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-lg border-2 border-black">
              <p className="text-black/60 text-sm mb-1 font-medium">Orders</p>
              <p className="text-3xl font-bold text-black">{stats.orderCount || 0}</p>
              <p className="text-xs text-black/40 mt-1">PAID / FULFILLED within range</p>
            </div>
            <div className="bg-black p-6 rounded-lg shadow-lg border-2 border-black">
              <p className="text-white/60 text-sm mb-1 font-medium">Avg Order Value</p>
              <p className="text-3xl font-bold text-white">{formatCurrency(stats.avgOrderValue || 0)}</p>
              <p className="text-xs text-white/40 mt-1">Total sales / order count</p>
            </div>
          </div>

          {/* Buckets table */}
          {groupBy !== 'none' && (
            <div className="bg-white shadow-lg rounded-lg border-2 border-black overflow-hidden">
              <div className="max-h-[60vh] overflow-y-auto overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-black bg-black sticky top-0 z-10">
                      <th className="px-6 py-3 text-left text-white font-bold">
                        {groupBy === 'day' ? 'Date' : groupBy === 'month' ? 'Month' : 'Year'}
                      </th>
                      <th className="px-6 py-3 text-right text-white font-bold">Total Sales</th>
                      <th className="px-6 py-3 text-right text-white font-bold">Orders</th>
                      <th className="px-6 py-3 text-right text-white font-bold">Avg / Order</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.buckets && stats.buckets.length > 0 ? (
                      stats.buckets.map((b) => (
                        <tr
                          key={b.key}
                          className="border-b border-black/10 last:border-0 hover:bg-black/5 transition-colors"
                        >
                          <td className="px-6 py-3 text-left text-black">{formatBucketLabel(b.key)}</td>
                          <td className="px-6 py-3 text-right text-black font-semibold">
                            {formatCurrency(b.totalSales || 0)}
                          </td>
                          <td className="px-6 py-3 text-right text-black">{b.orderCount || 0}</td>
                          <td className="px-6 py-3 text-right text-black">
                            {formatCurrency(
                              (b.totalSales || 0) / Math.max(1, Number(b.orderCount) || 0)
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="px-6 py-8 text-center text-black/50" colSpan={4}>
                          No sales data for this range.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}

export default SalesAnalyticsPage;

