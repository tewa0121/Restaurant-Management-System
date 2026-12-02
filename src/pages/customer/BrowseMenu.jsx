


// // src/pages/customer/BrowseMenu.jsx
// // Real dishes and categories from the backend (via useCustomerMenu).
// import React, { useMemo } from 'react';
// import { Search, Heart, Plus, RefreshCw } from 'lucide-react';
// import { useCart } from '../../hooks/useCart';
// import useCustomerMenu from '../../hooks/useCustomerMenu';

// const FALLBACK_IMAGE = '/assets/food-placeholders/food-healthy-bowl.png';

// export default function BrowseMenu() {
//   const { addToCart } = useCart();
//   const {
//     items,
//     filtered,
//     categories,
//     loading,
//     error,
//     reload,
//     search,
//     setSearch,
//     selectedCategory,
//     setSelectedCategory,
//   } = useCustomerMenu();

//   // Only show category tabs that have at least one available dish
//   const tabs = useMemo(() => {
//     const used = new Set(items.map((d) => String(d.categoryId)));
//     return categories.filter((c) => c.active !== false && used.has(String(c.id)));
//   }, [items, categories]);

//   const handleAdd = (dish) =>
//     addToCart({
//       id: dish.id, // the REAL database id: Orders will send this to the backend
//       name: dish.name,
//       price: Number(dish.price),
//       image: dish.image,
//       image_url: dish.image,
//       categoryId: dish.categoryId,
//     });

//   return (
//     <div className="p-6 space-y-6 max-w-[1600px] mx-auto text-gray-900 dark:text-white">

//       {/* Header Title & Search */}
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-100 dark:border-gray-800">
//         <div>
//           <h1 className="text-2xl font-black text-gray-900 dark:text-white">Browse Full Menu</h1>
//           <p className="text-xs text-gray-500 dark:text-gray-400">Discover and customize your favorite dishes</p>
//         </div>

//         <div className="relative w-full sm:w-80">
//           <input
//             type="text"
//             placeholder="Search in menu..."
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
//           />
//           <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
//         </div>
//       </div>

//       {/* Category Pills (real categories) */}
//       <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
//         {[{ id: 'all', name: 'All Items' }, ...tabs].map((cat) => (
//           <button
//             key={cat.id}
//             type="button"
//             onClick={() => setSelectedCategory(cat.id)}
//             className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
//               String(selectedCategory) === String(cat.id)
//                 ? 'bg-emerald-600 text-white shadow-xs'
//                 : 'bg-white dark:bg-[#0B1426] text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-100 dark:border-gray-800'
//             }`}
//           >
//             {cat.name}
//           </button>
//         ))}
//       </div>

//       {/* Could not load */}
//       {error && (
//         <div
//           role="alert"
//           className="flex items-center justify-between p-3 rounded-xl text-xs font-semibold border bg-rose-50 text-rose-700 border-rose-100"
//         >
//           <span>{error}</span>
//           <button
//             type="button"
//             onClick={reload}
//             className="flex items-center gap-1 px-3 py-1 bg-rose-600 text-white rounded-lg cursor-pointer"
//           >
//             <RefreshCw size={12} /> Retry
//           </button>
//         </div>
//       )}

//       {/* Loading skeleton */}
//       {loading && (
//         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
//           {Array.from({ length: 8 }).map((_, i) => (
//             <div key={i} className="h-64 rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
//           ))}
//         </div>
//       )}

//       {/* Food Items Grid */}
//       {!loading && !error && (
//         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
//           {filtered.length === 0 ? (
//             <div className="col-span-full py-16 text-center text-gray-400 text-xs">
//               {items.length === 0
//                 ? 'The menu is empty right now. Please check back soon.'
//                 : 'No food items found matching your search. Try adjusting filters!'}
//             </div>
//           ) : (
//             filtered.map((dish) => (
//               <div
//                 key={dish.id}
//                 className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-4 shadow-2xs space-y-3 relative group flex flex-col justify-between"
//               >
//                 <div className="space-y-3">
//                   <div className="relative">
//                     <button
//                       type="button"
//                       className="absolute top-3 right-3 p-1.5 bg-white/80 dark:bg-gray-800/80 rounded-full text-gray-400 hover:text-rose-500 transition-colors z-10 cursor-pointer"
//                       aria-label="Add to favorites"
//                     >
//                       <Heart size={14} />
//                     </button>
//                     <img
//                       src={dish.image}
//                       alt={dish.name}
//                       className="w-full h-36 object-cover rounded-xl bg-gray-50"
//                       onError={(e) => {
//                         e.target.onerror = null;
//                         e.target.src = FALLBACK_IMAGE;
//                       }}
//                     />
//                   </div>

//                   <div>
//                     <div className="flex items-center justify-between gap-2">
//                       <h4 className="font-extrabold text-xs text-gray-900 dark:text-white truncate">
//                         {dish.name}
//                       </h4>
//                       {dish.category && (
//                         <span className="text-[10px] font-bold text-emerald-600 shrink-0">
//                           {dish.category}
//                         </span>
//                       )}
//                     </div>
//                     <p className="text-[11px] text-gray-400 line-clamp-2 mt-1">{dish.description}</p>
//                   </div>
//                 </div>

//                 <div className="flex items-center justify-between pt-2 border-t border-gray-50 dark:border-gray-800">
//                   <span className="font-black text-sm text-gray-900 dark:text-white">
//                     ${dish.price.toFixed(2)}
//                   </span>
//                   <button
//                     type="button"
//                     onClick={() => handleAdd(dish)}
//                     className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
//                   >
//                     <span>Add</span> <Plus size={12} />
//                   </button>
//                 </div>
//               </div>
//             ))
//           )}
//         </div>
//       )}
//     </div>
//   );
// }





// src/pages/customer/BrowseMenu.jsx
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingCart,
  RefreshCw,
  ArrowLeft,
  Minus,
  Plus,
  Star,
  Clock,
} from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import useCustomerMenu from '../../hooks/useCustomerMenu';
import { iconFor } from '../../utils/categoryIcons';
import { formatCurrency } from '../../utils/formatters';

const FALLBACK_IMAGE = '/assets/food-placeholders/food-healthy-bowl.png';
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');

function resolveDishImage(dish) {
  const raw = dish?.image_url ?? dish?.image ?? dish?.thumbnail ?? '';
  if (!raw || typeof raw !== 'string') return FALLBACK_IMAGE;
  const trimmed = raw.trim();
  if (!trimmed) return FALLBACK_IMAGE;
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return API_ORIGIN ? `${API_ORIGIN}${normalizedPath}` : normalizedPath;
}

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

export default function BrowseMenu() {
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart } = useCart();

  const {
    items,
    filtered,
    categories,
    loading,
    error,
    reload,
    search,
    setSearch,
    selectedCategory,
    setSelectedCategory,
  } = useCustomerMenu();

  const [quantities, setQuantities] = useState({});
  const [favoriteIds, setFavoriteIds] = useState(() => new Set());
  const [togglingFavoriteId, setTogglingFavoriteId] = useState(null);

  const savedUser = getSavedUser();
  const userId = savedUser?.id ?? savedUser?._id ?? '';

  // Apply category passed from Home page navigation state
  useEffect(() => {
    const incomingCatId = location.state?.categoryId;
    if (incomingCatId !== undefined && incomingCatId !== null) {
      setSelectedCategory(incomingCatId);
    }
  }, [location.state, setSelectedCategory]);

  const getQty = (id) => quantities[id] ?? 1;

  const stepQty = (id, delta) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(1, (prev[id] ?? 1) + delta),
    }));
  };

  const loadFavorites = useCallback(async () => {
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
      if (!res.ok) return;

      const data = await res.json().catch(() => ({}));
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.favorites)
          ? data.favorites
          : Array.isArray(data?.data?.favorites)
            ? data.data.favorites
            : Array.isArray(data?.data)
              ? data.data
              : [];

      const ids = new Set();
      for (const row of list) {
        const id =
          row?.menu_item_id ??
          row?.menuItemId ??
          row?.menu_item?.id ??
          row?.menuItem?.id ??
          row?.id;
        if (id !== undefined && id !== null) {
          ids.add(String(id));
        }
      }
      setFavoriteIds(ids);
    } catch {
      // Keep current state on transient network failure
    }
  }, [userId]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const handleToggleFavorite = async (dish) => {
    const dishIdStr = String(dish.id);
    if (togglingFavoriteId === dishIdStr) return;

    const wasFav = favoriteIds.has(dishIdStr);
    setTogglingFavoriteId(dishIdStr);

    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (wasFav) next.delete(dishIdStr);
      else next.add(dishIdStr);
      return next;
    });

    try {
      const token = getToken();
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/favorites/toggle`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          menu_item_id: dish.id,
          menuItemId: dish.id,
          userId: userId || undefined,
          customerId: userId || undefined,
        }),
      });

      if (!res.ok) throw new Error('Failed to update favorite');

      const data = await res.json().catch(() => ({}));
      if (typeof data?.isFavorite === 'boolean') {
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          if (data.isFavorite) next.add(dishIdStr);
          else next.delete(dishIdStr);
          return next;
        });
      }
    } catch {
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (wasFav) next.add(dishIdStr);
        else next.delete(dishIdStr);
        return next;
      });
    } finally {
      setTogglingFavoriteId(null);
    }
  };

  // Only show category tabs that have at least one active dish
  const tabs = useMemo(() => {
    const used = new Set(
      items.map((d) => String(d.categoryId ?? d.category_id ?? ''))
    );
    return categories.filter((c) => c.active !== false && used.has(String(c.id)));
  }, [items, categories]);

  const handleAdd = (dish) => {
    const resolvedSrc = resolveDishImage(dish);
    const qty = getQty(dish.id);
    addToCart({
      id: dish.id,
      name: dish.name,
      price: Number(dish.price),
      image: resolvedSrc,
      image_url: dish.image_url ?? dish.image ?? resolvedSrc,
      categoryId: dish.categoryId ?? dish.category_id,
      quantity: qty,
      qty,
    });
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden bg-[#0B0D10] text-slate-100 font-sans min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* Top Bar & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/customer')}
              className="p-2 rounded-xl bg-[#12161D] hover:bg-[#1B212C] text-slate-200 border border-white/10 transition cursor-pointer shrink-0"
              aria-label="Back to Home"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white truncate">
                Browse Full Menu
              </h1>
              <p className="text-xs text-slate-400 truncate">
                Discover and customize your favorite dishes ({filtered.length})
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-80 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search in menu..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#12161D] text-white placeholder:text-slate-400 border border-white/15 rounded-xl text-xs outline-none focus:border-[#FF7A1A]"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[{ id: 'all', name: 'All Items' }, ...tabs].map((cat) => {
            const isSelected = String(selectedCategory) === String(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#FF7A1A] text-white'
                    : 'bg-[#12161D] text-slate-300 hover:bg-[#1A1F29] border border-white/10'
                }`}
              >
                {cat.id !== 'all' && (
                  <span className="text-sm leading-none shrink-0">{iconFor(cat.name)}</span>
                )}
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Error Banner */}
        {error && (
          <div
            role="alert"
            className="flex items-center justify-between p-3 rounded-xl text-xs font-semibold border bg-rose-950/60 text-rose-200 border-rose-500/30"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={reload}
              className="flex items-center gap-1 px-3 py-1 bg-rose-600 text-white rounded-lg cursor-pointer"
            >
              <RefreshCw size={12} /> Retry
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-72 rounded-2xl bg-[#12161D] border border-white/10 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* 4-Column Menu Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filtered.length === 0 ? (
              <div className="col-span-full py-16 text-center text-slate-400 text-xs bg-[#12161D] border border-white/10 rounded-2xl">
                {items.length === 0
                  ? 'The menu is empty right now. Please check back soon.'
                  : 'No food items found matching your search. Try adjusting filters!'}
              </div>
            ) : (
              filtered.map((dish) => {
                const isFav = favoriteIds.has(String(dish.id));
                const qty = getQty(dish.id);
                const ratingVal = Number(dish.rating ?? dish.avg_rating ?? 4.8).toFixed(1);
                const reviewCount = dish.reviews_count ?? dish.orders_count ?? 120;
                const prepMins = dish.prep_time ?? dish.prepTime ?? 20;

                return (
                  <div
                    key={dish.id}
                    className="rounded-2xl bg-[#12161D] border border-white/10 hover:border-[#FF7A1A]/50 p-4 shadow-sm transition flex flex-col justify-between gap-3 min-w-0"
                  >
                    <div className="space-y-3 min-w-0">
                      <div className="relative aspect-[16/10] w-full rounded-xl bg-[#1A1F29] overflow-hidden">
                        <img
                          src={resolveDishImage(dish)}
                          alt={dish.name}
                          className="w-full h-full object-cover object-center"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = FALLBACK_IMAGE;
                          }}
                        />

                        <button
                          type="button"
                          onClick={() => handleToggleFavorite(dish)}
                          disabled={togglingFavoriteId === String(dish.id)}
                          aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[#0B0D10]/80 hover:bg-[#0B0D10] text-slate-200 hover:text-rose-400 flex items-center justify-center border border-white/10 transition cursor-pointer"
                        >
                          <Heart
                            size={14}
                            className={isFav ? 'fill-rose-500 text-rose-500' : ''}
                          />
                        </button>
                      </div>

                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center justify-between text-xs text-slate-400 gap-2">
                          <span className="inline-flex items-center gap-1 font-medium text-slate-200 whitespace-nowrap">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                            <span>{ratingVal}</span>
                            <span className="text-slate-400">({reviewCount})</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-400 whitespace-nowrap">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>{prepMins} min</span>
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-bold text-sm sm:text-base text-white truncate">
                            {dish.name}
                          </h3>
                          {dish.category && (
                            <span className="text-[11px] font-semibold text-[#FF8A2B] shrink-0">
                              {dish.category}
                            </span>
                          )}
                        </div>

                        {dish.description && (
                          <p className="text-xs text-slate-400 line-clamp-2">
                            {dish.description}
                          </p>
                        )}

                        <div className="text-sm font-extrabold text-[#FF8A2B] tabular-nums whitespace-nowrap">
                          {formatCurrency(dish.price)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5 min-w-0">
                      <div className="inline-flex items-center rounded-lg border border-white/15 bg-[#181D26] px-1.5 py-1 text-xs font-semibold text-slate-200 shrink-0">
                        <button
                          type="button"
                          onClick={() => stepQty(dish.id, -1)}
                          aria-label={`Decrease quantity of ${dish.name}`}
                          className="w-6 h-6 rounded hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 tabular-nums">{qty}</span>
                        <button
                          type="button"
                          onClick={() => stepQty(dish.id, 1)}
                          aria-label={`Increase quantity of ${dish.name}`}
                          className="w-6 h-6 rounded hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAdd(dish)}
                        className="flex-1 bg-[#FF7A1A] hover:bg-[#EA580C] text-white text-xs font-bold py-2 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}