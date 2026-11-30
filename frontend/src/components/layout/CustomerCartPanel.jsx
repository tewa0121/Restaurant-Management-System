import React, { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, X, Minus, Plus, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { PATHS } from '../../utils/paths';

const FALLBACK_IMG = '/assets/food-placeholders/food-burger.png';

export function CustomerCartPanel({ isOpen, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const panelRef = useRef(null);

  const { cart, removeFromCart, updateQuantity, subtotal, formatMoney } = useCart();

  const qtyOf = (item) => Number(item.qty ?? item.quantity ?? 1) || 1;
  const totalItemsCount = cart ? cart.reduce((sum, item) => sum + qtyOf(item), 0) : 0;

  // Close when the customer navigates somewhere else.
  useEffect(() => {
    if (isOpen) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleOutside = (e) => {
      if (panelRef.current && panelRef.current.contains(e.target)) return;
      if (e.target.closest && e.target.closest('[data-cart-toggle]')) return;
      onClose();
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('pointerdown', handleOutside, true);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutside, true);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Ordering happens on the real checkout page, which creates the order through the API
  // and lets the server calculate tax, delivery and promo codes. This panel only edits the cart.
  const goTo = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <div className="fixed top-[66px] right-2 z-50 font-sans pointer-events-auto">
      <div
        ref={panelRef}
        role="dialog"
        aria-label="My cart"
        className="w-80 max-w-[calc(100vw-1rem)] bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl p-4 flex flex-col max-h-[85vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800 shrink-0">
          <h3 className="font-extrabold text-sm flex items-center gap-2 text-gray-900 dark:text-white">
            <ShoppingBag size={16} className="text-emerald-600 shrink-0" />
            <span>My cart</span>
            <span className="bg-emerald-600 text-white text-xs font-black px-2 py-0.5 rounded-full">
              {totalItemsCount}
            </span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-1 max-h-72 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800/60 mt-1">
          {cart.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">Your cart is empty.</p>
          ) : (
            cart.map((item) => {
              const qty = qtyOf(item);
              return (
                <div key={item.lineId || item.id} className="py-3 flex items-start gap-2.5 min-w-0">
                  <img
                    src={item.image || FALLBACK_IMG}
                    alt={item.name}
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith(FALLBACK_IMG)) e.currentTarget.src = FALLBACK_IMG;
                    }}
                    className="w-11 h-11 rounded-lg object-cover shrink-0 bg-gray-50"
                  />
                  <div className="flex-1 min-w-0">
                    <h5 className="font-bold text-sm text-gray-900 dark:text-white break-words leading-tight">
                      {item.name}
                    </h5>
                    {item.specialInstructions && (
                      <p className="text-xs text-gray-400 break-words">Note: {item.specialInstructions}</p>
                    )}
                    <span className="font-black text-sm text-emerald-600 block mt-0.5">
                      {formatMoney((Number(item.price) || 0) * qty)}
                    </span>

                    <div className="flex items-center justify-between mt-1.5">
                      <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.lineId || item.id, qty - 1)}
                          aria-label={`Decrease ${item.name}`}
                          className="p-1.5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white cursor-pointer"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-sm font-bold min-w-[1.25rem] text-center text-gray-900 dark:text-white">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.lineId || item.id, Math.min(99, qty + 1))}
                          aria-label={`Increase ${item.name}`}
                          className="p-1.5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white cursor-pointer"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.lineId || item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-gray-400 hover:text-rose-500 p-1.5 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-2 pt-3 border-t border-gray-100 dark:border-gray-800 shrink-0 space-y-2.5">
          <div className="flex justify-between text-sm font-black text-gray-900 dark:text-white">
            <span>Subtotal</span>
            <span className="text-emerald-600">{formatMoney(subtotal)}</span>
          </div>
          <p className="text-xs text-gray-400 leading-snug">Tax, delivery and promo codes are added at checkout.</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => goTo(PATHS.cart)}
              disabled={cart.length === 0}
              className="border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 text-gray-700 dark:text-gray-200 font-bold text-sm py-2.5 rounded-xl transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              View cart
            </button>
            <button
              type="button"
              onClick={() => goTo(PATHS.checkout)}
              disabled={cart.length === 0}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-200 dark:disabled:bg-gray-800 disabled:text-gray-400 text-white font-bold text-sm py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Checkout</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CustomerCartPanel;