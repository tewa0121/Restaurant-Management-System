// import React, { useState, useEffect, useMemo } from 'react';
// import { useNavigate } from 'react-router-dom';
// import {
//   ShoppingCart,
//   Plus,
//   Minus,
//   Trash2,
//   Check,
//   CreditCard,
//   Banknote,
//   Smartphone,
//   Building2,
//   Landmark,
//   Copy,
//   CheckCircle2,
//   ListOrdered,
//   Home,
//   Upload,
//   Hash,
//   MapPin,
//   ChevronLeft,
// } from 'lucide-react';
// import { useAuth } from '../../context/AuthContext';
// import { useCart } from '../../context/CartContext';

// const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
// const FALLBACK_IMG = '/assets/food-placeholders/food-burger.png';
// const RESTAURANT_NAME = 'RestoDelight';

// const PAYMENT_METHODS = [
//   {
//     id: 'cash_on_delivery',
//     title: 'Cash on Delivery',
//     subtitle: 'Pay when your order arrives.',
//     icon: Banknote,
//     badgeClass: 'bg-emerald-50 text-emerald-600 border-emerald-200',
//   },
//   {
//     id: 'telebirr',
//     title: 'Telebirr',
//     subtitle: 'Pay using Telebirr Mobile Money.',
//     icon: Smartphone,
//     badgeLabel: 'telebirr',
//     badgeClass: 'bg-sky-50 text-sky-600 border-sky-200',
//   },
//   {
//     id: 'cbe_birr',
//     title: 'CBE Birr',
//     subtitle: 'Pay via CBE Birr Mobile Money.',
//     icon: Building2,
//     badgeLabel: 'CBE Birr',
//     badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
//   },
//   {
//     id: 'mobile_banking',
//     title: 'Mobile Banking Transfer',
//     subtitle:
//       'Pay with Commercial Bank of Ethiopia, Bank of Abyssinia, Abay, Awash, or Dashen.',
//     icon: Landmark,
//     badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
//   },
// ];

// const DEFAULT_PAYMENT_ACCOUNTS = [
//   {
//     id: 1,
//     method: 'telebirr',
//     provider: 'Telebirr',
//     account_name: RESTAURANT_NAME,
//     account_number: '0912345678',
//     sort_order: 1,
//   },
//   {
//     id: 2,
//     method: 'cbe_birr',
//     provider: 'CBE Birr',
//     account_name: RESTAURANT_NAME,
//     account_number: '0912345678',
//     sort_order: 2,
//   },
//   {
//     id: 3,
//     method: 'mobile_banking',
//     provider: 'Commercial Bank of Ethiopia',
//     account_name: RESTAURANT_NAME,
//     account_number: '1000123456789',
//     sort_order: 3,
//   },
//   {
//     id: 4,
//     method: 'mobile_banking',
//     provider: 'Bank of Abyssinia',
//     account_name: RESTAURANT_NAME,
//     account_number: '1488776655443',
//     sort_order: 4,
//   },
//   {
//     id: 5,
//     method: 'mobile_banking',
//     provider: 'Abay Bank',
//     account_name: RESTAURANT_NAME,
//     account_number: '10112233445566',
//     sort_order: 5,
//   },
//   {
//     id: 6,
//     method: 'mobile_banking',
//     provider: 'Awash Bank',
//     account_name: RESTAURANT_NAME,
//     account_number: '0132098765430',
//     sort_order: 6,
//   },
//   {
//     id: 7,
//     method: 'mobile_banking',
//     provider: 'Dashen Bank',
//     account_name: RESTAURANT_NAME,
//     account_number: '0005011223344',
//     sort_order: 7,
//   },
// ];

// function getSavedToken() {
//   return (
//     localStorage.getItem('token') ||
//     localStorage.getItem('accessToken') ||
//     sessionStorage.getItem('token') ||
//     sessionStorage.getItem('accessToken') ||
//     ''
//   );
// }

// function getSavedUser() {
//   try {
//     return JSON.parse(
//       localStorage.getItem('user') || sessionStorage.getItem('user') || 'null'
//     );
//   } catch {
//     return null;
//   }
// }

// function saveLocalOrder(order) {
//   try {
//     const existing = JSON.parse(localStorage.getItem('resto_orders') || '[]');
//     const list = Array.isArray(existing) ? existing : [];
//     localStorage.setItem('resto_orders', JSON.stringify([order, ...list]));
//   } catch {
//     // ignore storage errors
//   }
// }

// function normalizeCartItems(raw) {
//   const arr = Array.isArray(raw)
//     ? raw
//     : raw?.items || raw?.cart?.items || raw?.data?.items || [];
//   if (!Array.isArray(arr)) return [];
//   return arr.map((item, idx) => ({
//     id:
//       item.menu_item_id ??
//       item.menuItemId ??
//       item.id ??
//       item._id ??
//       `item-${idx}`,
//     name: item.name || item.title || 'Dish',
//     subtitle:
//       item.subtitle ||
//       item.description ||
//       item.category ||
//       item.shortDescription ||
//       '',
//     price: Number(item.price ?? item.unit_price ?? 0),
//     qty: Math.max(1, Number(item.qty ?? item.quantity ?? 1)),
//     image: item.image || item.image_url || FALLBACK_IMG,
//   }));
// }

// function normalizePaymentAccounts(raw) {
//   const arr = Array.isArray(raw)
//     ? raw
//     : raw?.accounts || raw?.payment_accounts || raw?.data || [];
//   if (!Array.isArray(arr) || arr.length === 0) {
//     return DEFAULT_PAYMENT_ACCOUNTS;
//   }
//   return arr
//     .filter((acc) => acc && (acc.is_active === undefined || Number(acc.is_active) === 1))
//     .map((acc, idx) => ({
//       id: acc.id ?? idx + 1,
//       method: String(acc.method || '').trim(),
//       provider: String(acc.provider || acc.account_name || RESTAURANT_NAME),
//       account_name: String(acc.account_name || RESTAURANT_NAME),
//       account_number: String(acc.account_number || ''),
//       sort_order: Number(acc.sort_order ?? idx + 1),
//     }))
//     .sort((a, b) => a.sort_order - b.sort_order);
// }

// function formatReadableOrderTime(rawDate) {
//   if (!rawDate) return '';
//   const d = new Date(rawDate);
//   if (Number.isNaN(d.getTime())) return String(rawDate);
//   const dateStr = d.toLocaleDateString('en-US', {
//     month: 'short',
//     day: '2-digit',
//     year: 'numeric',
//   });
//   const timeStr = d.toLocaleTimeString('en-US', {
//     hour: '2-digit',
//     minute: '2-digit',
//     hour12: true,
//   });
//   return `${dateStr} • ${timeStr}`;
// }

// export function Cart() {
//   const navigate = useNavigate();
//   const { user: contextUser } = useAuth();
//   const cartCtx = useCart();

//   const activeUser = contextUser || getSavedUser();

//   const rawContextItems = cartCtx?.items ?? cartCtx?.cartItems ?? [];
//   const [localItems, setLocalItems] = useState(() =>
//     normalizeCartItems(rawContextItems)
//   );

//   useEffect(() => {
//     setLocalItems(normalizeCartItems(rawContextItems));
//   }, [rawContextItems]);

//   const [paymentAccounts, setPaymentAccounts] = useState(
//     DEFAULT_PAYMENT_ACCOUNTS
//   );

//   useEffect(() => {
//     let active = true;
//     fetch(`${API_BASE}/payment-accounts`)
//       .then((res) => (res.ok ? res.json() : null))
//       .then((data) => {
//         if (!active || !data) return;
//         const normalized = normalizePaymentAccounts(data);
//         if (normalized.length > 0) {
//           setPaymentAccounts(normalized);
//         }
//       })
//       .catch(() => {
//         // Keep seeded default accounts if endpoint is not used
//       });
//     return () => {
//       active = false;
//     };
//   }, []);

//   // Step state: 'cart' -> 'payment' -> 'proof' -> 'success' -> 'confirmed'
//   const [step, setStep] = useState('cart');

//   // Promo state
//   const [promoCode, setPromoCode] = useState('');
//   const [appliedPromo, setAppliedPromo] = useState(null);

//   // Payment & proof state
//   const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
//   const [copiedKey, setCopiedKey] = useState('');
//   const [receiptFile, setReceiptFile] = useState(null);
//   const [transactionRef, setTransactionRef] = useState('');
//   const [refError, setRefError] = useState('');
//   const [orderError, setOrderError] = useState('');
//   const [placingOrder, setPlacingOrder] = useState(false);
//   const [completedOrder, setCompletedOrder] = useState(null);

//   const requiresTransactionRef =
//     selectedPaymentMethod !== '' && selectedPaymentMethod !== 'cash_on_delivery';
//   const hasTransactionRef = transactionRef.trim().length > 0;

//   const accountsForSelectedMethod = useMemo(
//     () =>
//       paymentAccounts.filter((acc) => acc.method === selectedPaymentMethod),
//     [paymentAccounts, selectedPaymentMethod]
//   );

//   const deliveryAddress = useMemo(() => {
//     try {
//       return (
//         localStorage.getItem('resto_delivery_address') ||
//         'Bole, Addis Ababa, Ethiopia'
//       );
//     } catch {
//       return 'Bole, Addis Ababa, Ethiopia';
//     }
//   }, []);

//   const currency = 'ETB';
//   const deliveryFee = localItems.length > 0 ? 30 : 0;

//   const subtotal = useMemo(
//     () =>
//       localItems.reduce(
//         (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1),
//         0
//       ),
//     [localItems]
//   );

//   const discount = useMemo(() => {
//     if (!appliedPromo || subtotal <= 0) return 0;
//     if (appliedPromo.type === 'percent') {
//       return Math.min(subtotal, (subtotal * appliedPromo.value) / 100);
//     }
//     return Math.min(subtotal, appliedPromo.value);
//   }, [appliedPromo, subtotal]);

//   const total = Math.max(0, subtotal + deliveryFee - discount);
//   const itemCount = useMemo(
//     () => localItems.reduce((sum, item) => sum + Number(item.qty || 1), 0),
//     [localItems]
//   );

//   const handleQtyChange = (item, delta) => {
//     const nextQty = Number(item.qty || 1) + delta;
//     if (nextQty <= 0) {
//       handleRemoveItem(item);
//       return;
//     }
//     setLocalItems((prev) =>
//       prev.map((it) => (it.id === item.id ? { ...it, qty: nextQty } : it))
//     );
//     if (typeof cartCtx?.updateQty === 'function') {
//       cartCtx.updateQty(item.id, nextQty);
//     } else if (typeof cartCtx?.updateQuantity === 'function') {
//       cartCtx.updateQuantity(item.id, nextQty);
//     }
//   };

//   const handleRemoveItem = (item) => {
//     setLocalItems((prev) => prev.filter((it) => it.id !== item.id));
//     if (typeof cartCtx?.removeFromCart === 'function') {
//       cartCtx.removeFromCart(item.id);
//     } else if (typeof cartCtx?.removeItem === 'function') {
//       cartCtx.removeItem(item.id);
//     }
//   };

//   const handleClearCart = () => {
//     setLocalItems([]);
//     setAppliedPromo(null);
//     if (typeof cartCtx?.clearCart === 'function') {
//       cartCtx.clearCart();
//     }
//   };

//   const handleApplyPromo = (e) => {
//     e.preventDefault();
//     const code = promoCode.trim().toUpperCase();
//     if (!code) return;
//     if (code === 'TASTY50' || code === 'SAVE50') {
//       setAppliedPromo({ code, type: 'fixed', value: 50 });
//     } else if (code === 'BITE10' || code === 'WELCOME10') {
//       setAppliedPromo({ code, type: 'percent', value: 10 });
//     } else {
//       setAppliedPromo({ code, type: 'fixed', value: 50 });
//     }
//   };

//   const handleProceedToCheckout = () => {
//     if (localItems.length === 0) return;
//     setOrderError('');
//     setStep('payment');
//   };

//   const handleCopyText = (key, value) => {
//     try {
//       navigator.clipboard?.writeText(value);
//     } catch {
//       // ignore
//     }
//     setCopiedKey(key);
//     setTimeout(() => setCopiedKey(''), 1800);
//   };

//   const handleContinueFromPayment = () => {
//     if (!selectedPaymentMethod) return;
//     setRefError('');
//     setOrderError('');
//     if (selectedPaymentMethod === 'cash_on_delivery') {
//       handleFinalizeOrder();
//     } else {
//       setStep('proof');
//     }
//   };

//   const handleFinalizeOrder = async () => {
//     if (localItems.length === 0 || placingOrder) return;

//     if (requiresTransactionRef && !hasTransactionRef) {
//       setRefError('Please enter your Transaction Reference before continuing.');
//       return;
//     }

//     setRefError('');
//     setOrderError('');
//     setPlacingOrder(true);

//     try {
//       const currentToken = getSavedToken();
//       const currentUser = contextUser || getSavedUser();
//       const snapshotItems = [...localItems];
//       const cleanTransactionRef = transactionRef.trim();

//       const paymentLabel =
//         selectedPaymentMethod === 'telebirr'
//           ? 'Telebirr'
//           : selectedPaymentMethod === 'cbe_birr'
//             ? 'CBE Birr'
//             : selectedPaymentMethod === 'mobile_banking'
//               ? 'Mobile Banking Transfer'
//               : 'Cash on Delivery';

//       const normalizedItems = snapshotItems.map((it, idx) => {
//         const numericId = Number(it.id);
//         const safeId =
//           Number.isFinite(numericId) && numericId > 0
//             ? numericId
//             : (it.id ?? idx + 1);
//         return {
//           menu_item_id: safeId,
//           menuItemId: safeId,
//           name: String(it.name || 'Dish'),
//           price: Number(it.price || 0),
//           qty: Math.max(1, Number(it.qty || 1)),
//           quantity: Math.max(1, Number(it.qty || 1)),
//           image: it.image || FALLBACK_IMG,
//         };
//       });

//       // const orderPayload = {
//       //   items: normalizedItems,
//       //   order_items: normalizedItems,
//       //   subtotal: Number(subtotal.toFixed(2)),
//       //   deliveryFee: Number(deliveryFee.toFixed(2)),
//       //   delivery_fee: Number(deliveryFee.toFixed(2)),
//       //   discount: Number(discount.toFixed(2)),
//       //   promoCode: appliedPromo?.code || null,
//       //   promo_code: appliedPromo?.code || null,
//       //   totalAmount: Number(total.toFixed(2)),
//       //   total_amount: Number(total.toFixed(2)),
//       //   total: Number(total.toFixed(2)),
//       //   currency,
//       //   paymentMethod: selectedPaymentMethod,
//       //   payment_method: selectedPaymentMethod,
//       //   method: selectedPaymentMethod,
//       //   paymentMethodLabel: paymentLabel,
//       //   transactionRef: cleanTransactionRef || null,
//       //   transaction_ref: cleanTransactionRef || null,
//       //   transactionReference: cleanTransactionRef || null,
//       //   transaction_reference: cleanTransactionRef || null,
//       //   paymentReference: cleanTransactionRef || null,
//       //   payment_reference: cleanTransactionRef || null,
//       //   reference: cleanTransactionRef || null,
//       //   receiptFileName: receiptFile?.name || null,
//       //   deliveryAddress,
//       //   delivery_address: deliveryAddress,
//       //   customerEmail: currentUser?.email || '',
//       //   userId: currentUser?.id ?? currentUser?._id ?? null,
//       //   user_id: currentUser?.id ?? currentUser?._id ?? null,
//       // };

//       // const headers = {
//       //   'Content-Type': 'application/json',
//       // };
//       // if (currentToken) {
//       //   headers.Authorization = `Bearer ${currentToken}`;
//       // }

//       // const res = await fetch(`${API_BASE}/orders`, {
//       //   method: 'POST',
//       //   headers,
//       //   body: JSON.stringify(orderPayload),
//       // });

//       // const rawText = await res.text().catch(() => '');
//       // let data = {};
//       // if (rawText) {
//       //   try {
//       //     data = JSON.parse(rawText);
//       //   } catch {
//       //     data = { message: rawText };
//       //   }
//       // }

//       // if (!res.ok) {
//       //   setOrderError(
//       //     data?.message ||
//       //       data?.error ||
//       //       `Request rejected with status ${res.status}.`
//       //   );
//       //   return;
//       // }

//       // const createdOrder =
//       //   data?.order || data?.data?.order || data?.data || data || {};

//       // const dateStamp = new Date()
//       //   .toISOString()
//       //   .slice(0, 10)
//       //   .replace(/-/g, '');
//       // const randomNum = Math.floor(100 + Math.random() * 900);

//       // const finalOrder = {
//         ...orderPayload,
//         ...(createdOrder && typeof createdOrder === 'object'
//           ? createdOrder
//           : {}),
//         id: createdOrder?.id ?? createdOrder?._id ?? `ORD-${Date.now()}`,
//         orderNumber:
//           createdOrder?.orderNumber ||
//           createdOrder?.order_number ||
//           `#ORD-${dateStamp}-${randomNum}`,
//         status: createdOrder?.status || 'pending',
//         createdAt:
//           createdOrder?.createdAt ||
//           createdOrder?.created_at ||
//           new Date().toISOString(),
//         items:
//           Array.isArray(createdOrder?.items) && createdOrder.items.length > 0
//             ? createdOrder.items
//             : orderPayload.items,
//       };

//       saveLocalOrder(finalOrder);
//       setCompletedOrder(finalOrder);
//       handleClearCart();
//       setStep('success');
//     } catch (err) {
//       setOrderError(
//         err?.message || 'Unable to complete order request safely.'
//       );
//     } finally {
//       setPlacingOrder(false);
//     }
//   };

//   const stepperItems = [
//     {
//       key: 'cart',
//       label: 'Cart',
//       done: step !== 'cart',
//       active: step === 'cart',
//     },
//     {
//       key: 'payment',
//       label: 'Payment',
//       done: step === 'success' || step === 'confirmed',
//       active: step === 'payment' || step === 'proof',
//     },
//     {
//       key: 'complete',
//       label: 'Complete',
//       done: step === 'success' || step === 'confirmed',
//       active: step === 'success' || step === 'confirmed',
//     },
//   ];

//   return (
//     <div className="min-h-screen bg-[#FAF8F5] text-slate-900">
//       {/* Top Dark Bar */}
//       <header className="bg-[#181412] text-white px-4 sm:px-6 h-16 flex items-center justify-between border-b border-white/10">
//         <div
//           onClick={() => navigate('/customer/menu')}
//           className="flex items-center gap-2.5 cursor-pointer"
//         >
//           <div className="w-9 h-9 rounded-xl bg-[#F97316] flex items-center justify-center font-black text-white">
//             RD
//           </div>
//           <div className="leading-tight">
//             <div className="text-sm font-extrabold tracking-tight text-[#F97316]">
//               {RESTAURANT_NAME}
//             </div>
//             <div className="text-[10px] text-slate-400">Restaurant</div>
//           </div>
//         </div>

//         {(activeUser?.name || activeUser?.email) && (
//           <span className="text-xs font-bold text-slate-200">
//             {activeUser?.name || activeUser?.email}
//           </span>
//         )}
//       </header>

//       {/* STEP 1: YOUR CART */}
//       {step === 'cart' && (
//         <main className="max-w-lg mx-auto p-4 sm:p-6 space-y-4">
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 rounded-xl bg-[#F97316] text-white flex items-center justify-center">
//               <ShoppingCart size={20} />
//             </div>
//             <div>
//               <h1 className="text-2xl font-extrabold text-slate-900">
//                 Your Cart
//               </h1>
//               <p className="text-xs text-slate-500">
//                 Review your items before checkout
//               </p>
//             </div>
//           </div>

//           <div className="space-y-3">
//             {localItems.map((item) => (
//               <div
//                 key={item.id}
//                 className="rounded-2xl bg-white border border-slate-200/80 p-3 flex items-center justify-between gap-3 shadow-2xs"
//               >
//                 <div className="flex items-center gap-3 min-w-0">
//                   <img
//                     src={item.image || FALLBACK_IMG}
//                     alt={item.name}
//                     onError={(e) => {
//                       e.currentTarget.src = FALLBACK_IMG;
//                     }}
//                     className="w-20 h-16 rounded-xl object-cover shrink-0 bg-slate-100"
//                   />
//                   <div className="min-w-0">
//                     <p className="text-sm font-extrabold text-slate-900 truncate">
//                       {item.name}
//                     </p>
//                     {item.subtitle && (
//                       <p className="text-[11px] text-slate-500 truncate">
//                         {item.subtitle}
//                       </p>
//                     )}
//                     <p className="text-xs font-extrabold text-[#EA580C] mt-0.5">
//                       {currency}{' '}
//                       {(
//                         Number(item.price || 0) * Number(item.qty || 1)
//                       ).toFixed(2)}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="flex items-center gap-1.5 shrink-0">
//                   <button
//                     type="button"
//                     onClick={() => handleQtyChange(item, -1)}
//                     className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
//                   >
//                     <Minus size={12} />
//                   </button>
//                   <span className="w-5 text-center text-xs font-extrabold text-slate-900">
//                     {item.qty}
//                   </span>
//                   <button
//                     type="button"
//                     onClick={() => handleQtyChange(item, 1)}
//                     className="w-7 h-7 rounded-full bg-orange-100 hover:bg-orange-200 text-[#EA580C] flex items-center justify-center cursor-pointer"
//                   >
//                     <Plus size={12} />
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() => handleRemoveItem(item)}
//                     className="w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center cursor-pointer"
//                   >
//                     <Trash2 size={12} />
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>

//           {/* Promo Code Bar */}
//           <form
//             onSubmit={handleApplyPromo}
//             className="rounded-2xl bg-[#FFF6EE] border border-orange-200/80 p-3 flex items-center justify-between gap-2"
//           >
//             <div className="min-w-0">
//               <p className="text-xs font-extrabold text-slate-900">
//                 Have a Promo Code?
//               </p>
//               <input
//                 type="text"
//                 value={promoCode}
//                 onChange={(e) => setPromoCode(e.target.value)}
//                 placeholder="Enter code..."
//                 className="w-full bg-transparent text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none mt-0.5"
//               />
//             </div>
//             <button
//               type="submit"
//               className="px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-xs font-bold text-white shrink-0 cursor-pointer"
//             >
//               Apply
//             </button>
//           </form>

//           {/* Totals Box */}
//           <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-2 text-xs">
//             <div className="flex items-center justify-between text-slate-600">
//               <span>Subtotal ({itemCount} items)</span>
//               <span className="font-bold text-slate-900">
//                 {currency} {subtotal.toFixed(2)}
//               </span>
//             </div>
//             <div className="flex items-center justify-between text-slate-600">
//               <span>Delivery Fee</span>
//               <span className="font-bold text-slate-900">
//                 {currency} {deliveryFee.toFixed(2)}
//               </span>
//             </div>
//             <div className="flex items-center justify-between text-emerald-600">
//               <span>Discount</span>
//               <span className="font-bold">
//                 - {currency} {discount.toFixed(2)}
//               </span>
//             </div>
//             <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-sm">
//               <span className="font-extrabold text-slate-900">Total Amount</span>
//               <span className="font-black text-slate-900">
//                 {currency} {total.toFixed(2)}
//               </span>
//             </div>
//           </div>

//           <button
//             type="button"
//             disabled={localItems.length === 0}
//             onClick={handleProceedToCheckout}
//             className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#F97316] to-[#FB923C] hover:from-[#EA580C] hover:to-[#F97316] text-sm font-extrabold text-white shadow-sm cursor-pointer disabled:opacity-50"
//           >
//             Proceed to Checkout →
//           </button>
//         </main>
//       )}

//       {/* STEP 2: CHOOSE PAYMENT METHOD + DYNAMIC PAYMENT ACCOUNT DETAILS */}
//       {step === 'payment' && (
//         <main className="max-w-xl mx-auto p-4 sm:p-6 space-y-5">
//           <div className="flex items-center justify-between gap-2">
//             {stepperItems.map((s, idx) => (
//               <React.Fragment key={s.key}>
//                 <div className="flex flex-col items-center gap-1">
//                   <div
//                     className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold ${
//                       s.done
//                         ? 'bg-emerald-500 text-white'
//                         : s.active
//                           ? 'bg-[#F97316] text-white'
//                           : 'bg-slate-200 text-slate-500'
//                     }`}
//                   >
//                     {s.done ? <Check size={15} /> : idx + 1}
//                   </div>
//                   <span
//                     className={`text-[11px] font-bold ${
//                       s.active ? 'text-[#EA580C]' : 'text-slate-500'
//                     }`}
//                   >
//                     {s.label}
//                   </span>
//                 </div>
//                 {idx < stepperItems.length - 1 && (
//                   <div
//                     className={`flex-1 h-0.5 mb-4 ${
//                       s.done ? 'bg-emerald-500' : 'bg-slate-200'
//                     }`}
//                   />
//                 )}
//               </React.Fragment>
//             ))}
//           </div>

//           <div>
//             <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
//               <CreditCard size={20} className="text-slate-700" />
//               <span>Choose Payment Method</span>
//             </h1>
//             <p className="text-xs text-slate-500 mt-0.5">
//               Select your preferred payment method
//             </p>
//           </div>

//           <div className="space-y-2.5">
//             {PAYMENT_METHODS.map((pm) => {
//               const Icon = pm.icon;
//               const selected = selectedPaymentMethod === pm.id;
//               return (
//                 <button
//                   key={pm.id}
//                   type="button"
//                   onClick={() => {
//                     setSelectedPaymentMethod(pm.id);
//                     setRefError('');
//                     setOrderError('');
//                   }}
//                   className={`w-full text-left rounded-2xl bg-white p-3.5 border transition flex items-center justify-between gap-3 cursor-pointer ${
//                     selected
//                       ? 'border-[#F97316] ring-1 ring-[#F97316]/40'
//                       : 'border-slate-200/80 hover:border-slate-300'
//                   }`}
//                 >
//                   <div className="flex items-center gap-3 min-w-0">
//                     <div
//                       className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 font-extrabold text-[10px] ${pm.badgeClass}`}
//                     >
//                       {pm.badgeLabel ? pm.badgeLabel : <Icon size={18} />}
//                     </div>
//                     <div className="min-w-0">
//                       <p className="text-xs font-extrabold text-slate-900 truncate">
//                         {pm.title}
//                       </p>
//                       <p className="text-[11px] text-slate-500 truncate">
//                         {pm.subtitle}
//                       </p>
//                     </div>
//                   </div>

//                   <div
//                     className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
//                       selected
//                         ? 'border-[#F97316] bg-[#F97316] text-white'
//                         : 'border-slate-300'
//                     }`}
//                   >
//                     {selected && (
//                       <div className="w-1.5 h-1.5 rounded-full bg-white" />
//                     )}
//                   </div>
//                 </button>
//               );
//             })}
//           </div>

//           {selectedPaymentMethod &&
//             selectedPaymentMethod !== 'cash_on_delivery' && (
//               <div className="rounded-2xl bg-[#FFFDF9] border border-orange-200/90 p-4 space-y-3">
//                 <div className="flex items-center justify-between">
//                   <span className="text-xs font-extrabold text-slate-900">
//                     {PAYMENT_METHODS.find((m) => m.id === selectedPaymentMethod)
//                       ?.title || 'Payment'}{' '}
//                     Details
//                   </span>
//                   <span className="text-[11px] font-bold text-[#EA580C]">
//                     {RESTAURANT_NAME}
//                   </span>
//                 </div>

//                 <div className="space-y-2">
//                   {accountsForSelectedMethod.map((acc) => {
//                     const copyId = `${acc.method}-${acc.id}-${acc.provider}`;
//                     return (
//                       <div
//                         key={copyId}
//                         className="rounded-xl bg-white border border-slate-200/80 p-3 flex items-center justify-between gap-3"
//                       >
//                         <div className="text-xs space-y-0.5">
//                           <p className="font-extrabold text-slate-900">
//                             {acc.provider}
//                           </p>
//                           <p className="text-[11px] text-slate-500">
//                             Account Name: {acc.account_name}
//                           </p>
//                           <p className="text-[11px] font-bold text-slate-800">
//                             Account Number: {acc.account_number}
//                           </p>
//                         </div>

//                         <button
//                           type="button"
//                           onClick={() =>
//                             handleCopyText(copyId, acc.account_number)
//                           }
//                           className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer shrink-0"
//                         >
//                           <Copy size={12} />
//                           <span>{copiedKey === copyId ? 'Copied' : 'Copy'}</span>
//                         </button>
//                       </div>
//                     );
//                   })}
//                 </div>

//                 <p className="text-[11px] text-slate-500">
//                   After making the payment, please upload your receipt and enter
//                   the transaction reference on the next step.
//                 </p>
//               </div>
//             )}

//           {selectedPaymentMethod === 'cash_on_delivery' && (
//             <div className="rounded-2xl bg-[#FFFDF9] border border-orange-200/90 p-4 space-y-1.5">
//               <p className="text-xs font-extrabold text-slate-900">
//                 Cash on Delivery Instructions
//               </p>
//               <p className="text-xs text-slate-600">
//                 Please keep {currency} {total.toFixed(2)} ready in cash when
//                 your {RESTAURANT_NAME} order arrives at your delivery address.
//               </p>
//             </div>
//           )}

//           {orderError && (
//             <p className="text-xs font-semibold text-rose-600">{orderError}</p>
//           )}

//           <div className="flex items-center justify-between gap-3 pt-1">
//             <button
//               type="button"
//               onClick={() => setStep('cart')}
//               className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
//             >
//               <ChevronLeft size={14} />
//               <span>Back</span>
//             </button>

//             <button
//               type="button"
//               disabled={!selectedPaymentMethod || placingOrder}
//               onClick={handleContinueFromPayment}
//               className="px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
//             >
//               {placingOrder
//                 ? 'Placing Order...'
//                 : selectedPaymentMethod === 'cash_on_delivery'
//                   ? 'Confirm Order →'
//                   : 'Continue to Receipt →'}
//             </button>
//           </div>
//         </main>
//       )}

//       {/* STEP 3: UPLOAD PAYMENT PROOF (TRANSACTION REFERENCE REQUIRED) */}
//       {step === 'proof' && (
//         <main className="max-w-lg mx-auto p-4 sm:p-6 space-y-5">
//           <div className="flex items-center justify-between gap-2">
//             {stepperItems.map((s, idx) => (
//               <React.Fragment key={s.key}>
//                 <div className="flex flex-col items-center gap-1">
//                   <div
//                     className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold ${
//                       s.done
//                         ? 'bg-emerald-500 text-white'
//                         : s.active
//                           ? 'bg-[#F97316] text-white'
//                           : 'bg-slate-200 text-slate-500'
//                     }`}
//                   >
//                     {s.done ? <Check size={15} /> : idx + 1}
//                   </div>
//                   <span
//                     className={`text-[11px] font-bold ${
//                       s.active ? 'text-[#EA580C]' : 'text-slate-500'
//                     }`}
//                   >
//                     {s.label}
//                   </span>
//                 </div>
//                 {idx < stepperItems.length - 1 && (
//                   <div
//                     className={`flex-1 h-0.5 mb-4 ${
//                       s.done ? 'bg-emerald-500' : 'bg-slate-200'
//                     }`}
//                   />
//                 )}
//               </React.Fragment>
//             ))}
//           </div>

//           <div className="space-y-1">
//             <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
//               <Upload size={20} className="text-[#F97316]" />
//               <span>Upload Payment Proof</span>
//             </h1>
//             <p className="text-xs text-slate-500">
//               Enter your transaction reference and upload a screenshot
//             </p>
//           </div>

//           <label className="block rounded-2xl bg-white border-2 border-dashed border-orange-200 hover:border-[#F97316] p-6 text-center space-y-2.5 cursor-pointer transition">
//             <div className="w-11 h-11 mx-auto rounded-full bg-orange-50 text-[#F97316] flex items-center justify-center">
//               <Upload size={20} />
//             </div>
//             <p className="text-xs font-bold text-slate-700">
//               {receiptFile
//                 ? `Selected: ${receiptFile.name}`
//                 : 'Drag & drop your receipt here'}
//             </p>
//             <p className="text-[11px] text-slate-400">or</p>
//             <span className="inline-block px-4 py-1.5 rounded-lg bg-[#F97316] text-xs font-bold text-white">
//               Choose File
//             </span>
//             <p className="text-[10px] text-slate-400">(JPG, PNG, PDF)</p>
//             <input
//               type="file"
//               accept=".jpg,.jpeg,.png,.pdf"
//               onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
//               className="hidden"
//             />
//           </label>

//           <div className="space-y-1.5">
//             <label className="block text-xs font-bold text-slate-700">
//               Enter Transaction Reference <span className="text-rose-600">*</span>
//             </label>
//             <div className="relative">
//               <Hash
//                 size={15}
//                 className="text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
//               />
//               <input
//                 type="text"
//                 required
//                 value={transactionRef}
//                 onChange={(e) => {
//                   setTransactionRef(e.target.value);
//                   if (e.target.value.trim()) {
//                     setRefError('');
//                   }
//                 }}
//                 placeholder="e.g. 1234567890"
//                 className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border text-xs text-slate-900 focus:outline-none ${
//                   refError
//                     ? 'border-rose-500 focus:border-rose-500'
//                     : 'border-slate-200 focus:border-[#F97316]'
//                 }`}
//               />
//             </div>
//             {refError && (
//               <p className="text-[11px] font-semibold text-rose-600">
//                 {refError}
//               </p>
//             )}
//             {orderError && (
//               <p className="text-[11px] font-semibold text-rose-600">
//                 {orderError}
//               </p>
//             )}
//           </div>

//           <div className="flex items-center justify-between gap-3 pt-2">
//             <button
//               type="button"
//               onClick={() => {
//                 setRefError('');
//                 setOrderError('');
//                 setStep('payment');
//               }}
//               className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
//             >
//               <ChevronLeft size={14} />
//               <span>Back</span>
//             </button>

//             <button
//               type="button"
//               disabled={placingOrder || !hasTransactionRef}
//               onClick={handleFinalizeOrder}
//               className="px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-xs font-extrabold text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
//             >
//               {placingOrder ? 'Submitting...' : 'Confirm Payment →'}
//             </button>
//           </div>
//         </main>
//       )}

//       {/* STEP 4: PAYMENT SUCCESSFUL */}
//       {step === 'success' && completedOrder && (
//         <main className="max-w-lg mx-auto p-4 sm:p-6">
//           <div className="rounded-3xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
//             <div className="h-44 w-full bg-slate-100">
//               <img
//                 src={completedOrder.items?.[0]?.image || FALLBACK_IMG}
//                 alt="Order placed"
//                 onError={(e) => {
//                   e.currentTarget.src = FALLBACK_IMG;
//                 }}
//                 className="w-full h-full object-cover"
//               />
//             </div>

//             <div className="p-6 text-center space-y-3">
//               <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-sm">
//                 <CheckCircle2 size={26} />
//               </div>

//               <h1 className="text-2xl font-extrabold text-slate-900">
//                 Payment Successful!
//               </h1>

//               <p className="text-xs text-slate-500">
//                 Your payment has been verified successfully.
//               </p>

//               <div className="rounded-2xl bg-[#FAF8F5] border border-slate-200/70 p-3.5 text-xs space-y-1.5 text-left">
//                 <div className="flex justify-between">
//                   <span className="text-slate-500 font-semibold">
//                     Order Number:
//                   </span>
//                   <span className="font-extrabold text-slate-900">
//                     {completedOrder.orderNumber}
//                   </span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span className="text-slate-500 font-semibold">
//                     Payment Method:
//                   </span>
//                   <span className="font-bold text-slate-800">
//                     {completedOrder.paymentMethodLabel}
//                   </span>
//                 </div>
//                 {completedOrder.transactionRef && (
//                   <div className="flex justify-between">
//                     <span className="text-slate-500 font-semibold">
//                       Transaction Ref:
//                     </span>
//                     <span className="font-bold text-slate-800">
//                       {completedOrder.transactionRef}
//                     </span>
//                   </div>
//                 )}
//                 <div className="flex justify-between">
//                   <span className="text-slate-500 font-semibold">
//                     Total Amount:
//                   </span>
//                   <span className="font-extrabold text-slate-900">
//                     {currency}{' '}
//                     {Number(completedOrder.totalAmount || 0).toFixed(2)}
//                   </span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span className="text-slate-500 font-semibold">
//                     Order Time:
//                   </span>
//                   <span className="font-bold text-slate-800">
//                     {formatReadableOrderTime(completedOrder.createdAt)}
//                   </span>
//                 </div>
//               </div>

//               <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
//                 <button
//                   type="button"
//                   onClick={() => setStep('confirmed')}
//                   className="px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
//                 >
//                   <ListOrdered size={14} />
//                   <span>Track Order</span>
//                 </button>

//                 <button
//                   type="button"
//                   onClick={() => navigate('/customer/menu')}
//                   className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
//                 >
//                   <Home size={14} />
//                   <span>Back to Home</span>
//                 </button>
//               </div>
//             </div>
//           </div>
//         </main>
//       )}

//       {/* STEP 5: PAYMENT CONFIRMED & LIVE ORDER TRACKING SUMMARY */}
//       {step === 'confirmed' && completedOrder && (
//         <main className="max-w-lg mx-auto p-4 sm:p-6 space-y-4">
//           <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between gap-3">
//             <div className="flex items-center gap-3">
//               <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
//                 <Check size={20} />
//               </div>
//               <div>
//                 <p className="text-sm font-extrabold text-emerald-950">
//                   Payment Confirmed
//                 </p>
//                 <p className="text-xs text-emerald-700">
//                   Your order is being prepared.
//                 </p>
//               </div>
//             </div>
//             <span className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-[11px] font-extrabold text-slate-800 shrink-0">
//               Order {completedOrder.orderNumber}
//             </span>
//           </div>

//           <div className="rounded-2xl bg-white border border-slate-200/80 p-4">
//             <div className="grid grid-cols-4 gap-2 text-center">
//               {[
//                 { label: 'Payment Successful', active: true },
//                 { label: 'Preparing Your Food', active: true },
//                 { label: 'On the Way', active: false },
//                 { label: 'Delivered', active: false },
//               ].map((st, idx) => (
//                 <div key={st.label} className="space-y-1.5">
//                   <div
//                     className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center text-xs font-extrabold ${
//                       st.active
//                         ? 'bg-emerald-500 text-white'
//                         : 'bg-slate-100 text-slate-400'
//                     }`}
//                   >
//                     {idx === 0 ? <Check size={14} /> : idx + 1}
//                   </div>
//                   <p className="text-[10px] font-bold text-slate-700 leading-tight">
//                     {st.label}
//                   </p>
//                 </div>
//               ))}
//             </div>
//           </div>

//           <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-3">
//             <h2 className="text-sm font-extrabold text-slate-900">
//               Order Summary
//             </h2>

//             <div className="space-y-2.5">
//               {(completedOrder.items || []).map((it, i) => (
//                 <div
//                   key={it.menu_item_id ?? i}
//                   className="flex items-center justify-between gap-3"
//                 >
//                   <div className="flex items-center gap-3 min-w-0">
//                     <img
//                       src={it.image || FALLBACK_IMG}
//                       alt={it.name}
//                       onError={(e) => {
//                         e.currentTarget.src = FALLBACK_IMG;
//                       }}
//                       className="w-12 h-12 rounded-xl object-cover shrink-0 bg-slate-100"
//                     />
//                     <div className="min-w-0">
//                       <p className="text-xs font-extrabold text-slate-900 truncate">
//                         {it.name}
//                       </p>
//                       <p className="text-[11px] text-slate-500">x{it.qty}</p>
//                     </div>
//                   </div>
//                   <span className="text-xs font-bold text-slate-900 shrink-0">
//                     {currency}{' '}
//                     {(Number(it.price || 0) * Number(it.qty || 1)).toFixed(2)}
//                   </span>
//                 </div>
//               ))}
//             </div>

//             <div className="pt-3 border-t border-slate-100 flex items-end justify-between gap-4">
//               <div className="text-xs space-y-0.5">
//                 <p className="font-bold text-slate-700 flex items-center gap-1">
//                   <MapPin size={13} className="text-[#F97316]" />
//                   <span>Delivery Address</span>
//                 </p>
//                 <p className="text-slate-500">{completedOrder.deliveryAddress}</p>
//               </div>

//               <div className="text-right shrink-0">
//                 <p className="text-[11px] font-semibold text-slate-500">
//                   Total Paid
//                 </p>
//                 <p className="text-base font-black text-emerald-600">
//                   {currency}{' '}
//                   {Number(completedOrder.totalAmount || 0).toFixed(2)}
//                 </p>
//               </div>
//             </div>

//             <button
//               type="button"
//               onClick={() => navigate('/customer/orders')}
//               className="w-full py-3 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-xs font-extrabold text-white cursor-pointer"
//             >
//               View Order Details →
//             </button>
//           </div>
//         </main>
//       )}
//     </div>
//   );
// }

// export default Cart;











import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Check,
  CreditCard,
  Banknote,
  Smartphone,
  Building2,
  Landmark,
  Copy,
  CheckCircle2,
  ListOrdered,
  Home,
  Upload,
  Hash,
  MapPin,
  ChevronLeft,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const FALLBACK_IMG = '/assets/food-placeholders/food-burger.png';
const RESTAURANT_NAME = 'RestoDelight';

const PAYMENT_METHODS = [
  {
    id: 'cash_on_delivery',
    title: 'Cash on Delivery',
    subtitle: 'Pay when your order arrives.',
    icon: Banknote,
    badgeClass: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  },
  {
    id: 'telebirr',
    title: 'Telebirr',
    subtitle: 'Pay using Telebirr Mobile Money.',
    icon: Smartphone,
    badgeLabel: 'telebirr',
    badgeClass: 'bg-sky-50 text-sky-600 border-sky-200',
  },
  {
    id: 'cbe_birr',
    title: 'CBE Birr',
    subtitle: 'Pay via CBE Birr Mobile Money.',
    icon: Building2,
    badgeLabel: 'CBE Birr',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  {
    id: 'mobile_banking',
    title: 'Mobile Banking Transfer',
    subtitle:
      'Pay with Commercial Bank of Ethiopia, Bank of Abyssinia, Abay, Awash, or Dashen.',
    icon: Landmark,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
];

const DEFAULT_PAYMENT_ACCOUNTS = [
  {
    id: 1,
    method: 'telebirr',
    provider: 'Telebirr',
    account_name: RESTAURANT_NAME,
    account_number: '0912345678',
    sort_order: 1,
  },
  {
    id: 2,
    method: 'cbe_birr',
    provider: 'CBE Birr',
    account_name: RESTAURANT_NAME,
    account_number: '0912345678',
    sort_order: 2,
  },
  {
    id: 3,
    method: 'mobile_banking',
    provider: 'Commercial Bank of Ethiopia',
    account_name: RESTAURANT_NAME,
    account_number: '1000123456789',
    sort_order: 3,
  },
  {
    id: 4,
    method: 'mobile_banking',
    provider: 'Bank of Abyssinia',
    account_name: RESTAURANT_NAME,
    account_number: '1488776655443',
    sort_order: 4,
  },
  {
    id: 5,
    method: 'mobile_banking',
    provider: 'Abay Bank',
    account_name: RESTAURANT_NAME,
    account_number: '10112233445566',
    sort_order: 5,
  },
  {
    id: 6,
    method: 'mobile_banking',
    provider: 'Awash Bank',
    account_name: RESTAURANT_NAME,
    account_number: '0132098765430',
    sort_order: 6,
  },
  {
    id: 7,
    method: 'mobile_banking',
    provider: 'Dashen Bank',
    account_name: RESTAURANT_NAME,
    account_number: '0005011223344',
    sort_order: 7,
  },
];

function getSavedToken() {
  return (
    localStorage.getItem('token') ||
    localStorage.getItem('accessToken') ||
    sessionStorage.getItem('token') ||
    sessionStorage.getItem('accessToken') ||
    ''
  );
}

function getSavedUser() {
  try {
    return JSON.parse(
      localStorage.getItem('user') || sessionStorage.getItem('user') || 'null'
    );
  } catch {
    return null;
  }
}

function saveLocalOrder(order) {
  try {
    const existing = JSON.parse(localStorage.getItem('resto_orders') || '[]');
    const list = Array.isArray(existing) ? existing : [];
    localStorage.setItem('resto_orders', JSON.stringify([order, ...list]));
  } catch {
    // ignore storage errors
  }
}

function normalizeCartItems(raw) {
  const arr = Array.isArray(raw)
    ? raw
    : raw?.items || raw?.cart?.items || raw?.data?.items || [];
  if (!Array.isArray(arr)) return [];
  return arr.map((item, idx) => ({
    id:
      item.menu_item_id ??
      item.menuItemId ??
      item.id ??
      item._id ??
      `item-${idx}`,
    name: item.name || item.title || 'Dish',
    subtitle:
      item.subtitle ||
      item.description ||
      item.category ||
      item.shortDescription ||
      '',
    price: Number(item.price ?? item.unit_price ?? 0),
    qty: Math.max(1, Number(item.qty ?? item.quantity ?? 1)),
    image: item.image || item.image_url || FALLBACK_IMG,
  }));
}

function normalizePaymentAccounts(raw) {
  const arr = Array.isArray(raw)
    ? raw
    : raw?.accounts || raw?.payment_accounts || raw?.data || [];
  if (!Array.isArray(arr) || arr.length === 0) {
    return DEFAULT_PAYMENT_ACCOUNTS;
  }
  return arr
    .filter((acc) => acc && (acc.is_active === undefined || Number(acc.is_active) === 1))
    .map((acc, idx) => ({
      id: acc.id ?? idx + 1,
      method: String(acc.method || '').trim(),
      provider: String(acc.provider || acc.account_name || RESTAURANT_NAME),
      account_name: String(acc.account_name || RESTAURANT_NAME),
      account_number: String(acc.account_number || ''),
      sort_order: Number(acc.sort_order ?? idx + 1),
    }))
    .sort((a, b) => a.sort_order - b.sort_order);
}

function formatReadableOrderTime(rawDate) {
  if (!rawDate) return '';
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return String(rawDate);
  const dateStr = d.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
  const timeStr = d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${dateStr} • ${timeStr}`;
}

export function Cart() {
  const navigate = useNavigate();
  const { user: contextUser } = useAuth();
  const cartCtx = useCart();

  const activeUser = contextUser || getSavedUser();

  const rawContextItems = cartCtx?.items ?? cartCtx?.cartItems ?? [];
  const [localItems, setLocalItems] = useState(() =>
    normalizeCartItems(rawContextItems)
  );

  useEffect(() => {
    setLocalItems(normalizeCartItems(rawContextItems));
  }, [rawContextItems]);

  const [paymentAccounts, setPaymentAccounts] = useState(
    DEFAULT_PAYMENT_ACCOUNTS
  );

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/payment-accounts`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        const normalized = normalizePaymentAccounts(data);
        if (normalized.length > 0) {
          setPaymentAccounts(normalized);
        }
      })
      .catch(() => {
        // Keep seeded default accounts if endpoint is not used
      });
    return () => {
      active = false;
    };
  }, []);

  // Step state: 'cart' -> 'payment' -> 'proof' -> 'success' -> 'confirmed'
  const [step, setStep] = useState('cart');

  // Promo state
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);

  // Payment & proof state
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);
  const [transactionRef, setTransactionRef] = useState('');
  const [refError, setRefError] = useState('');
  const [orderError, setOrderError] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  const requiresTransactionRef =
    selectedPaymentMethod !== '' && selectedPaymentMethod !== 'cash_on_delivery';
  const hasTransactionRef = transactionRef.trim().length > 0;

  const accountsForSelectedMethod = useMemo(
    () =>
      paymentAccounts.filter((acc) => acc.method === selectedPaymentMethod),
    [paymentAccounts, selectedPaymentMethod]
  );

  const deliveryAddress = useMemo(() => {
    try {
      return (
        localStorage.getItem('resto_delivery_address') ||
        'Bole, Addis Ababa, Ethiopia'
      );
    } catch {
      return 'Bole, Addis Ababa, Ethiopia';
    }
  }, []);

  const currency = 'ETB';
  const deliveryFee = localItems.length > 0 ? 30 : 0;

  const subtotal = useMemo(
    () =>
      localItems.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1),
        0
      ),
    [localItems]
  );

  const discount = useMemo(() => {
    if (!appliedPromo || subtotal <= 0) return 0;
    if (appliedPromo.type === 'percent') {
      return Math.min(subtotal, (subtotal * appliedPromo.value) / 100);
    }
    return Math.min(subtotal, appliedPromo.value);
  }, [appliedPromo, subtotal]);

  const total = Math.max(0, subtotal + deliveryFee - discount);
  const itemCount = useMemo(
    () => localItems.reduce((sum, item) => sum + Number(item.qty || 1), 0),
    [localItems]
  );

  const handleQtyChange = (item, delta) => {
    const nextQty = Number(item.qty || 1) + delta;
    if (nextQty <= 0) {
      handleRemoveItem(item);
      return;
    }
    setLocalItems((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, qty: nextQty } : it))
    );
    if (typeof cartCtx?.updateQty === 'function') {
      cartCtx.updateQty(item.id, nextQty);
    } else if (typeof cartCtx?.updateQuantity === 'function') {
      cartCtx.updateQuantity(item.id, nextQty);
    }
  };

  const handleRemoveItem = (item) => {
    setLocalItems((prev) => prev.filter((it) => it.id !== item.id));
    if (typeof cartCtx?.removeFromCart === 'function') {
      cartCtx.removeFromCart(item.id);
    } else if (typeof cartCtx?.removeItem === 'function') {
      cartCtx.removeItem(item.id);
    }
  };

  const handleClearCart = () => {
    setLocalItems([]);
    setAppliedPromo(null);
    if (typeof cartCtx?.clearCart === 'function') {
      cartCtx.clearCart();
    }
  };

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (!code) return;
    if (code === 'TASTY50' || code === 'SAVE50') {
      setAppliedPromo({ code, type: 'fixed', value: 50 });
    } else if (code === 'BITE10' || code === 'WELCOME10') {
      setAppliedPromo({ code, type: 'percent', value: 10 });
    } else {
      setAppliedPromo({ code, type: 'fixed', value: 50 });
    }
  };

  const handleProceedToCheckout = () => {
    if (localItems.length === 0) return;
    setOrderError('');
    setStep('payment');
  };

  const handleCopyText = (key, value) => {
    try {
      navigator.clipboard?.writeText(value);
    } catch {
      // ignore
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  const handleContinueFromPayment = () => {
    if (!selectedPaymentMethod) return;
    setRefError('');
    setOrderError('');
    if (selectedPaymentMethod === 'cash_on_delivery') {
      handleFinalizeOrder();
    } else {
      setStep('proof');
    }
  };

  const handleFinalizeOrder = async () => {
    if (localItems.length === 0 || placingOrder) return;

    if (requiresTransactionRef && !hasTransactionRef) {
      setRefError('Please enter your Transaction Reference before continuing.');
      return;
    }

    setRefError('');
    setOrderError('');
    setPlacingOrder(true);

    try {
      const currentToken = getSavedToken();
      const currentUser = contextUser || getSavedUser();
      const snapshotItems = [...localItems];
      const cleanTransactionRef = transactionRef.trim();

      const paymentLabel =
        selectedPaymentMethod === 'telebirr'
          ? 'Telebirr'
          : selectedPaymentMethod === 'cbe_birr'
            ? 'CBE Birr'
            : selectedPaymentMethod === 'mobile_banking'
              ? 'Mobile Banking Transfer'
              : 'Cash on Delivery';

      const normalizedItems = snapshotItems.map((it, idx) => {
        const numericId = Number(it.id);
        const safeId =
          Number.isFinite(numericId) && numericId > 0
            ? numericId
            : (it.id ?? idx + 1);
        return {
          menu_item_id: safeId,
          menuItemId: safeId,
          name: String(it.name || 'Dish'),
          price: Number(it.price || 0),
          qty: Math.max(1, Number(it.qty || 1)),
          quantity: Math.max(1, Number(it.qty || 1)),
          image: it.image || FALLBACK_IMG,
        };
      });
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;
      const ACTIVITY_KEY = 'resto_last_activity_at';

      const resolvedToken =
        currentToken ||
        localStorage.getItem('token') ||
        sessionStorage.getItem('token') ||
        '';
      const rawActivity =
        localStorage.getItem(ACTIVITY_KEY) ||
        sessionStorage.getItem(ACTIVITY_KEY);
      const lastActivity = rawActivity ? Number(rawActivity) : 0;
      const isExpired =
        !resolvedToken ||
        !Number.isFinite(lastActivity) ||
        lastActivity <= 0 ||
        Date.now() - lastActivity >= SESSION_TIMEOUT_MS;

      if (isExpired) {
        ['token', 'user', ACTIVITY_KEY].forEach((k) => {
          localStorage.removeItem(k);
          sessionStorage.removeItem(k);
        });
        sessionStorage.setItem(
          'resto_resume_checkout',
          JSON.stringify({
            returnTo: window.location.pathname || '/customer/cart',
            createdAt: Date.now(),
          })
        );
        setOrderError(
          'Please sign in to place an order (sessions expire after 30 minutes).'
        );
        navigate('/customer/auth', {
          replace: true,
          state: {
            from: window.location.pathname || '/customer/cart',
            requiresAuthForCheckout: true,
            sessionExpired: true,
          },
        });
        return;
      }

      const orderPayload = {
        items: normalizedItems,
        order_items: normalizedItems,
        subtotal: Number(subtotal.toFixed(2)),
        deliveryFee: Number(deliveryFee.toFixed(2)),
        delivery_fee: Number(deliveryFee.toFixed(2)),
        discount: Number(discount.toFixed(2)),
        promoCode: appliedPromo?.code || null,
        promo_code: appliedPromo?.code || null,
        totalAmount: Number(total.toFixed(2)),
        total_amount: Number(total.toFixed(2)),
        total: Number(total.toFixed(2)),
        currency,
        paymentMethod: selectedPaymentMethod,
        payment_method: selectedPaymentMethod,
        method: selectedPaymentMethod,
        paymentMethodLabel: paymentLabel,
        transactionRef: cleanTransactionRef || null,
        transaction_ref: cleanTransactionRef || null,
        transactionReference: cleanTransactionRef || null,
        transaction_reference: cleanTransactionRef || null,
        paymentReference: cleanTransactionRef || null,
        payment_reference: cleanTransactionRef || null,
        reference: cleanTransactionRef || null,
        receiptFileName: receiptFile?.name || null,
        deliveryAddress,
        delivery_address: deliveryAddress,
        customerEmail: currentUser?.email || '',
        userId: currentUser?.id ?? currentUser?._id ?? null,
        user_id: currentUser?.id ?? currentUser?._id ?? null,
      };

      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${resolvedToken}`,
      };

      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers,
        body: JSON.stringify(orderPayload),
      });

      const rawText = await res.text().catch(() => '');
      let data = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = { message: rawText };
        }
      }

      if (!res.ok) {
        if (res.status === 401) {
          ['token', 'user', ACTIVITY_KEY].forEach((k) => {
            localStorage.removeItem(k);
            sessionStorage.removeItem(k);
          });
          setOrderError(
            data?.message ||
              'Access denied or session expired. Please sign in again.'
          );
          navigate('/customer/auth', { replace: true });
          return;
        }
        setOrderError(
          data?.message ||
            data?.error ||
            `Request rejected with status ${res.status}.`
        );
        return;
      }

      const nowStr = String(Date.now());
      if (localStorage.getItem('token')) {
        localStorage.setItem(ACTIVITY_KEY, nowStr);
      }
      if (sessionStorage.getItem('token')) {
        sessionStorage.setItem(ACTIVITY_KEY, nowStr);
      }

      const createdOrder =
        data?.order || data?.data?.order || data?.data || data || {};

      const dateStamp = new Date()
        .toISOString()
        .slice(0, 10)
        .replace(/-/g, '');
     const finalOrder = {
        ...orderPayload,
        ...(createdOrder && typeof createdOrder === 'object'
          ? createdOrder
          : {}),
        id: createdOrder?.id ?? createdOrder?._id ?? `ORD-${Date.now()}`,
        orderNumber:
          createdOrder?.orderNumber ||
          createdOrder?.order_number ||
          `#ORD-${dateStamp}-${randomNum}`,
        status: createdOrder?.status || 'pending',
        createdAt:
          createdOrder?.createdAt ||
          createdOrder?.created_at ||
          new Date().toISOString(),
        items:
          Array.isArray(createdOrder?.items) && createdOrder.items.length > 0
            ? createdOrder.items
            : orderPayload.items,
      };

      saveLocalOrder(finalOrder);
      setCompletedOrder(finalOrder);
      handleClearCart();
      setStep('success');
    } catch (err) {
      setOrderError(
        err?.message || 'Unable to complete order request safely.'
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  const stepperItems = [
    {
      key: 'cart',
      label: 'Cart',
      done: step !== 'cart',
      active: step === 'cart',
    },
    {
      key: 'payment',
      label: 'Payment',
      done: step === 'success' || step === 'confirmed',
      active: step === 'payment' || step === 'proof',
    },
    {
      key: 'complete',
      label: 'Complete',
      done: step === 'success' || step === 'confirmed',
      active: step === 'success' || step === 'confirmed',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900">
      {/* Top Dark Bar */}
      <header className="bg-[#181412] text-white px-4 sm:px-6 h-16 flex items-center justify-between border-b border-white/10">
        <div
          onClick={() => navigate('/customer/menu')}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#F97316] flex items-center justify-center font-black text-white">
            RD
          </div>
          <div className="leading-tight">
            <div className="text-sm font-extrabold tracking-tight text-[#F97316]">
              {RESTAURANT_NAME}
            </div>
            <div className="text-[10px] text-slate-400">Restaurant</div>
          </div>
        </div>

        {(activeUser?.name || activeUser?.email) && (
          <span className="text-xs font-bold text-slate-200">
            {activeUser?.name || activeUser?.email}
          </span>
        )}
      </header>

      {/* STEP 1: YOUR CART */}
      {step === 'cart' && (
        <main className="max-w-lg mx-auto p-4 sm:p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F97316] text-white flex items-center justify-center">
              <ShoppingCart size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Your Cart
              </h1>
              <p className="text-xs text-slate-500">
                Review your items before checkout
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {localItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white border border-slate-200/80 p-3 flex items-center justify-between gap-3 shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.image || FALLBACK_IMG}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMG;
                    }}
                    className="w-20 h-16 rounded-xl object-cover shrink-0 bg-slate-100"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-slate-900 truncate">
                      {item.name}
                    </p>
                    {item.subtitle && (
                      <p className="text-[11px] text-slate-500 truncate">
                        {item.subtitle}
                      </p>
                    )}
                    <p className="text-xs font-extrabold text-[#EA580C] mt-0.5">
                      {currency}{' '}
                      {(
                        Number(item.price || 0) * Number(item.qty || 1)
                      ).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleQtyChange(item, -1)}
                    className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="w-5 text-center text-xs font-extrabold text-slate-900">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQtyChange(item, 1)}
                    className="w-7 h-7 rounded-full bg-orange-100 hover:bg-orange-200 text-[#EA580C] flex items-center justify-center cursor-pointer"
                  >
                    <Plus size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item)}
                    className="w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Promo Code Bar */}
          <form
            onSubmit={handleApplyPromo}
            className="rounded-2xl bg-[#FFF6EE] border border-orange-200/80 p-3 flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-slate-900">
                Have a Promo Code?
              </p>
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Enter code..."
                className="w-full bg-transparent text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none mt-0.5"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-xs font-bold text-white shrink-0 cursor-pointer"
            >
              Apply
            </button>
          </form>

          {/* Totals Box */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span>Subtotal ({itemCount} items)</span>
              <span className="font-bold text-slate-900">
                {currency} {subtotal.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Delivery Fee</span>
              <span className="font-bold text-slate-900">
                {currency} {deliveryFee.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-emerald-600">
              <span>Discount</span>
              <span className="font-bold">
                - {currency} {discount.toFixed(2)}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-sm">
              <span className="font-extrabold text-slate-900">Total Amount</span>
              <span className="font-black text-slate-900">
                {currency} {total.toFixed(2)}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={localItems.length === 0}
            onClick={handleProceedToCheckout}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#F97316] to-[#FB923C] hover:from-[#EA580C] hover:to-[#F97316] text-sm font-extrabold text-white shadow-sm cursor-pointer disabled:opacity-50"
          >
            Proceed to Checkout →
          </button>
        </main>
      )}

      {/* STEP 2: CHOOSE PAYMENT METHOD + DYNAMIC PAYMENT ACCOUNT DETAILS */}
      {step === 'payment' && (
        <main className="max-w-xl mx-auto p-4 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            {stepperItems.map((s, idx) => (
              <React.Fragment key={s.key}>
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold ${
                      s.done
                        ? 'bg-emerald-500 text-white'
                        : s.active
                          ? 'bg-[#F97316] text-white'
                          : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {s.done ? <Check size={15} /> : idx + 1}
                  </div>
                  <span
                    className={`text-[11px] font-bold ${
                      s.active ? 'text-[#EA580C]' : 'text-slate-500'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {idx < stepperItems.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mb-4 ${
                      s.done ? 'bg-emerald-500' : 'bg-slate-200'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>

          <div>
            <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <CreditCard size={20} className="text-slate-700" />
              <span>Choose Payment Method</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Select your preferred payment method
            </p>
          </div>

          <div className="space-y-2.5">
            {PAYMENT_METHODS.map((pm) => {
              const Icon = pm.icon;
              const selected = selectedPaymentMethod === pm.id;
              return (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => {
                    setSelectedPaymentMethod(pm.id);
                    setRefError('');
                    setOrderError('');
                  }}
                  className={`w-full text-left rounded-2xl bg-white p-3.5 border transition flex items-center justify-between gap-3 cursor-pointer ${
                    selected
                      ? 'border-[#F97316] ring-1 ring-[#F97316]/40'
                      : 'border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 font-extrabold text-[10px] ${pm.badgeClass}`}
                    >
                      {pm.badgeLabel ? pm.badgeLabel : <Icon size={18} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-900 truncate">
                        {pm.title}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {pm.subtitle}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      selected
                        ? 'border-[#F97316] bg-[#F97316] text-white'
                        : 'border-slate-300'
                    }`}
                  >
                    {selected && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {selectedPaymentMethod &&
            selectedPaymentMethod !== 'cash_on_delivery' && (
              <div className="rounded-2xl bg-[#FFFDF9] border border-orange-200/90 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-900">
                    {PAYMENT_METHODS.find((m) => m.id === selectedPaymentMethod)
                      ?.title || 'Payment'}{' '}
                    Details
                  </span>
                  <span className="text-[11px] font-bold text-[#EA580C]">
                    {RESTAURANT_NAME}
                  </span>
                </div>

                <div className="space-y-2">
                  {accountsForSelectedMethod.map((acc) => {
                    const copyId = `${acc.method}-${acc.id}-${acc.provider}`;
                    return (
                      <div
                        key={copyId}
                        className="rounded-xl bg-white border border-slate-200/80 p-3 flex items-center justify-between gap-3"
                      >
                        <div className="text-xs space-y-0.5">
                          <p className="font-extrabold text-slate-900">
                            {acc.provider}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Account Name: {acc.account_name}
                          </p>
                          <p className="text-[11px] font-bold text-slate-800">
                            Account Number: {acc.account_number}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(copyId, acc.account_number)
                          }
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Copy size={12} />
                          <span>{copiedKey === copyId ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                <p className="text-[11px] text-slate-500">
                  After making the payment, please upload your receipt and enter
                  the transaction reference on the next step.
                </p>
              </div>
            )}

          {selectedPaymentMethod === 'cash_on_delivery' && (
            <div className="rounded-2xl bg-[#FFFDF9] border border-orange-200/90 p-4 space-y-1.5">
              <p className="text-xs font-extrabold text-slate-900">
                Cash on Delivery Instructions
              </p>
              <p className="text-xs text-slate-600">
                Please keep {currency} {total.toFixed(2)} ready in cash when
                your {RESTAURANT_NAME} order arrives at your delivery address.
              </p>
            </div>
          )}

          {orderError && (
            <p className="text-xs font-semibold text-rose-600">{orderError}</p>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setStep('cart')}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft size={14} />
              <span>Back</span>
            </button>

            <button
              type="button"
              disabled={!selectedPaymentMethod || placingOrder}
              onClick={handleContinueFromPayment}
              className="px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
            >
              {placingOrder
                ? 'Placing Order...'
                : selectedPaymentMethod === 'cash_on_delivery'
                  ? 'Confirm Order →'
                  : 'Continue to Receipt →'}
            </button>
          </div>
        </main>
      )}

      {/* STEP 3: UPLOAD PAYMENT PROOF (TRANSACTION REFERENCE REQUIRED) */}
      {step === 'proof' && (
        <main className="max-w-lg mx-auto p-4 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            {stepperItems.map((s, idx) => (
              <React.Fragment key={s.key}>
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold ${
                      s.done
                        ? 'bg-emerald-500 text-white'
                        : s.active
                          ? 'bg-[#F97316] text-white'
                          : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {s.done ? <Check size={15} /> : idx + 1}
                  </div>
                  <span
                    className={`text-[11px] font-bold ${
                      s.active ? 'text-[#EA580C]' : 'text-slate-500'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {idx < stepperItems.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mb-4 ${
                      s.done ? 'bg-emerald-500' : 'bg-slate-200'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="space-y-1">
            <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Upload size={20} className="text-[#F97316]" />
              <span>Upload Payment Proof</span>
            </h1>
            <p className="text-xs text-slate-500">
              Enter your transaction reference and upload a screenshot
            </p>
          </div>

          <label className="block rounded-2xl bg-white border-2 border-dashed border-orange-200 hover:border-[#F97316] p-6 text-center space-y-2.5 cursor-pointer transition">
            <div className="w-11 h-11 mx-auto rounded-full bg-orange-50 text-[#F97316] flex items-center justify-center">
              <Upload size={20} />
            </div>
            <p className="text-xs font-bold text-slate-700">
              {receiptFile
                ? `Selected: ${receiptFile.name}`
                : 'Drag & drop your receipt here'}
            </p>
            <p className="text-[11px] text-slate-400">or</p>
            <span className="inline-block px-4 py-1.5 rounded-lg bg-[#F97316] text-xs font-bold text-white">
              Choose File
            </span>
            <p className="text-[10px] text-slate-400">(JPG, PNG, PDF)</p>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Enter Transaction Reference <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <Hash
                size={15}
                className="text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              />
              <input
                type="text"
                required
                value={transactionRef}
                onChange={(e) => {
                  setTransactionRef(e.target.value);
                  if (e.target.value.trim()) {
                    setRefError('');
                  }
                }}
                placeholder="e.g. 1234567890"
                className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border text-xs text-slate-900 focus:outline-none ${
                  refError
                    ? 'border-rose-500 focus:border-rose-500'
                    : 'border-slate-200 focus:border-[#F97316]'
                }`}
              />
            </div>
            {refError && (
              <p className="text-[11px] font-semibold text-rose-600">
                {refError}
              </p>
            )}
            {orderError && (
              <p className="text-[11px] font-semibold text-rose-600">
                {orderError}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setRefError('');
                setOrderError('');
                setStep('payment');
              }}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft size={14} />
              <span>Back</span>
            </button>

            <button
              type="button"
              disabled={placingOrder || !hasTransactionRef}
              onClick={handleFinalizeOrder}
              className="px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-xs font-extrabold text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {placingOrder ? 'Submitting...' : 'Confirm Payment →'}
            </button>
          </div>
        </main>
      )}

      {/* STEP 4: PAYMENT SUCCESSFUL */}
      {step === 'success' && completedOrder && (
        <main className="max-w-lg mx-auto p-4 sm:p-6">
          <div className="rounded-3xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="h-44 w-full bg-slate-100">
              <img
                src={completedOrder.items?.[0]?.image || FALLBACK_IMG}
                alt="Order placed"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMG;
                }}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-sm">
                <CheckCircle2 size={26} />
              </div>

              <h1 className="text-2xl font-extrabold text-slate-900">
                Payment Successful!
              </h1>

              <p className="text-xs text-slate-500">
                Your payment has been verified successfully.
              </p>

              <div className="rounded-2xl bg-[#FAF8F5] border border-slate-200/70 p-3.5 text-xs space-y-1.5 text-left">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-semibold">
                    Order Number:
                  </span>
                  <span className="font-extrabold text-slate-900">
                    {completedOrder.orderNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-semibold">
                    Payment Method:
                  </span>
                  <span className="font-bold text-slate-800">
                    {completedOrder.paymentMethodLabel}
                  </span>
                </div>
                {completedOrder.transactionRef && (
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">
                      Transaction Ref:
                    </span>
                    <span className="font-bold text-slate-800">
                      {completedOrder.transactionRef}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500 font-semibold">
                    Total Amount:
                  </span>
                  <span className="font-extrabold text-slate-900">
                    {currency}{' '}
                    {Number(completedOrder.totalAmount || 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-semibold">
                    Order Time:
                  </span>
                  <span className="font-bold text-slate-800">
                    {formatReadableOrderTime(completedOrder.createdAt)}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep('confirmed')}
                  className="px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ListOrdered size={14} />
                  <span>Track Order</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/customer/menu')}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Home size={14} />
                  <span>Back to Home</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* STEP 5: PAYMENT CONFIRMED & LIVE ORDER TRACKING SUMMARY */}
      {step === 'confirmed' && completedOrder && (
        <main className="max-w-lg mx-auto p-4 sm:p-6 space-y-4">
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                <Check size={20} />
              </div>
              <div>
                <p className="text-sm font-extrabold text-emerald-950">
                  Payment Confirmed
                </p>
                <p className="text-xs text-emerald-700">
                  Your order is being prepared.
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-[11px] font-extrabold text-slate-800 shrink-0">
              Order {completedOrder.orderNumber}
            </span>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-4">
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Payment Successful', active: true },
                { label: 'Preparing Your Food', active: true },
                { label: 'On the Way', active: false },
                { label: 'Delivered', active: false },
              ].map((st, idx) => (
                <div key={st.label} className="space-y-1.5">
                  <div
                    className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center text-xs font-extrabold ${
                      st.active
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {idx === 0 ? <Check size={14} /> : idx + 1}
                  </div>
                  <p className="text-[10px] font-bold text-slate-700 leading-tight">
                    {st.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900">
              Order Summary
            </h2>

            <div className="space-y-2.5">
              {(completedOrder.items || []).map((it, i) => (
                <div
                  key={it.menu_item_id ?? i}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={it.image || FALLBACK_IMG}
                      alt={it.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMG;
                      }}
                      className="w-12 h-12 rounded-xl object-cover shrink-0 bg-slate-100"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-900 truncate">
                        {it.name}
                      </p>
                      <p className="text-[11px] text-slate-500">x{it.qty}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-900 shrink-0">
                    {currency}{' '}
                    {(Number(it.price || 0) * Number(it.qty || 1)).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-end justify-between gap-4">
              <div className="text-xs space-y-0.5">
                <p className="font-bold text-slate-700 flex items-center gap-1">
                  <MapPin size={13} className="text-[#F97316]" />
                  <span>Delivery Address</span>
                </p>
                <p className="text-slate-500">{completedOrder.deliveryAddress}</p>
              </div>

              <div className="text-right shrink-0">
                <p className="text-[11px] font-semibold text-slate-500">
                  Total Paid
                </p>
                <p className="text-base font-black text-emerald-600">
                  {currency}{' '}
                  {Number(completedOrder.totalAmount || 0).toFixed(2)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/customer/orders')}
              className="w-full py-3 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-xs font-extrabold text-white cursor-pointer"
            >
              View Order Details →
            </button>
          </div>
        </main>
      )}
    </div>
  );
}

export default Cart;