import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAuditLogs } from '../../services/auditService';
import { useAuthContext } from '../../store/authContext';
import Layout from '../../components/Layout';

const ACTION_LABELS = {
  LOGIN: 'Login',
  ADMIN_BOOTSTRAP: 'Bootstrap Admin',
  PRODUCT_CREATE: 'Product created',
  PRODUCT_UPDATE: 'Product updated',
  PRODUCT_ARCHIVE: 'Product archived',
  PRODUCT_DELETE: 'Product deleted',
  USER_CREATE: 'User created',
  USER_UPDATE: 'User updated',
  USER_PASSWORD_CHANGE: 'Password changed',
  INVENTORY_ADJUST: 'Inventory adjusted',
  INVENTORY_DELETE: 'Inventory deleted',
  ORDER_CREATE: 'Order created',
  ORDER_STATUS_UPDATE: 'Order status updated',
};

const PAGE_SIZE = 20;

function AuditTrailPage() {
  const { user } = useAuthContext();
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    action: '',
    resourceType: '',
    startDate: '',
    endDate: '',
  });

  const loadLogs = async (overrides = {}) => {
    const currentPage = overrides.page !== undefined ? overrides.page : page;
    const currentFilters = overrides.filters !== undefined ? overrides.filters : filters;

    setLoading(true);
    setError('');
    try {
      const params = {
        page: currentPage,
        pageSize: PAGE_SIZE,
        ...(currentFilters.action && { action: currentFilters.action }),
        ...(currentFilters.resourceType && { resourceType: currentFilters.resourceType }),
        ...(currentFilters.startDate && { startDate: currentFilters.startDate }),
        ...(currentFilters.endDate && { endDate: currentFilters.endDate }),
      };
      const data = await fetchAuditLogs(params);
      setLogs(data.items || []);
      setTotal(data.total ?? 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load audit logs');
      setLogs([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [page]);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setPage(1);
    loadLogs({ page: 1, filters });
  };

  const handleClearFilters = () => {
    const cleared = { action: '', resourceType: '', startDate: '', endDate: '' };
    setFilters(cleared);
    setPage(1);
    loadLogs({ page: 1, filters: cleared });
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleString(undefined, {
      dateStyle: 'short',
      timeStyle: 'medium',
    });
  };

  const getActionLabel = (action) => ACTION_LABELS[action] || action;

  if (user?.role !== 'ADMIN') {
    return (
      <Layout>
        <div className="flex items-center justify-center h-full min-h-[60vh]">
          <div className="text-center">
            <h1 className="text-2xl font-semibold mb-2 text-slate-800">Access Denied</h1>
            <p className="text-slate-600 mb-4">You need admin privileges to view the audit trail.</p>
            <Link to="/dashboard" className="text-black hover:underline inline-block font-semibold">
              Go to Dashboard
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black mb-2">Audit Trail</h1>
        <p className="text-black/70 text-sm">View system activity and changes made by users.</p>
      </div>

      {/* Filters */}
      <form
        onSubmit={handleApplyFilters}
        className="bg-white border-2 border-black rounded-lg p-4 mb-6 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium mb-1">Action</label>
            <select
              value={filters.action}
              onChange={(e) => setFilters((f) => ({ ...f, action: e.target.value }))}
              className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="">All</option>
              {Object.entries(ACTION_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Resource type</label>
            <select
              value={filters.resourceType}
              onChange={(e) => setFilters((f) => ({ ...f, resourceType: e.target.value }))}
              className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="">All</option>
              <option value="Auth">Auth</option>
              <option value="User">User</option>
              <option value="Product">Product</option>
              <option value="Inventory">Inventory</option>
              <option value="Order">Order</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">From date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
              className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">To date</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
              className="w-full border-2 border-black rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button
            type="submit"
            className="bg-black text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-black/90 border-2 border-black transition-all"
          >
            Apply filters
          </button>
          <button
            type="button"
            onClick={handleClearFilters}
            className="bg-white text-black px-4 py-2 rounded-lg text-sm font-semibold border-2 border-black hover:bg-black/5 transition-all"
          >
            Clear
          </button>
        </div>
      </form>

      {error && (
        <div className="mb-4 text-red-600 text-sm border-2 border-red-500 bg-red-50 px-4 py-2 rounded">
          {error}
        </div>
      )}

      {loading && (
        <div className="py-8 text-center text-black/60">Loading audit logs...</div>
      )}

      {!loading && (
        <>
          <div className="bg-white shadow-lg rounded-lg border-2 border-black overflow-hidden">
            <div className="max-h-[70vh] overflow-y-auto overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-black bg-black sticky top-0 z-10">
                    <th className="px-4 py-3 text-left text-white font-bold">Time</th>
                    <th className="px-4 py-3 text-left text-white font-bold">User</th>
                    <th className="px-4 py-3 text-left text-white font-bold">Action</th>
                    <th className="px-4 py-3 text-left text-white font-bold">Resource</th>
                    <th className="px-4 py-3 text-left text-white font-bold">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr
                      key={log._id}
                      className="border-b border-black/10 last:border-0 hover:bg-black/5 transition-colors"
                    >
                      <td className="px-4 py-3 text-left text-black whitespace-nowrap">
                        {formatDate(log.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-left align-top">
                        <div className="text-black font-medium">{log.userName || '—'}</div>
                        {log.userEmail && (
                          <div className="text-black/60 text-xs">{log.userEmail}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-left align-top">
                        <span className="font-semibold text-black">
                          {getActionLabel(log.action)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-left text-black align-top">
                        {log.resourceType}
                        {log.resourceId && (
                          <span className="text-black/60 text-xs ml-1">
                            ({String(log.resourceId).slice(-8)})
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-left text-black/80 max-w-xs align-top">
                        {log.details && Object.keys(log.details).length > 0 ? (
                          <span className="text-xs">
                            {JSON.stringify(log.details)}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  ))}
                  {logs.length === 0 && (
                    <tr>
                      <td
                        className="px-4 py-8 text-center text-black/50"
                        colSpan={5}
                      >
                        No audit logs found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-black/70">
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="px-4 py-2 border-2 border-black rounded-lg text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-black/5"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="px-4 py-2 border-2 border-black rounded-lg text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-black/5"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}

export default AuditTrailPage;
