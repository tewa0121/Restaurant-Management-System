import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Minus,
  Check,
  ShoppingBag,
  X,
  ArrowUpDown,
  Clock,
  RotateCcw,
  Heart,
  Loader2,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../hooks/useAuth';
import menuService from '../../services/menuService';
import { getStoredUser } from '../../services/api';
import { PLACEHOLDER_IMAGES, resolveImageSrc, categoryOf } from '../../utils/menuImages';
import { PATHS } from '../../utils/paths';

const PAGE_SIZE = 100;

// The same dish always gets the same fallback photo (based on its id),
// so pictures do not change when the list is filtered or sorted.
const stableIndex = (item) => Number(item?.id) || 0;
const fallbackFor = (item) => PLACEHOLDER_IMAGES[stableIndex(item) % PLACEHOLDER_IMAGES.length];

export default function BrowseMenu() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart = [], addToCart, formatMoney } = useCart();
  const { isAuthenticated } = useAuth();

  const isCustomer = String(getStoredUser()?.role || '').toLowerCase() === 'customer';
  // Customers can save favorites; guests are sent to sign in. Staff do not have favorites.
  const canFavorite = isCustomer || !isAuthenticated;

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(() => new Set());
  const [selectedCategory, setSelectedCategory] = useState(location.state?.categoryName || 'All');
  const [search, setSearch] = useState(
    typeof location.state?.search === 'string'
      ? location.state.search
      : new URLSearchParams(location.search).get('q') || ''
  );
  const [sortBy, setSortBy] = useState('default');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  // Modal & quick-add state
  const [activeItem, setActiveItem] = useState(null);
  const [modalQty, setModalQty] = useState(1);
  const [modalNotes, setModalNotes] = useState('');
  const [justAddedId, setJustAddedId] = useState(null);

  // A search from the header (or a category chosen on another page) arrives as
  // navigation state; apply it also when this page is already open.
  useEffect(() => {
    const state = location.state || {};
    if (typeof state.search === 'string') {
      setSearch(state.search);
      setSelectedCategory(state.categoryName || 'All');
    } else if (state.categoryName) {
      setSelectedCategory(state.categoryName);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  useEffect(() => {
    let active = true;
    async function loadMenu() {
      setLoading(true);
      setError('');
      try {
        const [menuRes, catRes, favRes] = await Promise.all([
          menuService.getMenuItems({ limit: PAGE_SIZE, page: 1 }),
          menuService.getCategories().catch(() => []),
          menuService.getFavorites().catch(() => []),
        ]);
        if (!active) return;
        const list = Array.isArray(menuRes) ? menuRes : [];
        setItems(list);
        setHasMore(list.length >= PAGE_SIZE);
        setCategories(Array.isArray(catRes) ? catRes : []);
        setFavoriteIds(new Set((Array.isArray(favRes) ? favRes : []).map((f) => String(f.id))));
      } catch (err) {
        if (active) setError(err.message || 'Failed to load menu.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMenu();
    return () => {
      active = false;
    };
  }, []);

  // Close the dish dialog with the Escape key.
  useEffect(() => {
    if (!activeItem) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveItem(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeItem]);

  const loadMore = async () => {
    if (loadingMore) return;
    setLoadingMore(true);
    try {
      const next = await menuService.getMenuItems({ limit: PAGE_SIZE, page: page + 1 });
      const list = Array.isArray(next) ? next : [];
      const seen = new Set(items.map((i) => String(i.id)));
      const fresh = list.filter((i) => !seen.has(String(i.id)));
      if (fresh.length > 0) setItems((prev) => [...prev, ...fresh]);
      setPage((p) => p + 1);
      setHasMore(list.length >= PAGE_SIZE && fresh.length > 0);
    } catch (err) {
      setError(err.message || 'Could not load more dishes.');
    } finally {
      setLoadingMore(false);
    }
  };

  const categoryNames = useMemo(() => {
    const names = new Set(['All']);
    categories.forEach((c) => {
      const label = typeof c === 'string' ? c : c?.name;
      if (label) names.add(label);
    });
    items.forEach((m) => {
      const label = categoryOf(m);
      if (label) names.add(label);
    });
    return Array.from(names);
  }, [categories, items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((item) => {
      const cat = categoryOf(item);
      const matchesCategory =
        selectedCategory === 'All' || cat.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        !q ||
        String(item?.name || '').toLowerCase().includes(q) ||
        String(item?.description || '').toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    }
    if (sortBy === 'name') {
      return [...list].sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    }
    return list;
  }, [items, selectedCategory, search, sortBy]);

  const lineQty = (entry) => Number(entry.quantity ?? entry.qty ?? 1) || 1;

  const cartTotalCount = useMemo(() => {
    if (!Array.isArray(cart)) return 0;
    return cart.reduce((sum, entry) => sum + lineQty(entry), 0);
  }, [cart]);

  // A dish can have several cart lines (different notes), so add them all up.
  const getItemCartQty = (itemId) => {
    if (!Array.isArray(cart)) return 0;
    return cart
      .filter((c) => String(c.id) === String(itemId))
      .reduce((sum, c) => sum + lineQty(c), 0);
  };

  const triggerAdd = (item, imgSrc, quantity = 1, notes = '') => {
    const note = String(notes || '').trim();
    addToCart({
      id: item.id,
      name: item.name,
      price: Number(item.price || 0),
      image: imgSrc,
      quantity,
      specialInstructions: note || undefined,
    });
    setJustAddedId(item.id);
    setTimeout(() => {
      setJustAddedId((prev) => (prev === item.id ? null : prev));
    }, 1200);
  };

  const toggleFavorite = async (item) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    const key = String(item.id);
    const wasFavorite = favoriteIds.has(key);
    // optimistic update, roll back if the server refuses
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (wasFavorite) next.delete(key);
      else next.add(key);
      return next;
    });
    try {
      if (wasFavorite) await menuService.removeFavorite(item.id);
      else await menuService.addFavorite(item.id);
    } catch (err) {
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (wasFavorite) next.add(key);
        else next.delete(key);
        return next;
      });
      setError(err.message || 'Could not update favorites.');
    }
  };

  const openDetailsModal = (item, imgSrc) => {
    setActiveItem({ ...item, resolvedImage: imgSrc });
    setModalQty(1);
    setModalNotes('');
  };

  const handleModalAdd = (e) => {
    e.preventDefault();
    if (!activeItem) return;
    triggerAdd(activeItem, activeItem.resolvedImage, Math.max(1, Number(modalQty) || 1), modalNotes);
    setActiveItem(null);
  };

  const resetFilters = () => {
    setSelectedCategory('All');
    setSearch('');
    setSortBy('default');
  };

  const activeAvailable = activeItem
    ? activeItem.isAvailable !== false && activeItem.available !== false
    : false;

  return (
    <div className="max-w-6xl mx-auto space-y-6 font-sans text-sm pb-12">
      {/* Header & Controls */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-black text-gray-900">Browse Menu</h1>
            <p className="text-gray-500">
              Search dishes, filter by category, customize items, and add to your order.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dishes..."
                aria-label="Search dishes"
                className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-emerald-500"
              />
            </div>

            <div className="relative">
              <ArrowUpDown className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort dishes"
                className="pl-8 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-semibold text-gray-700 outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="default">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => navigate(PATHS.cart)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold cursor-pointer transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart ({cartTotalCount})</span>
            </button>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap gap-2">
            {categoryNames.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition ${
                    isSelected
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {(selectedCategory !== 'All' || search.trim() !== '' || sortBy !== 'default') && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-gray-500 hover:text-gray-800 font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-semibold">
          {error}
        </div>
      )}

      {/* Menu Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" aria-busy="true">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
              <div className="h-44 bg-gray-100" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-gray-100 rounded w-2/3" />
                <div className="h-3 bg-gray-100 rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border text-center text-gray-500 font-semibold">
          The menu is empty right now. Please check back soon.
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border text-center space-y-3">
          <p className="text-gray-500 font-semibold">No dishes match your current filter.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 bg-gray-900 text-white rounded-xl font-bold cursor-pointer"
          >
            Show All Dishes
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => {
              const imgSrc = resolveImageSrc(item, stableIndex(item));
              const fallbackSrc = fallbackFor(item);
              const inCartQty = getItemCartQty(item.id);
              const wasJustAdded = justAddedId === item.id;
              const isAvailable = item.isAvailable !== false && item.available !== false;
              const isFavorite = favoriteIds.has(String(item.id));
              const prep = item.preparationTime || item.preparation_time_minutes;

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col justify-between hover:border-emerald-200 transition"
                >
                  <div>
                    <div className="relative overflow-hidden bg-gray-100">
                      <button
                        type="button"
                        onClick={() => openDetailsModal(item, imgSrc)}
                        aria-label={`View details of ${item.name}`}
                        className="block w-full group cursor-pointer"
                      >
                        <img
                          src={imgSrc}
                          alt={item.name || 'Menu dish'}
                          onError={(e) => {
                            if (!e.currentTarget.src.endsWith(fallbackSrc)) {
                              e.currentTarget.src = fallbackSrc;
                            }
                          }}
                          className={`w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300 ${
                            isAvailable ? '' : 'grayscale opacity-60'
                          }`}
                        />
                      </button>
                      {inCartQty > 0 && (
                        <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-xs font-extrabold shadow">
                          {inCartQty} in cart
                        </span>
                      )}
                      {canFavorite && (
                        <button
                          type="button"
                          onClick={() => toggleFavorite(item)}
                          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                          aria-pressed={isFavorite}
                          className="absolute top-2.5 left-2.5 p-1.5 rounded-full bg-white/90 hover:bg-white shadow cursor-pointer"
                        >
                          <Heart
                            className={`w-4 h-4 ${isFavorite ? 'text-rose-500 fill-rose-500' : 'text-gray-500'}`}
                          />
                        </button>
                      )}
                    </div>

                    <div className="p-4 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openDetailsModal(item, imgSrc)}
                          className="text-left font-extrabold text-base text-gray-900 hover:text-emerald-700 capitalize cursor-pointer"
                        >
                          {item.name}
                        </button>
                        <span className="font-black text-emerald-600 text-base shrink-0">
                          {formatMoney(item.price)}
                        </span>
                      </div>

                      <p className="text-gray-500 line-clamp-2">{item.description || ''}</p>

                      {prep ? (
                        <div className="flex items-center gap-1 text-xs text-gray-400 pt-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>~{prep} min</span>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openDetailsModal(item, imgSrc)}
                      className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl font-bold cursor-pointer transition"
                    >
                      Customize
                    </button>
                    <button
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => triggerAdd(item, imgSrc, 1)}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-2.5 bg-gray-900 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold cursor-pointer transition"
                    >
                      {wasJustAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          <span>{isAvailable ? 'Add' : 'Unavailable'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {hasMore && (
            <div className="text-center">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl font-bold text-gray-700 disabled:opacity-60 cursor-pointer"
              >
                {loadingMore && <Loader2 className="w-4 h-4 animate-spin" />}
                {loadingMore ? 'Loading...' : 'Load more dishes'}
              </button>
            </div>
          )}
        </>
      )}

      {/* Item Details & Notes Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setActiveItem(null);
          }}
        >
          <form
            onSubmit={handleModalAdd}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeItem.name} details`}
            className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-xl border border-gray-100 max-h-[90vh] overflow-y-auto"
          >
            <div className="relative">
              <img
                src={activeItem.resolvedImage}
                alt={activeItem.name}
                onError={(e) => {
                  const fb = fallbackFor(activeItem);
                  if (!e.currentTarget.src.endsWith(fb)) e.currentTarget.src = fb;
                }}
                className="w-full h-48 object-cover bg-gray-100"
              />
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Close"
                className="absolute top-3 right-3 p-2 bg-white/90 hover:bg-white rounded-full text-gray-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-lg font-black text-gray-900 capitalize">{activeItem.name}</h3>
                  <p className="text-gray-500 mt-0.5">{activeItem.description || ''}</p>
                </div>
                <span className="text-lg font-black text-emerald-600 shrink-0">
                  {formatMoney(activeItem.price)}
                </span>
              </div>

              <div>
                <label htmlFor="dish-notes" className="block font-bold text-gray-700 mb-1">
                  Special Instructions (optional)
                </label>
                <input
                  id="dish-notes"
                  type="text"
                  maxLength={500}
                  value={modalNotes}
                  onChange={(e) => setModalNotes(e.target.value)}
                  placeholder="e.g., Less spicy, no onions..."
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-1 bg-gray-100 rounded-xl px-1.5 py-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setModalQty((q) => Math.max(1, (Number(q) || 1) - 1))}
                    className="p-2 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="min-w-[2rem] text-center font-bold" aria-live="polite">
                    {modalQty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setModalQty((q) => Math.min(99, (Number(q) || 1) + 1))}
                    className="p-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!activeAvailable}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-extrabold cursor-pointer transition"
                >
                  {activeAvailable
                    ? `Add to Cart (${formatMoney((Number(activeItem.price) || 0) * modalQty)})`
                    : 'Unavailable'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}