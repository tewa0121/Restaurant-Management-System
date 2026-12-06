// import React, { useState, useEffect, useCallback } from 'react';
// import { useNavigate, useOutletContext } from 'react-router-dom';
// import {
//   User,
//   Mail,
//   Phone,
//   MapPin,
//   Calendar,
//   CheckCircle2,
//   SquarePen,
//   ShoppingCart,
//   Heart,
//   Settings,
//   Headphones,
//   BarChart3,
//   Star,
//   Wallet,
//   Home,
//   Building2,
//   Trash2,
//   Sparkles,
//   Gift,
//   Camera,
//   X,
//   Plus,
//   Check,
// } from 'lucide-react';
// import { useAuth } from '../../context/AuthContext';

// const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
// const SERVER_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
// const CURRENCY = 'ETB';

// const DEFAULT_AVATAR =
//   'data:image/svg+xml;utf8,' +
//   encodeURIComponent(
//     `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
//       <rect width="160" height="160" rx="80" fill="#FFEDD5"/>
//       <circle cx="80" cy="62" r="26" fill="#FDBA74"/>
//       <path d="M32 138c8-24 28-36 48-36s40 12 48 36" fill="#F97316"/>
//     </svg>`
//   );

// const DEFAULT_ADDRESSES = [
//   {
//     id: 'addr-1',
//     label: 'Bole, Addis Ababa, Ethiopia',
//     type: 'home',
//     isDefault: true,
//   },
//   {
//     id: 'addr-2',
//     label: 'Piassa, Addis Ababa, Ethiopia',
//     type: 'work',
//     isDefault: false,
//   },
// ];

// const DEFAULT_PREFERENCES = [
//   {
//     key: 'pizza',
//     label: 'Pizza',
//     image:
//       'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=240&q=75',
//   },
//   {
//     key: 'burger',
//     label: 'Burger',
//     image:
//       'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=240&q=75',
//   },
//   {
//     key: 'pasta',
//     label: 'Pasta',
//     image:
//       'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=240&q=75',
//   },
//   {
//     key: 'salad',
//     label: 'Salad',
//     image:
//       'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=240&q=75',
//   },
// ];

// const DEFAULT_STATS = {
//   totalOrders: 12,
//   averageRating: 4.8,
//   favoriteItems: 8,
//   totalSpent: 2750.0,
// };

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

// function readStorage(key, fallback) {
//   try {
//     const raw = localStorage.getItem(key);
//     if (raw === null || raw === undefined) return fallback;
//     return JSON.parse(raw);
//   } catch {
//     return fallback;
//   }
// }

// function writeStorage(key, value) {
//   try {
//     localStorage.setItem(key, JSON.stringify(value));
//   } catch {
//     // Ignore storage quota errors
//   }
// }

// function resolveMediaUrl(rawUrl) {
//   if (!rawUrl || typeof rawUrl !== 'string') return '';
//   const trimmed = rawUrl.trim();
//   if (!trimmed) return '';
//   if (
//     trimmed.startsWith('http://') ||
//     trimmed.startsWith('https://') ||
//     trimmed.startsWith('data:') ||
//     trimmed.startsWith('blob:')
//   ) {
//     return trimmed;
//   }
//   if (trimmed.startsWith('/assets/')) return trimmed;
//   if (trimmed.startsWith('/')) return `${SERVER_ORIGIN}${trimmed}`;
//   return `${SERVER_ORIGIN}/${trimmed}`;
// }

// function formatMemberSince(rawDate) {
//   if (!rawDate) return 'Nov 2026';
//   const d = new Date(rawDate);
//   if (Number.isNaN(d.getTime())) return String(rawDate);
//   return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
// }

// async function saveProfileToBackend(payload) {
//   const token = getToken();
//   const headers = { 'Content-Type': 'application/json' };
//   if (token) headers.Authorization = `Bearer ${token}`;

//   const endpoints = [
//     { path: '/auth/profile', method: 'PUT' },
//     { path: '/users/profile', method: 'PUT' },
//     { path: '/auth/profile', method: 'PATCH' },
//     { path: '/customers/profile', method: 'PUT' },
//   ];

//   let lastError = 'Profile route not found on server';

//   for (const ep of endpoints) {
//     try {
//       const res = await fetch(`${API_BASE}${ep.path}`, {
//         method: ep.method,
//         headers,
//         body: JSON.stringify(payload),
//       });

//       if (res.status === 404 || res.status === 405) {
//         lastError = `${ep.method} ${ep.path} returned ${res.status}`;
//         continue;
//       }

//       const data = await res.json().catch(() => ({}));
//       if (!res.ok) {
//         return {
//           ok: false,
//           message: data?.message || data?.error || `Save failed (${res.status})`,
//           data,
//         };
//       }

//       return { ok: true, data };
//     } catch (err) {
//       lastError = err?.message || 'Network error while saving profile';
//     }
//   }

//   return { ok: false, message: lastError };
// }

// export default function Profile() {
//   const navigate = useNavigate();
//   const outletContext = useOutletContext() || {};
//   const authCtx = useAuth() || {};

//   const savedUser = getSavedUser();
//   const baseUser = savedUser || authCtx.user || {};
//   const userId = baseUser?.id ?? baseUser?._id ?? '';
//   const userKey = String(userId || baseUser?.email || 'default');

//   const keys = {
//     profile: `tastybite_v2_profile_${userKey}`,
//     addresses: `tastybite_v2_addresses_${userKey}`,
//     preferences: `tastybite_v2_preferences_${userKey}`,
//     stats: `tastybite_v2_stats_${userKey}`,
//   };

//   const [profile, setProfile] = useState(() => {
//     const stored = readStorage(keys.profile, null);
//     if (stored && typeof stored === 'object') {
//       return {
//         name:
//           stored.name ?? baseUser?.name ?? baseUser?.full_name ?? 'Temesgen Worku',
//         email: stored.email ?? baseUser?.email ?? 'temesgen.worku@gmail.com',
//         phone: stored.phone ?? baseUser?.phone ?? '+251 912 345 678',
//         location:
//           stored.location ??
//           baseUser?.location ??
//           baseUser?.city ??
//           'Addis Ababa, Ethiopia',
//         memberSince:
//           stored.memberSince ??
//           formatMemberSince(baseUser?.created_at || baseUser?.createdAt),
//         avatar:
//           stored.avatar ||
//           resolveMediaUrl(baseUser?.avatar || baseUser?.image || '') ||
//           DEFAULT_AVATAR,
//         verified: stored.verified ?? baseUser?.is_verified !== false,
//         active: stored.active ?? true,
//       };
//     }

//     const initial = {
//       name: baseUser?.name || baseUser?.full_name || 'Temesgen Worku',
//       email: baseUser?.email || 'temesgen.worku@gmail.com',
//       phone: baseUser?.phone || '+251 912 345 678',
//       location: baseUser?.location || baseUser?.city || 'Addis Ababa, Ethiopia',
//       memberSince: formatMemberSince(baseUser?.created_at || baseUser?.createdAt),
//       avatar:
//         resolveMediaUrl(baseUser?.avatar || baseUser?.image || '') ||
//         DEFAULT_AVATAR,
//       verified: baseUser?.is_verified !== false,
//       active: true,
//     };
//     writeStorage(keys.profile, initial);
//     return initial;
//   });

//   const [addresses, setAddresses] = useState(() => {
//     const stored = readStorage(keys.addresses, null);
//     if (Array.isArray(stored)) return stored;
//     writeStorage(keys.addresses, DEFAULT_ADDRESSES);
//     return DEFAULT_ADDRESSES;
//   });

//   const [preferences, setPreferences] = useState(() => {
//     const stored = readStorage(keys.preferences, null);
//     if (Array.isArray(stored) && stored.length > 0) return stored;
//     writeStorage(keys.preferences, DEFAULT_PREFERENCES);
//     return DEFAULT_PREFERENCES;
//   });

//   const [stats, setStats] = useState(() => {
//     const stored = readStorage(keys.stats, null);
//     if (stored && typeof stored === 'object') {
//       return { ...DEFAULT_STATS, ...stored };
//     }
//     writeStorage(keys.stats, DEFAULT_STATS);
//     return DEFAULT_STATS;
//   });

//   const [isEditModalOpen, setIsEditModalOpen] = useState(false);
//   const [editForm, setEditForm] = useState({
//     name: profile.name,
//     email: profile.email,
//     phone: profile.phone,
//     location: profile.location,
//   });
//   const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
//   const [newAddressLabel, setNewAddressLabel] = useState('');
//   const [newAddressType, setNewAddressType] = useState('home');
//   const [saving, setSaving] = useState(false);
//   const [banner, setBanner] = useState(null);

//   const syncRemoteCounts = useCallback(async () => {
//     try {
//       const token = getToken();
//       const headers = {
//         'Content-Type': 'application/json',
//         'Cache-Control': 'no-cache',
//       };
//       if (token) headers.Authorization = `Bearer ${token}`;

//       const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
//       const [favRes, ordersRes] = await Promise.all([
//         fetch(`${API_BASE}/favorites${query}`, {
//           headers,
//           cache: 'no-store',
//         }).catch(() => null),
//         fetch(`${API_BASE}/orders${query}`, {
//           headers,
//           cache: 'no-store',
//         }).catch(() => null),
//       ]);

//       if (favRes && favRes.ok) {
//         const fData = await favRes.json().catch(() => ({}));
//         const favList = Array.isArray(fData)
//           ? fData
//           : Array.isArray(fData?.favorites)
//             ? fData.favorites
//             : Array.isArray(fData?.data?.favorites)
//               ? fData.data.favorites
//               : Array.isArray(fData?.data)
//                 ? fData.data
//                 : null;
//         if (favList) {
//           setStats((prev) => {
//             const next = { ...prev, favoriteItems: favList.length };
//             writeStorage(keys.stats, next);
//             return next;
//           });
//         }
//       }

//       if (ordersRes && ordersRes.ok) {
//         const oData = await ordersRes.json().catch(() => ({}));
//         const ordList = Array.isArray(oData)
//           ? oData
//           : Array.isArray(oData?.orders)
//             ? oData.orders
//             : Array.isArray(oData?.data?.orders)
//               ? oData.data.orders
//               : Array.isArray(oData?.data)
//                 ? oData.data
//                 : null;
//         if (ordList && ordList.length > 0) {
//           const spentSum = ordList.reduce((acc, ord) => {
//             const val = Number(
//               ord?.total_amount ?? ord?.totalAmount ?? ord?.total ?? 0
//             );
//             return acc + (Number.isFinite(val) ? val : 0);
//           }, 0);
//           setStats((prev) => {
//             const next = {
//               ...prev,
//               totalOrders: ordList.length,
//               totalSpent: spentSum > 0 ? spentSum : prev.totalSpent,
//             };
//             writeStorage(keys.stats, next);
//             return next;
//           });
//         }
//       }
//     } catch {
//       // Preserve saved state on network error
//     }
//   }, [userId, keys.stats]);

//   useEffect(() => {
//     syncRemoteCounts();
//   }, [syncRemoteCounts]);

//   const openEditModal = () => {
//     setEditForm({
//       name: profile.name,
//       email: profile.email,
//       phone: profile.phone,
//       location: profile.location,
//     });
//     setIsEditModalOpen(true);
//   };

//   const handleSaveProfile = async (e) => {
//     e.preventDefault();
//     setSaving(true);
//     setBanner(null);

//     try {
//       const updated = {
//         ...profile,
//         name: editForm.name.trim() || profile.name,
//         email: editForm.email.trim() || profile.email,
//         phone: editForm.phone.trim() || profile.phone,
//         location: editForm.location.trim() || profile.location,
//       };

//       setProfile(updated);
//       writeStorage(keys.profile, updated);

//       const mergedUser = {
//         ...baseUser,
//         name: updated.name,
//         full_name: updated.name,
//         email: updated.email,
//         phone: updated.phone,
//         location: updated.location,
//       };
//       localStorage.setItem('user', JSON.stringify(mergedUser));
//       if (typeof authCtx.setUser === 'function') {
//         authCtx.setUser(mergedUser);
//       }

//       const result = await saveProfileToBackend({
//         userId: userId || undefined,
//         id: userId || undefined,
//         name: updated.name,
//         full_name: updated.name,
//         email: updated.email,
//         phone: updated.phone,
//         location: updated.location,
//         address: updated.location,
//         addresses,
//       });

//       if (result.ok) {
//         const returnedUser =
//           result.data?.user || result.data?.customer || result.data?.data;
//         if (returnedUser && typeof returnedUser === 'object') {
//           const reconciled = {
//             ...updated,
//             name: returnedUser.name || returnedUser.full_name || updated.name,
//             email: returnedUser.email || updated.email,
//             phone: returnedUser.phone || returnedUser.phone_number || updated.phone,
//             location:
//               returnedUser.location ||
//               returnedUser.address ||
//               returnedUser.city ||
//               updated.location,
//           };
//           setProfile(reconciled);
//           writeStorage(keys.profile, reconciled);
//         }
//         setBanner({
//           type: 'success',
//           text: 'Profile saved to database.',
//         });
//       } else {
//         setBanner({
//           type: 'warning',
//           text: `Saved locally, but database did not update: ${result.message}`,
//         });
//       }

//       setIsEditModalOpen(false);
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleAvatarUpload = async (e) => {
//     const file = e.target.files?.[0];
//     if (!file) return;
//     const reader = new FileReader();
//     reader.onload = async () => {
//       if (typeof reader.result === 'string') {
//         const nextProfile = { ...profile, avatar: reader.result };
//         setProfile(nextProfile);
//         writeStorage(keys.profile, nextProfile);

//         const mergedUser = { ...baseUser, avatar: reader.result };
//         localStorage.setItem('user', JSON.stringify(mergedUser));
//         if (typeof authCtx.setUser === 'function') {
//           authCtx.setUser(mergedUser);
//         }

//         await saveProfileToBackend({
//           userId: userId || undefined,
//           avatar: reader.result,
//         });
//       }
//     };
//     reader.readAsDataURL(file);
//   };

//   const handleSetDefaultAddress = async (id) => {
//     const next = addresses.map((a) => ({
//       ...a,
//       isDefault: a.id === id,
//     }));
//     setAddresses(next);
//     writeStorage(keys.addresses, next);
//     await saveProfileToBackend({
//       userId: userId || undefined,
//       addresses: next,
//     });
//   };

//   const handleDeleteAddress = async (id) => {
//     const remaining = addresses.filter((a) => a.id !== id);
//     if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
//       remaining[0] = { ...remaining[0], isDefault: true };
//     }
//     setAddresses(remaining);
//     writeStorage(keys.addresses, remaining);
//     await saveProfileToBackend({
//       userId: userId || undefined,
//       addresses: remaining,
//     });
//   };

//   const handleAddAddress = async (e) => {
//     e.preventDefault();
//     const label = newAddressLabel.trim();
//     if (!label) return;
//     const next = [
//       ...addresses,
//       {
//         id: `addr-${Date.now()}`,
//         label,
//         type: newAddressType,
//         isDefault: addresses.length === 0,
//       },
//     ];
//     setAddresses(next);
//     writeStorage(keys.addresses, next);
//     setNewAddressLabel('');
//     setIsAddressModalOpen(false);
//     await saveProfileToBackend({
//       userId: userId || undefined,
//       addresses: next,
//     });
//   };

//   const handleCyclePreferences = () => {
//     if (preferences.length <= 1) return;
//     const next = [...preferences.slice(1), preferences[0]];
//     setPreferences(next);
//     writeStorage(keys.preferences, next);
//   };

//   return (
//     <div className="min-h-full bg-[#FFFDF9] text-slate-900 p-4 sm:p-6 space-y-5 font-sans">
//       {/* Status Banner */}
//       {banner && (
//         <div
//           role="status"
//           className={`rounded-2xl px-4 py-3 text-xs font-bold flex items-center justify-between gap-3 border ${
//             banner.type === 'success'
//               ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
//               : 'bg-amber-50 text-amber-800 border-amber-200'
//           }`}
//         >
//           <span>{banner.text}</span>
//           <button
//             type="button"
//             onClick={() => setBanner(null)}
//             className="text-current opacity-70 hover:opacity-100 cursor-pointer"
//           >
//             <X size={14} />
//           </button>
//         </div>
//       )}

//       {/* Top Page Title Banner */}
//       <div className="rounded-3xl bg-gradient-to-r from-[#FFF7ED] via-[#FFFBF5] to-[#FFEDD5]/70 border border-orange-100 px-5 py-4 flex items-center justify-between gap-4 relative overflow-hidden">
//         <div className="flex items-center gap-3.5 z-10">
//           <div className="w-12 h-12 rounded-2xl bg-white border border-orange-200/80 text-[#F97316] flex items-center justify-center shadow-2xs shrink-0">
//             <User size={22} />
//           </div>
//           <div>
//             <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 leading-tight">
//               My Profile
//             </h1>
//             <p className="text-xs sm:text-sm text-slate-500">
//               Manage your account information and preferences.
//             </p>
//           </div>
//         </div>

//         <div className="hidden sm:flex w-16 h-16 rounded-full bg-orange-100/80 border border-orange-200/70 items-center justify-center text-[#F97316] shrink-0">
//           <Sparkles size={26} />
//         </div>
//       </div>

//       {/* Main Two-Column Profile Grid */}
//       <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
//         {/* Left Column: Identity Card + Quick Actions */}
//         <div className="lg:col-span-4 space-y-5">
//           {/* Identity Card */}
//           <div className="rounded-3xl bg-white border border-orange-100 p-6 shadow-2xs flex flex-col items-center text-center space-y-4">
//             <div className="relative">
//               <div className="w-28 h-28 rounded-full p-1 bg-gradient-to-tr from-[#F97316] to-amber-300 shadow-sm">
//                 <img
//                   src={profile.avatar || DEFAULT_AVATAR}
//                   alt={profile.name}
//                   onError={(e) => {
//                     e.currentTarget.onerror = null;
//                     e.currentTarget.src = DEFAULT_AVATAR;
//                   }}
//                   className="w-full h-full rounded-full object-cover bg-white"
//                 />
//               </div>

//               <label
//                 title="Change photo"
//                 className="w-8 h-8 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white border-2 border-white flex items-center justify-center absolute bottom-0.5 right-0.5 cursor-pointer shadow-xs transition"
//               >
//                 <Camera size={14} />
//                 <input
//                   type="file"
//                   accept="image/*"
//                   onChange={handleAvatarUpload}
//                   className="hidden"
//                 />
//               </label>
//             </div>

//             <div className="space-y-1.5">
//               <h2 className="text-lg font-black text-slate-900">
//                 {profile.name}
//               </h2>
//               <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
//                 <Mail size={13} className="text-slate-400 shrink-0" />
//                 <span className="truncate">{profile.email}</span>
//               </div>

//               {profile.verified && (
//                 <div className="pt-1">
//                   <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-bold">
//                     <CheckCircle2 size={12} className="text-emerald-600" />
//                     <span>Verified Account</span>
//                   </span>
//                 </div>
//               )}
//             </div>

//             <div className="w-full border-t border-slate-100 pt-3.5 space-y-2.5 text-left text-xs text-slate-600">
//               <div className="flex items-center gap-2.5">
//                 <Phone size={14} className="text-slate-400 shrink-0" />
//                 <span className="font-medium text-slate-700">
//                   {profile.phone}
//                 </span>
//               </div>
//               <div className="flex items-center gap-2.5">
//                 <MapPin size={14} className="text-slate-400 shrink-0" />
//                 <span className="font-medium text-slate-700">
//                   {profile.location}
//                 </span>
//               </div>
//               <div className="flex items-center gap-2.5">
//                 <Calendar size={14} className="text-slate-400 shrink-0" />
//                 <span className="font-medium text-slate-700">
//                   Member Since: {profile.memberSince}
//                 </span>
//               </div>
//             </div>

//             <button
//               type="button"
//               onClick={openEditModal}
//               className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-orange-50/70 border border-orange-300 text-[#EA580C] text-xs font-extrabold inline-flex items-center justify-center gap-2 transition cursor-pointer"
//             >
//               <SquarePen size={14} />
//               <span>Edit Profile</span>
//             </button>
//           </div>

//           {/* Quick Actions Card */}
//           <div className="rounded-3xl bg-white border border-orange-100 p-5 shadow-2xs space-y-3.5">
//             <div className="flex items-center gap-2">
//               <Sparkles size={15} className="text-[#F97316]" />
//               <h3 className="text-sm font-black text-slate-900">
//                 Quick Actions
//               </h3>
//             </div>

//             <div className="grid grid-cols-4 gap-2.5 text-center">
//               <button
//                 type="button"
//                 onClick={() => navigate('/customer/orders')}
//                 className="rounded-2xl bg-amber-50/80 hover:bg-amber-100/80 border border-amber-100 py-3 px-1 flex flex-col items-center gap-1.5 transition cursor-pointer"
//               >
//                 <ShoppingCart size={17} className="text-[#EA580C]" />
//                 <span className="text-[11px] font-bold text-slate-700">
//                   My Orders
//                 </span>
//               </button>

//               <button
//                 type="button"
//                 onClick={() => navigate('/customer/favorites')}
//                 className="rounded-2xl bg-rose-50/80 hover:bg-rose-100/80 border border-rose-100 py-3 px-1 flex flex-col items-center gap-1.5 transition cursor-pointer"
//               >
//                 <Heart size={17} className="text-rose-500 fill-rose-500" />
//                 <span className="text-[11px] font-bold text-slate-700">
//                   Favorites
//                 </span>
//               </button>

//               <button
//                 type="button"
//                 onClick={() =>
//                   outletContext?.setActiveSection?.('settings') ||
//                   navigate('/customer/settings')
//                 }
//                 className="rounded-2xl bg-indigo-50/80 hover:bg-indigo-100/80 border border-indigo-100 py-3 px-1 flex flex-col items-center gap-1.5 transition cursor-pointer"
//               >
//                 <Settings size={17} className="text-indigo-600" />
//                 <span className="text-[11px] font-bold text-slate-700">
//                   Settings
//                 </span>
//               </button>

//               <button
//                 type="button"
//                 onClick={() => navigate('/customer/contact')}
//                 className="rounded-2xl bg-emerald-50/80 hover:bg-emerald-100/80 border border-emerald-100 py-3 px-1 flex flex-col items-center gap-1.5 transition cursor-pointer"
//               >
//                 <Headphones size={17} className="text-emerald-600" />
//                 <span className="text-[11px] font-bold text-slate-700">
//                   Support
//                 </span>
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* Right Column: Account Overview + My Addresses + My Preferences */}
//         <div className="lg:col-span-8 space-y-5">
//           {/* Account Overview Card */}
//           <div className="rounded-3xl bg-white border border-orange-100 overflow-hidden shadow-2xs">
//             <div className="bg-gradient-to-r from-[#FFF7ED] to-[#FFEDD5]/60 px-5 py-3 flex items-center justify-between border-b border-orange-100/80">
//               <div className="flex items-center gap-2">
//                 <span className="w-6 h-6 rounded-lg bg-[#F97316] text-white flex items-center justify-center">
//                   <BarChart3 size={13} />
//                 </span>
//                 <h3 className="text-sm font-black text-slate-900">
//                   Account Overview
//                 </h3>
//               </div>

//               <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
//                 Active
//               </span>
//             </div>

//             <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 p-4 text-center">
//               <div className="p-2.5 flex flex-col items-center justify-center space-y-1">
//                 <div className="w-9 h-9 rounded-xl bg-amber-50 text-[#F97316] flex items-center justify-center">
//                   <ShoppingCart size={17} />
//                 </div>
//                 <span className="text-base sm:text-lg font-black text-slate-900">
//                   {stats.totalOrders}
//                 </span>
//                 <span className="text-[11px] text-slate-500 font-medium">
//                   Total Orders
//                 </span>
//               </div>

//               <div className="p-2.5 flex flex-col items-center justify-center space-y-1">
//                 <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
//                   <Star size={17} className="fill-amber-400 text-amber-400" />
//                 </div>
//                 <span className="text-base sm:text-lg font-black text-slate-900">
//                   {Number(stats.averageRating).toFixed(1)}
//                 </span>
//                 <span className="text-[11px] text-slate-500 font-medium">
//                   Average Rating
//                 </span>
//               </div>

//               <div className="p-2.5 flex flex-col items-center justify-center space-y-1">
//                 <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#F97316] flex items-center justify-center">
//                   <Heart size={17} className="fill-[#F97316] text-[#F97316]" />
//                 </div>
//                 <span className="text-base sm:text-lg font-black text-slate-900">
//                   {stats.favoriteItems}
//                 </span>
//                 <span className="text-[11px] text-slate-500 font-medium">
//                   Favorite Items
//                 </span>
//               </div>

//               <div className="p-2.5 flex flex-col items-center justify-center space-y-1">
//                 <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#F97316] flex items-center justify-center">
//                   <Wallet size={17} />
//                 </div>
//                 <span className="text-sm sm:text-base font-black text-slate-900">
//                   {CURRENCY}{' '}
//                   {Number(stats.totalSpent).toLocaleString('en-US', {
//                     minimumFractionDigits: 2,
//                     maximumFractionDigits: 2,
//                   })}
//                 </span>
//                 <span className="text-[11px] text-slate-500 font-medium">
//                   Total Spent
//                 </span>
//               </div>
//             </div>
//           </div>

//           {/* My Addresses Card */}
//           <div className="rounded-3xl bg-white border border-orange-100 overflow-hidden shadow-2xs">
//             <div className="bg-gradient-to-r from-[#FFF7ED] to-[#FFEDD5]/60 px-5 py-3 flex items-center justify-between border-b border-orange-100/80">
//               <div className="flex items-center gap-2">
//                 <MapPin size={15} className="text-[#F97316]" />
//                 <h3 className="text-sm font-black text-slate-900">
//                   My Addresses
//                 </h3>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setIsAddressModalOpen(true)}
//                 className="px-3 py-1 rounded-lg bg-white hover:bg-orange-50 border border-orange-200/80 text-[11px] font-bold text-slate-700 inline-flex items-center gap-1 transition cursor-pointer"
//               >
//                 <span>Manage All</span>
//                 <span>→</span>
//               </button>
//             </div>

//             <div className="p-4 space-y-2.5">
//               {addresses.length === 0 ? (
//                 <p className="text-xs text-slate-400 text-center py-3">
//                   No saved addresses yet. Click Manage All to add one.
//                 </p>
//               ) : (
//                 addresses.map((addr) => (
//                   <div
//                     key={addr.id}
//                     className="rounded-2xl bg-[#FFFDF9] hover:bg-orange-50/40 border border-orange-100/80 px-3.5 py-2.5 flex items-center justify-between gap-3 transition"
//                   >
//                     <div className="flex items-center gap-3 min-w-0">
//                       <div className="w-8 h-8 rounded-xl bg-slate-800 text-white flex items-center justify-center shrink-0">
//                         {addr.type === 'work' ? (
//                           <Building2 size={14} />
//                         ) : (
//                           <Home size={14} />
//                         )}
//                       </div>
//                       <span className="text-xs sm:text-sm font-bold text-slate-800 truncate">
//                         {addr.label}
//                       </span>
//                       {addr.isDefault ? (
//                         <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold shrink-0">
//                           Default
//                         </span>
//                       ) : (
//                         <button
//                           type="button"
//                           onClick={() => handleSetDefaultAddress(addr.id)}
//                           title="Set as default address"
//                           className="px-2 py-0.5 rounded-full bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 text-[10px] font-bold shrink-0 inline-flex items-center gap-1 transition cursor-pointer"
//                         >
//                           <Check size={10} />
//                           <span>Set Default</span>
//                         </button>
//                       )}
//                     </div>

//                     <div className="flex items-center gap-1.5 shrink-0">
//                       <button
//                         type="button"
//                         onClick={openEditModal}
//                         aria-label={`Edit ${addr.label}`}
//                         className="p-1.5 rounded-lg text-slate-400 hover:text-[#F97316] hover:bg-orange-50 transition cursor-pointer"
//                       >
//                         <SquarePen size={14} />
//                       </button>
//                       <button
//                         type="button"
//                         onClick={() => handleDeleteAddress(addr.id)}
//                         aria-label={`Delete ${addr.label}`}
//                         className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
//                       >
//                         <Trash2 size={14} />
//                       </button>
//                     </div>
//                   </div>
//                 ))
//               )}
//             </div>
//           </div>

//           {/* My Preferences Card */}
//           <div className="rounded-3xl bg-white border border-orange-100 overflow-hidden shadow-2xs">
//             <div className="bg-gradient-to-r from-[#FFF7ED] to-[#FFEDD5]/60 px-5 py-3 flex items-center justify-between border-b border-orange-100/80">
//               <div className="flex items-center gap-2">
//                 <Star size={15} className="text-amber-500 fill-amber-400" />
//                 <h3 className="text-sm font-black text-slate-900">
//                   My Preferences
//                 </h3>
//               </div>

//               <button
//                 type="button"
//                 onClick={handleCyclePreferences}
//                 className="px-3 py-1 rounded-lg bg-white hover:bg-orange-50 border border-orange-200/80 text-[11px] font-bold text-slate-700 inline-flex items-center gap-1 transition cursor-pointer"
//               >
//                 <span>Update</span>
//                 <span>→</span>
//               </button>
//             </div>

//             <div className="p-4 space-y-4">
//               <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
//                 {preferences.map((pref) => (
//                   <button
//                     key={pref.key}
//                     type="button"
//                     onClick={() =>
//                       navigate('/customer/menu', {
//                         state: { search: pref.label },
//                       })
//                     }
//                     className="group rounded-2xl bg-[#FFFDF9] hover:bg-orange-50/50 border border-orange-100/80 p-2 flex flex-col items-center space-y-1.5 transition cursor-pointer"
//                   >
//                     <div className="w-full h-16 rounded-xl overflow-hidden bg-amber-50">
//                       <img
//                         src={pref.image}
//                         alt={pref.label}
//                         className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
//                       />
//                     </div>
//                     <span className="text-xs font-extrabold text-slate-800">
//                       {pref.label}
//                     </span>
//                   </button>
//                 ))}
//               </div>

//               {/* Promo Footer Banner */}
//               <div className="rounded-2xl bg-gradient-to-r from-[#FFF7ED] to-[#FFEDD5]/70 border border-orange-200/70 px-4 py-3 flex items-center justify-between gap-3">
//                 <div className="flex items-center gap-3">
//                   <div className="w-9 h-9 rounded-xl bg-[#F97316] text-white flex items-center justify-center shrink-0">
//                     <Gift size={17} />
//                   </div>
//                   <div>
//                     <p className="text-xs sm:text-sm font-black text-slate-900">
//                       Get 10% off on your next order!
//                     </p>
//                     <p className="text-[11px] text-slate-500">
//                       Keep ordering and enjoy more savings.
//                     </p>
//                   </div>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={() => navigate('/customer/offers')}
//                   className="hidden sm:inline-flex px-3 py-1.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-extrabold transition shrink-0 cursor-pointer"
//                 >
//                   Claim
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Edit Profile Modal */}
//       {isEditModalOpen && (
//         <div
//           className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
//           onClick={() => setIsEditModalOpen(false)}
//         >
//           <form
//             onSubmit={handleSaveProfile}
//             onClick={(e) => e.stopPropagation()}
//             className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl border border-orange-100"
//           >
//             <div className="flex items-center justify-between">
//               <h3 className="text-base font-black text-slate-900">
//                 Edit Profile
//               </h3>
//               <button
//                 type="button"
//                 onClick={() => setIsEditModalOpen(false)}
//                 className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
//               >
//                 <X size={16} />
//               </button>
//             </div>

//             <div className="space-y-3 text-xs">
//               <div>
//                 <label className="block font-bold text-slate-700 mb-1">
//                   Full Name
//                 </label>
//                 <input
//                   type="text"
//                   value={editForm.name}
//                   onChange={(e) =>
//                     setEditForm((prev) => ({ ...prev, name: e.target.value }))
//                   }
//                   className="w-full rounded-xl border border-slate-200 px-3 py-2 font-medium text-slate-900 focus:outline-none focus:border-[#F97316]"
//                 />
//               </div>

//               <div>
//                 <label className="block font-bold text-slate-700 mb-1">
//                   Email Address
//                 </label>
//                 <input
//                   type="email"
//                   value={editForm.email}
//                   onChange={(e) =>
//                     setEditForm((prev) => ({ ...prev, email: e.target.value }))
//                   }
//                   className="w-full rounded-xl border border-slate-200 px-3 py-2 font-medium text-slate-900 focus:outline-none focus:border-[#F97316]"
//                 />
//               </div>

//               <div>
//                 <label className="block font-bold text-slate-700 mb-1">
//                   Phone Number
//                 </label>
//                 <input
//                   type="text"
//                   value={editForm.phone}
//                   onChange={(e) =>
//                     setEditForm((prev) => ({ ...prev, phone: e.target.value }))
//                   }
//                   className="w-full rounded-xl border border-slate-200 px-3 py-2 font-medium text-slate-900 focus:outline-none focus:border-[#F97316]"
//                 />
//               </div>

//               <div>
//                 <label className="block font-bold text-slate-700 mb-1">
//                   Location
//                 </label>
//                 <input
//                   type="text"
//                   value={editForm.location}
//                   onChange={(e) =>
//                     setEditForm((prev) => ({
//                       ...prev,
//                       location: e.target.value,
//                     }))
//                   }
//                   className="w-full rounded-xl border border-slate-200 px-3 py-2 font-medium text-slate-900 focus:outline-none focus:border-[#F97316]"
//                 />
//               </div>
//             </div>

//             <div className="flex items-center justify-end gap-2 pt-2">
//               <button
//                 type="button"
//                 onClick={() => setIsEditModalOpen(false)}
//                 className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 disabled={saving}
//                 className="px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
//               >
//                 {saving ? 'Saving...' : 'Save Changes'}
//               </button>
//             </div>
//           </form>
//         </div>
//       )}

//       {/* Add Address Modal */}
//       {isAddressModalOpen && (
//         <div
//           className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
//           onClick={() => setIsAddressModalOpen(false)}
//         >
//           <form
//             onSubmit={handleAddAddress}
//             onClick={(e) => e.stopPropagation()}
//             className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl border border-orange-100"
//           >
//             <div className="flex items-center justify-between">
//               <h3 className="text-base font-black text-slate-900">
//                 Add Delivery Address
//               </h3>
//               <button
//                 type="button"
//                 onClick={() => setIsAddressModalOpen(false)}
//                 className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
//               >
//                 <X size={16} />
//               </button>
//             </div>

//             <div className="space-y-3 text-xs">
//               <div>
//                 <label className="block font-bold text-slate-700 mb-1">
//                   Address
//                 </label>
//                 <input
//                   type="text"
//                   placeholder="e.g. Kazanchis, Addis Ababa, Ethiopia"
//                   value={newAddressLabel}
//                   onChange={(e) => setNewAddressLabel(e.target.value)}
//                   className="w-full rounded-xl border border-slate-200 px-3 py-2 font-medium text-slate-900 focus:outline-none focus:border-[#F97316]"
//                 />
//               </div>

//               <div>
//                 <label className="block font-bold text-slate-700 mb-1">
//                   Label Type
//                 </label>
//                 <select
//                   value={newAddressType}
//                   onChange={(e) => setNewAddressType(e.target.value)}
//                   className="w-full rounded-xl border border-slate-200 px-3 py-2 font-medium text-slate-900 focus:outline-none focus:border-[#F97316]"
//                 >
//                   <option value="home">Home</option>
//                   <option value="work">Work / Office</option>
//                 </select>
//               </div>
//             </div>

//             <div className="flex items-center justify-end gap-2 pt-2">
//               <button
//                 type="button"
//                 onClick={() => setIsAddressModalOpen(false)}
//                 className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 className="px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
//               >
//                 <Plus size={14} />
//                 <span>Add Address</span>
//               </button>
//             </div>
//           </form>
//         </div>
//       )}
//     </div>
//   );
// }







import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CheckCircle2,
  SquarePen,
  ShoppingCart,
  Heart,
  Settings,
  Headphones,
  BarChart3,
  Star,
  Wallet,
  Home,
  Building2,
  Trash2,
  Sparkles,
  Gift,
  Camera,
  X,
  Plus,
  Check,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const SERVER_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
const CURRENCY = 'ETB';

const DEFAULT_AVATAR =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
      <rect width="160" height="160" rx="80" fill="#FFEDD5"/>
      <circle cx="80" cy="62" r="26" fill="#FDBA74"/>
      <path d="M32 138c8-24 28-36 48-36s40 12 48 36" fill="#F97316"/>
    </svg>`
  );

const DEFAULT_ADDRESSES = [
  {
    id: 'addr-1',
    label: 'Bole, Addis Ababa, Ethiopia',
    type: 'home',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Piassa, Addis Ababa, Ethiopia',
    type: 'work',
    isDefault: false,
  },
];

const DEFAULT_PREFERENCES = [
  {
    key: 'pizza',
    label: 'Pizza',
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=240&q=75',
  },
  {
    key: 'burger',
    label: 'Burger',
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=240&q=75',
  },
  {
    key: 'pasta',
    label: 'Pasta',
    image:
      'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=240&q=75',
  },
  {
    key: 'salad',
    label: 'Salad',
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=240&q=75',
  },
];

const DEFAULT_STATS = {
  totalOrders: 12,
  averageRating: 4.8,
  favoriteItems: 8,
  totalSpent: 2750.0,
};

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

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function resolveMediaUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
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

function formatMemberSince(rawDate) {
  if (!rawDate) return 'Nov 2026';
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return String(rawDate);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

async function saveProfileToBackend(payload) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const res = await fetch(`${API_BASE}/users/profile`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        message: data?.message || data?.error || `Save failed (${res.status})`,
        data,
      };
    }

    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      message: err?.message || 'Network error while saving profile',
    };
  }
}

export default function Profile() {
  const navigate = useNavigate();
  const outletContext = useOutletContext() || {};
  const authCtx = useAuth() || {};

  const savedUser = getSavedUser();
  const baseUser = savedUser || authCtx.user || {};
  const userId = baseUser?.id ?? baseUser?._id ?? '';
  const userKey = String(userId || baseUser?.email || 'default');

  const keys = {
    profile: `tastybite_v2_profile_${userKey}`,
    addresses: `tastybite_v2_addresses_${userKey}`,
    preferences: `tastybite_v2_preferences_${userKey}`,
    stats: `tastybite_v2_stats_${userKey}`,
  };

  const [profile, setProfile] = useState(() => {
    const stored = readStorage(keys.profile, null);
    if (stored && typeof stored === 'object') {
      return {
        name:
          stored.name ?? baseUser?.name ?? baseUser?.full_name ?? 'Temesgen Worku',
        email: stored.email ?? baseUser?.email ?? 'temesgen.worku@gmail.com',
        phone: stored.phone ?? baseUser?.phone ?? '+251 912 345 678',
        location:
          stored.location ??
          baseUser?.location ??
          baseUser?.city ??
          'Addis Ababa, Ethiopia',
        memberSince:
          stored.memberSince ??
          formatMemberSince(baseUser?.created_at || baseUser?.createdAt),
        avatar:
          stored.avatar ||
          resolveMediaUrl(baseUser?.avatar || baseUser?.image || '') ||
          DEFAULT_AVATAR,
        verified: stored.verified ?? baseUser?.is_verified !== false,
        active: stored.active ?? true,
      };
    }

    const initial = {
      name: baseUser?.name || baseUser?.full_name || 'Temesgen Worku',
      email: baseUser?.email || 'temesgen.worku@gmail.com',
      phone: baseUser?.phone || '+251 912 345 678',
      location: baseUser?.location || baseUser?.city || 'Addis Ababa, Ethiopia',
      memberSince: formatMemberSince(baseUser?.created_at || baseUser?.createdAt),
      avatar:
        resolveMediaUrl(baseUser?.avatar || baseUser?.image || '') ||
        DEFAULT_AVATAR,
      verified: baseUser?.is_verified !== false,
      active: true,
    };
    writeStorage(keys.profile, initial);
    return initial;
  });

  const [addresses, setAddresses] = useState(() => {
    const stored = readStorage(keys.addresses, null);
    if (Array.isArray(stored)) return stored;
    writeStorage(keys.addresses, DEFAULT_ADDRESSES);
    return DEFAULT_ADDRESSES;
  });

  const [preferences, setPreferences] = useState(() => {
    const stored = readStorage(keys.preferences, null);
    if (Array.isArray(stored) && stored.length > 0) return stored;
    writeStorage(keys.preferences, DEFAULT_PREFERENCES);
    return DEFAULT_PREFERENCES;
  });

  const [stats, setStats] = useState(() => {
    const stored = readStorage(keys.stats, null);
    if (stored && typeof stored === 'object') {
      return { ...DEFAULT_STATS, ...stored };
    }
    writeStorage(keys.stats, DEFAULT_STATS);
    return DEFAULT_STATS;
  });

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    location: profile.location,
  });
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [newAddressLabel, setNewAddressLabel] = useState('');
  const [newAddressType, setNewAddressType] = useState('home');
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState(null);

  const syncRemoteCounts = useCallback(async () => {
    try {
      const token = getToken();
      const headers = {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
      };
      if (token) headers.Authorization = `Bearer ${token}`;

      const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
      const [favRes, ordersRes] = await Promise.all([
        fetch(`${API_BASE}/favorites${query}`, {
          headers,
          cache: 'no-store',
        }).catch(() => null),
        fetch(`${API_BASE}/orders${query}`, {
          headers,
          cache: 'no-store',
        }).catch(() => null),
      ]);

      if (favRes && favRes.ok) {
        const fData = await favRes.json().catch(() => ({}));
        const favList = Array.isArray(fData)
          ? fData
          : Array.isArray(fData?.favorites)
            ? fData.favorites
            : Array.isArray(fData?.data?.favorites)
              ? fData.data.favorites
              : Array.isArray(fData?.data)
                ? fData.data
                : null;
        if (favList) {
          setStats((prev) => {
            const next = { ...prev, favoriteItems: favList.length };
            writeStorage(keys.stats, next);
            return next;
          });
        }
      }

      if (ordersRes && ordersRes.ok) {
        const oData = await ordersRes.json().catch(() => ({}));
        const ordList = Array.isArray(oData)
          ? oData
          : Array.isArray(oData?.orders)
            ? oData.orders
            : Array.isArray(oData?.data?.orders)
              ? oData.data.orders
              : Array.isArray(oData?.data)
                ? oData.data
                : null;
        if (ordList && ordList.length > 0) {
          const spentSum = ordList.reduce((acc, ord) => {
            const val = Number(
              ord?.total_amount ?? ord?.totalAmount ?? ord?.total ?? 0
            );
            return acc + (Number.isFinite(val) ? val : 0);
          }, 0);
          setStats((prev) => {
            const next = {
              ...prev,
              totalOrders: ordList.length,
              totalSpent: spentSum > 0 ? spentSum : prev.totalSpent,
            };
            writeStorage(keys.stats, next);
            return next;
          });
        }
      }
    } catch {
      // Preserve saved state on network error
    }
  }, [userId, keys.stats]);

  useEffect(() => {
    syncRemoteCounts();
  }, [syncRemoteCounts]);

  const openEditModal = () => {
    setEditForm({
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      location: profile.location,
    });
    setIsEditModalOpen(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);

    try {
      const updated = {
        ...profile,
        name: editForm.name.trim() || profile.name,
        email: editForm.email.trim() || profile.email,
        phone: editForm.phone.trim() || profile.phone,
        location: editForm.location.trim() || profile.location,
      };

      setProfile(updated);
      writeStorage(keys.profile, updated);

      const mergedUser = {
        ...baseUser,
        name: updated.name,
        full_name: updated.name,
        email: updated.email,
        phone: updated.phone,
        location: updated.location,
      };
      localStorage.setItem('user', JSON.stringify(mergedUser));
      if (typeof authCtx.setUser === 'function') {
        authCtx.setUser(mergedUser);
      }

      const result = await saveProfileToBackend({
        userId: userId || undefined,
        id: userId || undefined,
        name: updated.name,
        full_name: updated.name,
        email: updated.email,
        phone: updated.phone,
        location: updated.location,
        address: updated.location,
        addresses,
      });

      if (result.ok) {
        const returnedUser =
          result.data?.user || result.data?.customer || result.data?.data;
        if (returnedUser && typeof returnedUser === 'object') {
          const reconciled = {
            ...updated,
            name: returnedUser.name || returnedUser.full_name || updated.name,
            email: returnedUser.email || updated.email,
            phone: returnedUser.phone || returnedUser.phone_number || updated.phone,
            location:
              returnedUser.location ||
              returnedUser.address ||
              returnedUser.city ||
              updated.location,
          };
          setProfile(reconciled);
          writeStorage(keys.profile, reconciled);
        }
        setBanner({
          type: 'success',
          text: 'Profile saved to database.',
        });
      } else {
        setBanner({
          type: 'warning',
          text: `Saved locally, but database did not update: ${result.message}`,
        });
      }

      setIsEditModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const nextProfile = { ...profile, avatar: reader.result };
        setProfile(nextProfile);
        writeStorage(keys.profile, nextProfile);

        const mergedUser = { ...baseUser, avatar: reader.result };
        localStorage.setItem('user', JSON.stringify(mergedUser));
        if (typeof authCtx.setUser === 'function') {
          authCtx.setUser(mergedUser);
        }

        await saveProfileToBackend({
          userId: userId || undefined,
          avatar: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSetDefaultAddress = async (id) => {
    const next = addresses.map((a) => ({
      ...a,
      isDefault: a.id === id,
    }));
    setAddresses(next);
    writeStorage(keys.addresses, next);
    await saveProfileToBackend({
      userId: userId || undefined,
      addresses: next,
    });
  };

  const handleDeleteAddress = async (id) => {
    const remaining = addresses.filter((a) => a.id !== id);
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    setAddresses(remaining);
    writeStorage(keys.addresses, remaining);
    await saveProfileToBackend({
      userId: userId || undefined,
      addresses: remaining,
    });
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    const label = newAddressLabel.trim();
    if (!label) return;
    const next = [
      ...addresses,
      {
        id: `addr-${Date.now()}`,
        label,
        type: newAddressType,
        isDefault: addresses.length === 0,
      },
    ];
    setAddresses(next);
    writeStorage(keys.addresses, next);
    setNewAddressLabel('');
    setIsAddressModalOpen(false);
    await saveProfileToBackend({
      userId: userId || undefined,
      addresses: next,
    });
  };

  const handleCyclePreferences = () => {
    if (preferences.length <= 1) return;
    const next = [...preferences.slice(1), preferences[0]];
    setPreferences(next);
    writeStorage(keys.preferences, next);
  };

  return (
    <div className="min-h-full bg-[#FFFDF9] text-slate-900 p-4 sm:p-6 space-y-5 font-sans">
      {/* Status Banner */}
      {banner && (
        <div
          role="status"
          className={`rounded-2xl px-4 py-3 text-xs font-bold flex items-center justify-between gap-3 border ${
            banner.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}
        >
          <span>{banner.text}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-current opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Top Page Title Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#FFF7ED] via-[#FFFBF5] to-[#FFEDD5]/70 border border-orange-100 px-5 py-4 flex items-center justify-between gap-4 relative overflow-hidden">
        <div className="flex items-center gap-3.5 z-10">
          <div className="w-12 h-12 rounded-2xl bg-white border border-orange-200/80 text-[#F97316] flex items-center justify-center shadow-2xs shrink-0">
            <User size={22} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 leading-tight">
              My Profile
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Manage your account information and preferences.
            </p>
          </div>
        </div>

        <div className="hidden sm:flex w-16 h-16 rounded-full bg-orange-100/80 border border-orange-200/70 items-center justify-center text-[#F97316] shrink-0">
          <Sparkles size={26} />
        </div>
      </div>

      {/* Main Two-Column Profile Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Identity Card + Quick Actions */}
        <div className="lg:col-span-4 space-y-5">
          {/* Identity Card */}
          <div className="rounded-3xl bg-white border border-orange-100 p-6 shadow-2xs flex flex-col items-center text-center space-y-4">
            <div className="relative">
              <div className="w-28 h-28 rounded-full p-1 bg-gradient-to-tr from-[#F97316] to-amber-300 shadow-sm">
                <img
                  src={profile.avatar || DEFAULT_AVATAR}
                  alt={profile.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_AVATAR;
                  }}
                  className="w-full h-full rounded-full object-cover bg-white"
                />
              </div>

              <label
                title="Change photo"
                className="w-8 h-8 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white border-2 border-white flex items-center justify-center absolute bottom-0.5 right-0.5 cursor-pointer shadow-xs transition"
              >
                <Camera size={14} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-black text-slate-900">
                {profile.name}
              </h2>
              <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <Mail size={13} className="text-slate-400 shrink-0" />
                <span className="truncate">{profile.email}</span>
              </div>

              {profile.verified && (
                <div className="pt-1">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-bold">
                    <CheckCircle2 size={12} className="text-emerald-600" />
                    <span>Verified Account</span>
                  </span>
                </div>
              )}
            </div>

            <div className="w-full border-t border-slate-100 pt-3.5 space-y-2.5 text-left text-xs text-slate-600">
              <div className="flex items-center gap-2.5">
                <Phone size={14} className="text-slate-400 shrink-0" />
                <span className="font-medium text-slate-700">
                  {profile.phone}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin size={14} className="text-slate-400 shrink-0" />
                <span className="font-medium text-slate-700">
                  {profile.location}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar size={14} className="text-slate-400 shrink-0" />
                <span className="font-medium text-slate-700">
                  Member Since: {profile.memberSince}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={openEditModal}
              className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-orange-50/70 border border-orange-300 text-[#EA580C] text-xs font-extrabold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <SquarePen size={14} />
              <span>Edit Profile</span>
            </button>
          </div>

          {/* Quick Actions Card */}
          <div className="rounded-3xl bg-white border border-orange-100 p-5 shadow-2xs space-y-3.5">
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-[#F97316]" />
              <h3 className="text-sm font-black text-slate-900">
                Quick Actions
              </h3>
            </div>

            <div className="grid grid-cols-4 gap-2.5 text-center">
              <button
                type="button"
                onClick={() => navigate('/customer/orders')}
                className="rounded-2xl bg-amber-50/80 hover:bg-amber-100/80 border border-amber-100 py-3 px-1 flex flex-col items-center gap-1.5 transition cursor-pointer"
              >
                <ShoppingCart size={17} className="text-[#EA580C]" />
                <span className="text-[11px] font-bold text-slate-700">
                  My Orders
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/customer/favorites')}
                className="rounded-2xl bg-rose-50/80 hover:bg-rose-100/80 border border-rose-100 py-3 px-1 flex flex-col items-center gap-1.5 transition cursor-pointer"
              >
                <Heart size={17} className="text-rose-500 fill-rose-500" />
                <span className="text-[11px] font-bold text-slate-700">
                  Favorites
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  outletContext?.setActiveSection?.('settings') ||
                  navigate('/customer/settings')
                }
                className="rounded-2xl bg-indigo-50/80 hover:bg-indigo-100/80 border border-indigo-100 py-3 px-1 flex flex-col items-center gap-1.5 transition cursor-pointer"
              >
                <Settings size={17} className="text-indigo-600" />
                <span className="text-[11px] font-bold text-slate-700">
                  Settings
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/customer/contact')}
                className="rounded-2xl bg-emerald-50/80 hover:bg-emerald-100/80 border border-emerald-100 py-3 px-1 flex flex-col items-center gap-1.5 transition cursor-pointer"
              >
                <Headphones size={17} className="text-emerald-600" />
                <span className="text-[11px] font-bold text-slate-700">
                  Support
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Account Overview + My Addresses + My Preferences */}
        <div className="lg:col-span-8 space-y-5">
          {/* Account Overview Card */}
          <div className="rounded-3xl bg-white border border-orange-100 overflow-hidden shadow-2xs">
            <div className="bg-gradient-to-r from-[#FFF7ED] to-[#FFEDD5]/60 px-5 py-3 flex items-center justify-between border-b border-orange-100/80">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[#F97316] text-white flex items-center justify-center">
                  <BarChart3 size={13} />
                </span>
                <h3 className="text-sm font-black text-slate-900">
                  Account Overview
                </h3>
              </div>

              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                Active
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 p-4 text-center">
              <div className="p-2.5 flex flex-col items-center justify-center space-y-1">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-[#F97316] flex items-center justify-center">
                  <ShoppingCart size={17} />
                </div>
                <span className="text-base sm:text-lg font-black text-slate-900">
                  {stats.totalOrders}
                </span>
                <span className="text-[11px] text-slate-500 font-medium">
                  Total Orders
                </span>
              </div>

              <div className="p-2.5 flex flex-col items-center justify-center space-y-1">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                  <Star size={17} className="fill-amber-400 text-amber-400" />
                </div>
                <span className="text-base sm:text-lg font-black text-slate-900">
                  {Number(stats.averageRating).toFixed(1)}
                </span>
                <span className="text-[11px] text-slate-500 font-medium">
                  Average Rating
                </span>
              </div>

              <div className="p-2.5 flex flex-col items-center justify-center space-y-1">
                <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#F97316] flex items-center justify-center">
                  <Heart size={17} className="fill-[#F97316] text-[#F97316]" />
                </div>
                <span className="text-base sm:text-lg font-black text-slate-900">
                  {stats.favoriteItems}
                </span>
                <span className="text-[11px] text-slate-500 font-medium">
                  Favorite Items
                </span>
              </div>

              <div className="p-2.5 flex flex-col items-center justify-center space-y-1">
                <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#F97316] flex items-center justify-center">
                  <Wallet size={17} />
                </div>
                <span className="text-sm sm:text-base font-black text-slate-900">
                  {CURRENCY}{' '}
                  {Number(stats.totalSpent).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
                <span className="text-[11px] text-slate-500 font-medium">
                  Total Spent
                </span>
              </div>
            </div>
          </div>

          {/* My Addresses Card */}
          <div className="rounded-3xl bg-white border border-orange-100 overflow-hidden shadow-2xs">
            <div className="bg-gradient-to-r from-[#FFF7ED] to-[#FFEDD5]/60 px-5 py-3 flex items-center justify-between border-b border-orange-100/80">
              <div className="flex items-center gap-2">
                <MapPin size={15} className="text-[#F97316]" />
                <h3 className="text-sm font-black text-slate-900">
                  My Addresses
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setIsAddressModalOpen(true)}
                className="px-3 py-1 rounded-lg bg-white hover:bg-orange-50 border border-orange-200/80 text-[11px] font-bold text-slate-700 inline-flex items-center gap-1 transition cursor-pointer"
              >
                <span>Manage All</span>
                <span>→</span>
              </button>
            </div>

            <div className="p-4 space-y-2.5">
              {addresses.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-3">
                  No saved addresses yet. Click Manage All to add one.
                </p>
              ) : (
                addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="rounded-2xl bg-[#FFFDF9] hover:bg-orange-50/40 border border-orange-100/80 px-3.5 py-2.5 flex items-center justify-between gap-3 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-slate-800 text-white flex items-center justify-center shrink-0">
                        {addr.type === 'work' ? (
                          <Building2 size={14} />
                        ) : (
                          <Home size={14} />
                        )}
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                        {addr.label}
                      </span>
                      {addr.isDefault ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold shrink-0">
                          Default
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSetDefaultAddress(addr.id)}
                          title="Set as default address"
                          className="px-2 py-0.5 rounded-full bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 text-[10px] font-bold shrink-0 inline-flex items-center gap-1 transition cursor-pointer"
                        >
                          <Check size={10} />
                          <span>Set Default</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={openEditModal}
                        aria-label={`Edit ${addr.label}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#F97316] hover:bg-orange-50 transition cursor-pointer"
                      >
                        <SquarePen size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        aria-label={`Delete ${addr.label}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* My Preferences Card */}
          <div className="rounded-3xl bg-white border border-orange-100 overflow-hidden shadow-2xs">
            <div className="bg-gradient-to-r from-[#FFF7ED] to-[#FFEDD5]/60 px-5 py-3 flex items-center justify-between border-b border-orange-100/80">
              <div className="flex items-center gap-2">
                <Gift size={15} className="text-[#F97316]" />
                <h3 className="text-sm font-black text-slate-900">
                  My Preferences
                </h3>
              </div>

              <button
                type="button"
                onClick={handleCyclePreferences}
                className="px-3 py-1 rounded-lg bg-white hover:bg-orange-50 border border-orange-200/80 text-[11px] font-bold text-slate-700 inline-flex items-center gap-1 transition cursor-pointer"
              >
                <span>Update</span>
                <span>→</span>
              </button>
            </div>

            <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {preferences.map((pref) => (
                <div
                  key={pref.key}
                  className="group rounded-2xl overflow-hidden border border-orange-100 bg-[#FFFDF9] relative aspect-[4/3]"
                >
                  <img
                    src={pref.image}
                    alt={pref.label}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-end p-2.5">
                    <span className="text-xs font-extrabold text-white tracking-wide">
                      {pref.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-orange-100 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900">
                Edit Profile
              </h3>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-[#F97316]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-[#F97316]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-[#F97316]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={editForm.location}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      location: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-[#F97316]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-60 text-xs font-extrabold text-white cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Address Modal */}
      {isAddressModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-orange-100 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900">
                Add Delivery Address
              </h3>
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddAddress} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Address Label
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Kazanchis, Addis Ababa, Ethiopia"
                  value={newAddressLabel}
                  onChange={(e) => setNewAddressLabel(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-[#F97316]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Address Type
                </label>
                <select
                  value={newAddressType}
                  onChange={(e) => setNewAddressType(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white focus:outline-none focus:border-[#F97316]"
                >
                  <option value="home">Home</option>
                  <option value="work">Work</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddressModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-xs font-extrabold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Add Address</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}