import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Gift,
  Lock,
  Crown,
  Check,
  Copy,
  ShoppingCart,
  Clock,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const RESTAURANT_NAME = 'RestoDelight';
const VIP_REQUIRED_ORDERS = 10;
const VIP_DISCOUNT_CODE = 'VIP10PLUS';
const VIP_DISCOUNT_RATE = 0.1;

const HERO_IMG = '/assets/food-placeholders/food-burger.png';
const PIZZA_IMG = '/assets/food-placeholders/food-pizza.png';
const DRINK_IMG = '/assets/food-placeholders/food-drink.png';
const BURGER_IMG = '/assets/food-placeholders/food-burger.png';

const SAFE_FALLBACK_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="16" fill="#FFF7ED"/>
      <circle cx="60" cy="52" r="22" fill="#FDBA74"/>
      <rect x="34" y="78" width="52" height="10" rx="5" fill="#FB923C"/>
    </svg>`
  );

const EXCLUDED_STATUSES = new Set([
  'cancelled',
  'canceled',
  'failed',
  'rejected',
  'refunded',
  'void',
]);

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

function extractOrdersArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.orders)) return raw.orders;
  if (Array.isArray(raw?.rows)) return raw.rows;
  if (Array.isArray(raw?.results)) return raw.results;
  if (Array.isArray(raw?.items)) return raw.items;
  if (Array.isArray(raw?.data?.orders)) return raw.data.orders;
  if (Array.isArray(raw?.data?.rows)) return raw.data.rows;
  if (Array.isArray(raw?.data)) return raw.data;
  return [];
}

function isCountableOrder(order) {
  if (!order || typeof order !== 'object') return false;
  const status = String(
    order.status ?? order.order_status ?? order.orderStatus ?? ''
  )
    .toLowerCase()
    .trim();
  if (EXCLUDED_STATUSES.has(status)) return false;

  const payment = String(
    order.payment_status ?? order.paymentStatus ?? ''
  )
    .toLowerCase()
    .trim();
  if (['failed', 'refunded', 'cancelled', 'canceled'].includes(payment)) {
    return false;
  }
  return true;
}

export function OffersAndDeals() {
  const navigate = useNavigate();
  const { user: contextUser } = useAuth();
  const activeUser = contextUser || getSavedUser();

  const [completedOrders, setCompletedOrders] = useState(0);
  const [backendVipFlag, setBackendVipFlag] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [actionNotice, setActionNotice] = useState('');

  const loadOrderProgress = useCallback(async () => {
    setLoading(true);
    setError('');
    setBackendVipFlag(false);

    try {
      const token = getToken();
      const headers = {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
      };
      if (token) headers.Authorization = `Bearer ${token}`;

      const userId = activeUser?.id ?? activeUser?._id ?? activeUser?.userId ?? '';
      const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';

      // 1. Check VIP endpoint if present
      const vipRes = await fetch(`${API_BASE}/offers/vip${query}`, {
        headers,
        cache: 'no-store',
      });
      if (vipRes.ok) {
        const vipData = await vipRes.json().catch(() => ({}));
        const explicitVip = Boolean(
          vipData?.isVIP ??
            vipData?.is_vip ??
            vipData?.vipUnlocked ??
            vipData?.vip_unlocked ??
            vipData?.data?.isVIP ??
            vipData?.data?.is_vip
        );
        const vipCount =
          vipData?.completedOrders ??
          vipData?.completed_orders ??
          vipData?.totalOrders ??
          vipData?.total_orders ??
          vipData?.data?.completedOrders ??
          vipData?.data?.completed_orders;

        if (explicitVip) setBackendVipFlag(true);
        if (typeof vipCount === 'number' && !Number.isNaN(vipCount) && vipCount > 0) {
          setCompletedOrders(Math.floor(vipCount));
          return;
        }
      }

      // 2. Try candidate order endpoints until we get orders
      const endpoints = [
        `${API_BASE}/orders${query}`,
        `${API_BASE}/orders`,
        `${API_BASE}/orders/my${query}`,
        `${API_BASE}/customer/orders${query}`,
      ];

      let bestCount = 0;
      let anySucceeded = false;
      let lastStatus = 0;
      let lastMessage = '';

      for (const url of endpoints) {
        try {
          const res = await fetch(url, { headers, cache: 'no-store' });
          lastStatus = res.status;
          const payload = await res.json().catch(() => ({}));
          if (!res.ok) {
            lastMessage = payload?.message || `Status ${res.status}`;
            continue;
          }
          anySucceeded = true;

          const directCount =
            payload?.count ??
            payload?.total ??
            payload?.totalOrders ??
            payload?.total_orders ??
            payload?.data?.total;

          const list = extractOrdersArray(payload);
          const filteredCount = list.filter(isCountableOrder).length;
          const count =
            filteredCount > 0
              ? filteredCount
              : typeof directCount === 'number'
                ? directCount
                : list.length;

          if (count > bestCount) {
            bestCount = count;
          }
          if (bestCount >= VIP_REQUIRED_ORDERS) {
            break;
          }
        } catch {
          // try next endpoint
        }
      }

      if (!anySucceeded && bestCount === 0) {
        setError(lastMessage || `Unable to load orders (${lastStatus || 'network'}).`);
      }

      setCompletedOrders(Math.max(0, Math.floor(bestCount)));
    } catch {
      setError('Unable to connect to the server to load your orders.');
      setCompletedOrders(0);
    } finally {
      setLoading(false);
    }
  }, [activeUser?.id, activeUser?._id, activeUser?.userId]);

  useEffect(() => {
    loadOrderProgress();
  }, [loadOrderProgress]);

  const isVIP = completedOrders >= VIP_REQUIRED_ORDERS || backendVipFlag;
  const discountCode = isVIP ? VIP_DISCOUNT_CODE : null;
  const discountRate = isVIP ? VIP_DISCOUNT_RATE : 0;

  const remainingOrders = Math.max(0, VIP_REQUIRED_ORDERS - completedOrders);
  const progressPercent = isVIP
    ? 100
    : Math.min(100, Math.round((completedOrders / VIP_REQUIRED_ORDERS) * 100));

  const sampleDiscountedTotal = useMemo(() => {
    const base = 1000;
    return base * (1 - discountRate);
  }, [discountRate]);

  const handleCopyCode = async () => {
    if (!isVIP || !discountCode) {
      setActionNotice(
        `Locked: order at least ${VIP_REQUIRED_ORDERS} times to copy ${VIP_DISCOUNT_CODE}.`
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(discountCode);
      setCopied(true);
      setActionNotice(`Copied ${discountCode} — 10% VIP discount ready.`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setActionNotice(`VIP Code: ${discountCode}`);
    }
  };

  const handleStartVipOrder = () => {
    if (!isVIP) {
      setActionNotice(
        `Locked: complete ${remainingOrders} more ${
          remainingOrders === 1 ? 'order' : 'orders'
        } to start a VIP order.`
      );
      return;
    }

    navigate('/customer/menu', {
      state: {
        vipUnlocked: true,
        vipCode: VIP_DISCOUNT_CODE,
        vipDiscountRate: VIP_DISCOUNT_RATE,
      },
    });
  };

  return (
    <div className="min-h-full bg-[#F1F3F6] text-slate-900 p-4 sm:p-6 space-y-4">
      {/* Top Banner Card */}
      <div className="relative h-28 sm:h-32 rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-2xs flex items-center justify-between">
        <div className="relative z-10 px-5 sm:px-7 py-4">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#F97316]">
              {RESTAURANT_NAME}
            </span>
            {isVIP && (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black inline-flex items-center gap-1">
                <Crown size={11} />
                <span>VIP ACTIVE</span>
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 mt-0.5">
            Offers &amp; Deals
          </h1>
          <p className="text-xs text-slate-500">
            Enjoy amazing offers and exclusive deals with every order!
          </p>
        </div>

        <div className="relative h-full w-48 sm:w-80 shrink-0 overflow-hidden">
          <img
            src={HERO_IMG}
            alt="Offers and deals"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = SAFE_FALLBACK_IMG;
            }}
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-white via-white/75 to-transparent"
            aria-hidden="true"
          />
          <div className="hidden sm:flex items-center justify-end pr-5 absolute inset-0">
            <div className="w-11 h-11 rounded-full bg-white/95 border border-orange-200 text-[#F97316] font-black text-sm flex items-center justify-center shadow-xs">
              10%
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700 flex items-center justify-between gap-2">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadOrderProgress}
            className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* VIP Progress Card */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
              isVIP
                ? 'bg-amber-100 border border-amber-300 text-amber-700'
                : 'bg-slate-100 border border-slate-200 text-slate-600'
            }`}
          >
            {isVIP ? <Crown size={22} /> : <Lock size={22} />}
          </div>

          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-black text-slate-900">
              {isVIP ? 'VIP Membership Unlocked!' : 'Unlock Exclusive Rewards!'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Place at least {VIP_REQUIRED_ORDERS} orders to get VIP membership
              and enjoy special services, including a{' '}
              <span className="font-bold text-[#EA580C]">10% discount</span>{' '}
              on your orders.
            </p>
          </div>
        </div>

        <div className="w-full md:w-64 shrink-0 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700">Your Orders:</span>
            <span className="font-black text-slate-900">
              {loading ? (
                '...'
              ) : (
                <>
                  <span className="text-[#EA580C]">{completedOrders}</span> /{' '}
                  {VIP_REQUIRED_ORDERS}
                </>
              )}
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-slate-200/90 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isVIP ? 'bg-emerald-500' : 'bg-[#F97316]'
              }`}
              style={{ width: `${loading ? 0 : progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span
              className={
                isVIP
                  ? 'font-bold text-emerald-700'
                  : 'font-semibold text-slate-500'
              }
            >
              {loading
                ? 'Checking orders...'
                : isVIP
                  ? 'VIP benefits active (10% off)'
                  : `Order ${remainingOrders} more ${
                      remainingOrders === 1 ? 'time' : 'times'
                    } to unlock these amazing benefits!`}
            </span>
            <button
              type="button"
              onClick={loadOrderProgress}
              title="Refresh order count"
              className="text-slate-400 hover:text-slate-700 inline-flex items-center gap-0.5 cursor-pointer shrink-0"
            >
              <RefreshCw size={11} />
            </button>
          </div>
        </div>
      </div>

      {/* Main VIP Banner Card */}
      <div className="rounded-2xl overflow-hidden bg-gradient-to-r from-[#2A1448] via-[#4C1D95] to-[#7E22CE] text-white p-5 sm:p-6 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Left Badge */}
          <div className="lg:col-span-3 flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 p-1 shadow-md">
              <div className="w-full h-full rounded-full bg-[#24103E] flex flex-col items-center justify-center border border-amber-200/50">
                <Crown size={20} className="text-amber-300 mb-0.5" />
                <span className="text-xl font-black tracking-wider text-amber-300 leading-none">
                  VIP
                </span>
                <span className="text-[10px] font-bold text-amber-100 uppercase tracking-widest mt-0.5">
                  Member
                </span>
              </div>
            </div>
          </div>

          {/* Center Benefits */}
          <div className="lg:col-span-5 space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold text-amber-200">
              <Check size={12} />
              <span>Available for {VIP_REQUIRED_ORDERS}+ Orders</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black tracking-tight">
              Get Your VIP Benefits!
            </h3>

            <ul className="space-y-1.5 text-xs sm:text-sm font-semibold text-purple-100">
              <li className="flex items-center gap-2">
                <Check size={15} className="text-emerald-300 shrink-0" />
                <span>Exclusive VIP Services</span>
              </li>
              <li className="flex items-center gap-2">
                <Check size={15} className="text-emerald-300 shrink-0" />
                <span>10% Discount on All Orders</span>
              </li>
              <li className="flex items-center gap-2">
                <Check size={15} className="text-emerald-300 shrink-0" />
                <span>Special Offers &amp; More</span>
              </li>
            </ul>
          </div>

          {/* Right Code Ticket */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl bg-[#FEF3C7] text-slate-900 p-4 border-2 border-dashed border-amber-400/90 space-y-2.5 text-center shadow-sm">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-amber-900">
                {isVIP ? 'Your Exclusive VIP Code' : 'VIP Code (Locked)'}
              </p>

              <div className="flex items-center justify-center gap-2">
                <div className="px-4 py-2 rounded-xl bg-[#4C1D95] text-white font-black text-sm sm:text-base tracking-widest select-none">
                  {isVIP ? discountCode : '••••••••••'}
                </div>

                <button
                  type="button"
                  disabled={!isVIP}
                  onClick={handleCopyCode}
                  aria-disabled={!isVIP}
                  title={
                    isVIP
                      ? `Copy ${VIP_DISCOUNT_CODE}`
                      : `Locked until ${VIP_REQUIRED_ORDERS} orders`
                  }
                  className="p-2.5 rounded-xl bg-amber-200/90 hover:bg-amber-300 text-amber-950 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-amber-200/90"
                >
                  {isVIP && copied ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>

              <p className="text-[11px] text-amber-950/80 leading-snug">
                {isVIP
                  ? `Active: save 10% on orders (e.g. 1000 → ${sampleDiscountedTotal.toFixed(
                      0
                    )}).`
                  : `Locked (${completedOrders}/${VIP_REQUIRED_ORDERS}). Complete ${remainingOrders} more ${
                      remainingOrders === 1 ? 'order' : 'orders'
                    } to copy code & start VIP order.`}
              </p>

              <button
                type="button"
                disabled={!isVIP}
                onClick={handleStartVipOrder}
                aria-disabled={!isVIP}
                className="w-full py-2 px-3 rounded-xl bg-[#3B0764] hover:bg-[#581C87] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-[#3B0764]"
              >
                {isVIP ? <ShoppingCart size={13} /> : <Lock size={13} />}
                <span>
                  {isVIP
                    ? 'Start Ordering Now'
                    : `Locked (${completedOrders}/${VIP_REQUIRED_ORDERS} Orders)`}
                </span>
              </button>

              {actionNotice && (
                <p
                  className={`text-[11px] font-bold ${
                    isVIP ? 'text-emerald-800' : 'text-rose-700'
                  }`}
                >
                  {actionNotice}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Current Offers Section */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
            <Gift size={16} className="text-[#F97316]" />
            <span>Current Offers</span>
          </h3>

          <span className="text-xs font-bold text-[#EA580C] inline-flex items-center gap-1">
            <Clock size={13} />
            <span>Limited Time Only</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* Offer 1 */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 flex items-center gap-3.5 shadow-2xs">
            <img
              src={PIZZA_IMG}
              alt="Buy 1 Pizza Get 1 Free"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = SAFE_FALLBACK_IMG;
              }}
              className="w-16 h-16 rounded-xl object-cover shrink-0 bg-orange-50"
            />
            <div className="min-w-0 space-y-1">
              <span className="inline-block px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold">
                Special Offer
              </span>
              <p className="text-xs sm:text-sm font-black text-slate-900 leading-snug">
                Buy 1 Pizza Get 1 Free
              </p>
              <span className="inline-block px-2.5 py-0.5 rounded-full border border-emerald-200 bg-emerald-50/70 text-emerald-700 text-[10px] font-bold">
                Valid for all customers
              </span>
            </div>
          </div>

          {/* Offer 2 */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 flex items-center gap-3.5 shadow-2xs">
            <img
              src={DRINK_IMG}
              alt="Free Drink on Orders"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = SAFE_FALLBACK_IMG;
              }}
              className="w-16 h-16 rounded-xl object-cover shrink-0 bg-orange-50"
            />
            <div className="min-w-0 space-y-1">
              <span className="inline-block px-2 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-extrabold">
                Weekend Deal
              </span>
              <p className="text-xs sm:text-sm font-black text-slate-900 leading-snug">
                Free Drink on Qualifying Orders
              </p>
              <span className="inline-block px-2.5 py-0.5 rounded-full border border-emerald-200 bg-emerald-50/70 text-emerald-700 text-[10px] font-bold">
                Valid for all customers
              </span>
            </div>
          </div>

          {/* Offer 3 */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 flex items-center gap-3.5 shadow-2xs">
            <img
              src={BURGER_IMG}
              alt="10% Discount on Food Items"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = SAFE_FALLBACK_IMG;
              }}
              className="w-16 h-16 rounded-xl object-cover shrink-0 bg-orange-50"
            />
            <div className="min-w-0 space-y-1">
              <span className="inline-block px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-extrabold inline-flex items-center gap-0.5">
                <Sparkles size={10} />
                <span>VIP Perk</span>
              </span>
              <p className="text-xs sm:text-sm font-black text-slate-900 leading-snug">
                10% Discount on Food Items
              </p>
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${
                  isVIP
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-amber-200 bg-amber-50 text-amber-800'
                }`}
              >
                {isVIP ? 'Unlocked for your account' : 'Valid for 10+ Orders'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OffersAndDeals;