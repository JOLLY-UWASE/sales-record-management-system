import React, { useEffect, useState, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import { customerAPI } from '../services/api';
import Toast from '../components/Toast';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', telephone: '', address: '' });

  const fetchCustomers = useCallback(async () => {
    try {
      const res = await customerAPI.getAll(search);
      setCustomers(res.data);
    } catch (err) {
      setToast({ message: 'Error fetching customers.', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const openCreate = () => {
    setEditing(null);
    setForm({ firstName: '', lastName: '', telephone: '', address: '' });
    setShowModal(true);
  };

  const openEdit = (customer) => {
    setEditing(customer);
    setForm({ firstName: customer.firstName, lastName: customer.lastName, telephone: customer.telephone, address: customer.address });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.firstName || !form.lastName || !form.telephone || !form.address) {
      setToast({ message: 'All fields are required.', type: 'error' });
      return;
    }
    try {
      if (editing) {
        await customerAPI.update(editing.customerNumber, form);
        setToast({ message: 'Customer updated successfully.', type: 'success' });
      } else {
        await customerAPI.create(form);
        setToast({ message: 'Customer created successfully.', type: 'success' });
      }
      setShowModal(false);
      fetchCustomers();
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Operation failed.', type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) return;
    try {
      await customerAPI.delete(id);
      setToast({ message: 'Customer deleted successfully.', type: 'success' });
      fetchCustomers();
    } catch (err) {
      setToast({ message: 'Error deleting customer.', type: 'error' });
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
        <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <FiPlus /> Add Customer
        </button>
      </div>

      <div className="card mb-6">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" className="input-field pl-10" placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">#</th>
                <th className="table-header">First Name</th>
                <th className="table-header">Last Name</th>
                <th className="table-header">Telephone</th>
                <th className="table-header">Address</th>
                <th className="table-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {customers.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-8 text-gray-500">No customers found.</td></tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.customerNumber} className="hover:bg-gray-50">
                    <td className="table-cell">{c.customerNumber}</td>
                    <td className="table-cell font-medium">{c.firstName}</td>
                    <td className="table-cell">{c.lastName}</td>
                    <td className="table-cell">{c.telephone}</td>
                    <td className="table-cell max-w-[200px] truncate">{c.address}</td>
                    <td className="table-cell text-right">
                      <button onClick={() => openEdit(c)} className="text-indigo-600 hover:text-indigo-800 mr-3"><FiEdit2 /></button>
                      <button onClick={() => handleDelete(c.customerNumber)} className="text-red-600 hover:text-red-800"><FiTrash2 /></button>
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
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">{editing ? 'Edit Customer' : 'Add Customer'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                  <input type="text" className="input-field" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                  <input type="text" className="input-field" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telephone</label>
                <input type="text" className="input-field" value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <textarea className="input-field" rows="2" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}></textarea>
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

export default Customers;
