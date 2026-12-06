// // src/pages/customer/Home.jsx
// import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import {
//   ArrowRight,
//   Heart,
//   ShoppingCart,
//   Truck,
//   ShieldCheck,
//   Headphones,
//   RefreshCw,
//   ChevronLeft,
//   ChevronRight,
//   Star,
//   Clock,
//   Flame,
//   Utensils,
//   Gift,
//   Minus,
//   Plus,
//   Play,
// } from 'lucide-react';
// import { useCart } from '../../hooks/useCart';
// import useCustomerMenu from '../../hooks/useCustomerMenu';
// import { iconFor } from '../../utils/categoryIcons';
// import { formatCurrency } from '../../utils/formatters';

// const FALLBACK_IMAGE = '/assets/food-placeholders/food-healthy-bowl.png';
// const HERO_IMAGE = '/assets/food-placeholders/food-banner-bowl.png';
// const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
// const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');

// function resolveDishImage(dish) {
//   const raw = dish?.image_url ?? dish?.image ?? dish?.thumbnail ?? '';
//   if (!raw || typeof raw !== 'string') return FALLBACK_IMAGE;
//   const trimmed = raw.trim();
//   if (!trimmed) return FALLBACK_IMAGE;
//   if (
//     trimmed.startsWith('http://') ||
//     trimmed.startsWith('https://') ||
//     trimmed.startsWith('data:') ||
//     trimmed.startsWith('blob:')
//   ) {
//     return trimmed;
//   }
//   const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
//   return API_ORIGIN ? `${API_ORIGIN}${normalizedPath}` : normalizedPath;
// }

// function getToken() {
//   return (
//     localStorage.getItem('token') ||
//     localStorage.getItem('accessToken') ||
//     localStorage.getItem('authToken') ||
//     sessionStorage.getItem('token') ||
//     sessionStorage.getItem('accessToken') ||
//     ''
//   );
// }

// function getSavedUser() {
//   try {
//     return JSON.parse(
//       localStorage.getItem('user') ||
//         localStorage.getItem('currentUser') ||
//         sessionStorage.getItem('user') ||
//         'null'
//     );
//   } catch {
//     return null;
//   }
// }

// export default function CustomerHome() {
//   const navigate = useNavigate();
//   const cartApi = useCart();
//   const categoryStripRef = useRef(null);

//   const { items, categories, loading, error, reload } = useCustomerMenu();
//   const [selectedCategoryId, setSelectedCategoryId] = useState('all');
//   const [quantities, setQuantities] = useState({});
//   const [favoriteIds, setFavoriteIds] = useState(() => new Set());
//   const [togglingFavoriteId, setTogglingFavoriteId] = useState(null);

//   const savedUser = getSavedUser();
//   const userId = savedUser?.id ?? savedUser?._id ?? '';

//   const getQty = (id) => quantities[id] ?? 1;

//   const stepQty = (id, delta) => {
//     setQuantities((prev) => {
//       const nextVal = Math.max(1, (prev[id] ?? 1) + delta);
//       return { ...prev, [id]: nextVal };
//     });
//   };

//   // const loadFavorites = useCallback(async () => {
//   //   try {
//   //     const token = getToken();
//   //     const headers = {
//   //       'Content-Type': 'application/json',
//   //       'Cache-Control': 'no-cache',
//   //     };
//   //     if (token) headers.Authorization = `Bearer ${token}`;

//   //     const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
//   //     const res = await fetch(`${API_BASE}/favorites${query}`, {
//   //       headers,
//   //       cache: 'no-store',
//   //     });
//   //     if (!res.ok) return;

//   //     const data = await res.json().catch(() => ({}));
//   //     const list = Array.isArray(data)
//   //       ? data
//   //       : Array.isArray(data?.favorites)
//   //         ? data.favorites
//   //         : Array.isArray(data?.data?.favorites)
//   //           ? data.data.favorites
//   //           : Array.isArray(data?.data)
//   //             ? data.data
//   //             : [];

//   //     const ids = new Set();
//   //     for (const row of list) {
//   //       const id =
//   //         row?.menu_item_id ??
//   //         row?.menuItemId ??
//   //         row?.menu_item?.id ??
//   //         row?.menuItem?.id ??
//   //         row?.id;
//   //       if (id !== undefined && id !== null) {
//   //         ids.add(String(id));
//   //       }
//   //     }
//   //     setFavoriteIds(ids);
//   //   } catch {
//   //     // Keep existing state on transient network error
//   //   }
//   // }, [userId]);

//   useEffect(() => {
//     loadFavorites();
//   }, [loadFavorites]);

//   const handleToggleFavorite = async (dish) => {
//     const dishIdStr = String(dish.id);
//     if (togglingFavoriteId === dishIdStr) return;

//     const wasFav = favoriteIds.has(dishIdStr);
//     setTogglingFavoriteId(dishIdStr);

//     setFavoriteIds((prev) => {
//       const next = new Set(prev);
//       if (wasFav) next.delete(dishIdStr);
//       else next.add(dishIdStr);
//       return next;
//     });

//     try {
//       const token = getToken();
//       const headers = { 'Content-Type': 'application/json' };
//       if (token) headers.Authorization = `Bearer ${token}`;

//       const res = await fetch(`${API_BASE}/favorites/toggle`, {
//         method: 'POST',
//         headers,
//         body: JSON.stringify({
//           menu_item_id: dish.id,
//           menuItemId: dish.id,
//           userId: userId || undefined,
//           customerId: userId || undefined,
//         }),
//       });

//       if (!res.ok) {
//         throw new Error('Failed to update favorite');
//       }

//       const data = await res.json().catch(() => ({}));
//       if (typeof data?.isFavorite === 'boolean') {
//         setFavoriteIds((prev) => {
//           const next = new Set(prev);
//           if (data.isFavorite) next.add(dishIdStr);
//           else next.delete(dishIdStr);
//           return next;
//         });
//       }
//     } catch {
//       setFavoriteIds((prev) => {
//         const next = new Set(prev);
//         if (wasFav) next.add(dishIdStr);
//         else next.delete(dishIdStr);
//         return next;
//       });
//     } finally {
//       setTogglingFavoriteId(null);
//     }
//   };

//   const activeCategories = useMemo(
//     () => categories.filter((c) => c.active !== false),
//     [categories],
//   );

//   const visibleDishes = useMemo(() => {
//     if (selectedCategoryId === 'all') return items;
//     return items.filter(
//       (d) => String(d.categoryId ?? d.category_id ?? '') === String(selectedCategoryId),
//     );
//   }, [items, selectedCategoryId]);

//   const scrollCategories = (direction) => {
//     if (!categoryStripRef.current) return;
//     categoryStripRef.current.scrollBy({
//       left: direction * 240,
//       behavior: 'smooth',
//     });
//   };

//   const handleAddItem = (dish) => {
//     const resolvedSrc = resolveDishImage(dish);
//     const qty = getQty(dish.id);
//     cartApi.addToCart({
//       id: dish.id,
//       name: dish.name,
//       price: Number(dish.price),
//       image: resolvedSrc,
//       image_url: dish.image_url ?? dish.image ?? resolvedSrc,
//       categoryId: dish.categoryId ?? dish.category_id,
//       quantity: qty,
//       qty,
//     });
//   };

//   return (
//     <div className="w-full max-w-full overflow-x-hidden bg-[#0B0D10] text-slate-100 font-sans relative">
//       {/* HERO BANNER */}
//       <section className="relative bg-[#0E1116] text-white overflow-hidden w-full border-b border-white/10">
//         <img
//           src={HERO_IMAGE}
//           alt="Delicious food platter"
//           className="absolute right-0 top-0 bottom-0 h-full w-full lg:w-[58%] object-cover object-center opacity-80 z-0"
//           onError={(e) => {
//             e.target.style.display = 'none';
//           }}
//         />
//         <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D10] via-[#0B0D10]/90 to-transparent z-10" />

//         <div className="relative z-20 max-w-[1440px] mx-auto px-4 sm:px-6 py-6 flex items-center justify-between gap-4 min-h-[205px]">
//           <div className="max-w-lg space-y-2.5">
//             <div className="inline-flex items-center gap-1.5 bg-[#1C212B] border border-[#FF7A1A]/30 px-3 py-1 rounded-full text-xs font-medium text-[#FF9D52]">
//               <Utensils className="w-3.5 h-3.5 text-[#FF7A1A]" />
//               <span>Welcome to Restorant System</span>
//             </div>

//             <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
//               Delicious Food, <span className="text-[#FF8A2B]">Great Mood!</span>
//             </h1>

//             <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md">
//               Order your favorite meals easily from our fresh menu and enjoy fast delivery right to your doorstep.
//             </p>

//             <div className="flex items-center gap-3 pt-1">
//               <button
//                 type="button"
//                 onClick={() => navigate('/customer/menu')}
//                 className="bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white px-4 py-2 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
//               >
//                 <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
//                 <span>Order Now</span>
//                 <ArrowRight className="w-3.5 h-3.5 shrink-0" />
//               </button>

//               <button
//                 type="button"
//                 onClick={() => navigate('/customer/menu')}
//                 className="bg-white/10 hover:bg-white/15 text-white border border-white/20 px-4 py-2 rounded-xl text-xs font-semibold transition inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
//               >
//                 <Play className="w-3 h-3 fill-white shrink-0" />
//                 <span>Browse Menu</span>
//               </button>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* CATEGORY BAR */}
//       <div className="bg-[#11141A] border-b border-white/10 w-full">
//         <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2">
//           <button
//             type="button"
//             onClick={() => scrollCategories(-1)}
//             aria-label="Scroll categories left"
//             className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/15 text-slate-200 flex items-center justify-center shrink-0 transition cursor-pointer"
//           >
//             <ChevronLeft className="w-3.5 h-3.5" />
//           </button>

//           <div
//             ref={categoryStripRef}
//             className="flex-1 flex items-center gap-2 overflow-hidden"
//           >
//             <button
//               type="button"
//               onClick={() => setSelectedCategoryId('all')}
//               className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer whitespace-nowrap ${
//                 selectedCategoryId === 'all'
//                   ? 'bg-[#FF7A1A] text-white'
//                   : 'bg-[#181C24] hover:bg-[#202631] text-slate-300 border border-white/10'
//               }`}
//             >
//               <span>All</span>
//             </button>

//             {activeCategories.map((cat) => {
//               const isSelected = String(selectedCategoryId) === String(cat.id);
//               return (
//                 <button
//                   key={cat.id}
//                   type="button"
//                   onClick={() => setSelectedCategoryId(cat.id)}
//                   className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer whitespace-nowrap ${
//                     isSelected
//                       ? 'bg-[#FF7A1A] text-white'
//                       : 'bg-[#181C24] hover:bg-[#202631] text-slate-300 border border-white/10'
//                   }`}
//                 >
//                   <span className="text-sm leading-none shrink-0">{iconFor(cat.name)}</span>
//                   <span>{cat.name}</span>
//                 </button>
//               );
//             })}
//           </div>

//           <button
//             type="button"
//             onClick={() => scrollCategories(1)}
//             aria-label="Scroll categories right"
//             className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/15 text-slate-200 flex items-center justify-center shrink-0 transition cursor-pointer"
//           >
//             <ChevronRight className="w-3.5 h-3.5" />
//           </button>
//         </div>
//       </div>

//       {/* MAIN CONTENT */}
//       <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
//         {error && (
//           <div
//             role="alert"
//             className="flex items-center justify-between p-3 rounded-xl text-xs font-semibold border bg-rose-950/60 text-rose-200 border-rose-500/30"
//           >
//             <span>{error}</span>
//             <button
//               type="button"
//               onClick={reload}
//               className="flex items-center gap-1 px-3 py-1 bg-rose-600 text-white rounded-lg cursor-pointer"
//             >
//               <RefreshCw size={12} /> Retry
//             </button>
//           </div>
//         )}

//         {loading && (
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
//             {Array.from({ length: 4 }).map((_, i) => (
//               <div
//                 key={i}
//                 className="h-72 rounded-2xl bg-[#13171E] border border-white/10 animate-pulse"
//               />
//             ))}
//           </div>
//         )}

//         {!loading && !error && (
//           <section className="space-y-4">
//             <div className="flex items-center justify-between gap-4">
//               <div className="flex items-center gap-2.5 min-w-0">
//                 <div className="w-7 h-7 rounded-lg bg-[#FF7A1A]/15 text-[#FF8A2B] flex items-center justify-center shrink-0">
//                   <Flame className="w-4 h-4 fill-[#FF8A2B]" />
//                 </div>
//                 <div className="flex items-baseline gap-2.5 min-w-0">
//                   <h2 className="text-base sm:text-lg font-extrabold text-white whitespace-nowrap">
//                     Popular Menu
//                   </h2>
//                   <span className="text-xs text-slate-400 truncate">
//                     Our most loved dishes
//                   </span>
//                 </div>
//               </div>

//               <button
//                 type="button"
//                 onClick={() =>
//                   navigate('/customer/menu', {
//                     state:
//                       selectedCategoryId !== 'all'
//                         ? { categoryId: selectedCategoryId }
//                         : undefined,
//                   })
//                 }
//                 className="px-3 py-1.5 rounded-lg bg-[#151921] hover:bg-[#1E2430] text-slate-200 border border-white/10 text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer shrink-0 whitespace-nowrap"
//               >
//                 <span>View All Menu</span>
//                 <ArrowRight className="w-3.5 h-3.5" />
//               </button>
//             </div>

//             {visibleDishes.length === 0 ? (
//               <div className="rounded-2xl bg-[#12161D] border border-white/10 p-8 text-center">
//                 <p className="text-xs font-semibold text-slate-400">
//                   No dishes available in this selection yet.
//                 </p>
//               </div>
//             ) : (
//               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
//                 {visibleDishes.map((dish) => {
//                   const isFav = favoriteIds.has(String(dish.id));
//                   const qty = getQty(dish.id);
//                   const ratingVal = Number(dish.rating ?? dish.avg_rating ?? 4.8).toFixed(1);
//                   const reviewCount = dish.reviews_count ?? dish.orders_count ?? 120;
//                   const prepMins = dish.prep_time ?? dish.prepTime ?? 20;

//                   return (
//                     <div
//                       key={dish.id}
//                       className="rounded-2xl bg-[#12161D] border border-white/10 hover:border-[#FF7A1A]/50 p-4 shadow-sm transition flex flex-col justify-between gap-3 min-w-0"
//                     >
//                       <div className="space-y-3 min-w-0">
//                         <div className="relative aspect-[16/10] w-full rounded-xl bg-[#1A1F29] overflow-hidden">
//                           <img
//                             src={resolveDishImage(dish)}
//                             alt={dish.name}
//                             className="w-full h-full object-cover object-center"
//                             onError={(e) => {
//                               e.target.onerror = null;
//                               e.target.src = FALLBACK_IMAGE;
//                             }}
//                           />

//                           <button
//                             type="button"
//                             onClick={() => handleToggleFavorite(dish)}
//                             disabled={togglingFavoriteId === String(dish.id)}
//                             aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
//                             className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[#0B0D10]/80 hover:bg-[#0B0D10] text-slate-200 hover:text-rose-400 flex items-center justify-center border border-white/10 transition cursor-pointer"
//                           >
//                             <Heart
//                               size={14}
//                               className={isFav ? 'fill-rose-500 text-rose-500' : ''}
//                             />
//                           </button>
//                         </div>

//                         <div className="space-y-1.5 min-w-0">
//                           <div className="flex items-center justify-between text-xs text-slate-400 gap-2">
//                             <span className="inline-flex items-center gap-1 font-medium text-slate-200 whitespace-nowrap">
//                               <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
//                               <span>{ratingVal}</span>
//                               <span className="text-slate-400">({reviewCount})</span>
//                             </span>
//                             <span className="inline-flex items-center gap-1 text-slate-400 whitespace-nowrap">
//                               <Clock className="w-3.5 h-3.5 shrink-0" />
//                               <span>{prepMins} min</span>
//                             </span>
//                           </div>

//                           <h3 className="font-bold text-sm sm:text-base text-white truncate">
//                             {dish.name}
//                           </h3>

//                           <div className="text-sm font-extrabold text-[#FF8A2B] tabular-nums whitespace-nowrap">
//                             {formatCurrency(dish.price)}
//                           </div>
//                         </div>
//                       </div>

//                       <div className="flex items-center justify-between gap-2 pt-0.5 min-w-0">
//                         <div className="inline-flex items-center rounded-lg border border-white/15 bg-[#181D26] px-1.5 py-1 text-xs font-semibold text-slate-200 shrink-0">
//                           <button
//                             type="button"
//                             onClick={() => stepQty(dish.id, -1)}
//                             aria-label={`Decrease quantity of ${dish.name}`}
//                             className="w-6 h-6 rounded hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
//                           >
//                             <Minus className="w-3 h-3" />
//                           </button>
//                           <span className="px-2 tabular-nums">{qty}</span>
//                           <button
//                             type="button"
//                             onClick={() => stepQty(dish.id, 1)}
//                             aria-label={`Increase quantity of ${dish.name}`}
//                             className="w-6 h-6 rounded hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
//                           >
//                             <Plus className="w-3 h-3" />
//                           </button>
//                         </div>

//                         <button
//                           type="button"
//                           onClick={() => handleAddItem(dish)}
//                           className="flex-1 bg-[#FF7A1A] hover:bg-[#EA580C] text-white text-xs font-bold py-2 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
//                         >
//                           <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
//                           <span>Add</span>
//                         </button>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             )}
//           </section>
//         )}

//         {/* SPECIAL OFFERS & SERVICE STRIP */}
//         <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch pt-1">
//           <div className="lg:col-span-5 rounded-2xl bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] text-white px-4 py-3 flex items-center justify-between gap-2.5 min-w-0">
//             <div className="flex items-center gap-3 min-w-0">
//               <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
//                 <Gift className="w-4 h-4 text-white" />
//               </div>
//               <div className="min-w-0">
//                 <h3 className="text-xs sm:text-sm font-extrabold text-white truncate">
//                   Special Offers &amp; Deals
//                 </h3>
//                 <p className="text-[11px] text-orange-50 truncate">
//                   Exclusive bundle deals on orders over {formatCurrency(500)}!
//                 </p>
//               </div>
//             </div>

//             <button
//               type="button"
//               onClick={() => navigate('/customer/offers')}
//               className="bg-[#11141A] hover:bg-[#1A1F28] text-white px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 shrink-0 transition cursor-pointer whitespace-nowrap"
//             >
//               <span>Order Now</span>
//               <ArrowRight className="w-3 h-3 shrink-0" />
//             </button>
//           </div>

//           <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5 min-w-0">
//             <div className="rounded-2xl bg-[#12161D] border border-white/10 px-3.5 py-3 flex items-center gap-2.5 min-w-0">
//               <div className="w-9 h-9 rounded-xl bg-[#FF7A1A]/15 text-[#FF8A2B] flex items-center justify-center shrink-0">
//                 <Truck className="w-4 h-4" />
//               </div>
//               <div className="min-w-0">
//                 <h4 className="text-xs font-bold text-white whitespace-nowrap">
//                   Fast Delivery
//                 </h4>
//                 <p className="text-[11px] text-slate-400 whitespace-nowrap">
//                   Get your food quickly
//                 </p>
//               </div>
//             </div>

//             <div className="rounded-2xl bg-[#12161D] border border-white/10 px-3.5 py-3 flex items-center gap-2.5 min-w-0">
//               <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
//                 <ShieldCheck className="w-4 h-4" />
//               </div>
//               <div className="min-w-0">
//                 <h4 className="text-xs font-bold text-white whitespace-nowrap">
//                   Secure Payment
//                 </h4>
//                 <p className="text-[11px] text-slate-400 whitespace-nowrap">
//                   Your payment is safe
//                 </p>
//               </div>
//             </div>

//             <div className="rounded-2xl bg-[#12161D] border border-white/10 px-3.5 py-3 flex items-center gap-2.5 min-w-0">
//               <div className="w-9 h-9 rounded-xl bg-[#FF7A1A]/15 text-[#FF8A2B] flex items-center justify-center shrink-0">
//                 <Headphones className="w-4 h-4" />
//               </div>
//               <div className="min-w-0">
//                 <h4 className="text-xs font-bold text-white whitespace-nowrap">
//                   24/7 Support
//                 </h4>
//                 <p className="text-[11px] text-slate-400 whitespace-nowrap">
//                   We&apos;re here to help
//                 </p>
//               </div>
//             </div>
//           </div>
//         </section>
//       </div>
//     </div>
//   );
// }













// src/pages/customer/Home.jsx
import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Heart,
  ShoppingCart,
  Truck,
  ShieldCheck,
  Headphones,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Star,
  Clock,
  Flame,
  Utensils,
  Gift,
  Minus,
  Plus,
  Play,
} from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import useCustomerMenu from '../../hooks/useCustomerMenu';
import { iconFor } from '../../utils/categoryIcons';
import { formatCurrency } from '../../utils/formatters';

const FALLBACK_IMAGE = '/assets/food-placeholders/food-healthy-bowl.png';
const HERO_IMAGE = '/assets/food-placeholders/food-banner-bowl.png';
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

export default function CustomerHome() {
  const navigate = useNavigate();
  const cartApi = useCart();
  const categoryStripRef = useRef(null);

  const { items, categories, loading, error, reload } = useCustomerMenu();
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [quantities, setQuantities] = useState({});
  const [favoriteIds, setFavoriteIds] = useState(() => new Set());
  const [togglingFavoriteId, setTogglingFavoriteId] = useState(null);

  const savedUser = getSavedUser();
  const userId = savedUser?.id ?? savedUser?._id ?? '';

  const getQty = (id) => quantities[id] ?? 1;

  const stepQty = (id, delta) => {
    setQuantities((prev) => {
      const nextVal = Math.max(1, (prev[id] ?? 1) + delta);
      return { ...prev, [id]: nextVal };
    });
  };

  const FAVORITES_SESSION_TIMEOUT_MS = 30 * 60 * 1000;
const FAVORITES_ACTIVITY_KEY = 'resto_last_activity_at';

const loadFavorites = useCallback(async () => {
  try {
    const rawUserId =
      userId === undefined || userId === null ? '' : String(userId).trim();
    if (!rawUserId || rawUserId === 'undefined' || rawUserId === 'null') {
      setFavoriteIds(new Set());
      return;
    }

    const token =
      (typeof getToken === 'function' ? getToken() : '') ||
      localStorage.getItem('token') ||
      sessionStorage.getItem('token') ||
      '';
    if (!token) {
      setFavoriteIds(new Set());
      return;
    }

    const rawActivity =
      localStorage.getItem(FAVORITES_ACTIVITY_KEY) ||
      sessionStorage.getItem(FAVORITES_ACTIVITY_KEY);
    const lastActivity = rawActivity ? Number(rawActivity) : 0;
    if (!Number.isFinite(lastActivity) || lastActivity <= 0) {
      setFavoriteIds(new Set());
      return;
    }
    if (Date.now() - lastActivity >= FAVORITES_SESSION_TIMEOUT_MS) {
      ['token', 'user', FAVORITES_ACTIVITY_KEY].forEach((k) => {
        localStorage.removeItem(k);
        sessionStorage.removeItem(k);
      });
      window.dispatchEvent(new CustomEvent('resto:session-expired'));
      setFavoriteIds(new Set());
      return;
    }

    const headers = {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
      Authorization: `Bearer ${token}`,
    };

    const query = `?userId=${encodeURIComponent(rawUserId)}`;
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
    // Keep existing state on transient network error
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

      if (!res.ok) {
        throw new Error('Failed to update favorite');
      }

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

  const activeCategories = useMemo(
    () => categories.filter((c) => c.active !== false),
    [categories],
  );

  const visibleDishes = useMemo(() => {
    if (selectedCategoryId === 'all') return items;
    return items.filter(
      (d) => String(d.categoryId ?? d.category_id ?? '') === String(selectedCategoryId),
    );
  }, [items, selectedCategoryId]);

  const scrollCategories = (direction) => {
    if (!categoryStripRef.current) return;
    categoryStripRef.current.scrollBy({
      left: direction * 240,
      behavior: 'smooth',
    });
  };

  const handleAddItem = (dish) => {
    const resolvedSrc = resolveDishImage(dish);
    const qty = getQty(dish.id);
    cartApi.addToCart({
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
    <div className="w-full max-w-full overflow-x-hidden bg-[#0B0D10] text-slate-100 font-sans relative">
      {/* HERO BANNER */}
      <section className="relative bg-[#0E1116] text-white overflow-hidden w-full border-b border-white/10">
        <img
          src={HERO_IMAGE}
          alt="Delicious food platter"
          className="absolute right-0 top-0 bottom-0 h-full w-full lg:w-[58%] object-cover object-center opacity-80 z-0"
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D10] via-[#0B0D10]/90 to-transparent z-10" />

        <div className="relative z-20 max-w-[1440px] mx-auto px-4 sm:px-6 py-6 flex items-center justify-between gap-4 min-h-[205px]">
          <div className="max-w-lg space-y-2.5">
            <div className="inline-flex items-center gap-1.5 bg-[#1C212B] border border-[#FF7A1A]/30 px-3 py-1 rounded-full text-xs font-medium text-[#FF9D52]">
              <Utensils className="w-3.5 h-3.5 text-[#FF7A1A]" />
              <span>Welcome to Restorant System</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
              Delicious Food, <span className="text-[#FF8A2B]">Great Mood!</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md">
              Order your favorite meals easily from our fresh menu and enjoy fast delivery right to your doorstep.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate('/customer/menu')}
                className="bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white px-4 py-2 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
              >
                <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                <span>Order Now</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/customer/menu')}
                className="bg-white/10 hover:bg-white/15 text-white border border-white/20 px-4 py-2 rounded-xl text-xs font-semibold transition inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3 h-3 fill-white shrink-0" />
                <span>Browse Menu</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY BAR */}
      <div className="bg-[#11141A] border-b border-white/10 w-full">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollCategories(-1)}
            aria-label="Scroll categories left"
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/15 text-slate-200 flex items-center justify-center shrink-0 transition cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <div
            ref={categoryStripRef}
            className="flex-1 flex items-center gap-2 overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setSelectedCategoryId('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer whitespace-nowrap ${
                selectedCategoryId === 'all'
                  ? 'bg-[#FF7A1A] text-white'
                  : 'bg-[#181C24] hover:bg-[#202631] text-slate-300 border border-white/10'
              }`}
            >
              <span>All</span>
            </button>

            {activeCategories.map((cat) => {
              const isSelected = String(selectedCategoryId) === String(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#FF7A1A] text-white'
                      : 'bg-[#181C24] hover:bg-[#202631] text-slate-300 border border-white/10'
                  }`}
                >
                  <span className="text-sm leading-none shrink-0">{iconFor(cat.name)}</span>
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollCategories(1)}
            aria-label="Scroll categories right"
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/15 text-slate-200 flex items-center justify-center shrink-0 transition cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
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

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-72 rounded-2xl bg-[#13171E] border border-white/10 animate-pulse"
              />
            ))}
          </div>
        )}

        {!loading && !error && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-[#FF7A1A]/15 text-[#FF8A2B] flex items-center justify-center shrink-0">
                  <Flame className="w-4 h-4 fill-[#FF8A2B]" />
                </div>
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <h2 className="text-base sm:text-lg font-extrabold text-white whitespace-nowrap">
                    Popular Menu
                  </h2>
                  <span className="text-xs text-slate-400 truncate">
                    Our most loved dishes
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate('/customer/menu', {
                    state:
                      selectedCategoryId !== 'all'
                        ? { categoryId: selectedCategoryId }
                        : undefined,
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-[#151921] hover:bg-[#1E2430] text-slate-200 border border-white/10 text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer shrink-0 whitespace-nowrap"
              >
                <span>View All Menu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {visibleDishes.length === 0 ? (
              <div className="rounded-2xl bg-[#12161D] border border-white/10 p-8 text-center">
                <p className="text-xs font-semibold text-slate-400">
                  No dishes available in this selection yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {visibleDishes.map((dish) => {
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

                          <h3 className="font-bold text-sm sm:text-base text-white truncate">
                            {dish.name}
                          </h3>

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
                          onClick={() => handleAddItem(dish)}
                          className="flex-1 bg-[#FF7A1A] hover:bg-[#EA580C] text-white text-xs font-bold py-2 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* SPECIAL OFFERS & SERVICE STRIP */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch pt-1">
          <div className="lg:col-span-5 rounded-2xl bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] text-white px-4 py-3 flex items-center justify-between gap-2.5 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <Gift className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-extrabold text-white truncate">
                  Special Offers &amp; Deals
                </h3>
                <p className="text-[11px] text-orange-50 truncate">
                  Exclusive bundle deals on orders over {formatCurrency(500)}!
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/customer/offers')}
              className="bg-[#11141A] hover:bg-[#1A1F28] text-white px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 shrink-0 transition cursor-pointer whitespace-nowrap"
            >
              <span>Order Now</span>
              <ArrowRight className="w-3 h-3 shrink-0" />
            </button>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5 min-w-0">
            <div className="rounded-2xl bg-[#12161D] border border-white/10 px-3.5 py-3 flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#FF7A1A]/15 text-[#FF8A2B] flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-white whitespace-nowrap">
                  Fast Delivery
                </h4>
                <p className="text-[11px] text-slate-400 whitespace-nowrap">
                  Get your food quickly
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#12161D] border border-white/10 px-3.5 py-3 flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-white whitespace-nowrap">
                  Secure Payment
                </h4>
                <p className="text-[11px] text-slate-400 whitespace-nowrap">
                  Your payment is safe
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#12161D] border border-white/10 px-3.5 py-3 flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#FF7A1A]/15 text-[#FF8A2B] flex items-center justify-center shrink-0">
                <Headphones className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-white whitespace-nowrap">
                  24/7 Support
                </h4>
                <p className="text-[11px] text-slate-400 whitespace-nowrap">
                  We&apos;re here to help
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}













