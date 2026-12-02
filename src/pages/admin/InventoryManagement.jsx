// frontend/src/pages/InventoryManagement.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function InventoryManagement() {
  const [ingredients, setIngredients] = useState([]);
  const [summary, setSummary] = useState({ total: 0, out: 0, low: 0, stockValue: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const API_BASE = 'http://localhost:5000/api/inventory';

  const getHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const cleanSearch = typeof search === 'string' ? search.trim() : '';

      const [ingRes, sumRes] = await Promise.all([
        axios.get(`${API_BASE}/ingredients`, {
          ...getHeaders(),
          params: {
            search: cleanSearch || undefined,
            status: statusFilter || undefined
          }
        }),
        axios.get(`${API_BASE}/summary`, getHeaders())
      ]);
      
      setIngredients(ingRes.data.data);
      setSummary(sumRes.data.data);
    } catch (err) {
      console.error('Error fetching inventory:', err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchData();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, statusFilter]);

  const handleStockAdjust = async (id, type) => {
    const qty = prompt(`Enter quantity to ${type}:`);
    if (!qty || isNaN(qty)) return;
    const note = prompt('Optional note / reason:');

    try {
      await axios.post(`${API_BASE}/ingredients/${id}/adjust`, {
        type,
        quantity: parseFloat(qty),
        note
      }, getHeaders());
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to adjust stock');
    }
  };

  return (
    <div className="p-6 bg-slate-900 min-h-screen text-slate-100">
      <h1 className="text-3xl font-bold mb-6 text-white">Inventory Management</h1>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
          <p className="text-slate-400 text-sm">Total Ingredients</p>
          <p className="text-2xl font-bold">{summary.total}</p>
        </div>
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
          <p className="text-slate-400 text-sm">Total Stock Value</p>
          <p className="text-2xl font-bold text-emerald-400">${(summary.stockValue || 0).toFixed(2)}</p>
        </div>
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
          <p className="text-slate-400 text-sm">Low Stock Alert</p>
          <p className="text-2xl font-bold text-amber-400">{summary.low}</p>
        </div>
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
          <p className="text-slate-400 text-sm">Out of Stock</p>
          <p className="text-2xl font-bold text-rose-500">{summary.out}</p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-6 justify-between items-center">
        <div className="flex gap-4 w-full md:w-auto">
          <input
            type="text"
            placeholder="Search ingredients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded px-4 py-2 text-sm text-white w-full md:w-64"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded px-4 py-2 text-sm text-white"
          >
            <option value="">All Statuses</option>
            <option value="ok">In Stock (OK)</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Inventory Items Table */}
      {loading ? (
        <div className="text-center py-12 text-slate-400">Loading inventory data...</div>
      ) : (
        <div className="bg-slate-800 rounded-lg overflow-hidden border border-slate-700 shadow-xl">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-700/50 text-slate-300 font-semibold border-b border-slate-700">
                <th className="p-4">Ingredient</th>
                <th className="p-4">Stock Level</th>
                <th className="p-4">Available</th>
                <th className="p-4">Unit Cost</th>
                <th className="p-4">Total Value</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Quick Stock Adjust</th>
              </tr>
            </thead>
            <tbody>
              {ingredients.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center p-6 text-slate-400">No ingredients found.</td>
                </tr>
              ) : (
                ingredients.map((item) => (
                  <tr key={item.id} className="border-b border-slate-700/50 hover:bg-slate-750/30">
                    <td className="p-4 font-medium text-white">
                      {item.name}
                      {item.supplierName && (
                        <span className="block text-xs text-slate-400">Supplier: {item.supplierName}</span>
                      )}
                    </td>
                    <td className="p-4">{item.stock} {item.unit}</td>
                    <td className="p-4">{item.available} {item.unit}</td>
                    <td className="p-4">${(item.cost || 0).toFixed(2)}</td>
                    <td className="p-4 font-semibold">${(item.stockValue || 0).toFixed(2)}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        item.status === 'out' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                        item.status === 'low' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                        'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      }`}>
                        {item.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => handleStockAdjust(item.id, 'add')}
                        className="px-2.5 py-1 bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/40 rounded text-xs border border-emerald-500/30"
                      >
                        + Add
                      </button>
                      <button
                        onClick={() => handleStockAdjust(item.id, 'remove')}
                        className="px-2.5 py-1 bg-rose-600/20 text-rose-400 hover:bg-rose-600/40 rounded text-xs border border-rose-500/30"
                      >
                        - Waste
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}