import React, { useEffect, useState } from 'react';
import { FiUsers, FiPackage, FiShoppingCart, FiDollarSign } from 'react-icons/fi';
import { reportAPI } from '../services/api';
import Toast from '../components/Toast';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await reportAPI.getDashboard();
      setStats(res.data);
    } catch (err) {
      setToast({ message: 'Error loading dashboard.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    { label: 'Total Customers', value: stats?.totalCustomers || 0, icon: FiUsers, color: 'bg-blue-500', bg: 'bg-blue-50' },
    { label: 'Total Products', value: stats?.totalProducts || 0, icon: FiPackage, color: 'bg-emerald-500', bg: 'bg-emerald-50' },
    { label: 'Total Sales', value: stats?.totalSales || 0, icon: FiShoppingCart, color: 'bg-amber-500', bg: 'bg-amber-50' },
    { label: 'Total Revenue', value: `Rwf ${(stats?.totalRevenue || 0).toLocaleString()}`, icon: FiDollarSign, color: 'bg-indigo-500', bg: 'bg-indigo-50' }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner h-12 w-12"></div>
      </div>
    );
  }

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="card flex items-center gap-4">
            <div className={`w-12 h-12 rounded-lg ${card.color} flex items-center justify-center`}>
              <card.icon className="text-white text-xl" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="text-xl font-bold text-gray-800">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Sales</h2>
        {stats?.recentSales?.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No sales recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header">Invoice #</th>
                  <th className="table-header">Customer</th>
                  <th className="table-header">Product</th>
                  <th className="table-header">Date</th>
                  <th className="table-header">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats?.recentSales?.map((sale) => (
                  <tr key={sale.invoiceNumber} className="hover:bg-gray-50">
                    <td className="table-cell font-medium">#{sale.invoiceNumber}</td>
                    <td className="table-cell">{sale.firstName} {sale.lastName}</td>
                    <td className="table-cell">{sale.productName}</td>
                    <td className="table-cell">{new Date(sale.salesDate).toLocaleDateString()}</td>
                    <td className="table-cell font-semibold">Rwf {Number(sale.totalAmountPaid).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
