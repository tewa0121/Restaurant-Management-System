// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { ArrowLeft, MapPin, CreditCard, Banknote } from 'lucide-react';
// import { useCart } from '../../context/CartContext';
// import { useAuth } from '../../context/AuthContext';
// import { http } from '../../services/http';
// // import CustomerAuthCard from '../../components/auth/CustomerAuthCard';

// export default function Checkout() {
//   const navigate = useNavigate();
//   const { cart, subtotal, totalAmount, clearCart } = useCart();
//   const { user, loading: authLoading } = useAuth();

//   const [orderType, setOrderType] = useState('takeaway'); // takeaway = pickup | delivery
//   const [paymentMethod, setPaymentMethod] = useState('card');
//   const [address, setAddress] = useState('');
//   const [phone, setPhone] = useState('');
//   const [busy, setBusy] = useState(false);
//   const [error, setError] = useState('');

//   const inputCls =
//     'w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-green-500';

//   const handlePlaceOrder = async () => {
//     if (orderType === 'delivery' && !address.trim()) {
//       setError('Please enter a delivery address.');
//       return;
//     }
//     setBusy(true);
//     setError('');
//     try {
//       const body = {
//         orderType,
//         items: cart.map((i) => ({ id: i.id, qty: i.qty })),
//         paymentMethod,
//       };
//       if (orderType === 'delivery') {
//         body.delivery = { address: address.trim(), phone: (phone || user?.phone || '').trim(), name: user?.name };
//       }
//       await http('/orders', { method: 'POST', body }); // saved in the database
//       clearCart();
//       navigate('/customer/orders');
//     } catch (err) {
//       setError(err.message || 'Could not place your order. Please try again.');
//     } finally {
//       setBusy(false);
//     }
//   };

//   if (!authLoading && !user) {
//     return (
//       <div className="max-w-[900px] mx-auto space-y-4 pb-10 px-4">
//         <h1 className="text-xl font-bold text-gray-900 dark:text-white">Checkout</h1>
//         <CustomerAuthCard heading="Log in to place your order" />
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-[900px] mx-auto space-y-6 pb-10 px-4">
//       <div className="flex items-center gap-4 mb-6">
//         <button
//           onClick={() => navigate('/customer/cart')}
//           className="p-2 bg-white dark:bg-gray-800 rounded-full shadow-sm border border-gray-200 dark:border-gray-700 hover:bg-gray-50 cursor-pointer"
//         >
//           <ArrowLeft size={18} className="text-gray-700 dark:text-gray-200" />
//         </button>
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Checkout</h1>
//           <p className="text-gray-500 text-sm">Complete your order</p>
//         </div>
//       </div>

//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         <div className="lg:col-span-2 space-y-6">
//           <div className="bg-white dark:bg-[#0B1426] p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
//             <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
//               <MapPin size={18} className="text-green-600" /> Order Type
//             </h3>
//             <div className="grid grid-cols-2 gap-3">
//               {[['takeaway', 'Pickup'], ['delivery', 'Delivery']].map(([value, text]) => (
//                 <button
//                   key={value}
//                   type="button"
//                   onClick={() => { setOrderType(value); setError(''); }}
//                   className={`p-3 rounded-xl border-2 text-sm font-bold cursor-pointer ${
//                     orderType === value
//                       ? 'border-green-500 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400'
//                       : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
//                   }`}
//                 >
//                   {text}
//                 </button>
//               ))}
//             </div>
//             {orderType === 'delivery' && (
//               <div className="space-y-3 mt-4">
//                 <textarea
//                   value={address}
//                   onChange={(e) => { setAddress(e.target.value); setError(''); }}
//                   placeholder="Full Address (Street, Building, City)"
//                   rows="2"
//                   className={`${inputCls} resize-none`}
//                 />
//                 <input
//                   type="text"
//                   value={phone}
//                   onChange={(e) => setPhone(e.target.value)}
//                   placeholder={user?.phone ? `Phone (default: ${user.phone})` : 'Phone Number'}
//                   className={inputCls}
//                 />
//               </div>
//             )}
//           </div>

//           <div className="bg-white dark:bg-[#0B1426] p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
//             <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Payment Method</h3>
//             <div className="grid grid-cols-2 gap-4">
//               {[['card', 'Card', CreditCard], ['cash', 'Cash', Banknote]].map(([value, text, Icon]) => (
//                 <button
//                   key={value}
//                   type="button"
//                   onClick={() => setPaymentMethod(value)}
//                   className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all cursor-pointer ${
//                     paymentMethod === value
//                       ? 'border-green-500 bg-green-50 dark:bg-green-950/30'
//                       : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
//                   }`}
//                 >
//                   <Icon size={22} className={paymentMethod === value ? 'text-green-600' : 'text-gray-400'} />
//                   <span className="text-sm font-bold text-gray-800 dark:text-gray-200">{text}</span>
//                 </button>
//               ))}
//             </div>
//           </div>
//         </div>

//         <div className="lg:col-span-1">
//           <div className="bg-white dark:bg-[#0B1426] p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm sticky top-6">
//             <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4 border-b border-gray-100 dark:border-gray-800 pb-4">
//               Your Order
//             </h3>
//             <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
//               {cart.map((item, index) => (
//                 <div key={`${item.id}-${index}`} className="flex justify-between text-sm">
//                   <span className="text-gray-600 dark:text-gray-300">{item.qty}x {item.name}</span>
//                   <span className="font-medium text-gray-900 dark:text-white">${(item.price * item.qty).toFixed(2)}</span>
//                 </div>
//               ))}
//             </div>

//             <div className="space-y-2 text-sm mb-4 border-t border-gray-100 dark:border-gray-800 pt-4">
//               <div className="flex justify-between text-gray-500">
//                 <span>Subtotal</span>
//                 <span className="text-gray-900 dark:text-white">${subtotal.toFixed(2)}</span>
//               </div>
//               <div className="flex justify-between text-gray-500 font-medium">
//                 <span>Estimated total</span>
//                 <span className="text-lg font-bold text-gray-900 dark:text-white">${totalAmount.toFixed(2)}</span>
//               </div>
//               <p className="text-[10px] text-gray-400">The final price is calculated by the restaurant when you place the order.</p>
//             </div>

//             {error && (
//               <p className="text-xs text-rose-500 bg-rose-50 dark:bg-rose-950/40 p-2 rounded-lg font-bold border border-rose-200 dark:border-rose-900 mb-3">
//                 {error}
//               </p>
//             )}

//             <button
//               onClick={handlePlaceOrder}
//               disabled={cart.length === 0 || busy}
//               className="w-full bg-green-600 text-white font-bold py-3.5 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 cursor-pointer"
//             >
//               {busy ? 'Placing order…' : 'Place Order'}
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }




// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { ArrowLeft, MapPin, CreditCard, Banknote, Wallet } from 'lucide-react';
// import { useCart } from '../../context/CartContext';
// import { useAuth } from '../../context/AuthContext';
// import { http } from '../../services/http';
// // import CustomerAuthCard from '../../components/auth/CustomerAuthCard';

// const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// // Keys match the payments table / payment_accounts table
// const PAY_METHODS = [
//   ['card', 'Card', CreditCard],
//   ['cash', 'Cash', Banknote],
//   ['telebirr', 'Telebirr', Wallet],
//   ['cbe_birr', 'CBE Birr', Wallet],
//   ['mobile_banking', 'Bank transfer', Banknote],
// ];
// const TRANSFER_METHODS = ['telebirr', 'cbe_birr', 'mobile_banking'];

// export default function Checkout() {
//   const navigate = useNavigate();
//   const { cart, subtotal, totalAmount, clearCart } = useCart();
//   const { user, loading: authLoading } = useAuth();

//   const [orderType, setOrderType] = useState('takeaway'); // takeaway = pickup | delivery
//   const [paymentMethod, setPaymentMethod] = useState('card');
//   const [address, setAddress] = useState('');
//   const [phone, setPhone] = useState('');
//   const [busy, setBusy] = useState(false);
//   const [error, setError] = useState('');

//   // Restaurant payment accounts + the customer's transaction reference
//   const [payAccounts, setPayAccounts] = useState([]);
//   const [copiedId, setCopiedId] = useState(null);
//   const [payRef, setPayRef] = useState('');

//   useEffect(() => {
//     fetch(`${API_BASE}/payment-accounts`)
//       .then((r) => r.json())
//       .then((r) => setPayAccounts(r.data || []))
//       .catch(() => setPayAccounts([]));
//   }, []);

//   const isTransfer = TRANSFER_METHODS.includes(paymentMethod);
//   const methodAccounts = payAccounts.filter((a) => a.method === paymentMethod);

//   const inputCls =
//     'w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-green-500';

//   const handlePlaceOrder = async () => {
//     if (orderType === 'delivery' && !address.trim()) {
//       setError('Please enter a delivery address.');
//       return;
//     }
//     if (isTransfer && !payRef.trim()) {
//       setError('Please enter the transaction reference from your payment confirmation.');
//       return;
//     }
//     setBusy(true);
//     setError('');
//     try {
//       const body = {
//         orderType,
//         items: cart.map((i) => ({ id: i.id, qty: i.qty })),
//         paymentMethod,
//       };
//       if (isTransfer) body.transactionReference = payRef.trim();
//       if (orderType === 'delivery') {
//         body.delivery = { address: address.trim(), phone: (phone || user?.phone || '').trim(), name: user?.name };
//       }
//       await http('/orders', { method: 'POST', body }); // saved in the database
//       clearCart();
//       navigate('/customer/orders');
//     } catch (err) {
//       setError(err.message || 'Could not place your order. Please try again.');
//     } finally {
//       setBusy(false);
//     }
//   };

//   if (!authLoading && !user) {
//     return (
//       <div className="max-w-[900px] mx-auto space-y-4 pb-10 px-4">
//         <h1 className="text-xl font-bold text-gray-900 dark:text-white">Checkout</h1>
//         <CustomerAuthCard heading="Log in to place your order" />
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-[900px] mx-auto space-y-6 pb-10 px-4">
//       <div className="flex items-center gap-4 mb-6">
//         <button
//           onClick={() => navigate('/customer/cart')}
//           className="p-2 bg-white dark:bg-gray-800 rounded-full shadow-sm border border-gray-200 dark:border-gray-700 hover:bg-gray-50 cursor-pointer"
//         >
//           <ArrowLeft size={18} className="text-gray-700 dark:text-gray-200" />
//         </button>
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Checkout</h1>
//           <p className="text-gray-500 text-sm">Complete your order</p>
//         </div>
//       </div>

//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         <div className="lg:col-span-2 space-y-6">
//           <div className="bg-white dark:bg-[#0B1426] p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
//             <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
//               <MapPin size={18} className="text-green-600" /> Order Type
//             </h3>
//             <div className="grid grid-cols-2 gap-3">
//               {[['takeaway', 'Pickup'], ['delivery', 'Delivery']].map(([value, text]) => (
//                 <button
//                   key={value}
//                   type="button"
//                   onClick={() => { setOrderType(value); setError(''); }}
//                   className={`p-3 rounded-xl border-2 text-sm font-bold cursor-pointer ${
//                     orderType === value
//                       ? 'border-green-500 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400'
//                       : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
//                   }`}
//                 >
//                   {text}
//                 </button>
//               ))}
//             </div>
//             {orderType === 'delivery' && (
//               <div className="space-y-3 mt-4">
//                 <textarea
//                   value={address}
//                   onChange={(e) => { setAddress(e.target.value); setError(''); }}
//                   placeholder="Full Address (Street, Building, City)"
//                   rows="2"
//                   className={`${inputCls} resize-none`}
//                 />
//                 <input
//                   type="text"
//                   value={phone}
//                   onChange={(e) => setPhone(e.target.value)}
//                   placeholder={user?.phone ? `Phone (default: ${user.phone})` : 'Phone Number'}
//                   className={inputCls}
//                 />
//               </div>
//             )}
//           </div>

//           <div className="bg-white dark:bg-[#0B1426] p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
//             <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Payment Method</h3>
//             <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
//               {PAY_METHODS.map(([value, text, Icon]) => (
//                 <button
//                   key={value}
//                   type="button"
//                   onClick={() => { setPaymentMethod(value); setPayRef(''); setError(''); }}
//                   className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all cursor-pointer ${
//                     paymentMethod === value
//                       ? 'border-green-500 bg-green-50 dark:bg-green-950/30'
//                       : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
//                   }`}
//                 >
//                   <Icon size={22} className={paymentMethod === value ? 'text-green-600' : 'text-gray-400'} />
//                   <span className="text-sm font-bold text-gray-800 dark:text-gray-200">{text}</span>
//                 </button>
//               ))}
//             </div>

//             {/* Restaurant account numbers for the selected method */}
//             {isTransfer && (
//               <div className="mt-5 space-y-4">
//                 {methodAccounts.length === 0 ? (
//                   <p className="text-xs text-gray-500">
//                     No account is set up for this method yet. Please choose another method or ask the restaurant.
//                   </p>
//                 ) : (
//                   <div className="border border-green-200 dark:border-gray-700 bg-green-50/50 dark:bg-gray-800/40 rounded-xl p-4 space-y-3">
//                     <p className="text-xs font-extrabold uppercase tracking-wider text-green-700 dark:text-green-400">
//                       Send payment to
//                     </p>
//                     {methodAccounts.map((a) => (
//                       <div key={a.id} className="flex items-center justify-between gap-3">
//                         <div className="min-w-0">
//                           <p className="font-bold text-sm text-gray-900 dark:text-white truncate">{a.provider}</p>
//                           <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{a.account_name}</p>
//                         </div>
//                         <div className="text-right shrink-0">
//                           <p className="font-extrabold text-sm text-gray-900 dark:text-white tracking-wide">
//                             {a.account_number}
//                           </p>
//                           <button
//                             type="button"
//                             onClick={() => {
//                               navigator.clipboard.writeText(a.account_number);
//                               setCopiedId(a.id);
//                               setTimeout(() => setCopiedId(null), 1500);
//                             }}
//                             className="text-xs font-bold text-green-600 hover:underline cursor-pointer"
//                           >
//                             {copiedId === a.id ? 'Copied' : 'Copy'}
//                           </button>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 )}

//                 <div>
//                   <label className="text-xs font-bold text-gray-600 dark:text-gray-300 block mb-1">
//                     Transaction reference (required)
//                   </label>
//                   <input
//                     type="text"
//                     value={payRef}
//                     onChange={(e) => { setPayRef(e.target.value); setError(''); }}
//                     placeholder="Transaction number from your confirmation SMS"
//                     className={inputCls}
//                   />
//                   <p className="text-[10px] text-gray-400 mt-1">
//                     Pay the estimated total to the account above first, then enter the reference you received.
//                   </p>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>

//         <div className="lg:col-span-1">
//           <div className="bg-white dark:bg-[#0B1426] p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm sticky top-6">
//             <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4 border-b border-gray-100 dark:border-gray-800 pb-4">
//               Your Order
//             </h3>
//             <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
//               {cart.map((item, index) => (
//                 <div key={`${item.id}-${index}`} className="flex justify-between text-sm">
//                   <span className="text-gray-600 dark:text-gray-300">{item.qty}x {item.name}</span>
//                   <span className="font-medium text-gray-900 dark:text-white">${(item.price * item.qty).toFixed(2)}</span>
//                 </div>
//               ))}
//             </div>

//             <div className="space-y-2 text-sm mb-4 border-t border-gray-100 dark:border-gray-800 pt-4">
//               <div className="flex justify-between text-gray-500">
//                 <span>Subtotal</span>
//                 <span className="text-gray-900 dark:text-white">${subtotal.toFixed(2)}</span>
//               </div>
//               <div className="flex justify-between text-gray-500 font-medium">
//                 <span>Estimated total</span>
//                 <span className="text-lg font-bold text-gray-900 dark:text-white">${totalAmount.toFixed(2)}</span>
//               </div>
//               <p className="text-[10px] text-gray-400">The final price is calculated by the restaurant when you place the order.</p>
//             </div>

//             {error && (
//               <p className="text-xs text-rose-500 bg-rose-50 dark:bg-rose-950/40 p-2 rounded-lg font-bold border border-rose-200 dark:border-rose-900 mb-3">
//                 {error}
//               </p>
//             )}

//             <button
//               onClick={handlePlaceOrder}
//               disabled={cart.length === 0 || busy}
//               className="w-full bg-green-600 text-white font-bold py-3.5 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 cursor-pointer"
//             >
//               {busy ? 'Placing order…' : 'Place Order'}
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }




import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Copy, Check, RotateCcw } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { http } from '../../services/http';

const TIMES_NEW_ROMAN = { fontFamily: '"Times New Roman", Times, serif' };

const PAYMENT_ACCOUNTS = {
  telebirr: { label: 'Telebirr', account: '09XXXXXXXX', holder: 'RestoDelight' },
  cbe: { label: 'CBE Birr', account: '09XXXXXXXX', holder: 'RestoDelight' },
  bank: { label: 'Commercial Bank of Ethiopia', account: '1000XXXXXXXX', holder: 'RestoDelight' },
  cash: { label: 'Pay on Pickup / Delivery', account: 'Cash at Counter / Rider', holder: 'RestoDelight' },
  card: { label: 'Card Terminal', account: 'POS / Online Card', holder: 'RestoDelight' },
};

export default function Checkout() {
  const navigate = useNavigate();
  const { items = [], clearCart } = useCart();

  const [orderType, setOrderType] = useState('pickup'); // 'pickup' | 'delivery'
  const [paymentMethod, setPaymentMethod] = useState('telebirr'); // 'card' | 'cash' | 'telebirr'
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  // Once confirmed/paid, lock checkout & hide re-order/resubmit actions
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const subtotal = useMemo(() => {
    if (confirmedOrder) return Number(confirmedOrder.subtotal || 0);
    return items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || item.quantity || 1), 0);
  }, [items, confirmedOrder]);

  const deliveryFee = useMemo(() => {
    if (confirmedOrder) return Number(confirmedOrder.deliveryFee || 0);
    return orderType === 'delivery' && subtotal > 0 ? 2.99 : 0;
  }, [orderType, subtotal, confirmedOrder]);

  const tax = useMemo(() => {
    if (confirmedOrder) return Number(confirmedOrder.tax || 0);
    return Number((subtotal * 0.08).toFixed(2));
  }, [subtotal, confirmedOrder]);

  const total = useMemo(() => {
    if (confirmedOrder) return Number(confirmedOrder.total || 0);
    return Number((subtotal + deliveryFee + tax).toFixed(2));
  }, [subtotal, deliveryFee, tax, confirmedOrder]);

  const activeAccount = useMemo(() => {
    if (paymentMethod === 'telebirr') return PAYMENT_ACCOUNTS.telebirr;
    if (paymentMethod === 'cash') return PAYMENT_ACCOUNTS.cash;
    if (paymentMethod === 'card') return PAYMENT_ACCOUNTS.card;
    return PAYMENT_ACCOUNTS.bank;
  }, [paymentMethod]);

  const handleCopy = (key, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1500);
  };

  const handleConfirmOrder = async () => {
    if (confirmedOrder || submitting || items.length === 0) return;
    setSubmitting(true);
    setError('');

    const payloadItems = items.map((i) => ({
      menuItemId: i.id || i.menuItemId,
      name: i.name,
      price: Number(i.price || 0),
      qty: Number(i.qty || i.quantity || 1),
    }));

    try {
      const res = await http('/orders', {
        method: 'POST',
        body: JSON.stringify({
          type: orderType,
          paymentMethod,
          items: payloadItems,
          subtotal,
          deliveryFee,
          tax,
          total,
        }),
      });

      const created = res?.data?.order || res?.data || {
        orderNumber: `ORD-${Date.now().toString().slice(-4)}`,
        status: 'confirmed',
        items: payloadItems,
        subtotal,
        deliveryFee,
        tax,
        total,
      };

      setConfirmedOrder({
        ...created,
        items: created.items || payloadItems,
        subtotal,
        deliveryFee,
        tax,
        total,
      });

      if (typeof clearCart === 'function') {
        clearCart();
      }
    } catch (err) {
      setError(err?.message || 'Unable to confirm order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // POST-CONFIRMATION VIEW: Only shows the confirmed order + button to go to orders/reorder page
  if (confirmedOrder) {
    const orderItems = confirmedOrder.items || [];
    return (
      <div
        style={TIMES_NEW_ROMAN}
        className="h-[calc(100vh-5rem)] max-h-[820px] overflow-hidden max-w-4xl mx-auto px-4 py-3 flex flex-col justify-center"
      >
        <div className="bg-[#0B1426] border border-emerald-500/40 rounded-2xl p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-emerald-400 shrink-0" size={28} />
              <div>
                <h1 className="text-xl font-bold text-white">Order Confirmed &amp; Paid</h1>
                <p className="text-xs text-slate-400">
                  Order #{confirmedOrder.orderNumber || confirmedOrder.id} • Status:{' '}
                  <span className="text-emerald-400 font-bold uppercase">
                    {confirmedOrder.status || 'CONFIRMED'}
                  </span>
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-400 block">Total Paid</span>
              <span className="text-xl font-bold text-emerald-400">${Number(total).toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
            {orderItems.map((item, idx) => (
              <div
                key={`${item.menuItemId || item.id || idx}`}
                className="flex items-center justify-between bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-2 text-sm"
              >
                <span className="text-slate-100 font-semibold truncate">
                  {item.qty || item.quantity || 1}x {item.name}
                </span>
                <span className="text-emerald-400 font-bold shrink-0 ml-2">
                  ${(Number(item.price || 0) * Number(item.qty || item.quantity || 1)).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-800">
            <span className="text-xs text-slate-400">
              Reordering is disabled here once confirmed. Visit your orders page to reorder anytime.
            </span>
            <button
              type="button"
              onClick={() => navigate('/customer/orders')}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold px-4 py-2 rounded-xl flex items-center gap-2 cursor-pointer transition"
            >
              <RotateCcw size={14} /> Go to My Orders / Reorder
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={TIMES_NEW_ROMAN}
      className="h-[calc(100vh-5rem)] max-h-[840px] overflow-hidden max-w-6xl mx-auto px-4 py-2.5 flex flex-col justify-between gap-3"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full bg-slate-800/90 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-200 cursor-pointer transition"
            aria-label="Back"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white leading-tight">Checkout</h1>
            <p className="text-xs text-slate-400">Complete your order in one view</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/customer/orders')}
          className="text-xs font-bold text-emerald-400 hover:underline cursor-pointer"
        >
          My Orders &amp; Reorder →
        </button>
      </div>

      {error && (
        <div className="bg-rose-950/60 border border-rose-700 text-rose-300 text-xs font-bold px-3 py-2 rounded-lg shrink-0">
          {error}
        </div>
      )}

      {/* Main Single-Viewport Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        {/* Left Column: Order Type + Payment Method + Account Details */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-3 min-h-0">
          {/* Order Type */}
          <div className="bg-[#0B1426] border border-slate-800 rounded-xl p-3.5">
            <h2 className="text-sm font-bold text-white mb-2.5">Order Type</h2>
            <div className="grid grid-cols-2 gap-3">
              {['pickup', 'delivery'].map((type) => {
                const active = orderType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setOrderType(type)}
                    className={`py-2.5 px-4 rounded-xl text-sm font-bold capitalize border cursor-pointer transition ${
                      active
                        ? 'bg-emerald-950/50 border-emerald-500 text-emerald-400'
                        : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-[#0B1426] border border-slate-800 rounded-xl p-3.5">
            <h2 className="text-sm font-bold text-white mb-2.5">Payment Method</h2>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'card', label: 'Card' },
                { id: 'cash', label: 'Cash' },
                { id: 'telebirr', label: 'Telebirr' },
              ].map((method) => {
                const active = paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setPaymentMethod(method.id)}
                    className={`py-2.5 px-3 rounded-xl text-sm font-bold border cursor-pointer transition ${
                      active
                        ? 'bg-emerald-950/50 border-emerald-500 text-emerald-400'
                        : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {method.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compact Payment Accounts Box */}
          <div className="bg-emerald-950/25 border border-emerald-800/50 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-300 uppercase tracking-wide">
                Payment Account Info
              </span>
              <span className="text-xs text-slate-400">{activeAccount.holder}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              {Object.entries(PAYMENT_ACCOUNTS)
                .filter(([k]) => ['telebirr', 'cbe', 'bank'].includes(k))
                .map(([key, acc]) => (
                  <div
                    key={key}
                    className="bg-slate-900/80 border border-slate-800 rounded-lg px-2.5 py-2 flex items-center justify-between gap-1.5"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-emerald-400 truncate">{acc.label}</p>
                      <p className="text-slate-200 font-semibold truncate">{acc.account}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(key, acc.account)}
                      className="text-emerald-400 hover:text-emerald-300 shrink-0 cursor-pointer"
                      title="Copy account"
                    >
                      {copiedKey === key ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Right Column: Your Order + Totals + Confirm Button */}
        <div className="lg:col-span-5 bg-[#0B1426] border border-slate-800 rounded-xl p-4 flex flex-col justify-between min-h-0">
          <div className="min-h-0 flex flex-col">
            <h2 className="text-base font-bold text-white border-b border-slate-800 pb-2 mb-2.5 shrink-0">
              Your Order
            </h2>

            <div className="space-y-2 overflow-y-auto pr-1 flex-1">
              {items.length === 0 ? (
                <p className="text-sm text-slate-400 py-6 text-center">Your cart is empty.</p>
              ) : (
                items.map((item, idx) => {
                  const qty = Number(item.qty || item.quantity || 1);
                  const lineTotal = Number(item.price || 0) * qty;
                  return (
                    <div
                      key={`${item.id || item.menuItemId || idx}`}
                      className="flex items-center justify-between text-sm py-1 border-b border-slate-800/60 last:border-b-0"
                    >
                      <span className="text-slate-200 truncate pr-2">
                        {qty}x {item.name}
                      </span>
                      <span className="text-white font-bold shrink-0">${lineTotal.toFixed(2)}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 space-y-1.5 text-sm shrink-0">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Delivery Fee</span>
              <span>${deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Tax</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-white pt-1.5 border-t border-slate-800">
              <span>Total</span>
              <span className="text-emerald-400">${total.toFixed(2)}</span>
            </div>

            <button
              type="button"
              disabled={submitting || items.length === 0}
              onClick={handleConfirmOrder}
              className="mt-2.5 w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-bold text-sm py-2.5 rounded-xl cursor-pointer transition"
            >
              {submitting ? 'Confirming Order...' : 'Confirm & Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}