import React, { useEffect, useState, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import { productAPI } from '../services/api';
import Toast from '../components/Toast';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ productName: '', quantitySold: 0, unitPrice: '' });

  const fetchProducts = useCallback(async () => {
    try {
      const res = await productAPI.getAll(search);
      setProducts(res.data);
    } catch (err) {
      setToast({ message: 'Error fetching products.', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const openCreate = () => {
    setEditing(null);
    setForm({ productName: '', quantitySold: 0, unitPrice: '' });
    setShowModal(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({ productName: product.productName, quantitySold: product.quantitySold, unitPrice: product.unitPrice });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.productName || form.unitPrice === '') {
      setToast({ message: 'Product name and unit price are required.', type: 'error' });
      return;
    }
    try {
      if (editing) {
        await productAPI.update(editing.productCode, form);
        setToast({ message: 'Product updated successfully.', type: 'success' });
      } else {
        await productAPI.create(form);
        setToast({ message: 'Product created successfully.', type: 'success' });
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Operation failed.', type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await productAPI.delete(id);
      setToast({ message: 'Product deleted successfully.', type: 'success' });
      fetchProducts();
    } catch (err) {
      setToast({ message: 'Error deleting product.', type: 'error' });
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
        <h1 className="text-2xl font-bold text-gray-800">Products</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <FiPlus /> Add Product
        </button>
      </div>

      <div className="card mb-6">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" className="input-field pl-10" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Code</th>
                <th className="table-header">Product Name</th>
                <th className="table-header">Qty Sold</th>
                <th className="table-header">Unit Price</th>
                <th className="table-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-8 text-gray-500">No products found.</td></tr>
              ) : (
                products.map((p) => (
                  <tr key={p.productCode} className="hover:bg-gray-50">
                    <td className="table-cell font-medium">#{p.productCode}</td>
                    <td className="table-cell">{p.productName}</td>
                    <td className="table-cell">{p.quantitySold}</td>
                    <td className="table-cell">Rwf {Number(p.unitPrice).toLocaleString()}</td>
                    <td className="table-cell text-right">
                      <button onClick={() => openEdit(p)} className="text-indigo-600 hover:text-indigo-800 mr-3"><FiEdit2 /></button>
                      <button onClick={() => handleDelete(p.productCode)} className="text-red-600 hover:text-red-800"><FiTrash2 /></button>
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
            <h2 className="text-lg font-bold text-gray-800 mb-4">{editing ? 'Edit Product' : 'Add Product'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                <input type="text" className="input-field" value={form.productName} onChange={(e) => setForm({ ...form, productName: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity Sold</label>
                <input type="number" className="input-field" value={form.quantitySold} onChange={(e) => setForm({ ...form, quantitySold: Number(e.target.value) })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Unit Price (Rwf)</label>
                <input type="number" step="0.01" className="input-field" value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: e.target.value })} />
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

export default Products;
