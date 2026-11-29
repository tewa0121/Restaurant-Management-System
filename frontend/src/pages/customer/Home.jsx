import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRight, 
  Heart, 
  Plus, 
  Minus, 
  Trash2, 
  ShoppingBag, 
  X,
  Truck, 
  ShieldCheck, 
  Headphones, 
  Award
} from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import menuService from '../../services/menuService';
import { resolveImageSrc } from '../../utils/menuImages';
import { PATHS } from '../../utils/paths';

export default function CustomerHome() {
  const navigate = useNavigate();
  const { cart, addToCart, removeFromCart, updateQuantity, subtotal, formatMoney } = useCart();

  // Drawer state
  const [isCartOpen, setIsCartOpen] = useState(false);

  const categories = [
    { id: 'breakfast', label: 'Breakfast', icon: '🥞' },
    { id: 'lunch', label: 'Lunch', icon: '🥗' },
    { id: 'dinner', label: 'Dinner', icon: '🍖' },
    { id: 'appetizers', label: 'Appetizers', icon: '🧆' },
    { id: 'drinks', label: 'Drinks', icon: '🍹' },
    { id: 'desserts', label: 'Desserts', icon: '🍰' },
    { id: 'salads', label: 'Salads', icon: '🥗' },
  ];

  // Popular dishes come from the real menu so every item added here has a valid server id.
  const [popularDishes, setPopularDishes] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await menuService.getMenuItems({ limit: 20 });
        const list = Array.isArray(res) ? res : res?.items || res?.data || [];
        const dishes = list
          .filter((item) => item.isAvailable !== false && item.available !== false)
          .slice(0, 5)
          .map((item, idx) => ({
            id: item.id,
            name: item.name,
            price: Number(item.price) || 0,
            image: resolveImageSrc(item, idx),
          }));
        if (!cancelled) setPopularDishes(dishes);
      } catch {
        if (!cancelled) setPopularDishes([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalItemsCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="p-6 space-y-8 max-w-[1700px] mx-auto relative font-sans text-gray-900 dark:text-white">
      
      {/* 1. TOP HEADER ACTION */}
      <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-gray-800">
        <div>
          <h1 className="text-xl font-extrabold">Welcome to RestoDelight</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">Order fresh & delicious food directly to your doorstep</p>
        </div>

        {/* 'MY CART' TOP TRIGGER */}
        <button
          onClick={() => setIsCartOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer shadow-xs"
        >
          <ShoppingBag size={16} />
          <span>My Cart</span>
          <span className="bg-white text-emerald-600 text-[10px] font-black px-2 py-0.5 rounded-full shadow-inner">
            {totalItemsCount}
          </span>
        </button>
      </div>

      {/* 2. FLOATING 'MY CART' BUTTON */}
      <button
        onClick={() => setIsCartOpen(true)}
        className="fixed right-6 bottom-6 z-40 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3.5 rounded-full shadow-2xl flex items-center gap-3 transition-all cursor-pointer group"
        title="Open My Cart"
      >
        <ShoppingBag size={20} />
        <span className="font-extrabold text-xs">My Cart</span>
        <span className="bg-white text-emerald-600 text-xs font-black px-2.5 py-0.5 rounded-full shadow-inner">
          {totalItemsCount}
        </span>
      </button>

      {/* 3. MAIN CONTENT FEED */}
      <div className="space-y-8">
        
        {/* Promo Banner */}
        <div className="relative bg-[#0D1813] text-white rounded-3xl p-8 overflow-hidden shadow-sm flex items-center min-h-[220px]">
          <div className="relative z-10 max-w-xs space-y-3">
            <h2 className="text-2xl sm:text-3xl font-black leading-tight">
              Delicious food, delivered <span className="text-emerald-400">to you</span>
            </h2>
            <p className="text-xs text-gray-300">Order your favorite meals from our wide range of tasty dishes.</p>
            <div className="flex items-center gap-3 pt-2">
              <button onClick={() => navigate(PATHS.menu)} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs">
                Order Now <ArrowRight size={14} />
              </button>
              <button className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer">
                View Offers
              </button>
            </div>
          </div>

          <img
            src="/assets/food-placeholders/food-banner-bowl.png"
            alt="Food Bowl Banner"
            className="absolute right-0 top-1/2 -translate-y-1/2 w-80 h-80 object-cover rounded-full opacity-95 hidden sm:block transform translate-x-8"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </div>

        {/* Categories */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">Categories</h3>
            <button type="button" onClick={() => navigate(PATHS.menu)} className="text-xs font-bold text-emerald-600 hover:underline cursor-pointer">View All</button>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-7 gap-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-3 text-center space-y-2 hover:shadow-xs transition-shadow cursor-pointer group"
              >
                <div className="w-12 h-12 mx-auto bg-amber-50/80 dark:bg-gray-800 rounded-2xl flex items-center justify-center text-xl group-hover:scale-105 transition-transform">
                  {cat.icon}
                </div>
                <span className="text-[11px] font-bold text-gray-700 dark:text-gray-300 block truncate">{cat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Dishes */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">Popular Dishes</h3>
            <button className="text-xs font-bold text-emerald-600 hover:underline cursor-pointer">View All</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {popularDishes.length === 0 && (
              <p className="col-span-full text-xs text-gray-400 py-6 text-center">The menu is loading or not available right now.</p>
            )}
            {popularDishes.map((dish) => (
              <div key={dish.id} className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-3.5 shadow-2xs space-y-3 relative group">
                <button className="absolute top-4 right-4 p-1.5 bg-white/80 dark:bg-gray-800/80 rounded-full text-gray-400 hover:text-rose-500 transition-colors z-10 cursor-pointer">
                  <Heart size={14} />
                </button>

                <img
                  src={dish.image}
                  alt={dish.name}
                  className="w-full h-32 object-cover rounded-xl bg-gray-50"
                  onError={(e) => { e.target.src = '/assets/food-placeholders/food-burger.png'; }}
                />

                <div>
                  <h4 className="font-bold text-xs text-gray-900 dark:text-white truncate">{dish.name}</h4>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="font-black text-sm text-gray-900 dark:text-white">{formatMoney(dish.price)}</span>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart({ id: dish.id, name: dish.name, price: Number(dish.price), image: dish.image });
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                  >
                    <span>Add</span> <Plus size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Value Proposition Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 rounded-xl"><Truck size={18} /></div>
            <div><h5 className="font-extrabold text-gray-900 dark:text-white">Fast Delivery</h5><p className="text-[10px] text-gray-400">Get your orders delivered fast</p></div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 rounded-xl"><ShieldCheck size={18} /></div>
            <div><h5 className="font-extrabold text-gray-900 dark:text-white">Secure Payment</h5><p className="text-[10px] text-gray-400">100% secure payment methods</p></div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 rounded-xl"><Headphones size={18} /></div>
            <div><h5 className="font-extrabold text-gray-900 dark:text-white">24/7 Support</h5><p className="text-[10px] text-gray-400">We're here to help you anytime</p></div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 rounded-xl"><Award size={18} /></div>
            <div><h5 className="font-extrabold text-gray-900 dark:text-white">Best Quality</h5><p className="text-[10px] text-gray-400">Fresh ingredients & hygienic cooking</p></div>
          </div>
        </div>

      </div>

      {/* 4. SLIDING 'MY CART' DRAWER */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setIsCartOpen(false)}
          ></div>

          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white dark:bg-[#0B1426] border-l border-gray-100 dark:border-gray-800 shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
              
              <div className="space-y-4">
                {/* Drawer Header */}
                <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
                  <h3 className="font-extrabold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                    <ShoppingBag size={18} className="text-emerald-600" /> MY CART
                    <span className="bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">{totalItemsCount} items</span>
                  </h3>
                  <button onClick={() => setIsCartOpen(false)} className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer">
                    <X size={18} />
                  </button>
                </div>

                {/* Items List */}
                <div className="space-y-3 max-h-48 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-800 pr-1">
                  {cart.length === 0 ? (
                    <p className="text-xs text-gray-400 py-6 text-center">Your cart is empty. Add food items to proceed!</p>
                  ) : (
                    cart.map((item) => (
                      <div key={item.id} className="pt-3 flex items-center gap-3">
                        <img src={item.image || '/assets/food-placeholders/food-burger.png'} alt={item.name} className="w-12 h-12 rounded-xl object-cover shrink-0 bg-gray-50" />
                        <div className="flex-1 min-w-0">
                          <h5 className="font-bold text-xs text-gray-900 dark:text-white truncate">{item.name}</h5>
                          <span className="font-black text-xs text-emerald-600 block">{formatMoney(item.price * item.qty)}</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-gray-800 p-1 rounded-xl">
                          <button onClick={() => updateQuantity(item.id, item.qty - 1)} className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300"><Minus size={10} /></button>
                          <span className="text-xs font-bold px-1">{item.qty}</span>
                          <button onClick={() => updateQuantity(item.id, item.qty + 1)} className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300"><Plus size={10} /></button>
                        </div>
                        <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-rose-500 cursor-pointer"><Trash2 size={14} /></button>
                      </div>
                    ))
                  )}
                </div>


              </div>

              {/* Bottom: subtotal + go to the real checkout (server calculates tax, delivery and promo) */}
              <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800 mt-4">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-sm font-black text-gray-900 dark:text-white">
                    <span>Subtotal</span>
                    <span className="text-emerald-600">{formatMoney(subtotal)}</span>
                  </div>
                  <p className="text-[10px] text-gray-400">Tax, delivery and promo codes are calculated at checkout.</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate(PATHS.checkout);
                  }}
                  disabled={cart.length === 0}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-200 dark:disabled:bg-gray-800 disabled:text-gray-400 text-white font-bold text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>Proceed to checkout</span>
                  <ArrowRight size={14} />
                </button>
              </div>

            </div>
          </div>
        </div>
      )}


    </div>
  );
}