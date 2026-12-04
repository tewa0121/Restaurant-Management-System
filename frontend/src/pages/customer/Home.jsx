import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, Plus, Minus, Trash2, Heart, Star, ShoppingBag, Clock, MapPin, Phone, Banknote, Smartphone,
  Wallet, RefreshCw, Tag, Calendar, Navigation,
} from 'lucide-react';
import dashboardService from '../../services/dashboardService';
import menuService from '../../services/menuService';
import discountService from '../../services/discountService';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../hooks/useNotification';
import { resolveImageSrc, PLACEHOLDER_IMAGES, categoryOf } from '../../utils/menuImages';
import { iconFor } from '../../utils/categoryIcons';
import { PATHS } from '../../utils/paths';

const FALLBACK_IMG = PLACEHOLDER_IMAGES[2];
const hasOwnImage = (item) => Boolean(item?.imageUrl || item?.image_url || item?.image);
const trimTime = (value) => String(value || '').slice(0, 5);
const imageFor = (dish) => resolveImageSrc(dish, Number(dish?.id) || 0);

const FEATURES = [
  { icon: ShoppingBag, title: 'Pickup or delivery', text: 'Choose how you get your order', path: PATHS.menu },
  { icon: Banknote, title: 'Pay when you receive', text: 'Cash, Telebirr or CBE Birr', path: PATHS.menu },
  { icon: Navigation, title: 'Track your order', text: 'See every step of your order', path: PATHS.track },
  { icon: Calendar, title: 'Book a table', text: 'Reserve before you come', path: '/reservations' },
];

const STEPS = [
  { title: 'Choose food', text: 'Browse the menu and add your favorite dishes to the cart' },
  { title: 'Place order', text: 'Check out for pickup or delivery' },
  { title: 'Enjoy', text: 'Collect or receive your order, then pay' },
];

const PAYMENTS = [
  { icon: Banknote, label: 'Cash' },
  { icon: Smartphone, label: 'Telebirr' },
  { icon: Wallet, label: 'CBE Birr' },
];

const card = 'bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm';

export default function CustomerHome() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { cart, addToCart, removeFromCart, updateQuantity, clearCart, totals, formatMoney } = useCart();
  const { showNotification } = useNotification();

  const mounted = useRef(true);
  const [dashboard, setDashboard] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [favorites, setFavorites] = useState(() => new Set());
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  const isCustomer = String(user?.role || '').toLowerCase() === 'customer';
  const canFavorite = isCustomer || !isAuthenticated;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const [dashRes, itemsRes, offersRes] = await Promise.allSettled([
      dashboardService.getCustomerDashboard(),
      menuService.getMenuItems({ limit: 100 }),
      discountService.getActiveDiscounts(),
    ]);
    if (!mounted.current) return;

    const dash = dashRes.status === 'fulfilled' ? dashRes.value : null;
    const items = itemsRes.status === 'fulfilled' && Array.isArray(itemsRes.value) ? itemsRes.value : [];
    setDashboard(dash);
    setMenuItems(items);
    setFavorites(new Set((dash?.popularDishes || []).filter((d) => d.isFavorite).map((d) => String(d.id))));

    const offers = offersRes.status === 'fulfilled' && Array.isArray(offersRes.value) ? offersRes.value : [];
    setOffer(offers[0] || null);

    if (!dash && items.length === 0) {
      setError(dashRes.reason?.message || itemsRes.reason?.message || 'Could not load the menu.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // ---------- data for the page ----------
  const availableItems = useMemo(
    () => menuItems.filter((i) => i.isAvailable !== false && i.available !== false),
    [menuItems]
  );

  const popularFromServer = dashboard?.popularDishes || [];
  const isFeatured = popularFromServer.length === 0;
  const dishes = (isFeatured ? availableItems : popularFromServer).slice(0, 10);

  const categories = useMemo(() => {
    const fromServer = (dashboard?.categories || []).filter((c) => (Number(c.itemCount) || 0) > 0);
    if (fromServer.length > 0) return fromServer.slice(0, 7);
    const names = [...new Set(availableItems.map(categoryOf).filter(Boolean))];
    return names.slice(0, 7).map((name) => ({ id: name, name, icon: iconFor(name) }));
  }, [dashboard, availableItems]);

  // a real photo for each category: the first dish that has one
  const categoryPhoto = useMemo(() => {
    const map = new Map();
    availableItems.forEach((item) => {
      const name = categoryOf(item);
      if (name && !map.has(name) && hasOwnImage(item)) map.set(name, resolveImageSrc(item, 0));
    });
    return map;
  }, [availableItems]);

  const slides = useMemo(() => popularFromServer.filter(hasOwnImage).slice(0, 3), [popularFromServer]);
  const current = slides.length ? slides[slide % slides.length] : null;

  useEffect(() => {
    if (slides.length < 2 || paused) return undefined;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => setSlide((s) => (s + 1) % slides.length), 6000);
    return () => clearInterval(timer);
  }, [slides.length, paused]);

  const restaurant = dashboard?.restaurant || {};
  const hours = restaurant.openingTime && restaurant.closingTime ? `${trimTime(restaurant.openingTime)} – ${trimTime(restaurant.closingTime)}` : '';
  const infoCards = [
    { icon: Clock, title: 'Opening hours', value: hours },
    { icon: MapPin, title: 'Visit us', value: restaurant.address },
    { icon: Phone, title: 'Call us', value: restaurant.phone, href: restaurant.phone ? `tel:${restaurant.phone}` : null },
  ].filter((c) => c.value);

  // ---------- actions ----------
  const handleAdd = (dish) => {
    addToCart({ id: dish.id, name: dish.name, price: Number(dish.price) || 0, image: imageFor(dish), quantity: 1 });
    showNotification(`${dish.name} added to your cart.`, 'success');
  };

  const toggleFavorite = async (dish) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    const key = String(dish.id);
    const was = favorites.has(key);
    setFavorites((prev) => {
      const next = new Set(prev);
      if (was) next.delete(key);
      else next.add(key);
      return next;
    });
    try {
      if (was) await menuService.removeFavorite(dish.id);
      else await menuService.addFavorite(dish.id);
    } catch (err) {
      setFavorites((prev) => {
        const next = new Set(prev);
        if (was) next.add(key);
        else next.delete(key);
        return next;
      });
      showNotification(err.message || 'Could not update your favorites.', 'error');
    }
  };

  const cartCount = cart.reduce((sum, i) => sum + (Number(i.qty ?? i.quantity ?? 1) || 1), 0);
  const offerLabel = offer
    ? (offer.discountType || offer.discount_type) === 'percentage'
      ? `${Number(offer.value)}% OFF`
      : `${formatMoney(offer.value)} OFF`
    : '';

  return (
    <div className="max-w-[1500px] mx-auto grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-6 text-gray-900 dark:text-slate-100">
      {/* ================= main column ================= */}
      <div className="space-y-6 min-w-0">
        {error && (
          <div role="alert" className="flex items-center justify-between gap-3 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
            <span>{error}</span>
            <button type="button" onClick={load} className="inline-flex items-center gap-1.5 font-bold underline cursor-pointer">
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        )}

        {/* hero */}
        <section
          className="relative bg-[#0D1813] text-white rounded-3xl overflow-hidden min-h-[260px] flex items-center"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          aria-label="Welcome"
        >
          <div aria-hidden="true" className="absolute -left-10 -bottom-16 w-72 h-72 rounded-full bg-emerald-500/20 blur-3xl" />
          <div aria-hidden="true" className="absolute right-1/3 -top-16 w-56 h-56 rounded-full bg-amber-400/10 blur-3xl" />

          <div className="relative z-10 p-6 sm:p-10 max-w-md space-y-3">
            <h1 className="text-3xl sm:text-4xl font-black leading-tight">
              Delicious food, <span className="text-emerald-400">ordered your way</span>
            </h1>
            <p className="text-sm sm:text-base text-gray-300">
              {restaurant.restaurantName ? `Order your favorite meals from ${restaurant.restaurantName}.` : 'Order your favorite meals from our menu.'}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button type="button" onClick={() => navigate(PATHS.menu)} className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer">
                Order Now <ArrowRight size={16} />
              </button>
              <button type="button" onClick={() => navigate(PATHS.offers)} className="bg-white text-gray-900 hover:bg-gray-100 px-5 py-3 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer">
                <Tag size={16} /> View Offers
              </button>
            </div>
          </div>

          <div className="hidden md:block absolute right-0 top-0 h-full w-[48%]">
            {current ? (
              <>
                <img
                  key={current.id}
                  src={imageFor(current)}
                  alt={current.name}
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith(FALLBACK_IMG)) e.currentTarget.src = FALLBACK_IMG;
                  }}
                  className="w-full h-full object-cover"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#0D1813] via-[#0D1813]/40 to-transparent" />
                <p className="absolute bottom-4 right-5 text-sm font-bold bg-black/50 backdrop-blur px-3 py-1.5 rounded-full">{current.name}</p>
              </>
            ) : (
              <div aria-hidden="true" className="h-full flex items-center justify-center text-[9rem] opacity-80">🍽️</div>
            )}
          </div>

          {slides.length > 1 && (
            <div className="absolute bottom-4 left-6 sm:left-10 flex gap-2 z-10">
              {slides.map((s, index) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlide(index)}
                  aria-label={`Show ${s.name}`}
                  aria-current={index === slide % slides.length}
                  className={`h-2 rounded-full transition-all cursor-pointer ${index === slide % slides.length ? 'w-6 bg-white' : 'w-2 bg-white/40'}`}
                />
              ))}
            </div>
          )}
        </section>

        {/* categories */}
        {categories.length > 0 && (
          <section aria-labelledby="home-categories" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 id="home-categories" className="font-extrabold text-lg">Categories</h2>
              <button type="button" onClick={() => navigate(PATHS.categories)} className="text-sm font-bold text-emerald-600 hover:underline cursor-pointer">View All</button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {categories.map((cat) => {
                const photo = categoryPhoto.get(cat.name);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => navigate(PATHS.menu, { state: { categoryName: cat.name } })}
                    className={`${card} overflow-hidden text-center hover:shadow-md hover:border-emerald-200 transition cursor-pointer group`}
                  >
                    <div className="h-20 bg-amber-50/70 dark:bg-gray-800 flex items-center justify-center overflow-hidden">
                      {photo ? (
                        <img src={photo} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      ) : (
                        <span aria-hidden="true" className="text-3xl">{cat.icon || iconFor(cat.name)}</span>
                      )}
                    </div>
                    <span className="block px-2 py-2 text-sm font-bold truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* popular dishes */}
        <section aria-labelledby="home-popular" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 id="home-popular" className="font-extrabold text-lg">{isFeatured ? 'Featured Dishes' : 'Popular Dishes'}</h2>
            <button type="button" onClick={() => navigate(PATHS.menu)} className="text-sm font-bold text-emerald-600 hover:underline cursor-pointer">View All</button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-5 gap-4" aria-busy="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className={`${card} p-3 animate-pulse space-y-3`}>
                  <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-xl" />
                  <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-3/4" />
                  <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : dishes.length === 0 ? (
            <p className={`${card} p-8 text-center text-sm text-gray-500 dark:text-slate-400`}>No dishes are available right now. Please check back soon.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-5 gap-4">
              {dishes.map((dish) => {
                const fav = favorites.has(String(dish.id));
                return (
                  <div key={dish.id} className={`${card} p-3 flex flex-col`}>
                    <div className="relative">
                      <button type="button" onClick={() => navigate(PATHS.menu)} aria-label={`See ${dish.name} on the menu`} className="block w-full cursor-pointer">
                        <img
                          src={imageFor(dish)}
                          alt={dish.name}
                          onError={(e) => {
                            if (!e.currentTarget.src.endsWith(FALLBACK_IMG)) e.currentTarget.src = FALLBACK_IMG;
                          }}
                          className="w-full h-32 object-cover rounded-xl bg-gray-100 dark:bg-gray-800"
                        />
                      </button>
                      {canFavorite && (
                        <button
                          type="button"
                          onClick={() => toggleFavorite(dish)}
                          aria-label={fav ? `Remove ${dish.name} from favorites` : `Add ${dish.name} to favorites`}
                          aria-pressed={fav}
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 hover:bg-white shadow cursor-pointer"
                        >
                          <Heart size={16} className={fav ? 'text-rose-500 fill-rose-500' : 'text-gray-500'} />
                        </button>
                      )}
                    </div>
                    <h3 className="font-bold text-sm mt-2.5 break-words line-clamp-2 min-h-[2.5rem]">{dish.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-slate-400 flex items-center gap-1 mt-0.5 h-4">
                      {dish.rating != null ? (
                        <>
                          <Star size={12} className="text-amber-400 fill-amber-400" />
                          <span className="font-semibold">{dish.rating}</span>
                          <span>({dish.reviews})</span>
                        </>
                      ) : (
                        <span>New</span>
                      )}
                    </p>
                    <div className="flex items-center justify-between mt-auto pt-3">
                      <span className="font-black text-base">{formatMoney(dish.price)}</span>
                      <button
                        type="button"
                        onClick={() => handleAdd(dish)}
                        className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-sm font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition"
                      >
                        Add <Plus size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* real features */}
        <section aria-label="What you can do here" className={`${card} p-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3`}>
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <button key={f.title} type="button" onClick={() => navigate(f.path)} className="flex items-center gap-3 text-left p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/60 cursor-pointer">
                <span className="w-11 h-11 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center shrink-0">
                  <Icon size={20} />
                </span>
                <span className="min-w-0">
                  <span className="block font-bold text-sm">{f.title}</span>
                  <span className="block text-xs text-gray-500 dark:text-slate-400">{f.text}</span>
                </span>
              </button>
            );
          })}
        </section>

        {/* how it works + payments */}
        <section className={`${card} p-5 grid grid-cols-1 lg:grid-cols-3 gap-6`}>
          <div className="lg:col-span-2">
            <h2 className="font-extrabold mb-4">How It Works</h2>
            <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-full bg-emerald-600 text-white font-black flex items-center justify-center shrink-0">{index + 1}</span>
                  <span>
                    <span className="block font-bold text-sm">{step.title}</span>
                    <span className="block text-xs text-gray-500 dark:text-slate-400">{step.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="font-extrabold mb-4">We Accept</h2>
            <ul className="flex flex-wrap gap-2">
              {PAYMENTS.map((p) => {
                const Icon = p.icon;
                return (
                  <li key={p.label} className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-bold">
                    <Icon size={16} className="text-emerald-600" /> {p.label}
                  </li>
                );
              })}
            </ul>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">You pay when you collect or receive your order.</p>
          </div>
        </section>

        {infoCards.length > 0 && (
          <section aria-label="Restaurant information" className={`${card} p-5 grid grid-cols-1 md:grid-cols-3 gap-4`}>
            {infoCards.map(({ icon: Icon, title, value, href }) => (
              <div key={title} className="flex items-start gap-3">
                <span className="p-2.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 rounded-xl shrink-0"><Icon size={20} /></span>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-sm">{title}</h3>
                  {href ? (
                    <a href={href} className="text-sm text-emerald-600 hover:underline break-words">{value}</a>
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-slate-400 break-words">{value}</p>
                  )}
                </div>
              </div>
            ))}
          </section>
        )}
      </div>

      {/* ================= cart column (large screens) ================= */}
      <aside className="hidden xl:block" aria-label="Your cart">
        <div className="sticky top-0 space-y-4">
          <div className={`${card} p-4`}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-extrabold flex items-center gap-2">
                Your Cart <span className="bg-emerald-600 text-white text-xs font-black px-2 py-0.5 rounded-full">{cartCount}</span>
              </h2>
              {cart.length > 0 && (
                <button type="button" onClick={() => window.confirm('Remove all items from your cart?') && clearCart()} className="text-sm font-bold text-rose-500 hover:underline cursor-pointer">
                  Clear
                </button>
              )}
            </div>

            {cart.length === 0 ? (
              <div className="py-10 text-center text-sm text-gray-500 dark:text-slate-400 space-y-3">
                <ShoppingBag size={32} className="mx-auto opacity-30" />
                <p>Your cart is empty.</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100 dark:divide-gray-800 max-h-[360px] overflow-y-auto">
                {cart.map((item) => {
                  const qty = Number(item.qty ?? item.quantity ?? 1) || 1;
                  return (
                    <li key={item.lineId || item.id} className="py-3 flex items-start gap-3">
                      <img
                        src={item.image || FALLBACK_IMG}
                        alt=""
                        onError={(e) => {
                          if (!e.currentTarget.src.endsWith(FALLBACK_IMG)) e.currentTarget.src = FALLBACK_IMG;
                        }}
                        className="w-14 h-14 rounded-xl object-cover bg-gray-100 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm break-words leading-tight">{item.name}</p>
                        {item.specialInstructions && <p className="text-xs text-gray-400 truncate">Note: {item.specialInstructions}</p>}
                        <p className="text-sm font-black text-emerald-600 mt-0.5">{formatMoney((Number(item.price) || 0) * qty)}</p>
                        <div className="flex items-center justify-between mt-1.5">
                          <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg px-1 py-0.5">
                            <button type="button" aria-label={`Decrease ${item.name}`} onClick={() => updateQuantity(item.lineId || item.id, qty - 1)} className="p-1.5 cursor-pointer"><Minus size={12} /></button>
                            <span className="min-w-[1.5rem] text-center text-sm font-bold">{qty}</span>
                            <button type="button" aria-label={`Increase ${item.name}`} onClick={() => updateQuantity(item.lineId || item.id, Math.min(99, qty + 1))} className="p-1.5 cursor-pointer"><Plus size={12} /></button>
                          </div>
                          <button type="button" aria-label={`Remove ${item.name}`} onClick={() => removeFromCart(item.lineId || item.id)} className="p-1.5 text-gray-400 hover:text-rose-500 cursor-pointer"><Trash2 size={15} /></button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {cart.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2 text-sm">
                <div className="flex justify-between text-gray-500 dark:text-slate-400"><span>Subtotal</span><span>{formatMoney(totals.subtotal)}</span></div>
                <div className="flex justify-between text-gray-500 dark:text-slate-400"><span>Tax ({totals.taxRate}%)</span><span>{formatMoney(totals.tax)}</span></div>
                <p className="text-xs text-gray-400">Delivery fee and promo codes are added at checkout.</p>
                <div className="flex justify-between font-black text-base pt-2 border-t border-gray-100 dark:border-gray-800"><span>Estimated total</span><span>{formatMoney(totals.total)}</span></div>
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate(PATHS.checkout)}
              disabled={cart.length === 0}
              className="mt-4 w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-200 dark:disabled:bg-gray-800 disabled:text-gray-400 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              Proceed to Checkout <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => navigate(PATHS.menu)}
              className="mt-2 w-full border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag size={15} /> Continue Shopping
            </button>
          </div>

          {offer && (
            <div className="rounded-2xl bg-[#0D1813] text-white p-5 space-y-2 relative overflow-hidden">
              <div aria-hidden="true" className="absolute -right-8 -bottom-10 w-40 h-40 rounded-full bg-emerald-500/25 blur-2xl" />
              <p className="text-sm text-gray-300 relative">{offer.description || 'On your next order'}</p>
              <p className="text-2xl font-black relative">Get {offerLabel}</p>
              <p className="inline-block border border-dashed border-white/60 rounded-lg px-3 py-1.5 font-mono font-bold tracking-wider relative">{offer.code}</p>
              <p className="text-xs text-gray-400 relative">Enter this code at checkout.</p>
            </div>
          )}
        </div>
      </aside>

      {/* a shortcut to the cart on smaller screens */}
      {cartCount > 0 && (
        <button
          type="button"
          onClick={() => navigate(PATHS.cart)}
          className="xl:hidden fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-40 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3.5 rounded-full shadow-2xl flex items-center gap-3 cursor-pointer"
        >
          <ShoppingBag size={20} />
          <span className="font-extrabold text-sm">View cart</span>
          <span className="bg-white text-emerald-600 text-sm font-black px-2.5 py-0.5 rounded-full">{cartCount}</span>
        </button>
      )}
    </div>
  );
}