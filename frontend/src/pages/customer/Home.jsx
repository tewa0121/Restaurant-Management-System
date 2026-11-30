import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Plus, ShoppingBag, Clock, MapPin, Phone, RefreshCw } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { useNotification } from '../../hooks/useNotification';
import { menuService } from '../../services/menuService';
import { settingsService } from '../../services/settingsService';
import { resolveImageSrc, PLACEHOLDER_IMAGES } from '../../utils/menuImages';
import { iconFor } from '../../utils/categoryIcons';
import { PATHS } from '../../utils/paths';

const FEATURED_COUNT = 8;

// "08:00:00" -> "08:00"
const trimTime = (value) => String(value || '').slice(0, 5);

const stableIndex = (item) => Number(item?.id) || 0;
const fallbackFor = (item) => PLACEHOLDER_IMAGES[stableIndex(item) % PLACEHOLDER_IMAGES.length];

export default function CustomerHome() {
  const navigate = useNavigate();
  const { cart, addToCart, formatMoney } = useCart();
  const { showNotification } = useNotification();

  const mounted = useRef(true);
  const [info, setInfo] = useState(null);
  const [categories, setCategories] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const loadHome = useCallback(async () => {
    setLoading(true);
    setError('');
    const [itemsRes, catRes, infoRes] = await Promise.allSettled([
      menuService.getMenuItems({ limit: 30 }),
      menuService.getCategories(),
      settingsService.getPublicSettings(),
    ]);
    if (!mounted.current) return;

    if (itemsRes.status === 'fulfilled') {
      const list = Array.isArray(itemsRes.value) ? itemsRes.value : [];
      setDishes(
        list
          .filter((item) => item.isAvailable !== false && item.available !== false)
          .slice(0, FEATURED_COUNT)
      );
    } else {
      setDishes([]);
      setError(itemsRes.reason?.message || 'Could not load the menu.');
    }

    // Categories and restaurant details are nice to have; the page works without them.
    setCategories(catRes.status === 'fulfilled' && Array.isArray(catRes.value) ? catRes.value : []);
    setInfo(infoRes.status === 'fulfilled' ? infoRes.value : null);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadHome();
  }, [loadHome]);

  const cartCount = cart.reduce((sum, item) => sum + (Number(item.qty ?? item.quantity ?? 1) || 1), 0);

  const visibleCategories = categories
    .filter((cat) => cat.isActive !== false && (Number(cat.itemCount ?? cat.available_items) || 0) > 0)
    .sort((a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0))
    .slice(0, 8);

  const handleAdd = (dish) => {
    addToCart({
      id: dish.id,
      name: dish.name,
      price: Number(dish.price) || 0,
      image: resolveImageSrc(dish, stableIndex(dish)),
      quantity: 1,
    });
    showNotification(`${dish.name} added to your cart.`, 'success');
  };

  const restaurantName = info?.restaurantName;
  const hours =
    info?.openingTime && info?.closingTime ? `${trimTime(info.openingTime)} – ${trimTime(info.closingTime)}` : '';
  const contactCards = [
    { icon: Clock, title: 'Opening hours', value: hours },
    { icon: MapPin, title: 'Visit us', value: info?.address },
    { icon: Phone, title: 'Call us', value: info?.phone, href: info?.phone ? `tel:${info.phone}` : null },
  ].filter((card) => card.value);

  return (
    <div className="p-4 sm:p-6 space-y-8 max-w-[1400px] mx-auto relative font-sans text-gray-900 dark:text-white">
      {/* Hero */}
      <section className="relative bg-[#0D1813] text-white rounded-3xl p-6 sm:p-10 overflow-hidden shadow-sm min-h-[220px] flex items-center">
        <div
          aria-hidden="true"
          className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-emerald-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute right-10 bottom-[-4rem] w-56 h-56 rounded-full bg-amber-400/10 blur-3xl"
        />
        <div className="relative z-10 max-w-lg space-y-3">
          <p className="text-sm font-semibold text-emerald-400">
            {restaurantName ? `Welcome to ${restaurantName}` : 'Welcome'}
          </p>
          <h1 className="text-3xl sm:text-4xl font-black leading-tight">
            Fresh food, ordered <span className="text-emerald-400">your way</span>
          </h1>
          <p className="text-sm sm:text-base text-gray-300">
            Browse the menu, pick your favorites and order for pickup or delivery.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(PATHS.menu)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-2 cursor-pointer"
            >
              Order now <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => navigate(PATHS.offers)}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-5 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer"
            >
              View offers
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={loadHome}
            className="inline-flex items-center gap-1.5 font-bold underline cursor-pointer"
          >
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {/* Categories (real ones from the menu) */}
      {visibleCategories.length > 0 && (
        <section className="space-y-3" aria-labelledby="home-categories">
          <div className="flex justify-between items-center">
            <h2 id="home-categories" className="font-extrabold text-lg text-gray-900 dark:text-white">
              Categories
            </h2>
            <button
              type="button"
              onClick={() => navigate(PATHS.categories)}
              className="text-sm font-bold text-emerald-600 hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {visibleCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(PATHS.menu, { state: { categoryName: cat.name } })}
                className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-3 text-center space-y-2 hover:shadow-md hover:border-emerald-200 transition-all cursor-pointer group"
              >
                <div
                  aria-hidden="true"
                  className="w-12 h-12 mx-auto bg-amber-50/80 dark:bg-gray-800 rounded-2xl flex items-center justify-center text-xl group-hover:scale-105 transition-transform"
                >
                  {iconFor(cat.name)}
                </div>
                <span className="text-sm font-bold text-gray-700 dark:text-gray-300 block truncate">{cat.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Featured dishes */}
      <section className="space-y-3" aria-labelledby="home-featured">
        <div className="flex justify-between items-center">
          <h2 id="home-featured" className="font-extrabold text-lg text-gray-900 dark:text-white">
            Featured dishes
          </h2>
          <button
            type="button"
            onClick={() => navigate(PATHS.menu)}
            className="text-sm font-bold text-emerald-600 hover:underline cursor-pointer"
          >
            View full menu
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4" aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-3.5 animate-pulse space-y-3"
              >
                <div className="h-36 bg-gray-100 dark:bg-gray-800 rounded-xl" />
                <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-2/3" />
                <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : dishes.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400 py-8 text-center bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl">
            {error ? 'The menu could not be loaded.' : 'No dishes are available right now. Please check back soon.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {dishes.map((dish) => (
              <div
                key={dish.id}
                className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-3.5 shadow-sm space-y-3 flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => navigate(PATHS.menu)}
                  aria-label={`See ${dish.name} on the menu`}
                  className="block cursor-pointer"
                >
                  <img
                    src={resolveImageSrc(dish, stableIndex(dish))}
                    alt={dish.name}
                    className="w-full h-36 object-cover rounded-xl bg-gray-50 dark:bg-gray-800"
                    onError={(e) => {
                      const fb = fallbackFor(dish);
                      if (!e.currentTarget.src.endsWith(fb)) e.currentTarget.src = fb;
                    }}
                  />
                </button>

                <h3 className="font-bold text-base text-gray-900 dark:text-white break-words">{dish.name}</h3>

                <div className="flex items-center justify-between pt-1 mt-auto">
                  <span className="font-black text-base text-gray-900 dark:text-white">{formatMoney(dish.price)}</span>
                  <button
                    type="button"
                    onClick={() => handleAdd(dish)}
                    className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-sm font-bold px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                  >
                    <span>Add</span> <Plus size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Real restaurant details from the settings */}
      {contactCards.length > 0 && (
        <section
          className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-5"
          aria-label="Restaurant information"
        >
          {contactCards.map(({ icon: Icon, title, value, href }) => (
            <div key={title} className="flex items-start gap-3">
              <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 rounded-xl shrink-0">
                <Icon size={20} />
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">{title}</h3>
                {href ? (
                  <a href={href} className="text-sm text-emerald-600 hover:underline break-words">
                    {value}
                  </a>
                ) : (
                  <p className="text-sm text-gray-500 dark:text-gray-400 break-words">{value}</p>
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* One floating shortcut to the cart page (only when there is something in it) */}
      {cartCount > 0 && (
        <button
          type="button"
          onClick={() => navigate(PATHS.cart)}
          className="fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-40 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3.5 rounded-full shadow-2xl flex items-center gap-3 transition-all cursor-pointer"
        >
          <ShoppingBag size={20} />
          <span className="font-extrabold text-sm">View cart</span>
          <span className="bg-white text-emerald-600 text-sm font-black px-2.5 py-0.5 rounded-full">
            {cartCount}
          </span>
        </button>
      )}
    </div>
  );
}