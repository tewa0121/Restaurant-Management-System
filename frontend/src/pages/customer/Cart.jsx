import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Minus, Plus, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { PATHS } from '../../utils/paths';

const FALLBACK_IMG = '/assets/food-placeholders/food-burger.png';

export default function Cart() {
  const { cartItems, updateQuantity, removeFromCart, clearCart, totals, formatMoney } = useCart();
  const navigate = useNavigate();

  const qtyOf = (item) => Number(item.qty ?? item.quantity ?? 1) || 1;

  const handleClear = () => {
    if (window.confirm('Remove all items from your cart?')) clearCart();
  };

  return (
    <div className="space-y-5 pb-8 max-w-3xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Your Cart</h1>
          <p className="text-sm text-gray-500">Review your items before checkout</p>
        </div>
        {cartItems.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="text-sm font-semibold text-red-500 hover:underline cursor-pointer"
          >
            Clear cart
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 text-gray-400 space-y-3">
          <ShoppingCart size={40} className="mx-auto opacity-30" />
          <p className="text-sm font-semibold">Your cart is empty</p>
          <button
            type="button"
            onClick={() => navigate(PATHS.menu)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-4 py-2 rounded-xl cursor-pointer"
          >
            Browse menu
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
          <div className="divide-y divide-gray-100">
            {cartItems.map((item) => {
              const qty = qtyOf(item);
              return (
                <div key={item.lineId} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image || item.image_url || FALLBACK_IMG}
                      alt={item.name}
                      onError={(e) => {
                        if (!e.currentTarget.src.endsWith(FALLBACK_IMG)) e.currentTarget.src = FALLBACK_IMG;
                      }}
                      className="w-14 h-14 rounded-xl object-cover bg-gray-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-gray-900 truncate">{item.name}</h4>
                      <p className="text-sm text-gray-500">{formatMoney(item.price)}</p>
                      {item.specialInstructions && (
                        <p className="text-xs text-gray-400 truncate">Note: {item.specialInstructions}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center bg-gray-100 rounded-lg px-1.5 py-1">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => updateQuantity(item.lineId, qty - 1)}
                        className="p-1 cursor-pointer"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-2 text-sm font-bold min-w-[1.5rem] text-center">{qty}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => updateQuantity(item.lineId, Math.min(99, qty + 1))}
                        className="p-1 cursor-pointer"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <span className="font-extrabold text-sm w-24 text-right">
                      {formatMoney(Number(item.price) * qty)}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeFromCart(item.lineId)}
                      className="text-gray-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span>
              <span>{formatMoney(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Tax ({totals.taxRate}%)</span>
              <span>{formatMoney(totals.tax)}</span>
            </div>
            <p className="text-xs text-gray-400">
              Delivery fee and promo codes are calculated at checkout.
            </p>
            <div className="flex justify-between font-extrabold text-base text-gray-900 pt-2 border-t">
              <span>Estimated total</span>
              <span>{formatMoney(totals.total)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(PATHS.checkout)}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            Proceed to checkout <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}