import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchSalesStats } from '../../services/dashboardService';

function SalesReportPage() {
  const [searchParams] = useSearchParams();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const startDate = searchParams.get('startDate') || '';
  const endDate = searchParams.get('endDate') || '';
  const groupBy = searchParams.get('groupBy') || 'day';

  useEffect(() => {
    // We add a class to the body to hide the sidebar if it renders globally,
    // but since we are not wrapping this in <Layout>, it's already full screen.
    document.title = 'Sales Report - Underground Apparel';
    
    const loadStats = async () => {
      try {
        const params = { groupBy };
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
        const data = await fetchSalesStats(params);
        setStats(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load sales report data');
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, [startDate, endDate, groupBy]);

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
      const [y, m] = key.split('-');
      const d = new Date(Number(y), Number(m) - 1, 1);
      return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    }
    const d = new Date(key);
    if (Number.isNaN(d.getTime())) return key;
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCSV = () => {
    if (!stats || !stats.buckets) return;

    const escapeCSV = (str) => `"${String(str).replace(/"/g, '""')}"`;

    const headers = [
      'Date/Period',
      'Total Sales (PHP)',
      'Orders',
      'Avg Per Order (PHP)'
    ];

    const rows = stats.buckets.map(b => {
      const avg = (b.totalSales || 0) / Math.max(1, Number(b.orderCount) || 0);
      return [
        escapeCSV(formatBucketLabel(b.key)),
        (b.totalSales || 0).toFixed(2),
        b.orderCount || 0,
        avg.toFixed(2)
      ].join(',');
    });

    const summaryRow = [
      escapeCSV('TOTAL SUMMARY'),
      (stats.totalSales || 0).toFixed(2),
      stats.orderCount || 0,
      (stats.avgOrderValue || 0).toFixed(2)
    ].join(',');

    const csvContent = [
      headers.join(','),
      ...rows,
      '',
      summaryRow
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    // Create a meaningful filename
    let filename = 'sales_report';
    if (startDate) filename += `_from_${startDate}`;
    if (endDate) filename += `_to_${endDate}`;
    filename += '.csv';

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return <div className="p-8 text-center text-black font-semibold">Generating Report...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-600 font-semibold">{error}</div>;
  }

  return (
    <div className="min-h-screen bg-white text-black p-8 font-sans">
      {/* Action Buttons - Hidden when printing */}
      <div className="print:hidden flex justify-end gap-4 mb-8">
        <button
          onClick={handleDownloadCSV}
          className="px-4 py-2 border-2 border-black text-black font-bold rounded hover:bg-black hover:text-white transition-colors"
        >
          Download CSV
        </button>
        <button
          onClick={handlePrint}
          className="px-4 py-2 bg-black border-2 border-black text-white font-bold rounded hover:bg-black/90 transition-colors"
        >
          Print Report
        </button>
      </div>

      {/* Report Header */}
      <div className="border-b-4 border-black pb-6 mb-8">
        <h1 className="text-4xl font-extrabold tracking-tighter uppercase mb-2">Underground Apparel</h1>
        <h2 className="text-2xl font-bold text-black/80">Sales Analytics Report</h2>
        <div className="mt-4 flex gap-8 text-sm font-semibold">
          <p>Generated On: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          <p>
            Reporting Period: {startDate ? new Date(startDate).toLocaleDateString() : 'Beginning'} to {endDate ? new Date(endDate).toLocaleDateString() : 'Present'}
          </p>
          <p className="capitalize">Grouped By: {groupBy}</p>
        </div>
      </div>

      {/* Summary Section */}
      <div className="grid grid-cols-3 gap-4 md:gap-6 mb-12">
        <div className="border-2 border-black p-4 md:p-6 break-inside-avoid">
          <p className="text-xs md:text-sm font-bold uppercase tracking-widest text-black/60 mb-2">Total Sales</p>
          <p className="text-xl md:text-3xl lg:text-4xl print:text-2xl font-extrabold break-words">{formatCurrency(stats?.totalSales)}</p>
        </div>
        <div className="border-2 border-black p-4 md:p-6 break-inside-avoid">
          <p className="text-xs md:text-sm font-bold uppercase tracking-widest text-black/60 mb-2">Total Orders</p>
          <p className="text-xl md:text-3xl lg:text-4xl print:text-2xl font-extrabold break-words">{stats?.orderCount || 0}</p>
        </div>
        <div className="border-2 border-black bg-black text-white p-4 md:p-6 break-inside-avoid">
          <p className="text-xs md:text-sm font-bold uppercase tracking-widest text-white/60 mb-2">Avg Order Value</p>
          <p className="text-xl md:text-3xl lg:text-4xl print:text-2xl font-extrabold break-words">{formatCurrency(stats?.avgOrderValue || 0)}</p>
        </div>
      </div>

      {/* Detailed Table */}
      {groupBy !== 'none' && stats?.buckets && stats.buckets.length > 0 && (
        <div className="border-2 border-black w-full overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead className="table-header-group">
              <tr className="bg-black text-white border-b-2 border-black print:border-b-4 print:border-black">
                <th className="p-4 font-bold uppercase tracking-wider">
                  {groupBy === 'day' ? 'Date' : groupBy === 'month' ? 'Month' : 'Year'}
                </th>
                <th className="p-4 font-bold uppercase tracking-wider text-right">Total Sales</th>
                <th className="p-4 font-bold uppercase tracking-wider text-right">Orders</th>
                <th className="p-4 font-bold uppercase tracking-wider text-right">Avg / Order</th>
              </tr>
            </thead>
            <tbody className="table-row-group">
              {stats.buckets.map((b, index) => (
                <tr key={b.key} className={`${index % 2 === 0 ? 'bg-white' : 'bg-black/5'} break-inside-avoid print:border-b print:border-black/20`}>
                  <td className="p-4 border-b border-black/20 font-semibold">{formatBucketLabel(b.key)}</td>
                  <td className="p-4 border-b border-black/20 text-right font-bold">{formatCurrency(b.totalSales || 0)}</td>
                  <td className="p-4 border-b border-black/20 text-right">{b.orderCount || 0}</td>
                  <td className="p-4 border-b border-black/20 text-right">
                    {formatCurrency((b.totalSales || 0) / Math.max(1, Number(b.orderCount) || 0))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer */}
      <div className="mt-16 pt-8 border-t-2 border-black/20 text-center text-xs font-semibold text-black/50 break-inside-avoid">
        <p>CONFIDENTIAL & PROPRIETARY - DO NOT DISTRIBUTE</p>
        <p>End of Report</p>
      </div>
    </div>
  );
}

export default SalesReportPage;
