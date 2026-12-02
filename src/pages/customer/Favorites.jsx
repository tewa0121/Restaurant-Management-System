import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Heart,
  RefreshCw,
  Plus,
  Minus,
  ShoppingBag,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import useCustomerMenu from '../../hooks/useCustomerMenu';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const SERVER_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
const FALLBACK_IMAGE = '/assets/food-placeholders/food-healthy-bowl.png';

function getToken() {
  return (
    localStorage.getItem('token') ||
    localStorage.getItem('accessToken') ||
    localStorage.getItem('authToken') ||
    sessionStorage.getItem('token') ||
    sessionStorage.getItem('accessToken') ||
    ''
  );
}

function getSavedUser() {
  try {
    return JSON.parse(
      localStorage.getItem('user') ||
        localStorage.getItem('currentUser') ||
        sessionStorage.getItem('user') ||
        'null'
    );
  } catch {
    return null;
  }
}

function normalizeImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${SERVER_ORIGIN}${trimmed}`;
  }
  return `${SERVER_ORIGIN}/${trimmed}`;
}

export default function Favorites() {
  const navigate = useNavigate();
  const cartApi = useCart();
  const outletContext = useOutletContext() || {};
  const setIsCartOpen = outletContext.setIsCartOpen;

  const { items: menuItems } = useCustomerMenu();

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantities, setQuantities] = useState({});
  const [removingId, setRemovingId] = useState(null);

  const savedUser = getSavedUser();
  const userId = savedUser?.id ?? savedUser?._id ?? '';

  const menuLookup = useMemo(() => {
    const byId = new Map();
    const byName = new Map();

    for (const dish of Array.isArray(menuItems) ? menuItems : []) {
      const id = dish?.id ?? dish?.menu_item_id;
      if (id !== undefined && id !== null) {
        byId.set(String(id), dish);
      }
      if (dish?.name) {
        byName.set(String(dish.name).trim().toLowerCase(), dish);
      }
    }

    return { byId, byName };
  }, [menuItems]);

  const resolveDishImage = useCallback(
    (fav) => {
      const menuItemId =
        fav?.menu_item_id ?? fav?.menuItemId ?? fav?.menu_item?.id ?? fav?.id;
      const dishName = String(
        fav?.name || fav?.menu_item_name || fav?.menu_item?.name || fav?.title || ''
      )
        .trim()
        .toLowerCase();

      const matchedMenuDish =
        (menuItemId !== undefined && menuItemId !== null
          ? menuLookup.byId.get(String(menuItemId))
          : null) || (dishName ? menuLookup.byName.get(dishName) : null);

      const candidate =
        fav?.image ||
        fav?.image_url ||
        fav?.imageUrl ||
        fav?.photo ||
        fav?.photo_url ||
        fav?.thumbnail ||
        fav?.menu_item?.image ||
        fav?.menu_item?.image_url ||
        matchedMenuDish?.image ||
        matchedMenuDish?.image_url ||
        '';

      return normalizeImageUrl(candidate) || FALLBACK_IMAGE;
    },
    [menuLookup]
  );

  const fetchFavorites = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const token = getToken();
      const headers = {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
      };
      if (token) headers.Authorization = `Bearer ${token}`;

      const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
      const res = await fetch(`${API_BASE}/favorites${query}`, {
        headers,
        cache: 'no-store',
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || `Failed to load favorites (${res.status})`);
      }

      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.favorites)
          ? data.favorites
          : Array.isArray(data?.data?.favorites)
            ? data.data.favorites
            : Array.isArray(data?.data)
              ? data.data
              : [];

      setFavorites(list);
    } catch (err) {
      setError(err.message || 'Could not load favorites');
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const handleRemoveFavorite = async (fav) => {
    const menuItemId =
      fav?.menu_item_id ?? fav?.menuItemId ?? fav?.menu_item?.id ?? fav?.id;
    if (!menuItemId || removingId === String(menuItemId)) return;

    setRemovingId(String(menuItemId));
    const previous = favorites;
    setFavorites((prev) =>
      prev.filter((item) => {
        const itemId =
          item?.menu_item_id ?? item?.menuItemId ?? item?.menu_item?.id ?? item?.id;
        return String(itemId) !== String(menuItemId);
      })
    );

    try {
      const token = getToken();
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
      const res = await fetch(
        `${API_BASE}/favorites/${encodeURIComponent(menuItemId)}${query}`,
        {
          method: 'DELETE',
          headers,
        }
      );

      if (!res.ok) {
        throw new Error('Failed to remove favorite');
      }
    } catch {
      setFavorites(previous);
    } finally {
      setRemovingId(null);
    }
  };

  const getQty = (key) => quantities[key] ?? 1;

  const updateQty = (key, delta) => {
    setQuantities((prev) => ({
      ...prev,
      [key]: Math.max(1, (prev[key] ?? 1) + delta),
    }));
  };

  const openCartDrawer = () => {
    if (typeof setIsCartOpen === 'function') {
      setIsCartOpen(true);
      return;
    }
    if (typeof cartApi?.setIsCartOpen === 'function') {
      cartApi.setIsCartOpen(true);
      return;
    }
    if (typeof cartApi?.openCart === 'function') {
      cartApi.openCart();
      return;
    }
    window.dispatchEvent(new CustomEvent('tastybite:open-cart'));
    const headerCartBtn = document.querySelector('[data-cart-toggle], [aria-label*="cart" i]');
    if (headerCartBtn instanceof HTMLElement) {
      headerCartBtn.click();
    } else {
      navigate('/customer/cart');
    }
  };

  const handleAddToCart = (fav, resolvedImg) => {
    const id =
      fav?.menu_item_id ?? fav?.menuItemId ?? fav?.menu_item?.id ?? fav?.id;
    const name =
      fav?.name || fav?.menu_item_name || fav?.menu_item?.name || 'Dish';
    const price = Number(
      fav?.price ?? fav?.unit_price ?? fav?.menu_item?.price ?? 0
    );
    const qty = getQty(String(id));

    const payload = {
      id,
      menu_item_id: id,
      name,
      price,
      quantity: qty,
      qty,
      image: resolvedImg,
      image_url: resolvedImg,
      categoryId: fav?.category_id ?? fav?.categoryId ?? null,
    };

    if (typeof cartApi?.addToCart === 'function') {
      cartApi.addToCart(payload, qty);
    } else if (typeof cartApi?.addItem === 'function') {
      cartApi.addItem(payload, qty);
    } else if (typeof cartApi?.onAddToCart === 'function') {
      cartApi.onAddToCart(payload, qty);
    }

    openCartDrawer();
  };

  return (
    <div className="p-6 space-y-6 max-w-[1700px] mx-auto font-sans text-gray-900 dark:text-white">
      {/* Header Banner */}
      <div className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-3xl p-6 flex items-center justify-between gap-4 shadow-2xs relative overflow-hidden">
        <div className="flex items-center gap-4 z-10">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center shrink-0">
            <Heart size={22} className="fill-amber-500 text-amber-500" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-gray-900 dark:text-white">
              My Favorites
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Your favorite meals, all in one place.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchFavorites}
          disabled={loading}
          className="z-10 flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 text-xs font-bold text-gray-700 dark:text-gray-200 transition-colors cursor-pointer"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>

        <div className="hidden sm:flex w-20 h-20 rounded-full bg-amber-50/70 dark:bg-gray-800/60 items-center justify-center text-amber-500/40 shrink-0">
          <UtensilsCrossed size={34} />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center justify-between"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchFavorites}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton (3 columns) */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 rounded-3xl bg-gray-100 dark:bg-gray-800 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && favorites.length === 0 && (
        <div className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-3xl p-12 text-center space-y-2">
          <p className="text-sm font-extrabold text-gray-900 dark:text-white">
            No favorites yet
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Tap the heart icon on any dish to save it here.
          </p>
        </div>
      )}

      {/* 3-Column Favorites Grid */}
      {!loading && !error && favorites.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((fav, index) => {
            const dishId =
              fav?.menu_item_id ??
              fav?.menuItemId ??
              fav?.menu_item?.id ??
              fav?.id ??
              index;
            const key = String(dishId);
            const name =
              fav?.name ||
              fav?.menu_item_name ||
              fav?.menu_item?.name ||
              'Favorite Dish';
            const category =
              fav?.category_name ||
              fav?.category ||
              fav?.menu_item?.category_name ||
              '';
            const price = Number(
              fav?.price ?? fav?.unit_price ?? fav?.menu_item?.price ?? 0
            );
            const rating = Number(fav?.rating ?? fav?.menu_item?.rating ?? 4.8);
            const reviewsCount = Number(
              fav?.reviews_count ?? fav?.reviewsCount ?? 0
            );
            const imageSrc = resolveDishImage(fav);
            const qty = getQty(key);

            return (
              <div
                key={key}
                className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 w-full bg-amber-50/50 dark:bg-gray-900 overflow-hidden">
                    <img
                      src={imageSrc}
                      alt={name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />

                    <button
                      type="button"
                      onClick={() => handleRemoveFavorite(fav)}
                      disabled={removingId === key}
                      aria-label={`Remove ${name} from favorites`}
                      className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 dark:bg-gray-900/90 text-rose-600 flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer"
                    >
                      <Heart size={16} className="fill-rose-600 text-rose-600" />
                    </button>
                  </div>

                  <div className="p-4 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-extrabold text-base text-gray-900 dark:text-white leading-snug">
                        {name}
                      </h2>
                      <span className="font-black text-base text-emerald-600 shrink-0">
                        ${price.toFixed(2)}
                      </span>
                    </div>

                    {category && (
                      <p className="text-xs text-gray-400 font-medium">{category}</p>
                    )}

                    <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 pt-0.5">
                      <Star
                        size={14}
                        className="fill-amber-400 text-amber-400 shrink-0"
                      />
                      <span className="font-bold text-gray-800 dark:text-gray-200">
                        {rating.toFixed(1)}
                      </span>
                      <span>({reviewsCount} reviews)</span>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-2 border-t border-gray-50 dark:border-gray-800/80">
                  <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800 rounded-xl px-2 py-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQty(key, -1)}
                      aria-label="Decrease quantity"
                      className="p-1 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white cursor-pointer"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="text-xs font-extrabold w-4 text-center">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(key, 1)}
                      aria-label="Increase quantity"
                      className="p-1 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white cursor-pointer"
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddToCart(fav, imageSrc)}
                    className="bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-[11px] font-extrabold py-1.5 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ShoppingBag size={13} className="shrink-0" />
                    <span>Add to Cart</span>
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