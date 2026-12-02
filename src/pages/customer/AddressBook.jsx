// // frontend/src/pages/customer/AddressBook.jsx
// import React, { useState, useEffect, useCallback } from 'react';
// import {
//   MapPin,
//   Home,
//   Phone,
//   Building2,
//   Landmark,
//   Pencil,
//   Trash2,
//   Star,
//   Plus,
//   Save,
//   Info,
//   ChevronLeft,
//   ChevronRight,
//   ChevronDown,
//   X,
//   Check,
// } from 'lucide-react';
// import { useAuth } from '../../context/AuthContext';

// const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// const ADDRESS_THUMBNAILS = [
//   'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=320&q=80',
//   'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=320&q=80',
//   'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=320&q=80',
//   'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=320&q=80',
// ];

// const ETHIOPIAN_CITIES = [
//   'Addis Ababa',
//   'Adama',
//   'Bahir Dar',
//   'Hawassa',
//   'Mekelle',
//   'Dire Dawa',
//   'Gondar',
//   'Jimma',
//   'Bishoftu',
//   'Injibara',
// ];

// const ETHIOPIAN_REGIONS = [
//   'Addis Ababa',
//   'Oromia',
//   'Amhara',
//   'Sidama',
//   'Tigray',
//   'Somali',
//   'SNNPR',
//   'Dire Dawa',
//   'Harari',
//   'Afar',
// ];

// const ITEMS_PER_PAGE = 3;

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

// function normalizeAddress(raw, index = 0) {
//   if (!raw || typeof raw !== 'object') return null;
//   const fullAddress =
//     raw.fullAddress ||
//     raw.full_address ||
//     raw.label ||
//     raw.address ||
//     raw.street ||
//     '';
//   const title =
//     raw.title ||
//     raw.name ||
//     (fullAddress ? fullAddress.split(',').slice(0, 2).join(',').trim() : `Address #${index + 1}`);

//   return {
//     id: String(raw.id ?? `addr-${Date.now()}-${index}`),
//     title,
//     fullAddress: fullAddress || title,
//     city: raw.city || 'Addis Ababa',
//     region: raw.region || 'Oromia',
//     phone: raw.phone || raw.phone_number || '+251 912 345 678',
//     lat: Number.isFinite(Number(raw.lat)) ? Number(raw.lat) : 9.0054,
//     lng: Number.isFinite(Number(raw.lng)) ? Number(raw.lng) : 38.7636,
//     image:
//       raw.image ||
//       ADDRESS_THUMBNAILS[index % ADDRESS_THUMBNAILS.length],
//     isDefault: Boolean(raw.isDefault ?? raw.is_default ?? index === 0),
//   };
// }

// export default function AddressBook() {
//   const authCtx = useAuth() || {};
//   const savedUser = getSavedUser();
//   const baseUser = savedUser || authCtx.user || {};
//   const userId = baseUser?.id ?? baseUser?._id ?? '';
//   const userKey = String(userId || baseUser?.email || 'default');

//   const addressesStorageKey = `tastybite_v2_addresses_${userKey}`;
//   const profileStorageKey = `tastybite_v2_profile_${userKey}`;

//   const [addresses, setAddresses] = useState(() => {
//     const cached = readStorage(addressesStorageKey, []);
//     return Array.isArray(cached)
//       ? cached.map((item, i) => normalizeAddress(item, i)).filter(Boolean)
//       : [];
//   });

//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [editingId, setEditingId] = useState(null);
//   const [isMapOpen, setIsMapOpen] = useState(false);
//   const [banner, setBanner] = useState(null);

//   const [form, setForm] = useState({
//     title: '',
//     fullAddress: '',
//     city: 'Addis Ababa',
//     region: 'Oromia',
//     phone: baseUser?.phone || '+251 912 345 678',
//     lat: 9.0054,
//     lng: 38.7636,
//   });

//   const authHeaders = useCallback(() => {
//     const token = getToken();
//     const headers = {
//       'Content-Type': 'application/json',
//       'Cache-Control': 'no-cache',
//     };
//     if (token) headers.Authorization = `Bearer ${token}`;
//     return headers;
//   }, []);

//   // Fetch real addresses from MySQL backend
//   const fetchAddressesFromDb = useCallback(async () => {
//     setLoading(true);
//     try {
//       const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
//       const endpoints = [
//         `${API_BASE}/users/addresses${query}`,
//         `${API_BASE}/users/profile${query}`,
//       ];

//       let fetchedList = null;

//       for (const url of endpoints) {
//         const res = await fetch(url, {
//           headers: authHeaders(),
//           cache: 'no-store',
//         }).catch(() => null);

//         if (!res || !res.ok) continue;

//         const data = await res.json().catch(() => ({}));
//         const candidateArray =
//           data?.addresses ||
//           data?.data?.addresses ||
//           data?.user?.addresses ||
//           data?.data?.user?.addresses;

//         if (Array.isArray(candidateArray) && candidateArray.length > 0) {
//           fetchedList = candidateArray
//             .map((item, idx) => normalizeAddress(item, idx))
//             .filter(Boolean);
//           break;
//         }

//         // Fallback if backend only returned single user/customer address fields
//         const userRecord = data?.user || data?.data?.user || data?.data || data;
//         const singleAddr =
//           userRecord?.address || userRecord?.location || '';
//         if (typeof singleAddr === 'string' && singleAddr.trim()) {
//           fetchedList = [
//             normalizeAddress(
//               {
//                 id: `addr-db-${userRecord.id || userId || 1}`,
//                 title: singleAddr.split(',').slice(0, 2).join(',').trim(),
//                 fullAddress: singleAddr.trim(),
//                 city: userRecord.city || 'Addis Ababa',
//                 region: userRecord.region || 'Oromia',
//                 phone: userRecord.phone || baseUser?.phone || '+251 912 345 678',
//                 isDefault: true,
//               },
//               0
//             ),
//           ];
//           break;
//         }
//       }

//       if (fetchedList && fetchedList.length > 0) {
//         if (!fetchedList.some((a) => a.isDefault)) {
//           fetchedList[0].isDefault = true;
//         }
//         setAddresses(fetchedList);
//         writeStorage(addressesStorageKey, fetchedList);
//       }
//     } catch {
//       // Keep locally cached addresses on network issue
//     } finally {
//       setLoading(false);
//     }
//   }, [userId, baseUser?.phone, authHeaders, addressesStorageKey]);

//   useEffect(() => {
//     fetchAddressesFromDb();
//   }, [fetchAddressesFromDb]);

//   // Persist list to MySQL database and localStorage
//   const persistAddressesToDb = async (nextList, successMessage) => {
//     const normalized = nextList.map((item, idx) => ({
//       ...item,
//       label: item.fullAddress,
//       type: item.title.toLowerCase().includes('work') || item.title.toLowerCase().includes('office')
//         ? 'work'
//         : 'home',
//       image: item.image || ADDRESS_THUMBNAILS[idx % ADDRESS_THUMBNAILS.length],
//     }));

//     setAddresses(normalized);
//     writeStorage(addressesStorageKey, normalized);

//     const defaultItem =
//       normalized.find((a) => a.isDefault) || normalized[0] || null;

//     if (defaultItem) {
//       const existingProfile = readStorage(profileStorageKey, null);
//       if (existingProfile && typeof existingProfile === 'object') {
//         writeStorage(profileStorageKey, {
//           ...existingProfile,
//           location: defaultItem.fullAddress,
//         });
//       }
//     }

//     setSaving(true);
//     try {
//       const payload = {
//         userId: userId || undefined,
//         id: userId || undefined,
//         location: defaultItem?.fullAddress || '',
//         address: defaultItem?.fullAddress || '',
//         addresses: normalized,
//       };

//       let res = await fetch(`${API_BASE}/users/addresses`, {
//         method: 'PUT',
//         headers: authHeaders(),
//         body: JSON.stringify(payload),
//       }).catch(() => null);

//       if (!res || res.status === 404) {
//         res = await fetch(`${API_BASE}/users/profile`, {
//           method: 'PUT',
//           headers: authHeaders(),
//           body: JSON.stringify(payload),
//         }).catch(() => null);
//       }

//       if (res && res.ok) {
//         setBanner({ type: 'success', text: successMessage });
//       } else {
//         const errData = res ? await res.json().catch(() => ({})) : {};
//         setBanner({
//           type: 'warning',
//           text:
//             errData?.message ||
//             `${successMessage} (Saved locally; check backend route)`,
//         });
//       }
//     } finally {
//       setSaving(false);
//     }
//   };

//   const resetForm = () => {
//     setEditingId(null);
//     setForm({
//       title: '',
//       fullAddress: '',
//       city: 'Addis Ababa',
//       region: 'Oromia',
//       phone: baseUser?.phone || '+251 912 345 678',
//       lat: 9.0054,
//       lng: 38.7636,
//     });
//   };

//   const handleFormSubmit = async (e) => {
//     e.preventDefault();
//     const cleanTitle = form.title.trim();
//     const cleanFullAddress = form.fullAddress.trim();
//     const cleanPhone = form.phone.trim();

//     if (!cleanTitle || !cleanFullAddress || !cleanPhone) {
//       setBanner({
//         type: 'warning',
//         text: 'Please fill in Address Title, Full Address, and Phone Number.',
//       });
//       return;
//     }

//     let nextList;
//     if (editingId) {
//       nextList = addresses.map((addr) =>
//         addr.id === editingId
//           ? {
//               ...addr,
//               title: cleanTitle,
//               fullAddress: cleanFullAddress,
//               city: form.city,
//               region: form.region,
//               phone: cleanPhone,
//               lat: form.lat,
//               lng: form.lng,
//             }
//           : addr
//       );
//     } else {
//       const isFirst = addresses.length === 0;
//       const newEntry = {
//         id: `addr-${Date.now()}`,
//         title: cleanTitle,
//         fullAddress: cleanFullAddress,
//         city: form.city,
//         region: form.region,
//         phone: cleanPhone,
//         lat: form.lat,
//         lng: form.lng,
//         image:
//           ADDRESS_THUMBNAILS[addresses.length % ADDRESS_THUMBNAILS.length],
//         isDefault: isFirst,
//       };
//       nextList = [...addresses, newEntry];
//     }

//     await persistAddressesToDb(
//       nextList,
//       editingId
//         ? 'Address updated in database.'
//         : 'New address saved to database.'
//     );
//     resetForm();
//   };

//   const handleEditClick = (addr) => {
//     setEditingId(addr.id);
//     setForm({
//       title: addr.title || '',
//       fullAddress: addr.fullAddress || '',
//       city: addr.city || 'Addis Ababa',
//       region: addr.region || 'Oromia',
//       phone: addr.phone || '+251 912 345 678',
//       lat: addr.lat ?? 9.0054,
//       lng: addr.lng ?? 38.7636,
//     });
//   };

//   const handleSetDefault = async (id) => {
//     const nextList = addresses.map((addr) => ({
//       ...addr,
//       isDefault: addr.id === id,
//     }));
//     await persistAddressesToDb(nextList, 'Default delivery address updated.');
//   };

//   const handleDelete = async (id) => {
//     const remaining = addresses.filter((addr) => addr.id !== id);
//     if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
//       remaining[0] = { ...remaining[0], isDefault: true };
//     }
//     if (editingId === id) {
//       resetForm();
//     }
//     const maxPage = Math.max(1, Math.ceil(remaining.length / ITEMS_PER_PAGE));
//     if (currentPage > maxPage) {
//       setCurrentPage(maxPage);
//     }
//     await persistAddressesToDb(remaining, 'Address removed from database.');
//   };

//   const handleMapPresetSelect = (spot) => {
//     setForm((prev) => ({
//       ...prev,
//       title: prev.title || spot.title,
//       fullAddress: spot.fullAddress,
//       city: spot.city,
//       region: spot.region,
//       lat: spot.lat,
//       lng: spot.lng,
//     }));
//     setIsMapOpen(false);
//   };

//   const totalPages = Math.max(1, Math.ceil(addresses.length / ITEMS_PER_PAGE));
//   const safePage = Math.min(currentPage, totalPages);
//   const paginatedAddresses = addresses.slice(
//     (safePage - 1) * ITEMS_PER_PAGE,
//     safePage * ITEMS_PER_PAGE
//   );

//   return (
//     <div className="min-h-full bg-[#FFFDF9] text-slate-900 p-4 sm:p-6 space-y-5 font-sans">
//       {/* Feedback Toast Banner */}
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
//       <div className="rounded-3xl bg-gradient-to-r from-[#FFF7ED] via-[#FFFBF5] to-[#FFEDD5]/75 border border-orange-100 px-6 py-4 flex items-center justify-between gap-4 relative overflow-hidden">
//         <div className="flex items-center gap-4 z-10">
//           <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#FF7A1A] to-[#F97316] text-white flex items-center justify-center shadow-md shadow-orange-200 shrink-0">
//             <MapPin size={26} strokeWidth={2.3} />
//           </div>
//           <div>
//             <h1 className="text-2xl sm:text-[26px] font-black tracking-tight text-slate-900 leading-tight">
//               Address Book
//             </h1>
//             <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
//               Manage your delivery addresses
//             </p>
//           </div>
//         </div>

//         {/* Decorative Cloche Illustration */}
//         <div className="hidden sm:flex items-center justify-center relative pr-2">
//           <div className="relative flex flex-col items-center">
//             <div className="flex items-center gap-1 mb-0.5 text-[#F97316]">
//               <span className="w-1 h-2.5 bg-[#F97316] rounded-full -rotate-12" />
//               <span className="w-1 h-3 bg-[#F97316] rounded-full" />
//               <span className="w-1 h-2.5 bg-[#F97316] rounded-full rotate-12" />
//             </div>
//             <div className="w-3 h-2 rounded-full bg-[#FDBA74]" />
//             <div className="w-20 h-10 rounded-t-full bg-gradient-to-b from-[#FDBA74] to-[#FB923C]" />
//             <div className="w-24 h-2 rounded-full bg-[#F97316] mt-0.5" />
//           </div>
//         </div>
//       </div>

//       {/* Main Two-Column Content Grid */}
//       <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
//         {/* Left Column: Saved Address Cards + Info Box + Pagination */}
//         <div className="lg:col-span-7 space-y-4">
//           {loading ? (
//             <div className="space-y-4">
//               {[1, 2, 3].map((skeleton) => (
//                 <div
//                   key={skeleton}
//                   className="rounded-3xl bg-white border border-orange-100 p-4 flex items-center gap-4 animate-pulse"
//                 >
//                   <div className="w-24 h-24 rounded-2xl bg-orange-100/70 shrink-0" />
//                   <div className="flex-1 space-y-2.5">
//                     <div className="h-4 w-40 bg-slate-200 rounded-lg" />
//                     <div className="h-3 w-56 bg-slate-100 rounded-lg" />
//                     <div className="h-3 w-36 bg-slate-100 rounded-lg" />
//                   </div>
//                 </div>
//               ))}
//             </div>
//           ) : paginatedAddresses.length === 0 ? (
//             <div className="rounded-3xl bg-white border border-orange-100 p-8 text-center space-y-2.5 shadow-2xs">
//               <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#F97316] flex items-center justify-center mx-auto">
//                 <MapPin size={22} />
//               </div>
//               <h2 className="text-base font-black text-slate-900">
//                 No saved addresses yet
//               </h2>
//               <p className="text-xs text-slate-500 max-w-sm mx-auto">
//                 Use the Add New Address form on the right to save your first
//                 delivery address to your account.
//               </p>
//             </div>
//           ) : (
//             <div className="space-y-4">
//               {paginatedAddresses.map((addr, idx) => (
//                 <div
//                   key={addr.id}
//                   onClick={() => handleSetDefault(addr.id)}
//                   className={`rounded-3xl bg-white p-4 transition cursor-pointer relative flex items-center justify-between gap-4 ${
//                     addr.isDefault
//                       ? 'border-2 border-[#FB923C] shadow-sm shadow-orange-100/80'
//                       : 'border border-slate-200/80 hover:border-orange-200 shadow-2xs'
//                   }`}
//                 >
//                   {/* Top-Right Default Star Badge */}
//                   {addr.isDefault && (
//                     <span className="absolute -top-2.5 right-4 px-3 py-0.5 rounded-lg bg-[#F97316] text-white text-[11px] font-extrabold inline-flex items-center gap-1 shadow-xs">
//                       <Star size={11} className="fill-white text-white" />
//                       <span>Default</span>
//                     </span>
//                   )}

//                   <div className="flex items-center gap-4 min-w-0 flex-1">
//                     {/* Left Photo Thumbnail */}
//                     <div className="w-24 h-24 sm:w-28 sm:h-24 rounded-2xl overflow-hidden border border-slate-100 shrink-0 bg-orange-50">
//                       <img
//                         src={
//                           addr.image ||
//                           ADDRESS_THUMBNAILS[idx % ADDRESS_THUMBNAILS.length]
//                         }
//                         alt={addr.title}
//                         onError={(e) => {
//                           e.currentTarget.onerror = null;
//                           e.currentTarget.src = ADDRESS_THUMBNAILS[0];
//                         }}
//                         className="w-full h-full object-cover"
//                       />
//                     </div>

//                     {/* Middle Address Details + Action Pills */}
//                     <div className="min-w-0 flex-1 space-y-1.5">
//                       <h3 className="text-base font-black text-slate-900 truncate">
//                         {addr.title}
//                       </h3>

//                       <div className="flex items-center gap-1.5 text-xs text-slate-600">
//                         <MapPin
//                           size={13}
//                           className="text-[#F97316] shrink-0"
//                         />
//                         <span className="truncate">{addr.fullAddress}</span>
//                       </div>

//                       <div className="flex items-center gap-1.5 text-xs text-slate-700 font-medium">
//                         <Phone
//                           size={13}
//                           className="text-slate-700 fill-slate-700 shrink-0"
//                         />
//                         <span>{addr.phone}</span>
//                       </div>

//                       {/* Action Pills Row */}
//                       <div
//                         className="flex flex-wrap items-center gap-2 pt-1"
//                         onClick={(e) => e.stopPropagation()}
//                       >
//                         <button
//                           type="button"
//                           onClick={() => handleEditClick(addr)}
//                           className="px-3 py-1 rounded-lg bg-indigo-50/90 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
//                         >
//                           <Pencil size={11} />
//                           <span>Edit</span>
//                         </button>

//                         <button
//                           type="button"
//                           onClick={() => handleDelete(addr.id)}
//                           className="px-3 py-1 rounded-lg bg-rose-50/90 hover:bg-rose-100 text-rose-600 text-[11px] font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
//                         >
//                           <Trash2 size={11} />
//                           <span>Delete</span>
//                         </button>

//                         {!addr.isDefault && (
//                           <button
//                             type="button"
//                             onClick={() => handleSetDefault(addr.id)}
//                             className="px-3 py-1 rounded-lg bg-orange-50/90 hover:bg-orange-100 text-[#EA580C] text-[11px] font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
//                           >
//                             <Star size={11} />
//                             <span>Set Default</span>
//                           </button>
//                         )}
//                       </div>
//                     </div>
//                   </div>

//                   {/* Right Selection Radio Indicator */}
//                   <div className="shrink-0 pr-1">
//                     <span
//                       className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${
//                         addr.isDefault
//                           ? 'border-[#F97316]'
//                           : 'border-slate-300'
//                       }`}
//                     >
//                       {addr.isDefault && (
//                         <span className="w-2.5 h-2.5 rounded-full bg-[#F97316]" />
//                       )}
//                     </span>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}

//           {/* Tip Banner */}
//           <div className="rounded-2xl bg-[#FFFDF9] border border-orange-100/90 px-4 py-3 flex items-center gap-3 text-xs text-slate-600 shadow-2xs">
//             <span className="w-5 h-5 rounded-full bg-[#F97316] text-white flex items-center justify-center shrink-0">
//               <Info size={12} />
//             </span>
//             <span className="font-medium">
//               You can save multiple addresses for faster checkout.
//             </span>
//           </div>

//           {/* Pagination Bar */}
//           {addresses.length > ITEMS_PER_PAGE && (
//             <div className="flex items-center justify-center gap-2 pt-1">
//               <button
//                 type="button"
//                 disabled={safePage <= 1}
//                 onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
//                 aria-label="Previous page"
//                 className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-orange-50 disabled:opacity-40 flex items-center justify-center transition cursor-pointer"
//               >
//                 <ChevronLeft size={14} />
//               </button>

//               {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
//                 (pageNum) => {
//                   const active = pageNum === safePage;
//                   return (
//                     <button
//                       key={pageNum}
//                       type="button"
//                       onClick={() => setCurrentPage(pageNum)}
//                       className={`w-8 h-8 rounded-lg text-xs font-extrabold transition cursor-pointer ${
//                         active
//                           ? 'bg-[#F97316] text-white shadow-xs'
//                           : 'bg-white border border-slate-200 text-slate-700 hover:bg-orange-50'
//                       }`}
//                     >
//                       {pageNum}
//                     </button>
//                   );
//                 }
//               )}

//               <button
//                 type="button"
//                 disabled={safePage >= totalPages}
//                 onClick={() =>
//                   setCurrentPage((p) => Math.min(totalPages, p + 1))
//                 }
//                 aria-label="Next page"
//                 className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-orange-50 disabled:opacity-40 flex items-center justify-center transition cursor-pointer"
//               >
//                 <ChevronRight size={14} />
//               </button>
//             </div>
//           )}
//         </div>

//         {/* Right Column: Add / Edit New Address Form Card */}
//         <div className="lg:col-span-5">
//           <div className="rounded-3xl bg-white border border-orange-100 overflow-hidden shadow-sm">
//             {/* Orange Gradient Header */}
//             <div className="bg-gradient-to-r from-[#F97316] to-[#FB923C] px-5 py-3.5 flex items-center justify-between text-white">
//               <div className="flex items-center gap-2.5">
//                 <span className="w-6 h-6 rounded-md bg-white text-[#F97316] flex items-center justify-center font-black">
//                   <Plus size={15} strokeWidth={2.8} />
//                 </span>
//                 <h2 className="text-base font-black tracking-tight">
//                   {editingId ? 'Edit Address' : 'Add New Address'}
//                 </h2>
//               </div>

//               {editingId && (
//                 <button
//                   type="button"
//                   onClick={resetForm}
//                   className="text-[11px] font-bold bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-lg transition cursor-pointer"
//                 >
//                   Cancel Edit
//                 </button>
//               )}
//             </div>

//             {/* Form Body */}
//             <form onSubmit={handleFormSubmit} className="p-5 space-y-4">
//               {/* Address Title */}
//               <div>
//                 <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
//                   Address Title <span className="text-rose-500">*</span>
//                 </label>
//                 <div className="relative">
//                   <Home
//                     size={15}
//                     className="text-slate-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
//                   />
//                   <input
//                     type="text"
//                     required
//                     placeholder="e.g. Home, Office, etc."
//                     value={form.title}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, title: e.target.value }))
//                     }
//                     className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#F97316]"
//                   />
//                 </div>
//               </div>

//               {/* Full Address */}
//               <div>
//                 <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
//                   Full Address <span className="text-rose-500">*</span>
//                 </label>
//                 <div className="relative">
//                   <MapPin
//                     size={15}
//                     className="text-slate-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
//                   />
//                   <input
//                     type="text"
//                     required
//                     placeholder="Enter your complete address..."
//                     value={form.fullAddress}
//                     onChange={(e) =>
//                       setForm((prev) => ({
//                         ...prev,
//                         fullAddress: e.target.value,
//                       }))
//                     }
//                     className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#F97316]"
//                   />
//                 </div>
//               </div>

//               {/* City & Region Two-Column Row */}
//               <div className="grid grid-cols-2 gap-3">
//                 <div>
//                   <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
//                     City <span className="text-rose-500">*</span>
//                   </label>
//                   <div className="relative">
//                     <Building2
//                       size={14}
//                       className="text-slate-700 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
//                     />
//                     <select
//                       value={form.city}
//                       onChange={(e) =>
//                         setForm((prev) => ({ ...prev, city: e.target.value }))
//                       }
//                       className="w-full appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-8 py-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#F97316] cursor-pointer"
//                     >
//                       {ETHIOPIAN_CITIES.map((city) => (
//                         <option key={city} value={city}>
//                           {city}
//                         </option>
//                       ))}
//                     </select>
//                     <ChevronDown
//                       size={14}
//                       className="text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
//                     Region <span className="text-rose-500">*</span>
//                   </label>
//                   <div className="relative">
//                     <Landmark
//                       size={14}
//                       className="text-slate-700 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
//                     />
//                     <select
//                       value={form.region}
//                       onChange={(e) =>
//                         setForm((prev) => ({
//                           ...prev,
//                           region: e.target.value,
//                         }))
//                       }
//                       className="w-full appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-8 py-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#F97316] cursor-pointer"
//                     >
//                       {ETHIOPIAN_REGIONS.map((region) => (
//                         <option key={region} value={region}>
//                           {region}
//                         </option>
//                       ))}
//                     </select>
//                     <ChevronDown
//                       size={14}
//                       className="text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
//                     />
//                   </div>
//                 </div>
//               </div>

//               {/* Phone Number */}
//               <div>
//                 <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
//                   Phone Number <span className="text-rose-500">*</span>
//                 </label>
//                 <div className="relative">
//                   <Phone
//                     size={14}
//                     className="text-slate-700 fill-slate-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
//                   />
//                   <input
//                     type="text"
//                     required
//                     placeholder="+251 912 345 678"
//                     value={form.phone}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, phone: e.target.value }))
//                     }
//                     className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#F97316]"
//                   />
//                 </div>
//               </div>

//               {/* Interactive Map Preview Box */}
//               <div className="rounded-2xl border border-slate-200 overflow-hidden relative h-32 bg-[#ECEAE4]">
//                 {/* Stylized Street Map Grid SVG */}
//                 <svg
//                   viewBox="0 0 400 160"
//                   className="w-full h-full object-cover"
//                   aria-hidden="true"
//                 >
//                   <rect width="400" height="160" fill="#F3F1EC" />
//                   <path
//                     d="M0 40 L400 75 M0 115 L400 95 M90 0 L125 160 M265 0 L240 160"
//                     stroke="#FFFFFF"
//                     strokeWidth="9"
//                   />
//                   <path
//                     d="M0 78 L400 45"
//                     stroke="#FDE68A"
//                     strokeWidth="6"
//                   />
//                   <rect
//                     x="20"
//                     y="12"
//                     width="55"
//                     height="22"
//                     rx="4"
//                     fill="#DCFCE7"
//                   />
//                   <rect
//                     x="290"
//                     y="108"
//                     width="85"
//                     height="36"
//                     rx="6"
//                     fill="#DCFCE7"
//                   />
//                 </svg>

//                 {/* Center Red Map Pin */}
//                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
//                   <div className="w-8 h-8 rounded-full bg-rose-600/15 flex items-center justify-center">
//                     <MapPin
//                       size={24}
//                       className="text-rose-600 fill-rose-600 drop-shadow"
//                     />
//                   </div>
//                 </div>

//                 {/* Top-Right "Pick on Map" Button */}
//                 <button
//                   type="button"
//                   onClick={() => setIsMapOpen(true)}
//                   className="absolute top-2.5 right-2.5 px-3 py-1 rounded-lg bg-white hover:bg-orange-50 text-slate-800 border border-slate-200 text-[11px] font-bold inline-flex items-center gap-1 shadow-xs transition cursor-pointer"
//                 >
//                   <MapPin size={12} className="text-slate-700" />
//                   <span>Pick on Map</span>
//                 </button>

//                 {/* Bottom-Right Zoom Controls */}
//                 <div className="absolute bottom-2 right-2.5 flex flex-col rounded-lg bg-white border border-slate-200 overflow-hidden shadow-2xs">
//                   <button
//                     type="button"
//                     onClick={() => setIsMapOpen(true)}
//                     className="w-6 h-5 text-xs font-bold text-slate-700 hover:bg-slate-50 border-b border-slate-200 cursor-pointer"
//                   >
//                     +
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() => setIsMapOpen(true)}
//                     className="w-6 h-5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
//                   >
//                     −
//                   </button>
//                 </div>
//               </div>

//               {/* Save Address CTA Button */}
//               <button
//                 type="submit"
//                 disabled={saving}
//                 className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#FF7A1A] to-[#F97316] hover:from-[#F97316] hover:to-[#EA580C] disabled:opacity-60 text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md shadow-orange-200 transition cursor-pointer"
//               >
//                 <Save size={16} />
//                 <span>
//                   {saving
//                     ? 'Saving...'
//                     : editingId
//                       ? 'Update Address'
//                       : 'Save Address'}
//                 </span>
//               </button>
//             </form>
//           </div>
//         </div>
//       </div>

//       {/* Quick Location Picker Modal */}
//       {isMapOpen && (
//         <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-2xs flex items-center justify-center p-4">
//           <div className="bg-white rounded-3xl border border-orange-100 max-w-md w-full p-5 shadow-xl space-y-4">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center gap-2">
//                 <MapPin size={17} className="text-[#F97316]" />
//                 <h3 className="text-base font-black text-slate-900">
//                   Select Delivery Area
//                 </h3>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => setIsMapOpen(false)}
//                 className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
//               >
//                 <X size={16} />
//               </button>
//             </div>

//             <div className="space-y-2">
//               {[
//                 {
//                   title: 'Bole, Addis Ababa',
//                   fullAddress: 'Bole, Addis Ababa, Ethiopia',
//                   city: 'Addis Ababa',
//                   region: 'Addis Ababa',
//                   lat: 8.9806,
//                   lng: 38.7578,
//                 },
//                 {
//                   title: 'Piassa, Addis Ababa',
//                   fullAddress: 'Piassa, Addis Ababa, Ethiopia',
//                   city: 'Addis Ababa',
//                   region: 'Addis Ababa',
//                   lat: 9.0331,
//                   lng: 38.7501,
//                 },
//                 {
//                   title: 'Megenagna, Addis Ababa',
//                   fullAddress: 'Megenagna, Addis Ababa, Ethiopia',
//                   city: 'Addis Ababa',
//                   region: 'Addis Ababa',
//                   lat: 9.0205,
//                   lng: 38.8024,
//                 },
//                 {
//                   title: 'Kazanchis, Addis Ababa',
//                   fullAddress: 'Kazanchis, Addis Ababa, Ethiopia',
//                   city: 'Addis Ababa',
//                   region: 'Addis Ababa',
//                   lat: 9.0156,
//                   lng: 38.7689,
//                 },
//               ].map((spot) => (
//                 <button
//                   key={spot.title}
//                   type="button"
//                   onClick={() => handleMapPresetSelect(spot)}
//                   className="w-full text-left p-3 rounded-2xl border border-slate-200 hover:border-[#F97316] hover:bg-orange-50/50 flex items-center justify-between gap-3 transition cursor-pointer"
//                 >
//                   <div>
//                     <p className="text-xs font-extrabold text-slate-900">
//                       {spot.title}
//                     </p>
//                     <p className="text-[11px] text-slate-500">
//                       {spot.fullAddress}
//                     </p>
//                   </div>
//                   <Check size={15} className="text-[#F97316]" />
//                 </button>
//               ))}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }












// frontend/src/pages/customer/AddressBook.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  MapPin,
  Home,
  Phone,
  Building2,
  Landmark,
  Pencil,
  Trash2,
  Star,
  Plus,
  Save,
  Info,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Crosshair,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const ADDRESS_THUMBNAILS = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=320&q=80',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=320&q=80',
  'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=320&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=320&q=80',
];

const ETHIOPIAN_CITIES = [
  'Addis Ababa',
  'Adama',
  'Bahir Dar',
  'Hawassa',
  'Mekelle',
  'Dire Dawa',
  'Gondar',
  'Jimma',
  'Bishoftu',
  'Injibara',
];

const ETHIOPIAN_REGIONS = [
  'Addis Ababa',
  'Oromia',
  'Amhara',
  'Sidama',
  'Tigray',
  'Somali',
  'SNNPR',
  'Dire Dawa',
  'Harari',
  'Afar',
];

const CITY_COORDS = {
  'Addis Ababa': { lat: 9.03, lng: 38.74 },
  Adama: { lat: 8.54, lng: 39.27 },
  'Bahir Dar': { lat: 11.5936, lng: 37.3908 },
  Hawassa: { lat: 7.0621, lng: 38.4763 },
  Mekelle: { lat: 13.4967, lng: 39.4753 },
  'Dire Dawa': { lat: 9.6009, lng: 41.8501 },
  Gondar: { lat: 12.6, lng: 37.4667 },
  Jimma: { lat: 7.6739, lng: 36.8344 },
  Bishoftu: { lat: 8.7522, lng: 38.9785 },
  Injibara: { lat: 10.95, lng: 36.9333 },
};

const ITEMS_PER_PAGE = 3;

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

function normalizeAddress(raw, index = 0) {
  if (!raw || typeof raw !== 'object') return null;
  const fullAddress =
    raw.fullAddress ||
    raw.full_address ||
    raw.label ||
    raw.address ||
    raw.street ||
    '';
  const title =
    raw.title ||
    raw.name ||
    (fullAddress
      ? fullAddress.split(',').slice(0, 2).join(',').trim()
      : `Address #${index + 1}`);

  return {
    id: String(raw.id ?? `addr-${Date.now()}-${index}`),
    title,
    fullAddress: fullAddress || title,
    city: raw.city || 'Addis Ababa',
    region: raw.region || 'Oromia',
    phone: raw.phone || raw.phone_number || '+251 912 345 678',
    lat: Number.isFinite(Number(raw.lat)) ? Number(raw.lat) : 9.03,
    lng: Number.isFinite(Number(raw.lng)) ? Number(raw.lng) : 38.74,
    image:
      raw.image ||
      ADDRESS_THUMBNAILS[index % ADDRESS_THUMBNAILS.length],
    isDefault: Boolean(raw.isDefault ?? raw.is_default ?? index === 0),
  };
}

/**
 * Interactive Leaflet map picker using Leaflet's core library directly
 * (avoids React 19 peer dependency conflicts with react-leaflet@5).
 * Install dependency with: npm install leaflet
 */
function DeliveryMapPicker({
  lat,
  lng,
  city,
  region,
  onSelectLocation,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const pickingRef = useRef(false);

  const [picking, setPicking] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [geocoding, setGeocoding] = useState(false);

  useEffect(() => {
    pickingRef.current = picking;
  }, [picking]);

  const reverseGeocodeAndNotify = useCallback(
    async (nextLat, nextLng) => {
      const roundedLat = Number(nextLat.toFixed(6));
      const roundedLng = Number(nextLng.toFixed(6));
      setGeocoding(true);

      let resolvedAddress = `${city}, ${region} (${roundedLat}, ${roundedLng})`;
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${roundedLat}&lon=${roundedLng}`
        );
        if (res.ok) {
          const data = await res.json();
          if (data?.display_name) {
            resolvedAddress = data.display_name;
          }
        }
      } catch {
        // Fallback to coordinate address string
      } finally {
        setGeocoding(false);
      }

      onSelectLocation({
        lat: roundedLat,
        lng: roundedLng,
        fullAddress: resolvedAddress,
      });
    },
    [city, region, onSelectLocation]
  );

  useEffect(() => {
    let isMounted = true;

    async function initLeaflet() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;
      try {
        const L = (await import('leaflet')).default;
        await import('leaflet/dist/leaflet.css');

        if (!isMounted || !mapContainerRef.current) return;

        const startLat = Number.isFinite(Number(lat)) ? Number(lat) : 9.03;
        const startLng = Number.isFinite(Number(lng)) ? Number(lng) : 38.74;

        const map = L.map(mapContainerRef.current, {
          center: [startLat, startLng],
          zoom: 14,
          zoomControl: true,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap',
          maxZoom: 19,
        }).addTo(map);

        const markerIcon = L.divIcon({
          className: 'custom-pin-wrapper',
          html: `<div style="width:22px;height:22px;border-radius:9999px;background:#e11d48;border:3px solid #ffffff;box-shadow:0 3px 10px rgba(0,0,0,0.35);transform:translate(-50%,-50%);"></div>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        });

        const marker = L.marker([startLat, startLng], { icon: markerIcon }).addTo(
          map
        );

        map.on('click', (e) => {
          if (!pickingRef.current) return;
          marker.setLatLng(e.latlng);
          setPicking(false);
          reverseGeocodeAndNotify(e.latlng.lat, e.latlng.lng);
        });

        mapInstanceRef.current = map;
        markerRef.current = marker;
        setMapReady(true);

        setTimeout(() => {
          map.invalidateSize();
        }, 120);
      } catch {
        if (isMounted) setMapReady(false);
      }
    }

    initLeaflet();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Pan map & move marker when lat/lng updates from form or city change
  useEffect(() => {
    const nextLat = Number(lat);
    const nextLng = Number(lng);
    if (!Number.isFinite(nextLat) || !Number.isFinite(nextLng)) return;
    if (mapInstanceRef.current && markerRef.current) {
      markerRef.current.setLatLng([nextLat, nextLng]);
      mapInstanceRef.current.setView([nextLat, nextLng], mapInstanceRef.current.getZoom(), {
        animate: true,
      });
    }
  }, [lat, lng]);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        reverseGeocodeAndNotify(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        // Ignore geolocation permission denial
      }
    );
  };

  return (
    <div className="pt-1">
      <div
        className={`relative h-48 w-full rounded-2xl overflow-hidden border transition ${
          picking
            ? 'border-[#F97316] ring-2 ring-orange-200'
            : 'border-slate-200'
        } bg-[#dfdcd3]`}
      >
        {/* Leaflet Map Canvas */}
        <div
          ref={mapContainerRef}
          className={`h-full w-full z-0 ${picking ? 'cursor-crosshair' : ''}`}
        />

        {/* Fallback visual if leaflet package isn't installed yet */}
        {!mapReady && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#cbc7be] text-slate-700 px-4 text-center">
            <MapPin size={24} className="text-rose-600 mb-1" />
            <p className="text-xs font-bold">
              Install <code className="bg-white/70 px-1.5 py-0.5 rounded">leaflet</code> to load live map tiles
            </p>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Coordinates: {Number(lat).toFixed(4)}, {Number(lng).toFixed(4)}
            </p>
          </div>
        )}

        {/* Top-Right Controls: Pick on Map + GPS */}
        <div className="absolute top-3 right-3 z-[400] flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            title="Use current GPS location"
            className="p-2 rounded-xl bg-white/95 hover:bg-white text-slate-700 shadow-sm border border-slate-200/80 transition cursor-pointer"
          >
            <Crosshair size={14} />
          </button>

          <button
            type="button"
            onClick={() => setPicking((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm border transition cursor-pointer ${
              picking
                ? 'bg-[#F97316] text-white border-[#F97316]'
                : 'bg-white/95 hover:bg-white text-slate-800 border-slate-200/80'
            }`}
          >
            <MapPin size={13} className={picking ? 'text-white' : 'text-rose-600'} />
            <span>{picking ? 'Click map to pin...' : 'Pick on Map'}</span>
          </button>
        </div>

        {/* Bottom-Left Coordinate Pill */}
        <div className="pointer-events-none absolute bottom-2.5 left-3 z-[400] rounded-lg bg-slate-900/75 px-2.5 py-1 text-[10px] font-semibold text-white">
          {geocoding
            ? 'Resolving address...'
            : `${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}`}
        </div>
      </div>
    </div>
  );
}

export default function AddressBook() {
  const authCtx = useAuth() || {};
  const savedUser = getSavedUser();
  const baseUser = savedUser || authCtx.user || {};
  const userId = baseUser?.id ?? baseUser?._id ?? '';
  const userKey = String(userId || baseUser?.email || 'default');

  const addressesStorageKey = `tastybite_v2_addresses_${userKey}`;
  const profileStorageKey = `tastybite_v2_profile_${userKey}`;

  const [addresses, setAddresses] = useState(() => {
    const cached = readStorage(addressesStorageKey, []);
    return Array.isArray(cached)
      ? cached.map((item, i) => normalizeAddress(item, i)).filter(Boolean)
      : [];
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [banner, setBanner] = useState(null);

  const [form, setForm] = useState({
    title: '',
    fullAddress: '',
    city: 'Addis Ababa',
    region: 'Oromia',
    phone: baseUser?.phone || '+251 912 345 678',
    lat: 9.03,
    lng: 38.74,
  });

  const authHeaders = useCallback(() => {
    const token = getToken();
    const headers = {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  }, []);

  // Fetch real addresses from MySQL backend
  const fetchAddressesFromDb = useCallback(async () => {
    setLoading(true);
    try {
      const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
      const endpoints = [
        `${API_BASE}/users/addresses${query}`,
        `${API_BASE}/users/profile${query}`,
      ];

      let fetchedList = null;

      for (const url of endpoints) {
        const res = await fetch(url, {
          headers: authHeaders(),
          cache: 'no-store',
        }).catch(() => null);

        if (!res || !res.ok) continue;

        const data = await res.json().catch(() => ({}));
        const candidateArray =
          data?.addresses ||
          data?.data?.addresses ||
          data?.user?.addresses ||
          data?.data?.user?.addresses;

        if (Array.isArray(candidateArray) && candidateArray.length > 0) {
          fetchedList = candidateArray
            .map((item, idx) => normalizeAddress(item, idx))
            .filter(Boolean);
          break;
        }

        const userRecord = data?.user || data?.data?.user || data?.data || data;
        const singleAddr = userRecord?.address || userRecord?.location || '';
        if (typeof singleAddr === 'string' && singleAddr.trim()) {
          fetchedList = [
            normalizeAddress(
              {
                id: `addr-db-${userRecord.id || userId || 1}`,
                title: singleAddr.split(',').slice(0, 2).join(',').trim(),
                fullAddress: singleAddr.trim(),
                city: userRecord.city || 'Addis Ababa',
                region: userRecord.region || 'Oromia',
                phone: userRecord.phone || baseUser?.phone || '+251 912 345 678',
                isDefault: true,
              },
              0
            ),
          ];
          break;
        }
      }

      if (fetchedList && fetchedList.length > 0) {
        if (!fetchedList.some((a) => a.isDefault)) {
          fetchedList[0].isDefault = true;
        }
        setAddresses(fetchedList);
        writeStorage(addressesStorageKey, fetchedList);
      }
    } catch {
      // Keep locally cached addresses on network issue
    } finally {
      setLoading(false);
    }
  }, [userId, baseUser?.phone, authHeaders, addressesStorageKey]);

  useEffect(() => {
    fetchAddressesFromDb();
  }, [fetchAddressesFromDb]);

  // Persist list to MySQL database and localStorage
  const persistAddressesToDb = async (nextList, successMessage) => {
    const normalized = nextList.map((item, idx) => ({
      ...item,
      label: item.fullAddress,
      type:
        item.title.toLowerCase().includes('work') ||
        item.title.toLowerCase().includes('office')
          ? 'work'
          : 'home',
      image: item.image || ADDRESS_THUMBNAILS[idx % ADDRESS_THUMBNAILS.length],
    }));

    setAddresses(normalized);
    writeStorage(addressesStorageKey, normalized);

    const defaultItem =
      normalized.find((a) => a.isDefault) || normalized[0] || null;

    if (defaultItem) {
      const existingProfile = readStorage(profileStorageKey, null);
      if (existingProfile && typeof existingProfile === 'object') {
        writeStorage(profileStorageKey, {
          ...existingProfile,
          location: defaultItem.fullAddress,
        });
      }
    }

    setSaving(true);
    try {
      const payload = {
        userId: userId || undefined,
        id: userId || undefined,
        location: defaultItem?.fullAddress || '',
        address: defaultItem?.fullAddress || '',
        addresses: normalized,
      };

      let res = await fetch(`${API_BASE}/users/addresses`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      }).catch(() => null);

      if (!res || res.status === 404) {
        res = await fetch(`${API_BASE}/users/profile`, {
          method: 'PUT',
          headers: authHeaders(),
          body: JSON.stringify(payload),
        }).catch(() => null);
      }

      if (res && res.ok) {
        setBanner({ type: 'success', text: successMessage });
      } else {
        const errData = res ? await res.json().catch(() => ({})) : {};
        setBanner({
          type: 'warning',
          text:
            errData?.message ||
            `${successMessage} (Saved locally; check backend route)`,
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      title: '',
      fullAddress: '',
      city: 'Addis Ababa',
      region: 'Oromia',
      phone: baseUser?.phone || '+251 912 345 678',
      lat: 9.03,
      lng: 38.74,
    });
  };

  const handleCityChange = (nextCity) => {
    const coords = CITY_COORDS[nextCity];
    setForm((prev) => ({
      ...prev,
      city: nextCity,
      ...(coords ? { lat: coords.lat, lng: coords.lng } : {}),
    }));
  };

  const handleMapLocationSelect = useCallback(
    ({ lat: nextLat, lng: nextLng, fullAddress: nextAddr }) => {
      setForm((prev) => ({
        ...prev,
        lat: nextLat,
        lng: nextLng,
        fullAddress: nextAddr || prev.fullAddress,
      }));
    },
    []
  );

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const cleanTitle = form.title.trim();
    const cleanFullAddress = form.fullAddress.trim();
    const cleanPhone = form.phone.trim();

    if (!cleanTitle || !cleanFullAddress || !cleanPhone) {
      setBanner({
        type: 'warning',
        text: 'Please fill in Address Title, Full Address, and Phone Number.',
      });
      return;
    }

    let nextList;
    if (editingId) {
      nextList = addresses.map((addr) =>
        addr.id === editingId
          ? {
              ...addr,
              title: cleanTitle,
              fullAddress: cleanFullAddress,
              city: form.city,
              region: form.region,
              phone: cleanPhone,
              lat: form.lat,
              lng: form.lng,
            }
          : addr
      );
    } else {
      const isFirst = addresses.length === 0;
      const newEntry = {
        id: `addr-${Date.now()}`,
        title: cleanTitle,
        fullAddress: cleanFullAddress,
        city: form.city,
        region: form.region,
        phone: cleanPhone,
        lat: form.lat,
        lng: form.lng,
        image:
          ADDRESS_THUMBNAILS[addresses.length % ADDRESS_THUMBNAILS.length],
        isDefault: isFirst,
      };
      nextList = [...addresses, newEntry];
    }

    await persistAddressesToDb(
      nextList,
      editingId
        ? 'Address updated in database.'
        : 'New address saved to database.'
    );
    resetForm();
  };

  const handleEditClick = (addr) => {
    setEditingId(addr.id);
    setForm({
      title: addr.title || '',
      fullAddress: addr.fullAddress || '',
      city: addr.city || 'Addis Ababa',
      region: addr.region || 'Oromia',
      phone: addr.phone || '+251 912 345 678',
      lat: addr.lat ?? 9.03,
      lng: addr.lng ?? 38.74,
    });
  };

  const handleSetDefault = async (id) => {
    const nextList = addresses.map((addr) => ({
      ...addr,
      isDefault: addr.id === id,
    }));
    await persistAddressesToDb(nextList, 'Default delivery address updated.');
  };

  const handleDelete = async (id) => {
    const remaining = addresses.filter((addr) => addr.id !== id);
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    if (editingId === id) {
      resetForm();
    }
    const maxPage = Math.max(1, Math.ceil(remaining.length / ITEMS_PER_PAGE));
    if (currentPage > maxPage) {
      setCurrentPage(maxPage);
    }
    await persistAddressesToDb(remaining, 'Address removed from database.');
  };

  const totalPages = Math.max(1, Math.ceil(addresses.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedAddresses = addresses.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  return (
    <div className="min-h-full bg-[#FFFDF9] text-slate-900 p-4 sm:p-6 space-y-5 font-sans">
      {/* Feedback Toast Banner */}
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
      <div className="rounded-3xl bg-gradient-to-r from-[#FFF7ED] via-[#FFFBF5] to-[#FFEDD5]/75 border border-orange-100 px-6 py-4 flex items-center justify-between gap-4 relative overflow-hidden">
        <div className="flex items-center gap-4 z-10">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#FF7A1A] to-[#F97316] text-white flex items-center justify-center shadow-md shadow-orange-200 shrink-0">
            <MapPin size={26} strokeWidth={2.3} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-[26px] font-black tracking-tight text-slate-900 leading-tight">
              Address Book
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Manage your delivery addresses
            </p>
          </div>
        </div>

        {/* Decorative Cloche Illustration */}
        <div className="hidden sm:flex items-center justify-center relative pr-2">
          <div className="relative flex flex-col items-center">
            <div className="flex items-center gap-1 mb-0.5 text-[#F97316]">
              <span className="w-1 h-2.5 bg-[#F97316] rounded-full -rotate-12" />
              <span className="w-1 h-3 bg-[#F97316] rounded-full" />
              <span className="w-1 h-2.5 bg-[#F97316] rounded-full rotate-12" />
            </div>
            <div className="w-3 h-2 rounded-full bg-[#FDBA74]" />
            <div className="w-20 h-10 rounded-t-full bg-gradient-to-b from-[#FDBA74] to-[#FB923C]" />
            <div className="w-24 h-2 rounded-full bg-[#F97316] mt-0.5" />
          </div>
        </div>
      </div>

      {/* Main Two-Column Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Saved Address Cards + Info Box + Pagination */}
        <div className="lg:col-span-7 space-y-4">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((skeleton) => (
                <div
                  key={skeleton}
                  className="rounded-3xl bg-white border border-orange-100 p-4 flex items-center gap-4 animate-pulse"
                >
                  <div className="w-24 h-24 rounded-2xl bg-orange-100/70 shrink-0" />
                  <div className="flex-1 space-y-2.5">
                    <div className="h-4 w-40 bg-slate-200 rounded-lg" />
                    <div className="h-3 w-56 bg-slate-100 rounded-lg" />
                    <div className="h-3 w-36 bg-slate-100 rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          ) : paginatedAddresses.length === 0 ? (
            <div className="rounded-3xl bg-white border border-orange-100 p-8 text-center space-y-2.5 shadow-2xs">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#F97316] flex items-center justify-center mx-auto">
                <MapPin size={22} />
              </div>
              <h2 className="text-base font-black text-slate-900">
                No saved addresses yet
              </h2>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Use the Add New Address form on the right to save your first
                delivery address to your account.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {paginatedAddresses.map((addr, idx) => (
                <div
                  key={addr.id}
                  onClick={() => handleSetDefault(addr.id)}
                  className={`rounded-3xl bg-white p-4 transition cursor-pointer relative flex items-center justify-between gap-4 ${
                    addr.isDefault
                      ? 'border-2 border-[#FB923C] shadow-sm shadow-orange-100/80'
                      : 'border border-slate-200/80 hover:border-orange-200 shadow-2xs'
                  }`}
                >
                  {addr.isDefault && (
                    <span className="absolute -top-2.5 right-4 px-3 py-0.5 rounded-lg bg-[#F97316] text-white text-[11px] font-extrabold inline-flex items-center gap-1 shadow-xs">
                      <Star size={11} className="fill-white text-white" />
                      <span>Default</span>
                    </span>
                  )}

                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div className="w-24 h-24 sm:w-28 sm:h-24 rounded-2xl overflow-hidden border border-slate-100 shrink-0 bg-orange-50">
                      <img
                        src={
                          addr.image ||
                          ADDRESS_THUMBNAILS[idx % ADDRESS_THUMBNAILS.length]
                        }
                        alt={addr.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = ADDRESS_THUMBNAILS[0];
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <h3 className="text-base font-black text-slate-900 truncate">
                        {addr.title}
                      </h3>

                      <div className="flex items-center gap-1.5 text-xs text-slate-600">
                        <MapPin
                          size={13}
                          className="text-[#F97316] shrink-0"
                        />
                        <span className="truncate">{addr.fullAddress}</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-slate-700 font-medium">
                        <Phone
                          size={13}
                          className="text-slate-700 fill-slate-700 shrink-0"
                        />
                        <span>{addr.phone}</span>
                      </div>

                      <div
                        className="flex flex-wrap items-center gap-2 pt-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleEditClick(addr)}
                          className="px-3 py-1 rounded-lg bg-indigo-50/90 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <Pencil size={11} />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(addr.id)}
                          className="px-3 py-1 rounded-lg bg-rose-50/90 hover:bg-rose-100 text-rose-600 text-[11px] font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <Trash2 size={11} />
                          <span>Delete</span>
                        </button>

                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => handleSetDefault(addr.id)}
                            className="px-3 py-1 rounded-lg bg-orange-50/90 hover:bg-orange-100 text-[#EA580C] text-[11px] font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <Star size={11} />
                            <span>Set Default</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 pr-1">
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${
                        addr.isDefault
                          ? 'border-[#F97316]'
                          : 'border-slate-300'
                      }`}
                    >
                      {addr.isDefault && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#F97316]" />
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tip Banner */}
          <div className="rounded-2xl bg-[#FFFDF9] border border-orange-100/90 px-4 py-3 flex items-center gap-3 text-xs text-slate-600 shadow-2xs">
            <span className="w-5 h-5 rounded-full bg-[#F97316] text-white flex items-center justify-center shrink-0">
              <Info size={12} />
            </span>
            <span className="font-medium">
              You can save multiple addresses for faster checkout.
            </span>
          </div>

          {/* Pagination Bar */}
          {addresses.length > ITEMS_PER_PAGE && (
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-orange-50 disabled:opacity-40 flex items-center justify-center transition cursor-pointer"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (pageNum) => {
                  const active = pageNum === safePage;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                        active
                          ? 'bg-[#F97316] text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-orange-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                }
              )}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                aria-label="Next page"
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-orange-50 disabled:opacity-40 flex items-center justify-center transition cursor-pointer"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Add / Edit New Address Form Card */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl bg-white border border-orange-100 overflow-hidden shadow-sm">
            <div className="bg-gradient-to-r from-[#F97316] to-[#FB923C] px-5 py-3.5 flex items-center justify-between text-white">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-md bg-white text-[#F97316] flex items-center justify-center font-black">
                  <Plus size={15} strokeWidth={2.8} />
                </span>
                <h2 className="text-base font-black tracking-tight">
                  {editingId ? 'Edit Address' : 'Add New Address'}
                </h2>
              </div>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-[11px] font-bold bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-lg transition cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
                  Address Title <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Home
                    size={15}
                    className="text-slate-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Home, Office, etc."
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#F97316]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
                  Full Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <MapPin
                    size={15}
                    className="text-slate-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Enter your complete address..."
                    value={form.fullAddress}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        fullAddress: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#F97316]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
                    City <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Building2
                      size={14}
                      className="text-slate-700 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    />
                    <select
                      value={form.city}
                      onChange={(e) => handleCityChange(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-8 py-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#F97316] cursor-pointer"
                    >
                      {ETHIOPIAN_CITIES.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={14}
                      className="text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
                    Region <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Landmark
                      size={14}
                      className="text-slate-700 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    />
                    <select
                      value={form.region}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          region: e.target.value,
                        }))
                      }
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-8 py-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#F97316] cursor-pointer"
                    >
                      {ETHIOPIAN_REGIONS.map((region) => (
                        <option key={region} value={region}>
                          {region}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={14}
                      className="text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
                  Phone Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone
                    size={14}
                    className="text-slate-700 fill-slate-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="+251 912 345 678"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#F97316]"
                  />
                </div>
              </div>

              {/* Interactive Map Box */}
              <DeliveryMapPicker
                lat={form.lat}
                lng={form.lng}
                city={form.city}
                region={form.region}
                onSelectLocation={handleMapLocationSelect}
              />

              {/* Save Address Button */}
              <button
                type="submit"
                disabled={saving}
                className="w-full mt-2 rounded-2xl bg-gradient-to-r from-[#EA580C] to-[#F97316] hover:from-[#C2410C] hover:to-[#EA580C] disabled:opacity-60 text-white font-extrabold text-sm py-3.5 px-5 inline-flex items-center justify-center gap-2 shadow-md shadow-orange-200/70 transition cursor-pointer"
              >
                <Save size={16} />
                <span>
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Address'
                      : 'Save Address'}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}