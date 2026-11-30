import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { menuService } from '../../services/menuService';
import { iconFor } from '../../utils/categoryIcons';
import { PATHS } from '../../utils/paths';

export default function Categories() {
  const navigate = useNavigate();
  const mounted = useRef(true);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await menuService.getCategories();
      if (mounted.current) setCategories(list);
    } catch (err) {
      if (mounted.current) setError(err?.message || 'Could not load the categories.');
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const countOf = (cat) => Number(cat.itemCount ?? cat.available_items ?? 0) || 0;

  // Customers only need categories that have dishes they can order right now.
  const visible = categories
    .filter((cat) => cat.isActive !== false && countOf(cat) > 0)
    .sort((a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0));

  const openCategory = (cat) => {
    navigate(PATHS.menu, { state: { categoryName: cat.name } });
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Food Categories</h1>
          <p className="text-sm text-gray-500">Browse our menu by category</p>
        </div>
        <button
          type="button"
          onClick={loadCategories}
          aria-label="Refresh categories"
          className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer"
        >
          <RefreshCw size={16} className="text-gray-600" />
        </button>
      </div>

      {error && (
        <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 animate-pulse flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gray-100 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-100 rounded w-2/3" />
                <div className="h-3 bg-gray-100 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-gray-100 space-y-3">
          <p className="text-sm text-gray-500">
            {error ? 'Please try again.' : 'No categories are available right now. Please check back soon.'}
          </p>
          <button
            type="button"
            onClick={() => navigate(PATHS.menu)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-4 py-2 rounded-xl cursor-pointer"
          >
            View full menu
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((cat) => {
            const count = countOf(cat);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => openCategory(cat)}
                className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all text-left flex items-center gap-4 group cursor-pointer"
              >
                <div
                  aria-hidden="true"
                  className="w-14 h-14 rounded-2xl bg-orange-50 flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform"
                >
                  {iconFor(cat.name)}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-base text-gray-900 break-words">{cat.name}</h3>
                  <p className="text-sm text-emerald-600 font-semibold">
                    {count} {count === 1 ? 'dish' : 'dishes'} available
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}