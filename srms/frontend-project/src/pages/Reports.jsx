import React, { useEffect, useState } from 'react';
import { FiBarChart2, FiCalendar, FiTrendingUp, FiUsers, FiPackage, FiShoppingCart } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { reportAPI } from '../services/api';
import Toast from '../components/Toast';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const Reports = () => {
  const [activeTab, setActiveTab] = useState('daily');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [dailyData, setDailyData] = useState(null);
  const [weeklyData, setWeeklyData] = useState(null);
  const [monthlyData, setMonthlyData] = useState(null);
  const [allData, setAllData] = useState(null);
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [monthFilter, setMonthFilter] = useState({ year: new Date().getFullYear(), month: new Date().getMonth() + 1 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [daily, all] = await Promise.all([
        reportAPI.getDaily(dateFilter),
        reportAPI.getAllData()
      ]);
      setDailyData(daily.data);
      setAllData(all.data);
    } catch (err) {
      setToast({ message: 'Error loading reports.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchWeekly = async () => {
    setLoading(true);
    try {
      const res = await reportAPI.getWeekly();
      setWeeklyData(res.data);
    } catch (err) {
      setToast({ message: 'Error loading weekly report.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchMonthly = async () => {
    setLoading(true);
    try {
      const res = await reportAPI.getMonthly(monthFilter.year, monthFilter.month);
      setMonthlyData(res.data);
    } catch (err) {
      setToast({ message: 'Error loading monthly report.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'daily') fetchData();
    if (tab === 'weekly') fetchWeekly();
    if (tab === 'monthly') fetchMonthly();
  };

  const paymentChartData = (data) => {
    if (!data?.paymentMethods) return [];
    return data.paymentMethods.map(p => ({
      name: p.paymentMethod,
      value: Number(p.total)
    }));
  };

  if (loading && !dailyData && !weeklyData && !monthlyData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner h-12 w-12"></div>
      </div>
    );
  }

  return (
    <div className="report-print-area">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="flex items-center justify-between gap-4 mb-6 print-hide">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Reports</h1>
          <p className="text-sm text-gray-500 mt-1">Printable business insights for the current report view.</p>
        </div>
        <button onClick={() => window.print()} className="btn-secondary inline-flex items-center gap-2">
          <span>🖨️</span>
          Print Report
        </button>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto print-hide">
        {['daily', 'weekly', 'monthly', 'overview'].map((tab) => (
          <button key={tab} onClick={() => handleTabChange(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${activeTab === tab ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>
            {tab === 'overview' ? 'Overview' : tab}
          </button>
        ))}
      </div>

      {activeTab === 'daily' && dailyData && (
        <div className="space-y-6">
          <div className="flex items-center gap-4 mb-4 print-hide">
            <FiCalendar className="text-gray-400" />
            <input type="date" className="input-field max-w-[200px]" value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); reportAPI.getDaily(e.target.value).then(r => setDailyData(r.data)).catch(() => {}); }} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card"><p className="text-gray-500 text-sm">Total Sales</p><p className="text-2xl font-bold">{dailyData.summary?.totalSales || 0}</p></div>
            <div className="card"><p className="text-gray-500 text-sm">Revenue</p><p className="text-2xl font-bold">Rwf {(dailyData.summary?.totalRevenue || 0).toLocaleString()}</p></div>
            <div className="card"><p className="text-gray-500 text-sm">Unique Customers</p><p className="text-2xl font-bold">{dailyData.summary?.uniqueCustomers || 0}</p></div>
          </div>
          <div className="card">
            <h3 className="font-semibold mb-4">Payment Methods</h3>
            {dailyData.paymentMethods?.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart><Pie data={paymentChartData(dailyData)} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>{paymentChartData(dailyData).map((entry, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart>
              </ResponsiveContainer>
            ) : <p className="text-gray-500 text-center py-4">No data for this date.</p>}
          </div>
        </div>
      )}

      {activeTab === 'weekly' && weeklyData && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card"><p className="text-gray-500 text-sm">Total Sales</p><p className="text-2xl font-bold">{weeklyData.summary?.totalSales || 0}</p></div>
            <div className="card"><p className="text-gray-500 text-sm">Revenue</p><p className="text-2xl font-bold">Rwf {(weeklyData.summary?.totalRevenue || 0).toLocaleString()}</p></div>
            <div className="card"><p className="text-gray-500 text-sm">Unique Customers</p><p className="text-2xl font-bold">{weeklyData.summary?.uniqueCustomers || 0}</p></div>
          </div>
          <div className="card">
            <h3 className="font-semibold mb-4">Daily Breakdown</h3>
            {weeklyData.dailyBreakdown?.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weeklyData.dailyBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="salesDate" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="total" fill="#6366f1" name="Revenue (Rwf)" />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-gray-500 text-center py-4">No data for this week.</p>}
          </div>
        </div>
      )}

      {activeTab === 'monthly' && monthlyData && (
        <div className="space-y-6">
          <div className="flex gap-4 mb-4 print-hide">
            <select className="input-field max-w-[150px]" value={monthFilter.month} onChange={(e) => setMonthFilter({ ...monthFilter, month: Number(e.target.value) })}>
              {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('en', { month: 'long' })}</option>)}
            </select>
            <select className="input-field max-w-[120px]" value={monthFilter.year} onChange={(e) => setMonthFilter({ ...monthFilter, year: Number(e.target.value) })}>
              {Array.from({ length: 5 }, (_, i) => <option key={i} value={2023 + i}>{2023 + i}</option>)}
            </select>
            <button onClick={fetchMonthly} className="btn-primary">Load</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card"><p className="text-gray-500 text-sm">Total Sales</p><p className="text-2xl font-bold">{monthlyData.summary?.totalSales || 0}</p></div>
            <div className="card"><p className="text-gray-500 text-sm">Revenue</p><p className="text-2xl font-bold">Rwf {(monthlyData.summary?.totalRevenue || 0).toLocaleString()}</p></div>
            <div className="card"><p className="text-gray-500 text-sm">Unique Customers</p><p className="text-2xl font-bold">{monthlyData.summary?.uniqueCustomers || 0}</p></div>
          </div>
          <div className="card">
            <h3 className="font-semibold mb-4">Daily Breakdown</h3>
            {monthlyData.dailyBreakdown?.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData.dailyBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="salesDate" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="total" fill="#6366f1" name="Revenue (Rwf)" />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-gray-500 text-center py-4">No data for this month.</p>}
          </div>
          <div className="card">
            <h3 className="font-semibold mb-4">Payment Methods</h3>
            {monthlyData.paymentMethods?.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart><Pie data={paymentChartData(monthlyData)} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>{paymentChartData(monthlyData).map((entry, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart>
              </ResponsiveContainer>
            ) : <p className="text-gray-500 text-center py-4">No data for this month.</p>}
          </div>
        </div>
      )}

      {activeTab === 'overview' && allData && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card flex items-center gap-4"><FiUsers className="text-2xl text-indigo-600" /><div><p className="text-gray-500 text-sm">Customers</p><p className="text-xl font-bold">{allData.customers?.length || 0}</p></div></div>
            <div className="card flex items-center gap-4"><FiPackage className="text-2xl text-emerald-600" /><div><p className="text-gray-500 text-sm">Products</p><p className="text-xl font-bold">{allData.products?.length || 0}</p></div></div>
            <div className="card flex items-center gap-4"><FiShoppingCart className="text-2xl text-amber-600" /><div><p className="text-gray-500 text-sm">Payment Methods</p><p className="text-xl font-bold">{allData.paymentMethods?.length || 0}</p></div></div>
            <div className="card flex items-center gap-4"><FiBarChart2 className="text-2xl text-rose-600" /><div><p className="text-gray-500 text-sm">Monthly Records</p><p className="text-xl font-bold">{allData.monthlyRevenue?.length || 0}</p></div></div>
          </div>

          <div className="card">
            <h3 className="font-semibold mb-4">Monthly Revenue</h3>
            {allData.monthlyRevenue?.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={allData.monthlyRevenue.map(m => ({ ...m, label: `${m.month}/${m.year}` }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="total" fill="#6366f1" name="Revenue (Rwf)" />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-gray-500 text-center py-4">No revenue data yet.</p>}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="font-semibold mb-4">Payment Method Summary</h3>
              {allData.paymentMethods?.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart><Pie data={allData.paymentMethods.map(p => ({ name: p.paymentMethod, value: Number(p.total) }))} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>{allData.paymentMethods.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart>
                </ResponsiveContainer>
              ) : <p className="text-gray-500 text-center py-4">No payment data yet.</p>}
            </div>
            <div className="card">
              <h3 className="font-semibold mb-4">Recent Customers</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead><tr><th className="table-header">Name</th><th className="table-header">Phone</th></tr></thead>
                  <tbody className="divide-y divide-gray-100">
                    {allData.customers?.slice(0, 5).map(c => (
                      <tr key={c.customerNumber} className="hover:bg-gray-50">
                        <td className="table-cell">{c.firstName} {c.lastName}</td>
                        <td className="table-cell">{c.telephone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {allData.customers?.length === 0 && <p className="text-gray-500 text-center py-4">No customers yet.</p>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
