import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCollections, fetchCollectionDocuments } from '../../services/databaseService';
import { useAuthContext } from '../../store/authContext';
import Layout from '../../components/Layout';

const PAGE_SIZE = 25;
const PREVIEW_KEYS = ['_id', 'name', 'email', 'sku', 'orderNumber', 'status', 'action', 'createdAt', 'updatedAt'];

function DatabasePage() {
  const { user } = useAuthContext();
  const [collections, setCollections] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState('');
  const [data, setData] = useState({ items: [], total: 0, label: '' });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingCollections, setLoadingCollections] = useState(true);
  const [error, setError] = useState('');
  const [viewDoc, setViewDoc] = useState(null);

  const loadCollections = async () => {
    setLoadingCollections(true);
    try {
      const res = await fetchCollections();
      setCollections(res.collections || []);
      if (res.collections?.length && !selectedCollection) {
        setSelectedCollection(res.collections[0].name);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load collections');
    } finally {
      setLoadingCollections(false);
    }
  };

  const loadDocuments = async () => {
    if (!selectedCollection) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetchCollectionDocuments(selectedCollection, page, PAGE_SIZE);
      setData({
        items: res.items || [],
        total: res.total ?? 0,
        label: res.label || selectedCollection,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load documents');
      setData({ items: [], total: 0, label: '' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCollections();
  }, []);

  useEffect(() => {
    if (selectedCollection) loadDocuments();
  }, [selectedCollection, page]);

  const columns = (() => {
    if (data.items.length === 0) return PREVIEW_KEYS;
    const keys = Object.keys(data.items[0]);
    return PREVIEW_KEYS.filter((k) => keys.includes(k)).concat(
      keys.filter((k) => !PREVIEW_KEYS.includes(k)).slice(0, 4)
    );
  })();

  const totalPages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));

  const formatValue = (val) => {
    if (val == null) return '—';
    if (typeof val === 'object') return JSON.stringify(val).slice(0, 50) + (JSON.stringify(val).length > 50 ? '…' : '');
    if (typeof val === 'string' && val.length > 30) return val.slice(0, 30) + '…';
    return String(val);
  };

  if (user?.role !== 'ADMIN') {
    return (
      <Layout>
        <div className="flex items-center justify-center h-full min-h-[60vh]">
          <div className="text-center">
            <h1 className="text-2xl font-semibold mb-2 text-slate-800">Access Denied</h1>
            <p className="text-slate-600 mb-4">You need admin privileges to view the database.</p>
            <Link to="/dashboard" className="text-black hover:underline inline-block font-semibold">
              Go to Dashboard
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black mb-2">Database Browser</h1>
        <p className="text-black/70 text-sm">
          View MongoDB collections and documents. Read-only. For full management use MongoDB Compass (see DATABASE_GUIDE.md).
        </p>
      </div>

      {loadingCollections && <div className="text-black/60 text-sm">Loading collections…</div>}

      {!loadingCollections && collections.length > 0 && (
        <>
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <label className="font-semibold text-black">Collection:</label>
            <select
              value={selectedCollection}
              onChange={(e) => {
                setSelectedCollection(e.target.value);
                setPage(1);
              }}
              className="border-2 border-black rounded-lg px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-black"
            >
              {collections.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.label} ({c.count})
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="mb-4 text-red-600 text-sm border-2 border-red-500 bg-red-50 px-4 py-2 rounded">
              {error}
            </div>
          )}

          {loading && <div className="py-4 text-black/60">Loading documents…</div>}

          {!loading && selectedCollection && (
            <>
              <div className="bg-white shadow-lg rounded-lg border-2 border-black overflow-hidden mb-4">
                <div className="max-h-[70vh] overflow-y-auto overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b-2 border-black bg-black sticky top-0 z-10">
                        {columns.map((col) => (
                          <th key={col} className="text-left px-3 py-2 text-white font-bold capitalize">
                            {col}
                          </th>
                        ))}
                        <th className="text-left px-3 py-2 text-white font-bold w-24">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.items.map((doc) => (
                        <tr
                          key={doc._id}
                          className="border-b border-black/10 last:border-0 hover:bg-black/5"
                        >
                          {columns.map((col) => (
                            <td key={col} className="px-3 py-2 text-black align-top max-w-[200px] truncate">
                              {formatValue(doc[col])}
                            </td>
                          ))}
                          <td className="px-3 py-2">
                            <button
                              type="button"
                              onClick={() => setViewDoc(doc)}
                              className="text-black hover:bg-black hover:text-white px-2 py-1 rounded border-2 border-black text-xs font-semibold"
                            >
                              View JSON
                            </button>
                          </td>
                        </tr>
                      ))}
                      {data.items.length === 0 && (
                        <tr>
                          <td className="px-3 py-8 text-center text-black/50" colSpan={columns.length + 1}>
                            No documents in this collection.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between">
                  <p className="text-sm text-black/70">
                    {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, data.total)} of {data.total}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                      className="px-4 py-2 border-2 border-black rounded-lg text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-black/5"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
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
        </>
      )}

      {/* View document modal */}
      {viewDoc && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden border-2 border-black shadow-2xl flex flex-col">
            <div className="p-4 border-b-2 border-black bg-black text-white flex justify-between items-center">
              <h2 className="font-bold">Document</h2>
              <button
                type="button"
                onClick={() => setViewDoc(null)}
                className="text-white hover:bg-white/20 w-8 h-8 rounded border-2 border-white"
              >
                ✕
              </button>
            </div>
            <pre className="p-4 overflow-auto text-xs bg-slate-50 flex-1 border-t border-black/10">
              {JSON.stringify(viewDoc, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default DatabasePage;
