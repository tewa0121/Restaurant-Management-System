// import React, { useState, useEffect, useCallback, useMemo } from 'react';
// import { useNavigate } from 'react-router-dom';
// import {
//   Clock,
//   ChefHat,
//   Bike,
//   CheckCircle2,
//   XCircle,
//   LayoutGrid,
//   Calendar,
//   Eye,
//   MapPin,
//   RotateCcw,
//   Headphones,
//   RefreshCw,
//   ShoppingBag,
//   Check,
//   X,
//   Truck,
//   Plus,
//   ChevronUp,
// } from 'lucide-react';
// import { useAuth } from '../../context/AuthContext';
// import { useCart } from '../../context/CartContext';

// const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
// const CURRENCY = 'ETB';
// const INITIAL_GRID_ITEMS = 6;
// const PAGE_SIZE = 5;

// const FOOD_FALLBACK_IMG =
//   'data:image/svg+xml;utf8,' +
//   encodeURIComponent(
//     `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160" viewBox="0 0 240 160">
//       <rect width="240" height="160" rx="16" fill="#FFF7ED"/>
//       <ellipse cx="120" cy="86" rx="58" ry="34" fill="#FED7AA"/>
//       <ellipse cx="120" cy="82" rx="40" ry="22" fill="#FDBA74"/>
//     </svg>`
//   );

// // Pending: Gray | Preparing: Orange | On the Way: Blue | Delivered: Green | Cancelled: Red
// const STATUS_TABS = [
//   {
//     key: 'all',
//     label: 'All Orders',
//     icon: LayoutGrid,
//     activeCls: 'bg-[#F97316] text-white border-[#F97316]',
//     idleCls: 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50',
//   },
//   {
//     key: 'pending',
//     label: 'Pending',
//     icon: Clock,
//     activeCls: 'bg-slate-600 text-white border-slate-600',
//     idleCls: 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200/70',
//   },
//   {
//     key: 'preparing',
//     label: 'Preparing',
//     icon: ChefHat,
//     activeCls: 'bg-[#F97316] text-white border-[#F97316]',
//     idleCls: 'bg-orange-50 text-[#EA580C] border-orange-200 hover:bg-orange-100/70',
//   },
//   {
//     key: 'on_the_way',
//     label: 'On the Way',
//     icon: Bike,
//     activeCls: 'bg-blue-600 text-white border-blue-600',
//     idleCls: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100/70',
//   },
//   {
//     key: 'delivered',
//     label: 'Delivered',
//     icon: CheckCircle2,
//     activeCls: 'bg-emerald-600 text-white border-emerald-600',
//     idleCls: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70',
//   },
//   {
//     key: 'cancelled',
//     label: 'Cancelled',
//     icon: XCircle,
//     activeCls: 'bg-red-600 text-white border-red-600',
//     idleCls: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100/70',
//   },
// ];

// const PIPELINE_STEPS = [
//   { key: 'placed', label: 'Order Placed', icon: Check },
//   { key: 'preparing', label: 'Preparing Food', icon: ChefHat },
//   { key: 'on_the_way', label: 'On the Way', icon: Bike },
//   { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
// ];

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

// function normalizeStatusKey(rawStatus) {
//   const s = String(rawStatus || '')
//     .toLowerCase()
//     .trim()
//     .replace(/[\s-]+/g, '_');

//   if (['cancelled', 'canceled', 'rejected', 'refunded'].includes(s)) {
//     return 'cancelled';
//   }
//   if (['delivered', 'completed', 'complete', 'served', 'done'].includes(s)) {
//     return 'delivered';
//   }
//   if (
//     ['on_the_way', 'out_for_delivery', 'delivering', 'on_delivery', 'shipped'].includes(s)
//   ) {
//     return 'on_the_way';
//   }
//   if (['preparing', 'cooking', 'in_kitchen', 'confirmed', 'accepted'].includes(s)) {
//     return 'preparing';
//   }
//   return 'pending';
// }

// function getStatusBadgeMeta(statusKey) {
//   switch (statusKey) {
//     case 'delivered':
//       return {
//         label: 'Delivered',
//         icon: CheckCircle2,
//         cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
//       };
//     case 'on_the_way':
//       return {
//         label: 'On the Way',
//         icon: Bike,
//         cls: 'bg-blue-50 text-blue-700 border-blue-200',
//       };
//     case 'preparing':
//       return {
//         label: 'Preparing',
//         icon: ChefHat,
//         cls: 'bg-orange-50 text-[#EA580C] border-orange-200',
//       };
//     case 'cancelled':
//       return {
//         label: 'Cancelled',
//         icon: XCircle,
//         cls: 'bg-red-50 text-red-700 border-red-200',
//       };
//     default:
//       return {
//         label: 'Pending',
//         icon: Clock,
//         cls: 'bg-slate-100 text-slate-700 border-slate-200',
//       };
//   }
// }

// function resolveItemImage(it) {
//   const candidate =
//     it?.image ||
//     it?.image_url ||
//     it?.imageUrl ||
//     it?.thumbnail ||
//     it?.photo ||
//     it?.menuItem?.image ||
//     it?.menuItem?.image_url ||
//     it?.menu_item?.image ||
//     it?.menu_item?.image_url ||
//     '';

//   const trimmed = String(candidate || '').trim();
//   if (!trimmed || trimmed.includes('avatar') || trimmed.includes('profile')) {
//     return FOOD_FALLBACK_IMG;
//   }
//   return trimmed;
// }

// function mapSingleItem(it, fallbackPrefix, idx) {
//   return {
//     id:
//       it?.id ??
//       it?.order_item_id ??
//       it?.menu_item_id ??
//       it?.menuItemId ??
//       `${fallbackPrefix}-item-${idx}`,
//     menuItemId: it?.menu_item_id ?? it?.menuItemId ?? it?.id ?? idx + 1,
//     name:
//       it?.food_name ||
//       it?.name ||
//       it?.title ||
//       it?.item_name ||
//       it?.menuItem?.food_name ||
//       it?.menuItem?.name ||
//       it?.menu_item?.food_name ||
//       it?.menu_item?.name ||
//       'Food Item',
//     quantity: Math.max(1, Number(it?.quantity ?? it?.qty ?? 1)),
//     unitPrice: Number(
//       it?.unit_price ??
//         it?.unitPrice ??
//         it?.price ??
//         it?.menuItem?.price ??
//         it?.menu_item?.price ??
//         0
//     ),
//     image: resolveItemImage(it),
//   };
// }

// function normalizeOrderItems(order, fallbackPrefix) {
//   const rawItems = Array.isArray(order?.items)
//     ? order.items
//     : Array.isArray(order?.order_items)
//       ? order.order_items
//       : Array.isArray(order?.orderItems)
//         ? order.orderItems
//         : [];

//   if (rawItems.length > 0) {
//     return rawItems.map((it, idx) => mapSingleItem(it, fallbackPrefix, idx));
//   }

//   const hasFlatItem =
//     order?.food_name ||
//     order?.item_name ||
//     order?.menu_item_id ||
//     order?.menuItemId;

//   return hasFlatItem ? [mapSingleItem(order, fallbackPrefix, 0)] : [];
// }

// function extractOrdersArray(raw) {
//   if (Array.isArray(raw)) return raw;
//   if (Array.isArray(raw?.orders)) return raw.orders;
//   if (Array.isArray(raw?.rows)) return raw.rows;
//   if (Array.isArray(raw?.results)) return raw.results;
//   if (Array.isArray(raw?.data?.orders)) return raw.data.orders;
//   if (Array.isArray(raw?.data?.rows)) return raw.data.rows;
//   if (Array.isArray(raw?.data)) return raw.data;
//   return [];
// }

// function groupOrdersByTransaction(rawList) {
//   const grouped = new Map();

//   rawList.forEach((rawOrder, index) => {
//     const groupKey = String(
//       rawOrder?.id ??
//         rawOrder?.order_id ??
//         rawOrder?.orderId ??
//         rawOrder?.order_number ??
//         rawOrder?.orderNumber ??
//         `order-${index}`
//     );

//     const parsedItems = normalizeOrderItems(rawOrder, groupKey);

//     if (!grouped.has(groupKey)) {
//       grouped.set(groupKey, {
//         ...rawOrder,
//         id: rawOrder?.id ?? rawOrder?.order_id ?? groupKey,
//         __mergedItems: parsedItems,
//       });
//     } else {
//       const existing = grouped.get(groupKey);
//       existing.__mergedItems = [...existing.__mergedItems, ...parsedItems];
//     }
//   });

//   return Array.from(grouped.values());
// }

// function normalizeOrder(rawOrder, index) {
//   const items = Array.isArray(rawOrder?.__mergedItems)
//     ? rawOrder.__mergedItems
//     : normalizeOrderItems(rawOrder, rawOrder?.id ?? `order-${index}`);

//   const statusKey = normalizeStatusKey(
//     rawOrder?.order_status ?? rawOrder?.status ?? rawOrder?.orderStatus
//   );

//   const createdRaw =
//     rawOrder?.created_at ??
//     rawOrder?.createdAt ??
//     rawOrder?.order_date ??
//     rawOrder?.date ??
//     '';

//   const parsedDate = createdRaw ? new Date(createdRaw) : null;
//   const hasValidDate = parsedDate && !Number.isNaN(parsedDate.getTime());

//   const dateLabel = hasValidDate
//     ? parsedDate.toLocaleDateString('en-US', {
//         month: 'long',
//         day: '2-digit',
//         year: 'numeric',
//       })
//     : String(createdRaw || 'Recent');

//   const timeLabel = hasValidDate
//     ? parsedDate.toLocaleTimeString('en-US', {
//         hour: '2-digit',
//         minute: '2-digit',
//         hour12: true,
//       })
//     : '';

//   const computedSubtotal = items.reduce(
//     (sum, i) => sum + i.unitPrice * i.quantity,
//     0
//   );
//   const subtotal = Number(
//     rawOrder?.subtotal ?? rawOrder?.sub_total ?? computedSubtotal
//   );
//   const deliveryFee = Number(
//     rawOrder?.delivery_fee ?? rawOrder?.deliveryFee ?? 0
//   );
//   const discount = Number(
//     rawOrder?.discount ?? rawOrder?.discount_amount ?? 0
//   );
//   const rawTotal = Number(
//     rawOrder?.total_amount ??
//       rawOrder?.totalAmount ??
//       rawOrder?.total ??
//       rawOrder?.grand_total ??
//       subtotal + deliveryFee - discount
//   );

//   const paymentMethod = String(
//     rawOrder?.payment_method ?? rawOrder?.paymentMethod ?? 'Not specified'
//   );
//   const paymentStatus = String(
//     rawOrder?.payment_status ?? rawOrder?.paymentStatus ?? 'Pending'
//   );
//   const deliveryAddress = String(
//     rawOrder?.delivery_address ?? rawOrder?.deliveryAddress ?? 'Not specified'
//   );
//   const canCancel =
//     typeof rawOrder?.can_cancel === 'boolean'
//       ? rawOrder.can_cancel
//       : statusKey === 'pending';

//   const totalUnits = items.reduce((acc, item) => acc + item.quantity, 0);

//   return {
//     id: rawOrder?.id ?? rawOrder?._id ?? `order-${index}`,
//     orderNumber: String(
//       rawOrder?.order_number ||
//         rawOrder?.orderNumber ||
//         `#ORD-${String(rawOrder?.id ?? index + 1).padStart(4, '0')}`
//     ),
//     statusKey,
//     rawStatus: rawOrder?.order_status ?? rawOrder?.status ?? statusKey,
//     dateLabel,
//     timeLabel,
//     items,
//     totalUnits,
//     subtotal: Number.isFinite(subtotal) ? subtotal : 0,
//     deliveryFee: Number.isFinite(deliveryFee) ? deliveryFee : 0,
//     discount: Number.isFinite(discount) ? discount : 0,
//     totalAmount: Number.isFinite(rawTotal) ? rawTotal : 0,
//     paymentMethod,
//     paymentStatus,
//     deliveryAddress,
//     canCancel,
//   };
// }

// function OrderTransactionItems({ items }) {
//   const [expanded, setExpanded] = useState(false);
//   const list = Array.isArray(items) ? items : [];

//   if (list.length === 0) {
//     return (
//       <div className="rounded-xl bg-[#F8F9FB] border border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-500">
//         No items attached to this order.
//       </div>
//     );
//   }

//   const shouldCollapse = list.length > INITIAL_GRID_ITEMS && !expanded;
//   const visibleItems = shouldCollapse
//     ? list.slice(0, INITIAL_GRID_ITEMS - 1)
//     : list;
//   const remainingCount = shouldCollapse
//     ? list.length - visibleItems.length
//     : 0;

//   return (
//     <div className="space-y-2 pt-1">
//       <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
//         {visibleItems.map((item) => (
//           <div
//             key={item.id}
//             className="rounded-xl bg-[#F8F9FB] border border-slate-200/80 p-2 flex flex-col items-center text-center min-w-0"
//           >
//             <div className="w-full h-20 rounded-lg overflow-hidden bg-white border border-slate-200/60">
//               <img
//                 src={item.image || FOOD_FALLBACK_IMG}
//                 alt={item.name}
//                 onError={(e) => {
//                   e.currentTarget.onerror = null;
//                   e.currentTarget.src = FOOD_FALLBACK_IMG;
//                 }}
//                 className="w-full h-full object-cover"
//               />
//             </div>

//             <p className="text-xs font-extrabold text-slate-900 truncate w-full mt-1.5">
//               {item.name}
//             </p>

//             <div className="w-full flex items-center justify-between gap-1 mt-1 px-0.5 text-[11px]">
//               <span className="font-bold text-slate-500">
//                 x{item.quantity}
//               </span>
//               {item.unitPrice > 0 && (
//                 <span className="font-extrabold text-[#EA580C] truncate">
//                   {CURRENCY} {item.unitPrice.toFixed(0)}
//                 </span>
//               )}
//             </div>
//           </div>
//         ))}

//         {shouldCollapse && (
//           <button
//             type="button"
//             onClick={() => setExpanded(true)}
//             className="rounded-xl bg-orange-50/80 hover:bg-orange-100/80 border border-dashed border-[#F97316] p-2.5 flex flex-col items-center justify-center text-center min-h-[126px] transition cursor-pointer"
//           >
//             <span className="w-8 h-8 rounded-full bg-[#F97316] text-white inline-flex items-center justify-center">
//               <Plus size={15} />
//             </span>
//             <span className="text-xs font-black text-[#EA580C] mt-1.5">
//               +{remainingCount} more
//             </span>
//             <span className="text-[10px] font-bold text-slate-600 mt-0.5">
//               Show all {list.length} items
//             </span>
//           </button>
//         )}
//       </div>

//       {list.length > INITIAL_GRID_ITEMS && expanded && (
//         <button
//           type="button"
//           onClick={() => setExpanded(false)}
//           className="text-[11px] font-extrabold text-[#EA580C] hover:underline inline-flex items-center gap-1 cursor-pointer"
//         >
//           <ChevronUp size={13} />
//           <span>Show fewer items</span>
//         </button>
//       )}
//     </div>
//   );
// }

// function OrderProgressTracker({ statusKey }) {
//   if (statusKey === 'cancelled') {
//     return (
//       <div className="w-full rounded-xl bg-red-50/90 border border-red-200 px-3.5 py-2.5 flex items-center gap-2 text-red-700">
//         <XCircle size={16} className="shrink-0 text-red-600" />
//         <span className="text-xs font-extrabold">
//           Cancelled — Order was cancelled
//         </span>
//       </div>
//     );
//   }

//   let activeIndex = 0;
//   if (statusKey === 'preparing') activeIndex = 1;
//   else if (statusKey === 'on_the_way') activeIndex = 2;
//   else if (statusKey === 'delivered') activeIndex = 3;

//   return (
//     <div className="w-full max-w-[360px]">
//       <div className="flex items-center justify-between">
//         {PIPELINE_STEPS.map((step, idx) => {
//           const Icon = step.icon;
//           const isDone = idx < activeIndex;
//           const isCurrent = idx === activeIndex;

//           const circleCls = isDone
//             ? 'bg-emerald-600 text-white border-emerald-600'
//             : isCurrent
//               ? 'bg-[#F97316] text-white border-[#F97316]'
//               : 'bg-slate-100 text-slate-400 border-slate-200';

//           const labelCls = isDone
//             ? 'text-emerald-700 font-semibold'
//             : isCurrent
//               ? 'text-[#EA580C] font-bold'
//               : 'text-slate-400 font-medium';

//           return (
//             <React.Fragment key={step.key}>
//               <div className="flex flex-col items-center gap-1">
//                 <div
//                   className={`w-7 h-7 rounded-full border flex items-center justify-center ${circleCls}`}
//                 >
//                   <Icon size={13} />
//                 </div>
//                 <span
//                   className={`text-[10px] whitespace-nowrap leading-none ${labelCls}`}
//                 >
//                   {step.label}
//                 </span>
//               </div>

//               {idx < PIPELINE_STEPS.length - 1 && (
//                 <div
//                   className={`flex-1 h-[2px] mb-3.5 mx-1 rounded-full ${
//                     idx < activeIndex ? 'bg-emerald-600' : 'bg-slate-200'
//                   }`}
//                 />
//               )}
//             </React.Fragment>
//           );
//         })}
//       </div>
//     </div>
//   );
// }

// export function Orders({ searchQuery = '' }) {
//   const navigate = useNavigate();
//   const { user: contextUser } = useAuth();
//   const cartCtx = useCart();
//   const activeUser = contextUser || getSavedUser();

//   const [orders, setOrders] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');
//   const [activeTab, setActiveTab] = useState('all');
//   const [page, setPage] = useState(1);
//   const [selectedOrder, setSelectedOrder] = useState(null);
//   const [cancellingId, setCancellingId] = useState(null);

//   const fetchOrders = useCallback(async () => {
//     setLoading(true);
//     setError('');
//     try {
//       const token = getToken();
//       const headers = {
//         'Content-Type': 'application/json',
//         'Cache-Control': 'no-cache',
//       };
//       if (token) headers.Authorization = `Bearer ${token}`;

//       const userId = activeUser?.id ?? activeUser?._id ?? '';
//       const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';

//       const res = await fetch(`${API_BASE}/orders${query}`, {
//         headers,
//         cache: 'no-store',
//       });
//       const data = await res.json().catch(() => ({}));

//       if (!res.ok) {
//         setError(data?.message || `Failed to load orders (${res.status}).`);
//         setOrders([]);
//         return;
//       }

//       const rawRows = extractOrdersArray(data);
//       const groupedRows = groupOrdersByTransaction(rawRows);
//       setOrders(groupedRows.map(normalizeOrder));
//     } catch {
//       setError('Unable to connect to the server to load your orders.');
//       setOrders([]);
//     } finally {
//       setLoading(false);
//     }
//   }, [activeUser?.id, activeUser?._id]);

//   useEffect(() => {
//     fetchOrders();
//   }, [fetchOrders]);

//   useEffect(() => {
//     setPage(1);
//   }, [activeTab, searchQuery]);

//   const filteredOrders = useMemo(() => {
//     const q = String(searchQuery || '').trim().toLowerCase();
//     return orders.filter((ord) => {
//       const matchesTab = activeTab === 'all' || ord.statusKey === activeTab;
//       if (!matchesTab) return false;
//       if (!q) return true;
//       const itemsText = ord.items.map((i) => i.name).join(' ').toLowerCase();
//       return (
//         String(ord.orderNumber).toLowerCase().includes(q) ||
//         itemsText.includes(q)
//       );
//     });
//   }, [orders, activeTab, searchQuery]);

//   const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
//   const currentPage = Math.min(page, totalPages);
//   const paginatedOrders = useMemo(() => {
//     const start = (currentPage - 1) * PAGE_SIZE;
//     return filteredOrders.slice(start, start + PAGE_SIZE);
//   }, [filteredOrders, currentPage]);

//   const handleCancelOrder = async (order) => {
//     if (!order?.id || cancellingId) return;
//     setCancellingId(order.id);
//     try {
//       const token = getToken();
//       const headers = { 'Content-Type': 'application/json' };
//       if (token) headers.Authorization = `Bearer ${token}`;

//       const res = await fetch(
//         `${API_BASE}/orders/${encodeURIComponent(order.id)}/cancel`,
//         {
//           method: 'PATCH',
//           headers,
//           body: JSON.stringify({
//             order_status: 'cancelled',
//             status: 'cancelled',
//           }),
//         }
//       );

//       if (res.ok) {
//         setOrders((prev) =>
//           prev.map((o) =>
//             o.id === order.id
//               ? {
//                   ...o,
//                   statusKey: 'cancelled',
//                   rawStatus: 'cancelled',
//                   canCancel: false,
//                 }
//               : o
//           )
//         );
//       } else {
//         await fetchOrders();
//       }
//     } catch {
//       await fetchOrders();
//     } finally {
//       setCancellingId(null);
//     }
//   };

//   const handleReorder = (order) => {
//     if (typeof cartCtx?.addToCart === 'function') {
//       for (const item of order.items) {
//         cartCtx.addToCart(
//           {
//             id: item.menuItemId,
//             menu_item_id: item.menuItemId,
//             name: item.name,
//             price: item.unitPrice,
//             image: item.image,
//           },
//           item.quantity
//         );
//       }
//     }
//     navigate('/customer/cart');
//   };

//   return (
//     <div className="min-h-full bg-[#F8F9FB] text-slate-900 p-4 sm:p-6 space-y-5">
//       {/* Page Header matching TastyBite Cart screen */}
//       <div className="flex items-center justify-between gap-4 flex-wrap">
//         <div className="flex items-center gap-3.5">
//           <div className="w-12 h-12 rounded-2xl bg-[#F97316] text-white flex items-center justify-center shadow-xs shrink-0">
//             <Clock size={22} />
//           </div>
//           <div>
//             <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 leading-tight">
//               My Order History
//             </h1>
//             <p className="text-xs sm:text-sm text-slate-500">
//               View your past orders and their status.
//             </p>
//           </div>
//         </div>

//         <button
//           type="button"
//           onClick={fetchOrders}
//           className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
//         >
//           <RefreshCw size={13} />
//           <span>Refresh</span>
//         </button>
//       </div>

//       {/* Status Filter Pills */}
//       <div className="flex items-center gap-2 overflow-x-auto pb-1">
//         {STATUS_TABS.map((tab) => {
//           const Icon = tab.icon;
//           const active = activeTab === tab.key;
//           return (
//             <button
//               key={tab.key}
//               type="button"
//               onClick={() => setActiveTab(tab.key)}
//               className={`px-4 py-2 rounded-full border text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
//                 active ? tab.activeCls : tab.idleCls
//               }`}
//             >
//               <Icon size={13} />
//               <span>{tab.label}</span>
//             </button>
//           );
//         })}
//       </div>

//       {/* Loading State */}
//       {loading && (
//         <div className="rounded-2xl bg-white border border-slate-200/80 p-8 text-center text-xs font-semibold text-slate-500">
//           Loading your order history...
//         </div>
//       )}

//       {/* Error State */}
//       {!loading && error && (
//         <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs font-bold text-red-700 flex items-center justify-between gap-2">
//           <span>{error}</span>
//           <button
//             type="button"
//             onClick={fetchOrders}
//             className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
//           >
//             Retry
//           </button>
//         </div>
//       )}

//       {/* Empty State */}
//       {!loading && !error && paginatedOrders.length === 0 && (
//         <div className="rounded-2xl bg-white border border-slate-200/80 p-10 text-center space-y-2">
//           <ShoppingBag size={28} className="mx-auto text-slate-400" />
//           <p className="text-sm font-extrabold text-slate-900">No orders found</p>
//           <p className="text-xs text-slate-500">
//             There are no orders matching your current filter.
//           </p>
//         </div>
//       )}

//       {/* Order History Cards */}
//       {!loading && !error && paginatedOrders.length > 0 && (
//         <div className="space-y-4">
//           {paginatedOrders.map((order) => {
//             const badge = getStatusBadgeMeta(order.statusKey);
//             const BadgeIcon = badge.icon;

//             return (
//               <div
//                 key={order.id}
//                 className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-2xs"
//               >
//                 <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-center">
//                   {/* Left: Order Info + All Items in One Transaction Card */}
//                   <div className="xl:col-span-6 space-y-2.5 min-w-0">
//                     <div className="flex items-start gap-3">
//                       <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200/80 text-[#EA580C] flex items-center justify-center shrink-0 mt-0.5">
//                         <Calendar size={16} />
//                       </div>

//                       <div className="min-w-0 space-y-1">
//                         <div className="flex items-center gap-2 flex-wrap">
//                           <span className="text-sm sm:text-base font-black text-slate-900">
//                             Order {order.orderNumber}
//                           </span>
//                           <span
//                             className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold inline-flex items-center gap-1 ${badge.cls}`}
//                           >
//                             <BadgeIcon size={12} />
//                             <span>{badge.label}</span>
//                           </span>
//                           <span className="px-2 py-0.5 rounded-full bg-orange-50 text-[#EA580C] text-[10px] font-extrabold">
//                             {order.items.length}{' '}
//                             {order.items.length === 1 ? 'item' : 'items'} (
//                             {order.totalUnits} qty)
//                           </span>
//                         </div>

//                         <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
//                           <span>{order.dateLabel}</span>
//                           {order.timeLabel && (
//                             <>
//                               <span className="text-slate-300">•</span>
//                               <span>{order.timeLabel}</span>
//                             </>
//                           )}
//                         </div>

//                         <div className="flex items-center gap-2 text-[11px] text-slate-600 flex-wrap">
//                           <span>
//                             Payment: <strong>{order.paymentMethod}</strong>
//                           </span>
//                           <span className="text-slate-300">•</span>
//                           <span>
//                             Status: <strong>{order.paymentStatus}</strong>
//                           </span>
//                         </div>
//                       </div>
//                     </div>

//                     <OrderTransactionItems items={order.items} />
//                   </div>

//                   {/* Middle: Progress Tracker + Total Amount */}
//                   <div className="xl:col-span-3 flex flex-col items-start xl:items-center justify-center space-y-3">
//                     <OrderProgressTracker statusKey={order.statusKey} />

//                     <div className="text-left xl:text-center">
//                       <p className="text-[11px] font-semibold text-slate-400">
//                         Total Amount
//                       </p>
//                       <p className="text-base sm:text-lg font-black text-[#EA580C]">
//                         {CURRENCY} {order.totalAmount.toFixed(2)}
//                       </p>
//                     </div>
//                   </div>

//                   {/* Right: Status-Driven Action Buttons */}
//                   <div className="xl:col-span-3 flex flex-row xl:flex-col items-center xl:items-end justify-end gap-2">
//                     <button
//                       type="button"
//                       onClick={() => setSelectedOrder(order)}
//                       className="w-full sm:w-40 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center justify-center gap-1.5 cursor-pointer"
//                     >
//                       <Eye size={14} className="text-slate-500" />
//                       <span>View Details</span>
//                     </button>

//                     {order.statusKey === 'pending' && order.canCancel && (
//                       <button
//                         type="button"
//                         disabled={cancellingId === order.id}
//                         onClick={() => handleCancelOrder(order)}
//                         className="w-full sm:w-40 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
//                       >
//                         <XCircle size={14} />
//                         <span>
//                           {cancellingId === order.id
//                             ? 'Cancelling...'
//                             : 'Cancel Order'}
//                         </span>
//                       </button>
//                     )}

//                     {(order.statusKey === 'preparing' ||
//                       order.statusKey === 'on_the_way') && (
//                       <button
//                         type="button"
//                         onClick={() =>
//                           navigate(
//                             `/customer/track-order?orderId=${encodeURIComponent(
//                               order.id
//                             )}`
//                           )
//                         }
//                         className="w-full sm:w-40 px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
//                       >
//                         <MapPin size={14} />
//                         <span>Track Order</span>
//                       </button>
//                     )}

//                     {order.statusKey === 'delivered' && (
//                       <button
//                         type="button"
//                         onClick={() => handleReorder(order)}
//                         className="w-full sm:w-40 px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
//                       >
//                         <RotateCcw size={14} />
//                         <span>Reorder</span>
//                       </button>
//                     )}

//                     {order.statusKey === 'cancelled' && (
//                       <button
//                         type="button"
//                         onClick={() => navigate('/customer/contact')}
//                         className="w-full sm:w-40 px-4 py-2 rounded-xl bg-white hover:bg-red-50 border border-red-200 text-red-700 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
//                       >
//                         <Headphones size={14} />
//                         <span>Contact Support</span>
//                       </button>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       )}

//       {/* Pagination */}
//       {!loading && filteredOrders.length > 0 && (
//         <div className="flex items-center justify-center gap-2 pt-2">
//           <button
//             type="button"
//             disabled={currentPage <= 1}
//             onClick={() => setPage((p) => Math.max(1, p - 1))}
//             className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 flex items-center justify-center cursor-pointer disabled:opacity-40"
//           >
//             &lt;
//           </button>

//           {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
//             <button
//               key={num}
//               type="button"
//               onClick={() => setPage(num)}
//               className={`w-8 h-8 rounded-lg text-xs font-extrabold flex items-center justify-center cursor-pointer ${
//                 currentPage === num
//                   ? 'bg-[#F97316] text-white'
//                   : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
//               }`}
//             >
//               {num}
//             </button>
//           ))}

//           <button
//             type="button"
//             disabled={currentPage >= totalPages}
//             onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
//             className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 flex items-center justify-center cursor-pointer disabled:opacity-40"
//           >
//             &gt;
//           </button>
//         </div>
//       )}

//       {/* Order Details Modal */}
//       {selectedOrder && (
//         <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
//           <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
//             <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
//               <div>
//                 <h2 className="text-base font-black text-slate-900">
//                   Order {selectedOrder.orderNumber}
//                 </h2>
//                 <p className="text-xs text-slate-500">
//                   {selectedOrder.dateLabel}
//                   {selectedOrder.timeLabel ? ` • ${selectedOrder.timeLabel}` : ''}
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => setSelectedOrder(null)}
//                 className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
//               >
//                 <X size={16} />
//               </button>
//             </div>

//             <div className="grid grid-cols-2 gap-2.5 text-xs bg-[#F8F9FB] rounded-xl p-3 border border-slate-200/70">
//               <div>
//                 <span className="text-slate-400 block">Order Status</span>
//                 <strong className="text-slate-900 capitalize">
//                   {selectedOrder.rawStatus}
//                 </strong>
//               </div>
//               <div>
//                 <span className="text-slate-400 block">Payment</span>
//                 <strong className="text-slate-900">
//                   {selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})
//                 </strong>
//               </div>
//               <div className="col-span-2 flex items-start gap-1.5 pt-1 border-t border-slate-200/70">
//                 <Truck size={14} className="text-[#EA580C] shrink-0 mt-0.5" />
//                 <div>
//                   <span className="text-slate-400 block">Delivery Address</span>
//                   <strong className="text-slate-900">
//                     {selectedOrder.deliveryAddress}
//                   </strong>
//                 </div>
//               </div>
//             </div>

//             <div className="space-y-2.5">
//               <p className="text-xs font-extrabold text-slate-700">
//                 Ordered Items ({selectedOrder.items.length}{' '}
//                 {selectedOrder.items.length === 1 ? 'item' : 'items'},{' '}
//                 {selectedOrder.totalUnits} total qty)
//               </p>
//               {selectedOrder.items.map((it) => (
//                 <div
//                   key={it.id}
//                   className="flex items-center justify-between gap-3 rounded-xl bg-[#F8F9FB] border border-slate-200/70 p-2.5"
//                 >
//                   <div className="flex items-center gap-3 min-w-0">
//                     <img
//                       src={it.image || FOOD_FALLBACK_IMG}
//                       alt={it.name}
//                       onError={(e) => {
//                         e.currentTarget.onerror = null;
//                         e.currentTarget.src = FOOD_FALLBACK_IMG;
//                       }}
//                       className="w-12 h-12 rounded-lg object-cover shrink-0 bg-white"
//                     />
//                     <div className="min-w-0">
//                       <p className="text-xs font-extrabold text-slate-900 truncate">
//                         {it.name}
//                       </p>
//                       <p className="text-[11px] text-slate-500">
//                         Qty: {it.quantity} × {CURRENCY} {it.unitPrice.toFixed(2)}
//                       </p>
//                     </div>
//                   </div>
//                   <span className="text-xs font-black text-slate-900 shrink-0">
//                     {CURRENCY} {(it.unitPrice * it.quantity).toFixed(2)}
//                   </span>
//                 </div>
//               ))}
//             </div>

//             <div className="pt-3 border-t border-slate-200 space-y-1.5 text-xs">
//               <div className="flex justify-between text-slate-600">
//                 <span>Subtotal</span>
//                 <span>
//                   {CURRENCY} {selectedOrder.subtotal.toFixed(2)}
//                 </span>
//               </div>
//               <div className="flex justify-between text-slate-600">
//                 <span>Delivery Fee</span>
//                 <span>
//                   {CURRENCY} {selectedOrder.deliveryFee.toFixed(2)}
//                 </span>
//               </div>
//               <div className="flex justify-between text-emerald-700">
//                 <span>Discount</span>
//                 <span>
//                   -{CURRENCY} {selectedOrder.discount.toFixed(2)}
//                 </span>
//               </div>
//               <div className="flex justify-between text-sm font-black text-slate-900 pt-1.5 border-t border-slate-100">
//                 <span>Grand Total</span>
//                 <span className="text-[#EA580C]">
//                   {CURRENCY} {selectedOrder.totalAmount.toFixed(2)}
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// export default Orders;







import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  ChefHat,
  Bike,
  CheckCircle2,
  XCircle,
  LayoutGrid,
  Calendar,
  Eye,
  MapPin,
  RotateCcw,
  Headphones,
  RefreshCw,
  ShoppingBag,
  Check,
  X,
  Plus,
  ChevronUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const SERVER_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
const CURRENCY = 'ETB';
const INITIAL_GRID_ITEMS = 6;
const PAGE_SIZE = 5;

const FOOD_FALLBACK_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160" viewBox="0 0 240 160">
      <rect width="240" height="160" rx="16" fill="#FFF7ED"/>
      <ellipse cx="120" cy="86" rx="58" ry="34" fill="#FED7AA"/>
      <ellipse cx="120" cy="82" rx="40" ry="22" fill="#FDBA74"/>
    </svg>`
  );

// Pending: Gray | Preparing: Orange | On the Way: Blue | Delivered: Green | Cancelled: Red
const STATUS_TABS = [
  {
    key: 'all',
    label: 'All Orders',
    icon: LayoutGrid,
    activeCls: 'bg-[#F97316] text-white border-[#F97316]',
    idleCls: 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50',
  },
  {
    key: 'pending',
    label: 'Pending',
    icon: Clock,
    activeCls: 'bg-slate-600 text-white border-slate-600',
    idleCls: 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200/70',
  },
  {
    key: 'preparing',
    label: 'Preparing',
    icon: ChefHat,
    activeCls: 'bg-[#F97316] text-white border-[#F97316]',
    idleCls: 'bg-orange-50 text-[#EA580C] border-orange-200 hover:bg-orange-100/70',
  },
  {
    key: 'on_the_way',
    label: 'On the Way',
    icon: Bike,
    activeCls: 'bg-blue-600 text-white border-blue-600',
    idleCls: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100/70',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    icon: CheckCircle2,
    activeCls: 'bg-emerald-600 text-white border-emerald-600',
    idleCls: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70',
  },
  {
    key: 'cancelled',
    label: 'Cancelled',
    icon: XCircle,
    activeCls: 'bg-red-600 text-white border-red-600',
    idleCls: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100/70',
  },
];

const PIPELINE_STEPS = [
  { key: 'placed', label: 'Order Placed', icon: Check },
  { key: 'preparing', label: 'Preparing Food', icon: ChefHat },
  { key: 'on_the_way', label: 'On the Way', icon: Bike },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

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

function normalizeStatusKey(rawStatus) {
  const s = String(rawStatus || '')
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, '_');

  if (['cancelled', 'canceled', 'rejected', 'refunded'].includes(s)) {
    return 'cancelled';
  }
  if (['delivered', 'completed', 'complete', 'served', 'done'].includes(s)) {
    return 'delivered';
  }
  if (
    ['on_the_way', 'out_for_delivery', 'delivering', 'on_delivery', 'shipped'].includes(s)
  ) {
    return 'on_the_way';
  }
  if (['preparing', 'cooking', 'in_kitchen', 'confirmed', 'accepted'].includes(s)) {
    return 'preparing';
  }
  return 'pending';
}

function getStatusBadgeMeta(statusKey) {
  switch (statusKey) {
    case 'delivered':
      return {
        label: 'Delivered',
        icon: CheckCircle2,
        cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    case 'on_the_way':
      return {
        label: 'On the Way',
        icon: Bike,
        cls: 'bg-blue-50 text-blue-700 border-blue-200',
      };
    case 'preparing':
      return {
        label: 'Preparing',
        icon: ChefHat,
        cls: 'bg-orange-50 text-[#EA580C] border-orange-200',
      };
    case 'cancelled':
      return {
        label: 'Cancelled',
        icon: XCircle,
        cls: 'bg-red-50 text-red-700 border-red-200',
      };
    default:
      return {
        label: 'Pending',
        icon: Clock,
        cls: 'bg-slate-100 text-slate-700 border-slate-200',
      };
  }
}

function normalizeImagePath(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.includes('avatar') || trimmed.includes('profile')) {
    return '';
  }
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/assets/')) return trimmed;
  if (trimmed.startsWith('/')) return `${SERVER_ORIGIN}${trimmed}`;
  return `${SERVER_ORIGIN}/${trimmed}`;
}

function resolveItemImage(it, menuLookup) {
  const menuItemId =
    it?.menu_item_id ?? it?.menuItemId ?? it?.food_id ?? it?.dish_id ?? null;
  const itemName = String(
    it?.food_name ||
      it?.name ||
      it?.title ||
      it?.item_name ||
      it?.menuItem?.food_name ||
      it?.menuItem?.name ||
      it?.menu_item?.food_name ||
      it?.menu_item?.name ||
      ''
  )
    .trim()
    .toLowerCase();

  const matchedMenu =
    (menuItemId !== null && menuItemId !== undefined
      ? menuLookup?.byId?.get(String(menuItemId))
      : null) || (itemName ? menuLookup?.byName?.get(itemName) : null);

  const candidates = [
    it?.image,
    it?.image_url,
    it?.imageUrl,
    it?.thumbnail,
    it?.photo,
    it?.photo_url,
    it?.menuItem?.image,
    it?.menuItem?.image_url,
    it?.menu_item?.image,
    it?.menu_item?.image_url,
    matchedMenu?.image,
    matchedMenu?.image_url,
    matchedMenu?.photo,
    matchedMenu?.photo_url,
  ];

  for (const c of candidates) {
    const normalized = normalizeImagePath(c);
    if (normalized) return normalized;
  }

  return FOOD_FALLBACK_IMG;
}

function mapSingleItem(it, fallbackPrefix, idx, menuLookup) {
  return {
    id:
      it?.id ??
      it?.order_item_id ??
      it?.menu_item_id ??
      it?.menuItemId ??
      `${fallbackPrefix}-item-${idx}`,
    menuItemId: it?.menu_item_id ?? it?.menuItemId ?? it?.id ?? idx + 1,
    name:
      it?.food_name ||
      it?.name ||
      it?.title ||
      it?.item_name ||
      it?.menuItem?.food_name ||
      it?.menuItem?.name ||
      it?.menu_item?.food_name ||
      it?.menu_item?.name ||
      'Food Item',
    quantity: Math.max(1, Number(it?.quantity ?? it?.qty ?? 1)),
    unitPrice: Number(
      it?.unit_price ??
        it?.unitPrice ??
        it?.price ??
        it?.menuItem?.price ??
        it?.menu_item?.price ??
        0
    ),
    image: resolveItemImage(it, menuLookup),
  };
}

function normalizeOrderItems(order, fallbackPrefix, menuLookup) {
  const rawItems = Array.isArray(order?.items)
    ? order.items
    : Array.isArray(order?.order_items)
      ? order.order_items
      : Array.isArray(order?.orderItems)
        ? order.orderItems
        : [];

  if (rawItems.length > 0) {
    return rawItems.map((it, idx) =>
      mapSingleItem(it, fallbackPrefix, idx, menuLookup)
    );
  }

  const hasFlatItem =
    order?.food_name ||
    order?.item_name ||
    order?.menu_item_id ||
    order?.menuItemId;

  return hasFlatItem
    ? [mapSingleItem(order, fallbackPrefix, 0, menuLookup)]
    : [];
}

function extractOrdersArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.orders)) return raw.orders;
  if (Array.isArray(raw?.rows)) return raw.rows;
  if (Array.isArray(raw?.results)) return raw.results;
  if (Array.isArray(raw?.data?.orders)) return raw.data.orders;
  if (Array.isArray(raw?.data?.rows)) return raw.data.rows;
  if (Array.isArray(raw?.data)) return raw.data;
  return [];
}

function extractMenuArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.items)) return raw.items;
  if (Array.isArray(raw?.menuItems)) return raw.menuItems;
  if (Array.isArray(raw?.menu_items)) return raw.menu_items;
  if (Array.isArray(raw?.data?.items)) return raw.data.items;
  if (Array.isArray(raw?.data?.menuItems)) return raw.data.menuItems;
  if (Array.isArray(raw?.data)) return raw.data;
  return [];
}

function buildMenuLookup(rawMenuList) {
  const byId = new Map();
  const byName = new Map();

  for (const dish of rawMenuList) {
    const id = dish?.id ?? dish?.menu_item_id ?? dish?.menuItemId;
    if (id !== undefined && id !== null) {
      byId.set(String(id), dish);
    }
    const name = String(
      dish?.food_name || dish?.name || dish?.title || ''
    )
      .trim()
      .toLowerCase();
    if (name) {
      byName.set(name, dish);
    }
  }

  return { byId, byName };
}

function groupOrdersByTransaction(rawList, menuLookup) {
  const grouped = new Map();

  rawList.forEach((rawOrder, index) => {
    const groupKey = String(
      rawOrder?.id ??
        rawOrder?.order_id ??
        rawOrder?.orderId ??
        rawOrder?.order_number ??
        rawOrder?.orderNumber ??
        `order-${index}`
    );

    const parsedItems = normalizeOrderItems(rawOrder, groupKey, menuLookup);

    if (!grouped.has(groupKey)) {
      grouped.set(groupKey, {
        ...rawOrder,
        id: rawOrder?.id ?? rawOrder?.order_id ?? groupKey,
        __mergedItems: parsedItems,
      });
    } else {
      const existing = grouped.get(groupKey);
      existing.__mergedItems = [...existing.__mergedItems, ...parsedItems];
    }
  });

  return Array.from(grouped.values());
}

function normalizeOrder(rawOrder, index, menuLookup) {
  const items = Array.isArray(rawOrder?.__mergedItems)
    ? rawOrder.__mergedItems
    : normalizeOrderItems(
        rawOrder,
        rawOrder?.id ?? `order-${index}`,
        menuLookup
      );

  const statusKey = normalizeStatusKey(
    rawOrder?.order_status ?? rawOrder?.status ?? rawOrder?.orderStatus
  );

  const createdRaw =
    rawOrder?.created_at ??
    rawOrder?.createdAt ??
    rawOrder?.order_date ??
    rawOrder?.date ??
    '';

  const parsedDate = createdRaw ? new Date(createdRaw) : null;
  const hasValidDate = parsedDate && !Number.isNaN(parsedDate.getTime());

  const dateLabel = hasValidDate
    ? parsedDate.toLocaleDateString('en-US', {
        month: 'long',
        day: '2-digit',
        year: 'numeric',
      })
    : String(createdRaw || 'Recent');

  const timeLabel = hasValidDate
    ? parsedDate.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
    : '';

  const computedSubtotal = items.reduce(
    (sum, i) => sum + i.unitPrice * i.quantity,
    0
  );
  const subtotal = Number(
    rawOrder?.subtotal ?? rawOrder?.sub_total ?? computedSubtotal
  );
  const deliveryFee = Number(
    rawOrder?.delivery_fee ?? rawOrder?.deliveryFee ?? 0
  );
  const discount = Number(
    rawOrder?.discount ?? rawOrder?.discount_amount ?? 0
  );
  const rawTotal = Number(
    rawOrder?.total_amount ??
      rawOrder?.totalAmount ??
      rawOrder?.total ??
      rawOrder?.grand_total ??
      subtotal + deliveryFee - discount
  );

  const paymentMethod = String(
    rawOrder?.payment_method ?? rawOrder?.paymentMethod ?? 'Not specified'
  );
  const paymentStatus = String(
    rawOrder?.payment_status ?? rawOrder?.paymentStatus ?? 'Pending'
  );
  const deliveryAddress = String(
    rawOrder?.delivery_address ?? rawOrder?.deliveryAddress ?? 'Not specified'
  );
  const canCancel =
    typeof rawOrder?.can_cancel === 'boolean'
      ? rawOrder.can_cancel
      : statusKey === 'pending';

  const totalUnits = items.reduce((acc, item) => acc + item.quantity, 0);

  return {
    id: rawOrder?.id ?? rawOrder?._id ?? `order-${index}`,
    orderNumber: String(
      rawOrder?.order_number ||
        rawOrder?.orderNumber ||
        `#ORD-${String(rawOrder?.id ?? index + 1).padStart(4, '0')}`
    ),
    statusKey,
    rawStatus: rawOrder?.order_status ?? rawOrder?.status ?? statusKey,
    dateLabel,
    timeLabel,
    items,
    totalUnits,
    subtotal: Number.isFinite(subtotal) ? subtotal : 0,
    deliveryFee: Number.isFinite(deliveryFee) ? deliveryFee : 0,
    discount: Number.isFinite(discount) ? discount : 0,
    totalAmount: Number.isFinite(rawTotal) ? rawTotal : 0,
    paymentMethod,
    paymentStatus,
    deliveryAddress,
    canCancel,
  };
}

function OrderTransactionItems({ items }) {
  const [expanded, setExpanded] = useState(false);
  const list = Array.isArray(items) ? items : [];

  if (list.length === 0) {
    return (
      <div className="rounded-xl bg-[#F8F9FB] border border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-500">
        No items attached to this order.
      </div>
    );
  }

  const shouldCollapse = list.length > INITIAL_GRID_ITEMS && !expanded;
  const visibleItems = shouldCollapse
    ? list.slice(0, INITIAL_GRID_ITEMS - 1)
    : list;
  const remainingCount = shouldCollapse
    ? list.length - visibleItems.length
    : 0;

  return (
    <div className="space-y-2 pt-1">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {visibleItems.map((item) => (
          <div
            key={item.id}
            className="rounded-xl bg-[#F8F9FB] border border-slate-200/80 p-2 flex flex-col items-center text-center min-w-0"
          >
            <div className="w-full h-20 rounded-lg overflow-hidden bg-white border border-slate-200/60">
              <img
                src={item.image || FOOD_FALLBACK_IMG}
                alt={item.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FOOD_FALLBACK_IMG;
                }}
                className="w-full h-full object-cover"
              />
            </div>

            <p className="text-xs font-extrabold text-slate-900 truncate w-full mt-1.5">
              {item.name}
            </p>

            <div className="w-full flex items-center justify-between gap-1 mt-1 px-0.5 text-[11px]">
              <span className="font-bold text-slate-500">x{item.quantity}</span>
              {item.unitPrice > 0 && (
                <span className="font-extrabold text-[#EA580C] truncate">
                  {CURRENCY} {item.unitPrice.toFixed(0)}
                </span>
              )}
            </div>
          </div>
        ))}

        {shouldCollapse && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="rounded-xl bg-orange-50/80 hover:bg-orange-100/80 border border-dashed border-[#F97316] p-2.5 flex flex-col items-center justify-center text-center min-h-[126px] transition cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-[#F97316] text-white inline-flex items-center justify-center">
              <Plus size={15} />
            </span>
            <span className="text-xs font-black text-[#EA580C] mt-1.5">
              +{remainingCount} more
            </span>
            <span className="text-[10px] font-bold text-slate-600 mt-0.5">
              Show all {list.length} items
            </span>
          </button>
        )}
      </div>

      {list.length > INITIAL_GRID_ITEMS && expanded && (
        <button
          type="button"
          onClick={() => setExpanded(false)}
          className="text-[11px] font-extrabold text-[#EA580C] hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          <ChevronUp size={13} />
          <span>Show fewer items</span>
        </button>
      )}
    </div>
  );
}

function OrderProgressTracker({ statusKey }) {
  let activeIndex = 0;
  if (statusKey === 'preparing') activeIndex = 1;
  else if (statusKey === 'on_the_way') activeIndex = 2;
  else if (statusKey === 'delivered') activeIndex = 3;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        {PIPELINE_STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isCancelled = statusKey === 'cancelled';
          const isDone = !isCancelled && (statusKey === 'delivered' || idx < activeIndex);
          const isCurrent = !isCancelled && statusKey !== 'delivered' && idx === activeIndex;
          const isCancelledStep = isCancelled && idx === PIPELINE_STEPS.length - 1;

          const circleCls = isDone
            ? statusKey === 'delivered'
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-[#F97316] text-white border-[#F97316]'
            : isCurrent
              ? 'bg-[#F97316] text-white border-[#F97316]'
              : isCancelledStep
                ? 'bg-red-600 text-white border-red-600'
                : 'bg-slate-100 text-slate-400 border-slate-200';

          const labelCls = isDone
            ? statusKey === 'delivered'
              ? 'text-emerald-700 font-semibold'
              : 'text-[#EA580C] font-semibold'
            : isCurrent
              ? 'text-[#EA580C] font-bold'
              : isCancelledStep
                ? 'text-red-600 font-bold'
                : 'text-slate-400 font-medium';

          return (
            <React.Fragment key={step.key}>
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`w-7 h-7 rounded-full border flex items-center justify-center ${circleCls}`}
                >
                  <Icon size={13} />
                </div>
                <span
                  className={`text-[10px] whitespace-nowrap leading-none ${labelCls}`}
                >
                  {isCancelledStep ? 'Cancelled' : step.label}
                </span>
              </div>

              {idx < PIPELINE_STEPS.length - 1 && (
                <div
                  className={`flex-1 h-[2px] mb-3.5 mx-1 rounded-full ${
                    !isCancelled && (statusKey === 'delivered' || idx < activeIndex)
                      ? statusKey === 'delivered'
                        ? 'bg-emerald-600'
                        : 'bg-[#F97316]'
                      : 'bg-slate-200'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

export function Orders({ searchQuery = '' }) {
  const navigate = useNavigate();
  const { user: contextUser } = useAuth();
  const cartCtx = useCart();
  const activeUser = contextUser || getSavedUser();

  const [orders, setOrders] = useState([]);
  const [menuLookup, setMenuLookup] = useState(() => ({
    byId: new Map(),
    byName: new Map(),
  }));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = getToken();
      const headers = {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
      };
      if (token) headers.Authorization = `Bearer ${token}`;

      const userId = activeUser?.id ?? activeUser?._id ?? '';
      const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';

      // Fetch menu catalog alongside orders so missing order-item images can fall back to the dish record
      const [ordersRes, menuRes] = await Promise.all([
        fetch(`${API_BASE}/orders${query}`, { headers, cache: 'no-store' }),
        fetch(`${API_BASE}/menu`, { headers, cache: 'no-store' }).catch(
          () => null
        ),
      ]);

      const data = await ordersRes.json().catch(() => ({}));
      const menuData = menuRes
        ? await menuRes.json().catch(() => ({}))
        : {};
      const lookup = buildMenuLookup(extractMenuArray(menuData));
      setMenuLookup(lookup);

      if (!ordersRes.ok) {
        setError(data?.message || `Failed to load orders (${ordersRes.status}).`);
        setOrders([]);
        return;
      }

      const rawRows = extractOrdersArray(data);
      const groupedRows = groupOrdersByTransaction(rawRows, lookup);
      setOrders(
        groupedRows.map((row, idx) => normalizeOrder(row, idx, lookup))
      );
    } catch {
      setError('Unable to connect to the server to load your orders.');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [activeUser?.id, activeUser?._id]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    setPage(1);
  }, [activeTab, searchQuery]);

  const filteredOrders = useMemo(() => {
    const q = String(searchQuery || '').trim().toLowerCase();
    return orders.filter((ord) => {
      const matchesTab = activeTab === 'all' || ord.statusKey === activeTab;
      if (!matchesTab) return false;
      if (!q) return true;
      const itemsText = ord.items.map((i) => i.name).join(' ').toLowerCase();
      return (
        String(ord.orderNumber).toLowerCase().includes(q) ||
        itemsText.includes(q)
      );
    });
  }, [orders, activeTab, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredOrders.slice(start, start + PAGE_SIZE);
  }, [filteredOrders, currentPage]);

  const handleCancelOrder = async (order) => {
    if (!order?.id || cancellingId) return;
    setCancellingId(order.id);
    try {
      const token = getToken();
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(
        `${API_BASE}/orders/${encodeURIComponent(order.id)}/cancel`,
        {
          method: 'PATCH',
          headers,
          body: JSON.stringify({
            order_status: 'cancelled',
            status: 'cancelled',
          }),
        }
      );

      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id
              ? {
                  ...o,
                  statusKey: 'cancelled',
                  rawStatus: 'cancelled',
                  canCancel: false,
                }
              : o
          )
        );
      } else {
        await fetchOrders();
      }
    } catch {
      await fetchOrders();
    } finally {
      setCancellingId(null);
    }
  };

  const handleReorder = (order) => {
    if (typeof cartCtx?.addToCart === 'function') {
      for (const item of order.items) {
        cartCtx.addToCart(
          {
            id: item.menuItemId,
            menu_item_id: item.menuItemId,
            name: item.name,
            price: item.unitPrice,
            image: item.image,
          },
          item.quantity
        );
      }
    }
    navigate('/customer/cart');
  };

  return (
    <div className="min-h-full bg-[#F6F5FA] text-slate-900 p-4 sm:p-6 space-y-4">
      {/* Page Header matching TastyBite Cart screen */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#F97316] text-white flex items-center justify-center shadow-xs shrink-0">
            <Clock size={22} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 leading-tight">
              My Order History
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              View your past orders and their status.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw size={13} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Status Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-full border text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                active ? tab.activeCls : tab.idleCls
              }`}
            >
              <Icon size={13} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-8 text-center text-xs font-semibold text-slate-500">
          Loading your order history...
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs font-bold text-red-700 flex items-center justify-between gap-2">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchOrders}
            className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && paginatedOrders.length === 0 && (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-10 text-center space-y-2">
          <ShoppingBag size={28} className="mx-auto text-slate-400" />
          <p className="text-sm font-extrabold text-slate-900">No orders found</p>
          <p className="text-xs text-slate-500">
            There are no orders matching your current filter.
          </p>
        </div>
      )}

      {/* Order History Cards */}
      {!loading && !error && paginatedOrders.length > 0 && (
        <div className="space-y-4">
          {paginatedOrders.map((order) => {
            const badge = getStatusBadgeMeta(order.statusKey);
            const BadgeIcon = badge.icon;

            return (
              <div
                key={order.id}
                className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_8px_24px_rgba(27,22,44,0.06)]"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                  {/* Left: Order Info + All Items in One Transaction Card */}
                  <div className="lg:col-span-5 space-y-2.5 min-w-0">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200/80 text-[#EA580C] flex items-center justify-center shrink-0 mt-0.5">
                        <Calendar size={16} />
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm sm:text-base font-black text-slate-900">
                            Order {order.orderNumber}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold inline-flex items-center gap-1 ${badge.cls}`}
                          >
                            <BadgeIcon size={12} />
                            <span>{badge.label}</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-orange-50 text-[#EA580C] text-[10px] font-extrabold">
                            {order.items.length}{' '}
                            {order.items.length === 1 ? 'item' : 'items'} (
                            {order.totalUnits} qty)
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                          <span>{order.dateLabel}</span>
                          {order.timeLabel && (
                            <>
                              <span className="text-slate-300">•</span>
                              <span>{order.timeLabel}</span>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-slate-600 flex-wrap">
                          <span>
                            Payment: <strong>{order.paymentMethod}</strong>
                          </span>
                          <span className="text-slate-300">•</span>
                          <span>
                            Status: <strong>{order.paymentStatus}</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <OrderTransactionItems items={order.items} />
                  </div>

                  {/* Middle: Order total and current status */}
                  <div className="lg:col-span-2 lg:border-x lg:border-slate-200 lg:px-4 flex lg:flex-col items-center lg:items-start justify-between lg:justify-center gap-3">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-500">
                        Total Amount
                      </p>
                      <p className="text-lg font-black text-[#EA580C] whitespace-nowrap">
                        {CURRENCY} {order.totalAmount.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-xs">
                      <p className="text-[11px] text-slate-500">Order Status</p>
                      <p className={`font-bold ${order.statusKey === 'cancelled' ? 'text-red-600' : order.statusKey === 'delivered' ? 'text-emerald-700' : 'text-[#EA580C]'}`}>
                        {getStatusBadgeMeta(order.statusKey).label}
                      </p>
                    </div>
                  </div>

                  {/* Right: Progress and status-driven actions */}
                  <div className="lg:col-span-5 space-y-4 min-w-0">
                    <OrderProgressTracker statusKey={order.statusKey} />
                    <div className="flex flex-col sm:flex-row items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="w-full sm:w-36 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-xs font-bold text-slate-700 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Eye size={14} className="text-slate-500" />
                        <span>View Details</span>
                      </button>

                      {order.statusKey === 'pending' && order.canCancel && (
                        <button
                          type="button"
                          disabled={cancellingId === order.id}
                          onClick={() => handleCancelOrder(order)}
                          className="w-full sm:w-36 px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <XCircle size={14} />
                          <span>
                            {cancellingId === order.id
                              ? 'Cancelling...'
                              : 'Cancel Order'}
                          </span>
                        </button>
                      )}

                      {(order.statusKey === 'preparing' ||
                        order.statusKey === 'on_the_way') && (
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/customer/track-order?orderId=${encodeURIComponent(
                                order.id
                              )}`
                            )
                          }
                          className="w-full sm:w-36 px-3 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                        >
                          <MapPin size={14} />
                          <span>Track Order</span>
                        </button>
                      )}

                      {order.statusKey === 'delivered' && (
                        <button
                          type="button"
                          onClick={() => handleReorder(order)}
                          className="w-full sm:w-36 px-3 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                        >
                          <RotateCcw size={14} />
                          <span>Reorder</span>
                        </button>
                      )}

                      {order.statusKey === 'cancelled' && (
                        <button
                          type="button"
                          onClick={() => navigate('/customer/contact')}
                          className="w-full sm:w-36 px-3 py-2 rounded-xl bg-white hover:bg-red-50 border border-red-200 text-red-700 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Headphones size={14} />
                          <span>Contact Support</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {!loading && filteredOrders.length > 0 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 flex items-center justify-center cursor-pointer disabled:opacity-40"
          >
            &lt;
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setPage(num)}
              className={`w-8 h-8 rounded-lg text-xs font-extrabold flex items-center justify-center cursor-pointer ${
                currentPage === num
                  ? 'bg-[#F97316] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 flex items-center justify-center cursor-pointer disabled:opacity-40"
          >
            &gt;
          </button>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-black text-slate-900">
                  Order {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedOrder.dateLabel}{' '}
                  {selectedOrder.timeLabel ? `• ${selectedOrder.timeLabel}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {selectedOrder.items.map((item) => {
                const resolvedImg = resolveItemImage(
                  {
                    ...item,
                    menu_item_id: item.menuItemId,
                  },
                  menuLookup
                );
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={resolvedImg}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FOOD_FALLBACK_IMG;
                        }}
                        className="w-12 h-12 rounded-lg object-cover shrink-0 bg-white"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-slate-900 truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Qty: {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-[#EA580C] shrink-0">
                      {CURRENCY}{' '}
                      {(item.unitPrice * item.quantity).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Delivery Address</span>
                <span className="font-bold text-slate-900 text-right max-w-[65%]">
                  {selectedOrder.deliveryAddress}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Payment</span>
                <span className="font-bold text-slate-900">
                  {selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})
                </span>
              </div>
              <div className="flex justify-between text-sm font-black text-slate-900 pt-1">
                <span>Total</span>
                <span className="text-[#EA580C]">
                  {CURRENCY} {selectedOrder.totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;