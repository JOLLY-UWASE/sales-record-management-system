import React, { useEffect, useState, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import { saleAPI, customerAPI, productAPI } from '../services/api';
import Toast from '../components/Toast';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ customerNumber: '', productCode: '', salesDate: '', paymentMethod: 'Cash', totalAmountPaid: '' });

  const fetchData = useCallback(async () => {
    try {
      const [sRes, cRes, pRes] = await Promise.all([
        saleAPI.getAll(search),
        customerAPI.getAll(),
        productAPI.getAll()
      ]);
      setSales(sRes.data);
      setCustomers(cRes.data);
      setProducts(pRes.data);
    } catch (err) {
      setToast({ message: 'Error fetching data.', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setEditing(null);
    setForm({ customerNumber: '', productCode: '', salesDate: new Date().toISOString().split('T')[0], paymentMethod: 'Cash', totalAmountPaid: '' });
    setShowModal(true);
  };

  const openEdit = (sale) => {
    setEditing(sale);
    setForm({ customerNumber: sale.customerNumber, productCode: sale.productCode, salesDate: new Date(sale.salesDate).toISOString().split('T')[0], paymentMethod: sale.paymentMethod, totalAmountPaid: sale.totalAmountPaid });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerNumber || !form.productCode || !form.salesDate || !form.totalAmountPaid) {
      setToast({ message: 'All fields are required.', type: 'error' });
      return;
    }
    try {
      if (editing) {
        await saleAPI.update(editing.invoiceNumber, form);
        setToast({ message: 'Sale updated successfully.', type: 'success' });
      } else {
        await saleAPI.create(form);
        setToast({ message: 'Sale created successfully.', type: 'success' });
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Operation failed.', type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this sale?')) return;
    try {
      await saleAPI.delete(id);
      setToast({ message: 'Sale deleted successfully.', type: 'success' });
      fetchData();
    } catch (err) {
      setToast({ message: 'Error deleting sale.', type: 'error' });
    }
  };

  const updateTotal = (productCode) => {
    const product = products.find(p => p.productCode === Number(productCode));
    if (product) {
      setForm(prev => ({ ...prev, totalAmountPaid: product.unitPrice }));
    }
  };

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Sales</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <FiPlus /> Record Sale
        </button>
      </div>

      <div className="card mb-6">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" className="input-field pl-10" placeholder="Search sales..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Invoice #</th>
                <th className="table-header">Customer</th>
                <th className="table-header">Product</th>
                <th className="table-header">Date</th>
                <th className="table-header">Payment</th>
                <th className="table-header">Amount</th>
                <th className="table-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sales.length === 0 ? (
                <tr><td colSpan="7" className="text-center py-8 text-gray-500">No sales found.</td></tr>
              ) : (
                sales.map((s) => (
                  <tr key={s.invoiceNumber} className="hover:bg-gray-50">
                    <td className="table-cell font-medium">#{s.invoiceNumber}</td>
                    <td className="table-cell">{s.firstName} {s.lastName}</td>
                    <td className="table-cell">{s.productName}</td>
                    <td className="table-cell">{new Date(s.salesDate).toLocaleDateString()}</td>
                    <td className="table-cell">
                      <span className="px-2 py-1 text-xs rounded-full bg-indigo-100 text-indigo-700">{s.paymentMethod}</span>
                    </td>
                    <td className="table-cell font-semibold">Rwf {Number(s.totalAmountPaid).toLocaleString()}</td>
                    <td className="table-cell text-right">
                      <button onClick={() => openEdit(s)} className="text-indigo-600 hover:text-indigo-800 mr-3"><FiEdit2 /></button>
                      <button onClick={() => handleDelete(s.invoiceNumber)} className="text-red-600 hover:text-red-800"><FiTrash2 /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">{editing ? 'Edit Sale' : 'Record Sale'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                <select className="input-field" value={form.customerNumber} onChange={(e) => setForm({ ...form, customerNumber: e.target.value })}>
                  <option value="">Select customer</option>
                  {customers.map((c) => (
                    <option key={c.customerNumber} value={c.customerNumber}>{c.firstName} {c.lastName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                <select className="input-field" value={form.productCode} onChange={(e) => { setForm({ ...form, productCode: e.target.value }); updateTotal(e.target.value); }}>
                  <option value="">Select product</option>
                  {products.map((p) => (
                    <option key={p.productCode} value={p.productCode}>{p.productName} - Rwf {Number(p.unitPrice).toLocaleString()}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sales Date</label>
                <input type="date" className="input-field" value={form.salesDate} onChange={(e) => setForm({ ...form, salesDate: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                  <select className="input-field" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
                    <option value="Cash">Cash</option>
                    <option value="Mobile Money">Mobile Money</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Credit Card">Credit Card</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Amount (Rwf)</label>
                  <input type="number" step="0.01" className="input-field" value={form.totalAmountPaid} onChange={(e) => setForm({ ...form, totalAmountPaid: e.target.value })} />
                </div>
              </div>
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{editing ? 'Update' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;
