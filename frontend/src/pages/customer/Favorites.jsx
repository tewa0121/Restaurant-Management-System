import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Plus, RefreshCw } from 'lucide-react';
import { menuService } from '../../services/menuService';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useNotification } from '../../hooks/useNotification';
import { resolveImageSrc, categoryOf } from '../../utils/menuImages';
import { PATHS } from '../../utils/paths';

const FALLBACK_IMG = '/assets/food-placeholders/food-burger.png';

export default function Favorites() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart, formatMoney } = useCart();
  const { showNotification } = useNotification();

  const mounted = useRef(true);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const loadFavorites = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await menuService.getFavorites();
      if (mounted.current) setItems(list);
    } catch (err) {
      if (mounted.current) setError(err?.message || 'Could not load your favorites.');
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadFavorites();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, loadFavorites]);

  const isAvailable = (item) => (item.isAvailable ?? item.is_available) !== false;

  const handleAdd = (item) => {
    if (!isAvailable(item)) return;
    addToCart({
      id: item.id,
      name: item.name,
      price: Number(item.price) || 0,
      image: resolveImageSrc(item, Number(item.id) || 0),
      quantity: 1,
    });
    showNotification(`${item.name} added to your cart.`, 'success');
  };

  const handleRemove = async (item) => {
    if (removingId) return;
    setRemovingId(item.id);
    try {
      await menuService.removeFavorite(item.id);
      if (mounted.current) setItems((prev) => prev.filter((i) => i.id !== item.id));
    } catch (err) {
      showNotification(err?.message || 'Could not remove this favorite.', 'error');
    } finally {
      if (mounted.current) setRemovingId(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl border border-gray-100 shadow-sm text-center space-y-3">
        <Heart className="w-8 h-8 text-rose-500 mx-auto" />
        <h1 className="text-xl font-extrabold text-gray-900">Saved favorites</h1>
        <p className="text-sm text-gray-500">Please sign in to see the dishes you saved.</p>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl cursor-pointer"
        >
          Sign in
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Saved Favorites</h1>
          <p className="text-sm text-gray-500">Quickly reorder the dishes you love</p>
        </div>
        <button
          type="button"
          onClick={loadFavorites}
          aria-label="Refresh favorites"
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
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-3 animate-pulse space-y-3">
              <div className="h-36 bg-gray-100 rounded-xl" />
              <div className="h-4 bg-gray-100 rounded w-2/3" />
              <div className="h-4 bg-gray-100 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-gray-100 space-y-3">
          <Heart size={36} className="mx-auto text-gray-300" />
          <p className="text-sm text-gray-500">
            You have no favorites yet. Tap the heart on any dish in the menu to save it here.
          </p>
          <button
            type="button"
            onClick={() => navigate(PATHS.menu)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-4 py-2 rounded-xl cursor-pointer"
          >
            Browse menu
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const available = isAvailable(item);
            const category = categoryOf(item);
            return (
              <div key={item.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 flex flex-col">
                <div className="relative h-36 w-full rounded-xl overflow-hidden mb-3 bg-gray-100">
                  <img
                    src={resolveImageSrc(item, Number(item.id) || 0)}
                    alt={item.name}
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith(FALLBACK_IMG)) e.currentTarget.src = FALLBACK_IMG;
                    }}
                    className={`w-full h-full object-cover ${available ? '' : 'grayscale opacity-60'}`}
                  />
                  {!available && (
                    <span className="absolute left-2 top-2 bg-gray-900/80 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                      Unavailable
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemove(item)}
                    disabled={removingId === item.id}
                    aria-label={`Remove ${item.name} from favorites`}
                    className="absolute top-2 right-2 p-2 bg-white/95 rounded-full shadow-sm disabled:opacity-50 cursor-pointer"
                  >
                    <Heart size={16} className="text-rose-500 fill-rose-500" />
                  </button>
                </div>

                <h3 className="font-bold text-sm text-gray-900 break-words">{item.name}</h3>
                {category && <p className="text-xs text-gray-400 mt-0.5">{category}</p>}
                {item.description && (
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.description}</p>
                )}

                <div className="flex justify-between items-center mt-auto pt-3 border-t border-gray-100 gap-2">
                  <span className="font-extrabold text-sm text-gray-900">{formatMoney(item.price)}</span>
                  <button
                    type="button"
                    onClick={() => handleAdd(item)}
                    disabled={!available}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Plus size={14} /> Add
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}