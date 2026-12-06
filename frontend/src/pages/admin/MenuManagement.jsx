// // src/pages/manager/MenuManagement.jsx
// import React, { useMemo, useState } from 'react';
// import {
//   UtensilsCrossed,
//   Plus,
//   Search,
//   Edit3,
//   Trash2,
//   X,
//   AlertTriangle,
//   Eye,
//   Heart,
//   LayoutGrid,
//   List,
//   ChevronLeft,
//   ChevronRight,
//   ChevronDown,
//   Zap,
//   FolderKanban,
//   ShoppingBag,
//   Star,
//   PieChart,
//   Layers,
//   ImagePlus,
// } from 'lucide-react';
// import { formatCurrency } from '../../utils/formatters';
// import useMenuManagement from '../../hooks/useMenuManagement';

// const EMPTY_FORM = {
//   name: '',
//   categoryId: '',
//   price: '',
//   description: '',
//   image_url: '',
//   available: true,
// };

// const ITEMS_PER_PAGE = 8;

// const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '');

// function resolveImageSrc(rawUrl) {
//   if (!rawUrl || typeof rawUrl !== 'string') return null;
//   const trimmed = rawUrl.trim();
//   if (!trimmed) return null;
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

// export default function MenuManagement() {
//   // All data and all server calls come from the hook (src/hooks/useMenuManagement.js)
//   const {
//     items: menuItems,
//     categories,
//     loading,
//     loadError,
//     saving,
//     notice,
//     clearNotice,
//     reload,
//     createItem,
//     updateItem,
//     deleteItem,
//   } = useMenuManagement();

//   const [searchTerm, setSearchTerm] = useState('');
//   const [selectedCategory, setSelectedCategory] = useState('all');
//   const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'available' | 'unavailable'
//   const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'name' | 'price-asc' | 'price-desc'
//   const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
//   const [currentPage, setCurrentPage] = useState(1);
//   const [favorites, setFavorites] = useState({});
//   const [brokenImages, setBrokenImages] = useState({});

//   // Modals state
//   const [isAddOpen, setIsAddOpen] = useState(false);
//   const [isEditOpen, setIsEditOpen] = useState(false);
//   const [isViewOpen, setIsViewOpen] = useState(false);
//   const [isDeleteOpen, setIsDeleteOpen] = useState(false);
//   const [currentItem, setCurrentItem] = useState(null);

//   // One form object (name, categoryId, price, description, image_url, available)
//   const [form, setForm] = useState(EMPTY_FORM);
//   const setField = (field, value) =>
//     setForm((prev) => ({ ...prev, [field]: value }));

//   const toggleFavorite = (id) => {
//     setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
//   };

//   const markImageBroken = (key) => {
//     setBrokenImages((prev) => ({ ...prev, [key]: true }));
//   };

//   // Real category counts directly from database menuItems
//   const categoryCountMap = useMemo(() => {
//     const counts = {};
//     menuItems.forEach((item) => {
//       const catName = item.category || 'Uncategorized';
//       counts[catName] = (counts[catName] || 0) + 1;
//     });
//     return counts;
//   }, [menuItems]);

//   const primaryPills = useMemo(() => {
//     const names = categories.map((c) => c.name);
//     return names.slice(0, 5);
//   }, [categories]);

//   const extraCategoryNames = useMemo(() => {
//     const names = categories.map((c) => c.name);
//     const overflow = names.slice(5);
//     const uncategorizedInItems = Object.keys(categoryCountMap).filter(
//       (name) => !names.includes(name)
//     );
//     return [...overflow, ...uncategorizedInItems];
//   }, [categories, categoryCountMap]);

//   const filteredItems = useMemo(() => {
//     const list = menuItems.filter((item) => {
//       const matchesSearch =
//         (item.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
//         (item.description || '').toLowerCase().includes(searchTerm.toLowerCase());

//       let matchesCategory = true;
//       if (selectedCategory === '__others__') {
//         matchesCategory = extraCategoryNames.includes(item.category || 'Uncategorized');
//       } else if (selectedCategory !== 'all') {
//         matchesCategory = item.category === selectedCategory;
//       }

//       const matchesStatus =
//         statusFilter === 'all' ||
//         (statusFilter === 'available' && Boolean(item.available)) ||
//         (statusFilter === 'unavailable' && !item.available);

//       return matchesSearch && matchesCategory && matchesStatus;
//     });

//     const sorted = [...list];
//     if (sortBy === 'name') {
//       sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
//     } else if (sortBy === 'price-asc') {
//       sorted.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
//     } else if (sortBy === 'price-desc') {
//       sorted.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
//     } else {
//       sorted.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
//     }
//     return sorted;
//   }, [menuItems, searchTerm, selectedCategory, extraCategoryNames, statusFilter, sortBy]);

//   const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
//   const safePage = Math.min(currentPage, totalPages);
//   const paginatedItems = filteredItems.slice(
//     (safePage - 1) * ITEMS_PER_PAGE,
//     safePage * ITEMS_PER_PAGE
//   );

//   // Real availability & order/rating stats from database records
//   const availableCount = useMemo(
//     () => menuItems.filter((i) => Boolean(i.available)).length,
//     [menuItems]
//   );
//   const outOfStockCount = Math.max(0, menuItems.length - availableCount);
//   const availablePercent =
//     menuItems.length > 0 ? Math.round((availableCount / menuItems.length) * 100) : 0;

//   const totalOrdersSum = useMemo(
//     () =>
//       menuItems.reduce(
//         (acc, item) =>
//           acc +
//           Number(
//             item.orders_count ?? item.total_orders ?? item.orderCount ?? 0
//           ),
//         0
//       ),
//     [menuItems]
//   );

//   const avgRatingDisplay = useMemo(() => {
//     const rated = menuItems.filter((i) => Number(i.rating ?? i.avg_rating) > 0);
//     if (rated.length === 0) return '0.0';
//     const avg =
//       rated.reduce(
//         (s, i) => s + Number(i.rating ?? i.avg_rating),
//         0
//       ) / rated.length;
//     return avg.toFixed(1);
//   }, [menuItems]);

//   const handleOpenAdd = () => {
//     clearNotice();
//     setForm({ ...EMPTY_FORM, categoryId: categories[0] ? categories[0].id : '' });
//     setIsAddOpen(true);
//   };

//   // The popup closes ONLY if the server accepted the dish
//   const handleAddItem = async (e) => {
//     e.preventDefault();
//     if (!form.name.trim() || form.price === '' || !form.categoryId) return;
//     const ok = await createItem({
//       ...form,
//       image_url: form.image_url.trim(),
//     });
//     if (ok) setIsAddOpen(false);
//   };

//   const handleOpenEdit = (item) => {
//     clearNotice();
//     setCurrentItem(item);
//     setForm({
//       name: item.name || '',
//       categoryId: item.categoryId ?? '',
//       price: String(item.price),
//       description: item.description || '',
//       image_url: item.image_url || item.image || item.thumbnail || '',
//       available: item.available,
//     });
//     setIsEditOpen(true);
//   };

//   const handleOpenView = (item) => {
//     setCurrentItem(item);
//     setIsViewOpen(true);
//   };

//   const handleEditItem = async (e) => {
//     e.preventDefault();
//     if (!currentItem) return;
//     const ok = await updateItem(currentItem.id, {
//       ...form,
//       image_url: form.image_url.trim(),
//     });
//     if (ok) {
//       setIsEditOpen(false);
//       setCurrentItem(null);
//     }
//   };

//   const confirmDelete = async () => {
//     if (!currentItem) return;
//     const ok = await deleteItem(currentItem.id);
//     if (ok) {
//       setIsDeleteOpen(false);
//       setCurrentItem(null);
//     }
//   };

//   const anyModalOpen = isAddOpen || isEditOpen || isViewOpen || isDeleteOpen;

//   // The server's reason when a save is refused (duplicate name, bad price...), shown inside the popup
//   const ErrorInModal = () =>
//     notice && notice.type === 'error' ? (
//       <div
//         role="alert"
//         className="p-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-100 text-xs font-semibold"
//       >
//         {notice.text}
//       </div>
//     ) : null;

//   const inputClass =
//     'w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#F97316]';

//   const getDishImage = (item) => {
//     const raw = item.image_url || item.image || item.thumbnail || '';
//     const src = resolveImageSrc(raw);
//     if (!src || brokenImages[`item-${item.id}`]) return null;
//     return src;
//   };

//   const previewImageSrc = resolveImageSrc(form.image_url);

//   const radius = 42;
//   const circumference = 2 * Math.PI * radius;
//   const availableStroke = (availablePercent / 100) * circumference;

//   return (
//     <div className="p-4 sm:p-6 space-y-5 bg-[#FFFDF9] text-slate-900 min-h-screen font-sans">
//       {/* Top Page Title & Action Banner */}
//       <div className="rounded-3xl bg-gradient-to-r from-[#FFF7ED] via-[#FFFBF5] to-[#FFEDD5]/70 border border-orange-100 px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-2xs">
//         <div className="flex items-center gap-4">
//           <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[#FF7A1A] to-[#EA580C] text-white flex items-center justify-center shadow-md shadow-orange-200 shrink-0">
//             <UtensilsCrossed className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.2} />
//           </div>
//           <div>
//             <h1 className="text-2xl sm:text-[26px] font-black tracking-tight text-slate-900 leading-tight">
//               Menu Management
//             </h1>
//             <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
//               Manage your restaurant menu items, categories and availability.
//             </p>
//           </div>
//         </div>

//         <button
//           type="button"
//           onClick={handleOpenAdd}
//           disabled={loading || categories.length === 0}
//           className="px-4 py-2.5 bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-md shadow-orange-200/80 flex items-center gap-1.5 transition-all shrink-0 self-start sm:self-auto cursor-pointer"
//         >
//           <Plus className="w-4 h-4" strokeWidth={2.6} /> Add New Menu Item
//         </button>
//       </div>

//       {/* 4 KPI Summary Cards Row (Real DB Data) */}
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
//         <div className="rounded-2xl bg-white border border-orange-100/90 px-4 py-3.5 flex items-center justify-between gap-2 shadow-2xs min-w-0">
//           <div className="flex items-center gap-3 min-w-0">
//             <div className="w-11 h-11 rounded-2xl bg-amber-100/80 text-amber-600 flex items-center justify-center shrink-0">
//               <UtensilsCrossed className="w-5 h-5" />
//             </div>
//             <div className="min-w-0">
//               <div className="text-xl sm:text-2xl font-black text-slate-900 leading-none tabular-nums">
//                 {loading ? '—' : menuItems.length}
//               </div>
//               <div className="text-xs text-slate-500 mt-1 truncate">
//                 Total Menu Items
//               </div>
//             </div>
//           </div>
//           <span className="text-[11px] font-extrabold text-emerald-600 shrink-0 whitespace-nowrap">
//             {availableCount} active
//           </span>
//         </div>

//         <div className="rounded-2xl bg-white border border-orange-100/90 px-4 py-3.5 flex items-center justify-between gap-2 shadow-2xs min-w-0">
//           <div className="flex items-center gap-3 min-w-0">
//             <div className="w-11 h-11 rounded-2xl bg-indigo-100/80 text-indigo-600 flex items-center justify-center shrink-0">
//               <LayoutGrid className="w-5 h-5" />
//             </div>
//             <div className="min-w-0">
//               <div className="text-xl sm:text-2xl font-black text-slate-900 leading-none tabular-nums">
//                 {loading ? '—' : categories.length}
//               </div>
//               <div className="text-xs text-slate-500 mt-1 truncate">
//                 Categories
//               </div>
//             </div>
//           </div>
//           <span className="text-[11px] font-extrabold text-slate-500 shrink-0 whitespace-nowrap">
//             DB synced
//           </span>
//         </div>

//         <div className="rounded-2xl bg-white border border-orange-100/90 px-4 py-3.5 flex items-center justify-between gap-2 shadow-2xs min-w-0">
//           <div className="flex items-center gap-3 min-w-0">
//             <div className="w-11 h-11 rounded-2xl bg-emerald-100/80 text-emerald-600 flex items-center justify-center shrink-0">
//               <Star className="w-5 h-5 fill-emerald-600" />
//             </div>
//             <div className="min-w-0">
//               <div className="text-xl sm:text-2xl font-black text-slate-900 leading-none tabular-nums">
//                 {loading ? '—' : avgRatingDisplay}
//               </div>
//               <div className="text-xs text-slate-500 mt-1 truncate">
//                 Average Rating
//               </div>
//             </div>
//           </div>
//           <span className="text-[11px] font-extrabold text-emerald-600 shrink-0 whitespace-nowrap">
//             {avgRatingDisplay !== '0.0' ? 'Rated' : 'No ratings'}
//           </span>
//         </div>

//         <div className="rounded-2xl bg-white border border-orange-100/90 px-4 py-3.5 flex items-center justify-between gap-2 shadow-2xs min-w-0">
//           <div className="flex items-center gap-3 min-w-0">
//             <div className="w-11 h-11 rounded-2xl bg-purple-100/80 text-purple-600 flex items-center justify-center shrink-0">
//               <ShoppingBag className="w-5 h-5" />
//             </div>
//             <div className="min-w-0">
//               <div className="text-xl sm:text-2xl font-black text-slate-900 leading-none tabular-nums truncate">
//                 {loading ? '—' : totalOrdersSum.toLocaleString()}
//               </div>
//               <div className="text-xs text-slate-500 mt-1 truncate">
//                 Total Orders
//               </div>
//             </div>
//           </div>
//           <span className="text-[11px] font-extrabold text-emerald-600 shrink-0 whitespace-nowrap">
//             {availablePercent}% avail
//           </span>
//         </div>
//       </div>

//       {/* Category Filter Pills Row (Real DB Categories & Counts) */}
//       <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
//         <button
//           type="button"
//           onClick={() => {
//             setSelectedCategory('all');
//             setCurrentPage(1);
//           }}
//           className={`px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 transition shrink-0 cursor-pointer ${
//             selectedCategory === 'all'
//               ? 'bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] text-white shadow-sm shadow-orange-200'
//               : 'bg-white border border-orange-100 text-slate-700 hover:border-orange-300'
//           }`}
//         >
//           <LayoutGrid className="w-3.5 h-3.5" />
//           <span>All Items ({menuItems.length})</span>
//         </button>

//         {primaryPills.map((catName, idx) => {
//           const active = selectedCategory === catName;
//           const count = categoryCountMap[catName] || 0;
//           const iconColors = [
//             'text-amber-600',
//             'text-orange-500',
//             'text-amber-700',
//             'text-emerald-600',
//             'text-sky-600',
//           ];
//           return (
//             <button
//               key={catName}
//               type="button"
//               onClick={() => {
//                 setSelectedCategory(catName);
//                 setCurrentPage(1);
//               }}
//               className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition shrink-0 cursor-pointer ${
//                 active
//                   ? 'bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] text-white shadow-sm shadow-orange-200'
//                   : 'bg-white border border-orange-100 text-slate-700 hover:border-orange-300'
//               }`}
//             >
//               <UtensilsCrossed
//                 className={`w-3.5 h-3.5 ${
//                   active ? 'text-white' : iconColors[idx % iconColors.length]
//                 }`}
//               />
//               <span>
//                 {catName} ({count})
//               </span>
//             </button>
//           );
//         })}

//         {extraCategoryNames.length > 0 && (
//           <button
//             type="button"
//             onClick={() => {
//               setSelectedCategory('__others__');
//               setCurrentPage(1);
//             }}
//             className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition shrink-0 cursor-pointer ${
//               selectedCategory === '__others__'
//                 ? 'bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] text-white shadow-sm shadow-orange-200'
//                 : 'bg-white border border-orange-100 text-slate-700 hover:border-orange-300'
//             }`}
//           >
//             <span>••• Others</span>
//           </button>
//         )}
//       </div>

//       {/* Notices & Load Errors */}
//       {notice && !anyModalOpen && (
//         <div
//           role="alert"
//           className={`flex items-center justify-between p-3 rounded-xl text-xs font-semibold border ${
//             notice.type === 'success'
//               ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
//               : 'bg-rose-50 text-rose-700 border-rose-200'
//           }`}
//         >
//           <span>{notice.text}</span>
//           <button
//             type="button"
//             onClick={clearNotice}
//             className="ml-3 cursor-pointer"
//             aria-label="Close message"
//           >
//             <X className="w-4 h-4" />
//           </button>
//         </div>
//       )}

//       {loadError && (
//         <div
//           role="alert"
//           className="flex items-center justify-between p-3 rounded-xl text-xs font-semibold border bg-rose-50 text-rose-700 border-rose-200"
//         >
//           <span>{loadError}</span>
//           <button
//             type="button"
//             onClick={reload}
//             className="px-3 py-1 bg-rose-600 text-white rounded-lg cursor-pointer"
//           >
//             Retry
//           </button>
//         </div>
//       )}

//       {!loading && !loadError && categories.length === 0 && (
//         <div className="p-3 rounded-xl text-xs font-semibold border bg-amber-50 text-amber-800 border-amber-200">
//           There are no categories yet, so dishes cannot be added. Create a category first.
//         </div>
//       )}

//       {/* Search + Status + Sort + Grid/List Toolbar */}
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
//         <div className="relative flex-1 max-w-sm">
//           <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
//           <input
//             type="text"
//             placeholder="Search menu items..."
//             value={searchTerm}
//             onChange={(e) => {
//               setSearchTerm(e.target.value);
//               setCurrentPage(1);
//             }}
//             className="w-full bg-white border border-orange-100 rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[#F97316]"
//           />
//         </div>

//         <div className="flex flex-wrap items-center gap-2.5">
//           <div className="relative">
//             <select
//               value={statusFilter}
//               onChange={(e) => {
//                 setStatusFilter(e.target.value);
//                 setCurrentPage(1);
//               }}
//               className="appearance-none bg-white border border-orange-100 rounded-xl pl-3.5 pr-8 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#F97316] cursor-pointer"
//             >
//               <option value="all">All Status</option>
//               <option value="available">Available</option>
//               <option value="unavailable">Out of Stock</option>
//             </select>
//             <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
//           </div>

//           <div className="flex items-center gap-1.5 text-xs text-slate-500">
//             <span className="hidden sm:inline font-medium">Sort by:</span>
//             <div className="relative">
//               <select
//                 value={sortBy}
//                 onChange={(e) => setSortBy(e.target.value)}
//                 className="appearance-none bg-white border border-orange-100 rounded-xl pl-3 pr-8 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#F97316] cursor-pointer"
//               >
//                 <option value="newest">Newest First</option>
//                 <option value="name">Name (A–Z)</option>
//                 <option value="price-asc">Price: Low to High</option>
//                 <option value="price-desc">Price: High to Low</option>
//               </select>
//               <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
//             </div>
//           </div>

//           <div className="flex items-center rounded-xl border border-orange-100 bg-white overflow-hidden">
//             <button
//               type="button"
//               onClick={() => setViewMode('grid')}
//               aria-label="Grid view"
//               className={`p-2 transition cursor-pointer ${
//                 viewMode === 'grid'
//                   ? 'bg-[#FF7A1A] text-white'
//                   : 'text-slate-500 hover:bg-orange-50'
//               }`}
//             >
//               <LayoutGrid className="w-3.5 h-3.5" />
//             </button>
//             <button
//               type="button"
//               onClick={() => setViewMode('list')}
//               aria-label="List view"
//               className={`p-2 transition cursor-pointer ${
//                 viewMode === 'list'
//                   ? 'bg-[#FF7A1A] text-white'
//                   : 'text-slate-500 hover:bg-orange-50'
//               }`}
//             >
//               <List className="w-3.5 h-3.5" />
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Menu Items Grid (4 Columns) or List */}
//       {loading ? (
//         <div className="rounded-2xl bg-white border border-orange-100 py-14 text-center text-slate-400 text-xs">
//           Loading menu...
//         </div>
//       ) : paginatedItems.length === 0 ? (
//         <div className="rounded-2xl bg-white border border-orange-100 py-14 text-center text-slate-400 text-xs">
//           No menu items found. Click &quot;+ Add New Menu Item&quot; to create one.
//         </div>
//       ) : viewMode === 'grid' ? (
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
//           {paginatedItems.map((item) => {
//             const isFav = Boolean(favorites[item.id]);
//             const dishImage = getDishImage(item);
//             return (
//               <div
//                 key={item.id}
//                 className="rounded-2xl bg-white border border-orange-100/90 hover:border-orange-300 shadow-2xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
//               >
//                 <div>
//                   <div className="relative h-32 w-full bg-gradient-to-br from-orange-50 to-amber-50/70 overflow-hidden flex items-center justify-center">
//                     {dishImage ? (
//                       <img
//                         src={dishImage}
//                         alt={item.name}
//                         onError={() => markImageBroken(`item-${item.id}`)}
//                         className="w-full h-full object-cover"
//                       />
//                     ) : (
//                       <div className="flex flex-col items-center justify-center text-orange-300 gap-1">
//                         <UtensilsCrossed className="w-8 h-8" />
//                         <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
//                           {item.category || 'Menu Item'}
//                         </span>
//                       </div>
//                     )}

//                     <span
//                       className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shadow-2xs ${
//                         item.available
//                           ? 'bg-emerald-500 text-white'
//                           : 'bg-amber-500 text-white'
//                       }`}
//                     >
//                       {item.available ? 'Available' : 'Out of Stock'}
//                     </span>

//                     <button
//                       type="button"
//                       onClick={() => toggleFavorite(item.id)}
//                       aria-label="Favorite dish"
//                       className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/35 hover:bg-black/55 text-white flex items-center justify-center transition cursor-pointer"
//                     >
//                       <Heart
//                         className={`w-3.5 h-3.5 ${
//                           isFav ? 'fill-rose-500 text-rose-500' : 'text-white'
//                         }`}
//                       />
//                     </button>
//                   </div>

//                   <div className="p-3.5 space-y-1">
//                     <div className="flex items-center justify-between gap-2">
//                       <h3 className="font-extrabold text-slate-900 text-sm truncate">
//                         {item.name}
//                       </h3>
//                     </div>
//                     <p className="text-[11px] text-slate-500 line-clamp-2 min-h-[28px]">
//                       {item.description ||
//                         'Delicious freshly prepared specialty dish.'}
//                     </p>
//                     <div className="pt-1 text-xs sm:text-sm font-black text-[#EA580C]">
//                       {formatCurrency(item.price)}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="px-3.5 py-2.5 border-t border-slate-100 flex items-center justify-between gap-1.5 text-[11px] font-bold">
//                   <button
//                     type="button"
//                     onClick={() => handleOpenEdit(item)}
//                     className="px-2 py-1 rounded-lg text-slate-700 hover:bg-orange-50 hover:text-[#EA580C] inline-flex items-center gap-1 transition cursor-pointer"
//                   >
//                     <Edit3 className="w-3 h-3" />
//                     <span>Edit</span>
//                   </button>

//                   <button
//                     type="button"
//                     onClick={() => handleOpenView(item)}
//                     className="px-2 py-1 rounded-lg text-slate-700 hover:bg-orange-50 hover:text-[#EA580C] inline-flex items-center gap-1 transition cursor-pointer"
//                   >
//                     <Eye className="w-3 h-3" />
//                     <span>View</span>
//                   </button>

//                   <button
//                     type="button"
//                     onClick={() => {
//                       clearNotice();
//                       setCurrentItem(item);
//                       setIsDeleteOpen(true);
//                     }}
//                     aria-label={`Delete ${item.name}`}
//                     className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
//                   >
//                     <Trash2 className="w-3.5 h-3.5" />
//                   </button>
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       ) : (
//         <div className="rounded-2xl bg-white border border-orange-100 divide-y divide-slate-100 overflow-hidden">
//           {paginatedItems.map((item) => {
//             const dishImage = getDishImage(item);
//             return (
//               <div
//                 key={item.id}
//                 className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-orange-50/40 transition"
//               >
//                 <div className="flex items-center gap-3.5 min-w-0">
//                   {dishImage ? (
//                     <img
//                       src={dishImage}
//                       alt={item.name}
//                       onError={() => markImageBroken(`item-${item.id}`)}
//                       className="w-14 h-14 rounded-xl object-cover shrink-0 bg-orange-50"
//                     />
//                   ) : (
//                     <div className="w-14 h-14 rounded-xl bg-orange-50 text-orange-400 flex items-center justify-center shrink-0">
//                       <UtensilsCrossed className="w-6 h-6" />
//                     </div>
//                   )}
//                   <div className="min-w-0">
//                     <div className="flex items-center gap-2">
//                       <h3 className="font-extrabold text-sm text-slate-900 truncate">
//                         {item.name}
//                       </h3>
//                       <span
//                         className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
//                           item.available
//                             ? 'bg-emerald-100 text-emerald-700'
//                             : 'bg-amber-100 text-amber-800'
//                         }`}
//                       >
//                         {item.available ? 'Available' : 'Out of Stock'}
//                       </span>
//                     </div>
//                     <p className="text-xs text-slate-500 truncate mt-0.5">
//                       {item.description || 'Freshly prepared specialty dish.'}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
//                   <span className="text-sm font-black text-[#EA580C]">
//                     {formatCurrency(item.price)}
//                   </span>
//                   <div className="flex items-center gap-1.5">
//                     <button
//                       type="button"
//                       onClick={() => handleOpenEdit(item)}
//                       className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-100 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
//                     >
//                       <Edit3 className="w-3.5 h-3.5" /> Edit
//                     </button>
//                     <button
//                       type="button"
//                       onClick={() => handleOpenView(item)}
//                       className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-100 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
//                     >
//                       <Eye className="w-3.5 h-3.5" /> View
//                     </button>
//                     <button
//                       type="button"
//                       onClick={() => {
//                         clearNotice();
//                         setCurrentItem(item);
//                         setIsDeleteOpen(true);
//                       }}
//                       className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
//                     >
//                       <Trash2 className="w-3.5 h-3.5" />
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       )}

//       {/* Pagination Row */}
//       {filteredItems.length > 0 && (
//         <div className="flex items-center justify-center gap-2 pt-1">
//           <button
//             type="button"
//             disabled={safePage <= 1}
//             onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
//             aria-label="Previous page"
//             className="w-8 h-8 rounded-lg bg-white border border-orange-100 text-slate-600 hover:bg-orange-50 disabled:opacity-40 flex items-center justify-center transition cursor-pointer"
//           >
//             <ChevronLeft className="w-4 h-4" />
//           </button>

//           {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
//             <button
//               key={pageNum}
//               type="button"
//               onClick={() => setCurrentPage(pageNum)}
//               className={`w-8 h-8 rounded-lg text-xs font-extrabold transition cursor-pointer ${
//                 pageNum === safePage
//                   ? 'bg-[#FF7A1A] text-white shadow-xs'
//                   : 'bg-white border border-orange-100 text-slate-700 hover:bg-orange-50'
//               }`}
//             >
//               {pageNum}
//             </button>
//           ))}

//           <button
//             type="button"
//             disabled={safePage >= totalPages}
//             onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
//             aria-label="Next page"
//             className="w-8 h-8 rounded-lg bg-white border border-orange-100 text-slate-600 hover:bg-orange-50 disabled:opacity-40 flex items-center justify-center transition cursor-pointer"
//           >
//             <ChevronRight className="w-4 h-4" />
//           </button>
//         </div>
//       )}

//       {/* 4-Column Quick Actions & Menu Status Row */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-1 items-stretch">
//         <div className="md:col-span-2 rounded-2xl bg-white border border-orange-100/90 p-4 shadow-2xs space-y-3 min-w-0">
//           <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
//             <Zap className="w-4 h-4 text-[#F97316] fill-[#F97316]" />
//             <span>Quick Actions</span>
//           </h2>

//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
//             <button
//               type="button"
//               onClick={handleOpenAdd}
//               disabled={loading || categories.length === 0}
//               className="rounded-xl bg-[#FFF7ED] hover:bg-orange-100/80 border border-orange-100 px-3.5 py-2.5 text-xs font-bold text-slate-800 flex items-center gap-2.5 transition disabled:opacity-50 cursor-pointer text-left"
//             >
//               <Plus className="w-4 h-4 text-[#F97316] shrink-0" />
//               <span>Add New Item</span>
//             </button>

//             <button
//               type="button"
//               onClick={() => {
//                 setSelectedCategory('all');
//                 setStatusFilter('all');
//                 setCurrentPage(1);
//               }}
//               className="rounded-xl bg-white hover:bg-orange-50/60 border border-slate-100 px-3.5 py-2.5 text-xs font-semibold text-slate-700 flex items-center gap-2.5 transition cursor-pointer text-left"
//             >
//               <FolderKanban className="w-4 h-4 text-indigo-500 shrink-0" />
//               <span>Manage Categories</span>
//             </button>

//             <button
//               type="button"
//               onClick={() => {
//                 setStatusFilter((prev) =>
//                   prev === 'available' ? 'all' : 'available'
//                 );
//                 setCurrentPage(1);
//               }}
//               className="rounded-xl bg-white hover:bg-orange-50/60 border border-slate-100 px-3.5 py-2.5 text-xs font-semibold text-slate-700 flex items-center gap-2.5 transition cursor-pointer text-left"
//             >
//               <Layers className="w-4 h-4 text-purple-500 shrink-0" />
//               <span>Filter Available</span>
//             </button>

//             <button
//               type="button"
//               onClick={() => {
//                 setStatusFilter((prev) =>
//                   prev === 'unavailable' ? 'all' : 'unavailable'
//                 );
//                 setCurrentPage(1);
//               }}
//               className="rounded-xl bg-white hover:bg-orange-50/60 border border-slate-100 px-3.5 py-2.5 text-xs font-semibold text-slate-700 flex items-center gap-2.5 transition cursor-pointer text-left"
//             >
//               <Star className="w-4 h-4 text-amber-500 shrink-0" />
//               <span>Out of Stock Items</span>
//             </button>
//           </div>
//         </div>

//         <div className="md:col-span-2 rounded-2xl bg-white border border-orange-100/90 p-4 shadow-2xs flex flex-col justify-between gap-3 min-w-0">
//           <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
//             <PieChart className="w-4 h-4 text-[#F97316]" />
//             <span>Menu Status</span>
//           </h2>

//           <div className="flex flex-wrap sm:flex-nowrap items-center justify-around gap-4 my-auto">
//             <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
//               <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
//                 <circle
//                   cx="50"
//                   cy="50"
//                   r={radius}
//                   fill="none"
//                   stroke="#FDBA74"
//                   strokeWidth="10"
//                 />
//                 <circle
//                   cx="50"
//                   cy="50"
//                   r={radius}
//                   fill="none"
//                   stroke="#10B981"
//                   strokeWidth="10"
//                   strokeDasharray={`${availableStroke} ${circumference}`}
//                   strokeLinecap="round"
//                 />
//               </svg>
//               <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
//                 <span className="text-base font-black text-slate-900 leading-none tabular-nums">
//                   {availablePercent}%
//                 </span>
//                 <span className="text-[10px] font-medium text-slate-500 mt-0.5">
//                   Available
//                 </span>
//               </div>
//             </div>

//             <div className="flex-1 min-w-[150px] max-w-[240px] space-y-2.5 text-xs">
//               <div className="flex items-center justify-between gap-3">
//                 <span className="flex items-center gap-2 font-semibold text-slate-700">
//                   <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
//                   <span>Available</span>
//                 </span>
//                 <span className="font-black text-slate-900 tabular-nums">
//                   {availableCount}
//                 </span>
//               </div>

//               <div className="flex items-center justify-between gap-3">
//                 <span className="flex items-center gap-2 font-semibold text-slate-700">
//                   <span className="w-2.5 h-2.5 rounded-full bg-[#F97316] shrink-0" />
//                   <span>Out of Stock</span>
//                 </span>
//                 <span className="font-black text-slate-900 tabular-nums">
//                   {outOfStockCount}
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* View Item Details Modal */}
//       {isViewOpen && currentItem && (
//         <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
//           <div className="bg-white rounded-2xl border border-orange-100 p-6 max-w-md w-full space-y-4 shadow-xl text-xs">
//             <div className="flex justify-between items-center border-b pb-3 border-slate-100">
//               <h3 className="font-black text-slate-900 text-sm">
//                 {currentItem.name}
//               </h3>
//               <button
//                 type="button"
//                 onClick={() => setIsViewOpen(false)}
//                 aria-label="Close"
//                 className="cursor-pointer"
//               >
//                 <X className="w-4 h-4 text-slate-400" />
//               </button>
//             </div>
//             {getDishImage(currentItem) && (
//               <img
//                 src={getDishImage(currentItem)}
//                 alt={currentItem.name}
//                 className="w-full h-40 object-cover rounded-xl bg-orange-50"
//               />
//             )}
//             <div className="space-y-2.5">
//               <div className="flex items-center justify-between">
//                 <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-[#EA580C] font-bold">
//                   {currentItem.category || 'Uncategorized'}
//                 </span>
//                 <span
//                   className={`px-2.5 py-0.5 rounded-full font-bold ${
//                     currentItem.available
//                       ? 'bg-emerald-100 text-emerald-700'
//                       : 'bg-amber-100 text-amber-800'
//                   }`}
//                 >
//                   {currentItem.available ? 'Available' : 'Out of Stock'}
//                 </span>
//               </div>
//               <p className="text-slate-600 leading-relaxed">
//                 {currentItem.description ||
//                   'Delicious freshly prepared specialty dish.'}
//               </p>
//               <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
//                 <span className="text-slate-500 font-semibold">Price</span>
//                 <span className="text-base font-black text-[#EA580C]">
//                   {formatCurrency(currentItem.price)}
//                 </span>
//               </div>
//             </div>
//             <div className="flex justify-end gap-2 pt-2">
//               <button
//                 type="button"
//                 onClick={() => {
//                   setIsViewOpen(false);
//                   handleOpenEdit(currentItem);
//                 }}
//                 className="px-3.5 py-1.5 rounded-xl bg-orange-50 text-[#EA580C] font-bold cursor-pointer"
//               >
//                 Edit Item
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setIsViewOpen(false)}
//                 className="px-4 py-1.5 rounded-xl bg-[#F97316] text-white font-bold cursor-pointer"
//               >
//                 Close
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Delete Confirmation Modal */}
//       {isDeleteOpen && currentItem && (
//         <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
//           <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-sm w-full space-y-4 shadow-xl text-xs">
//             <div className="flex items-center gap-3 text-rose-600">
//               <AlertTriangle className="w-6 h-6 shrink-0" />
//               <h3 className="font-bold text-sm text-slate-800">
//                 Delete &quot;{currentItem.name}&quot;?
//               </h3>
//             </div>
//             <p className="text-slate-500">
//               Are you sure you want to remove this menu item? A dish that was
//               ordered before is hidden instead, so old bills stay correct.
//             </p>
//             <ErrorInModal />
//             <div className="flex justify-end gap-2 pt-2">
//               <button
//                 type="button"
//                 onClick={() => setIsDeleteOpen(false)}
//                 className="px-3 py-1.5 rounded-xl text-slate-500 cursor-pointer"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="button"
//                 onClick={confirmDelete}
//                 disabled={saving}
//                 className="px-4 py-1.5 bg-rose-600 disabled:opacity-60 text-white rounded-xl font-semibold cursor-pointer"
//               >
//                 {saving ? 'Deleting...' : 'Delete'}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Add Item Modal */}
//       {isAddOpen && (
//         <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
//           <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-md w-full space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
//             <div className="flex justify-between items-center border-b pb-3 border-slate-100">
//               <h3 className="font-bold text-slate-800 text-sm">
//                 Add New Menu Item
//               </h3>
//               <button
//                 type="button"
//                 onClick={() => setIsAddOpen(false)}
//                 aria-label="Close"
//                 className="cursor-pointer"
//               >
//                 <X className="w-4 h-4 text-slate-400" />
//               </button>
//             </div>
//             <ErrorInModal />
//             <form onSubmit={handleAddItem} className="space-y-3 text-xs">
//               <div>
//                 <label className="block text-slate-500 mb-1">Item Name</label>
//                 <input
//                   type="text"
//                   value={form.name}
//                   onChange={(e) => setField('name', e.target.value)}
//                   required
//                   placeholder="e.g. Shay or Tibs"
//                   className={inputClass}
//                 />
//               </div>
//               <div className="grid grid-cols-2 gap-2">
//                 <div>
//                   <label className="block text-slate-500 mb-1">Category</label>
//                   <select
//                     required
//                     value={form.categoryId}
//                     onChange={(e) => setField('categoryId', e.target.value)}
//                     className={inputClass}
//                   >
//                     {categories.map((cat) => (
//                       <option key={cat.id} value={cat.id}>
//                         {cat.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//                 <div>
//                   <label className="block text-slate-500 mb-1">Price</label>
//                   <input
//                     type="number"
//                     step="0.01"
//                     min="0"
//                     value={form.price}
//                     onChange={(e) => setField('price', e.target.value)}
//                     required
//                     placeholder="250.00"
//                     className={inputClass}
//                   />
//                 </div>
//               </div>
//               <div>
//                 <label className="block text-slate-500 mb-1 flex items-center gap-1.5">
//                   <ImagePlus className="w-3.5 h-3.5 text-[#F97316]" />
//                   <span>Dish Image URL or Path</span>
//                 </label>
//                 <input
//                   type="text"
//                   value={form.image_url}
//                   onChange={(e) => setField('image_url', e.target.value)}
//                   placeholder="/uploads/dishes/tibs.jpg or https://..."
//                   className={inputClass}
//                 />
//                 {previewImageSrc && (
//                   <div className="mt-2 rounded-xl overflow-hidden border border-slate-200 h-28 bg-slate-50">
//                     <img
//                       src={previewImageSrc}
//                       alt="Preview"
//                       className="w-full h-full object-cover"
//                     />
//                   </div>
//                 )}
//               </div>
//               <div>
//                 <label className="block text-slate-500 mb-1">Description</label>
//                 <textarea
//                   value={form.description}
//                   onChange={(e) => setField('description', e.target.value)}
//                   rows="3"
//                   placeholder="Short description of ingredients or preparation..."
//                   className={`${inputClass} resize-none`}
//                 />
//               </div>
//               <div className="flex items-center gap-2 pt-1">
//                 <input
//                   type="checkbox"
//                   id="add-available"
//                   checked={form.available}
//                   onChange={(e) => setField('available', e.target.checked)}
//                   className="rounded border-slate-300 text-[#F97316] focus:ring-[#F97316]"
//                 />
//                 <label
//                   htmlFor="add-available"
//                   className="text-slate-700 font-medium"
//                 >
//                   Item is currently available
//                 </label>
//               </div>
//               <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
//                 <button
//                   type="button"
//                   onClick={() => setIsAddOpen(false)}
//                   className="px-3 py-2 rounded-xl text-slate-500 cursor-pointer"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   disabled={saving}
//                   className="px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-60 text-white rounded-xl font-semibold cursor-pointer"
//                 >
//                   {saving ? 'Saving...' : 'Save Item'}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}

//       {/* Edit Item Modal */}
//       {isEditOpen && currentItem && (
//         <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
//           <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-md w-full space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
//             <div className="flex justify-between items-center border-b pb-3 border-slate-100">
//               <h3 className="font-bold text-slate-800 text-sm">
//                 Edit Menu Item
//               </h3>
//               <button
//                 type="button"
//                 onClick={() => setIsEditOpen(false)}
//                 aria-label="Close"
//                 className="cursor-pointer"
//               >
//                 <X className="w-4 h-4 text-slate-400" />
//               </button>
//             </div>
//             <ErrorInModal />
//             <form onSubmit={handleEditItem} className="space-y-3 text-xs">
//               <div>
//                 <label className="block text-slate-500 mb-1">Item Name</label>
//                 <input
//                   type="text"
//                   value={form.name}
//                   onChange={(e) => setField('name', e.target.value)}
//                   required
//                   className={inputClass}
//                 />
//               </div>
//               <div className="grid grid-cols-2 gap-2">
//                 <div>
//                   <label className="block text-slate-500 mb-1">Category</label>
//                   <select
//                     required
//                     value={form.categoryId}
//                     onChange={(e) => setField('categoryId', e.target.value)}
//                     className={inputClass}
//                   >
//                     {categories.map((cat) => (
//                       <option key={cat.id} value={cat.id}>
//                         {cat.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//                 <div>
//                   <label className="block text-slate-500 mb-1">Price</label>
//                   <input
//                     type="number"
//                     step="0.01"
//                     min="0"
//                     value={form.price}
//                     onChange={(e) => setField('price', e.target.value)}
//                     required
//                     className={inputClass}
//                   />
//                 </div>
//               </div>
//               <div>
//                 <label className="block text-slate-500 mb-1 flex items-center gap-1.5">
//                   <ImagePlus className="w-3.5 h-3.5 text-[#F97316]" />
//                   <span>Dish Image URL or Path</span>
//                 </label>
//                 <input
//                   type="text"
//                   value={form.image_url}
//                   onChange={(e) => setField('image_url', e.target.value)}
//                   placeholder="/uploads/dishes/tibs.jpg or https://..."
//                   className={inputClass}
//                 />
//                 {previewImageSrc && (
//                   <div className="mt-2 rounded-xl overflow-hidden border border-slate-200 h-28 bg-slate-50">
//                     <img
//                       src={previewImageSrc}
//                       alt="Preview"
//                       className="w-full h-full object-cover"
//                     />
//                   </div>
//                 )}
//               </div>
//               <div>
//                 <label className="block text-slate-500 mb-1">Description</label>
//                 <textarea
//                   value={form.description}
//                   onChange={(e) => setField('description', e.target.value)}
//                   rows="3"
//                   className={`${inputClass} resize-none`}
//                 />
//               </div>
//               <div className="flex items-center gap-2 pt-1">
//                 <input
//                   type="checkbox"
//                   id="edit-available"
//                   checked={form.available}
//                   onChange={(e) => setField('available', e.target.checked)}
//                   className="rounded border-slate-300 text-[#F97316] focus:ring-[#F97316]"
//                 />
//                 <label
//                   htmlFor="edit-available"
//                   className="text-slate-700 font-medium"
//                 >
//                   Item is currently available
//                 </label>
//               </div>
//               <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
//                 <button
//                   type="button"
//                   onClick={() => setIsEditOpen(false)}
//                   className="px-3 py-2 rounded-xl text-slate-500 cursor-pointer"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   disabled={saving}
//                   className="px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-60 text-white rounded-xl font-semibold cursor-pointer"
//                 >
//                   {saving ? 'Saving...' : 'Update Item'}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }





// src/pages/manager/MenuManagement.jsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  UtensilsCrossed,
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  AlertTriangle,
  Eye,
  Heart,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Zap,
  FolderKanban,
  ShoppingBag,
  Star,
  PieChart,
  Layers,
  ImagePlus,
  Upload,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import useMenuManagement from '../../hooks/useMenuManagement';

const EMPTY_FORM = {
  name: '',
  categoryId: '',
  price: '',
  description: '',
  image_url: '',
  imageFile: null,
  available: true,
};

const ITEMS_PER_PAGE = 8;

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(
  /\/api\/?$/,
  ''
);

function resolveImageSrc(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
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

export default function MenuManagement() {
  // All data and all server calls come from the hook (src/hooks/useMenuManagement.js)
  const {
    items: menuItems,
    categories,
    loading,
    loadError,
    saving,
    notice,
    clearNotice,
    reload,
    createItem,
    updateItem,
    deleteItem,
  } = useMenuManagement();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'available' | 'unavailable'
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'name' | 'price-asc' | 'price-desc'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [currentPage, setCurrentPage] = useState(1);
  const [favorites, setFavorites] = useState({});
  const [brokenImages, setBrokenImages] = useState({});
  const [filePreviewUrl, setFilePreviewUrl] = useState('');

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);

  // One form object (name, categoryId, price, description, image_url, imageFile, available)
  const [form, setForm] = useState(EMPTY_FORM);
  const setField = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  useEffect(() => {
    if (!form.imageFile) {
      setFilePreviewUrl('');
      return undefined;
    }
    const objectUrl = URL.createObjectURL(form.imageFile);
    setFilePreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [form.imageFile]);

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0] ? e.target.files[0] : null;
    setField('imageFile', file);
  };

  const toggleFavorite = (id) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const markImageBroken = (key) => {
    setBrokenImages((prev) => ({ ...prev, [key]: true }));
  };

  // Real category counts directly from database menuItems
  const categoryCountMap = useMemo(() => {
    const counts = {};
    menuItems.forEach((item) => {
      const catName = item.category || 'Uncategorized';
      counts[catName] = (counts[catName] || 0) + 1;
    });
    return counts;
  }, [menuItems]);

  const primaryPills = useMemo(() => {
    const names = categories.map((c) => c.name);
    return names.slice(0, 5);
  }, [categories]);

  const extraCategoryNames = useMemo(() => {
    const names = categories.map((c) => c.name);
    const overflow = names.slice(5);
    const uncategorizedInItems = Object.keys(categoryCountMap).filter(
      (name) => !names.includes(name)
    );
    return [...overflow, ...uncategorizedInItems];
  }, [categories, categoryCountMap]);

  const filteredItems = useMemo(() => {
    const list = menuItems.filter((item) => {
      const matchesSearch =
        (item.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.description || '').toLowerCase().includes(searchTerm.toLowerCase());

      let matchesCategory = true;
      if (selectedCategory === '__others__') {
        matchesCategory = extraCategoryNames.includes(item.category || 'Uncategorized');
      } else if (selectedCategory !== 'all') {
        matchesCategory = item.category === selectedCategory;
      }

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'available' && Boolean(item.available)) ||
        (statusFilter === 'unavailable' && !item.available);

      return matchesSearch && matchesCategory && matchesStatus;
    });

    const sorted = [...list];
    if (sortBy === 'name') {
      sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    } else {
      sorted.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
    }
    return sorted;
  }, [menuItems, searchTerm, selectedCategory, extraCategoryNames, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedItems = filteredItems.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  // Real availability & order/rating stats from database records
  const availableCount = useMemo(
    () => menuItems.filter((i) => Boolean(i.available)).length,
    [menuItems]
  );
  const outOfStockCount = Math.max(0, menuItems.length - availableCount);
  const availablePercent =
    menuItems.length > 0 ? Math.round((availableCount / menuItems.length) * 100) : 0;

  const totalOrdersSum = useMemo(
    () =>
      menuItems.reduce(
        (acc, item) =>
          acc +
          Number(
            item.orders_count ?? item.total_orders ?? item.orderCount ?? 0
          ),
        0
      ),
    [menuItems]
  );

  const avgRatingDisplay = useMemo(() => {
    const rated = menuItems.filter((i) => Number(i.rating ?? i.avg_rating) > 0);
    if (rated.length === 0) return '0.0';
    const avg =
      rated.reduce(
        (s, i) => s + Number(i.rating ?? i.avg_rating),
        0
      ) / rated.length;
    return avg.toFixed(1);
  }, [menuItems]);

  const handleOpenAdd = () => {
    clearNotice();
    setForm({ ...EMPTY_FORM, categoryId: categories[0] ? categories[0].id : '' });
    setIsAddOpen(true);
  };

  // The popup closes ONLY if the server accepted the dish
  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.price === '' || !form.categoryId) return;
    const ok = await createItem({
      ...form,
      image_url: form.image_url.trim(),
    });
    if (ok) {
      setForm(EMPTY_FORM);
      setIsAddOpen(false);
    }
  };

  const handleOpenEdit = (item) => {
    clearNotice();
    setCurrentItem(item);
    setForm({
      name: item.name || '',
      categoryId: item.categoryId ?? '',
      price: String(item.price),
      description: item.description || '',
      image_url: item.image_url || item.image || item.thumbnail || '',
      imageFile: null,
      available: item.available,
    });
    setIsEditOpen(true);
  };

  const handleOpenView = (item) => {
    setCurrentItem(item);
    setIsViewOpen(true);
  };

  const handleEditItem = async (e) => {
    e.preventDefault();
    if (!currentItem) return;
    const ok = await updateItem(currentItem.id, {
      ...form,
      image_url: form.image_url.trim(),
    });
    if (ok) {
      setForm(EMPTY_FORM);
      setIsEditOpen(false);
      setCurrentItem(null);
    }
  };

  const confirmDelete = async () => {
    if (!currentItem) return;
    const ok = await deleteItem(currentItem.id);
    if (ok) {
      setIsDeleteOpen(false);
      setCurrentItem(null);
    }
  };

  const anyModalOpen = isAddOpen || isEditOpen || isViewOpen || isDeleteOpen;

  // The server's reason when a save is refused (duplicate name, bad price...), shown inside the popup
  const ErrorInModal = () =>
    notice && notice.type === 'error' ? (
      <div
        role="alert"
        className="p-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-100 text-xs font-semibold"
      >
        {notice.text}
      </div>
    ) : null;

  const inputClass =
    'w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#F97316]';

  const getDishImage = (item) => {
    const raw = item.image_url || item.image || item.thumbnail || '';
    const src = resolveImageSrc(raw);
    if (!src || brokenImages[`item-${item.id}`]) return null;
    return src;
  };

  const previewImageSrc = filePreviewUrl || resolveImageSrc(form.image_url);

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const availableStroke = (availablePercent / 100) * circumference;

  const renderImageFields = (inputId) => (
    <div className="space-y-2">
      <label className="block text-slate-500 mb-1 flex items-center gap-1.5">
        <ImagePlus className="w-3.5 h-3.5 text-[#F97316]" />
        <span>Dish Image (Upload File or URL)</span>
      </label>

      <label
        htmlFor={inputId}
        className="flex items-center justify-between gap-2 w-full bg-orange-50/60 hover:bg-orange-50 border border-dashed border-orange-300 rounded-xl px-3 py-2 text-slate-700 cursor-pointer transition"
      >
        <span className="inline-flex items-center gap-2 font-semibold text-xs truncate">
          <Upload className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
          <span className="truncate">
            {form.imageFile ? form.imageFile.name : 'Choose image file from device...'}
          </span>
        </span>
        <span className="text-[11px] font-bold text-[#EA580C] shrink-0">
          Browse
        </span>
      </label>
      <input
        id={inputId}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <input
        type="text"
        value={form.image_url}
        onChange={(e) => setField('image_url', e.target.value)}
        placeholder="/uploads/dishes/tibs.jpg or https://..."
        className={inputClass}
      />

      {previewImageSrc && (
        <div className="mt-2 rounded-xl overflow-hidden border border-slate-200 h-28 bg-slate-50 relative">
          <img
            src={previewImageSrc}
            alt="Preview"
            className="w-full h-full object-cover"
          />
          {form.imageFile && (
            <button
              type="button"
              onClick={() => setField('imageFile', null)}
              className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-md bg-slate-900/70 text-white text-[10px] font-bold cursor-pointer"
            >
              Clear file
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="p-4 sm:p-6 space-y-5 bg-[#FFFDF9] text-slate-900 min-h-screen font-sans">
      {/* Top Page Title & Action Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#FFF7ED] via-[#FFFBF5] to-[#FFEDD5]/70 border border-orange-100 px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-4">
          <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[#FF7A1A] to-[#EA580C] text-white flex items-center justify-center shadow-md shadow-orange-200 shrink-0">
            <UtensilsCrossed className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-[26px] font-black tracking-tight text-slate-900 leading-tight">
              Menu Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Manage your restaurant menu items, categories and availability.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          disabled={loading || categories.length === 0}
          className="px-4 py-2.5 bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-md shadow-orange-200/80 flex items-center gap-1.5 transition-all shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2.6} /> Add New Menu Item
        </button>
      </div>

      {/* 4 KPI Summary Cards Row (Real DB Data) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-orange-100/90 px-4 py-3.5 flex items-center justify-between gap-2 shadow-2xs min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-amber-100/80 text-amber-600 flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xl sm:text-2xl font-black text-slate-900 leading-none tabular-nums">
                {loading ? '—' : menuItems.length}
              </div>
              <div className="text-xs text-slate-500 mt-1 truncate">
                Total Menu Items
              </div>
            </div>
          </div>
          <span className="text-[11px] font-extrabold text-emerald-600 shrink-0 whitespace-nowrap">
            {availableCount} active
          </span>
        </div>

        <div className="rounded-2xl bg-white border border-orange-100/90 px-4 py-3.5 flex items-center justify-between gap-2 shadow-2xs min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-indigo-100/80 text-indigo-600 flex items-center justify-center shrink-0">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xl sm:text-2xl font-black text-slate-900 leading-none tabular-nums">
                {loading ? '—' : categories.length}
              </div>
              <div className="text-xs text-slate-500 mt-1 truncate">
                Categories
              </div>
            </div>
          </div>
          <span className="text-[11px] font-extrabold text-slate-500 shrink-0 whitespace-nowrap">
            DB synced
          </span>
        </div>

        <div className="rounded-2xl bg-white border border-orange-100/90 px-4 py-3.5 flex items-center justify-between gap-2 shadow-2xs min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100/80 text-emerald-600 flex items-center justify-center shrink-0">
              <Star className="w-5 h-5 fill-emerald-600" />
            </div>
            <div className="min-w-0">
              <div className="text-xl sm:text-2xl font-black text-slate-900 leading-none tabular-nums">
                {loading ? '—' : avgRatingDisplay}
              </div>
              <div className="text-xs text-slate-500 mt-1 truncate">
                Average Rating
              </div>
            </div>
          </div>
          <span className="text-[11px] font-extrabold text-emerald-600 shrink-0 whitespace-nowrap">
            {avgRatingDisplay !== '0.0' ? 'Rated' : 'No ratings'}
          </span>
        </div>

        <div className="rounded-2xl bg-white border border-orange-100/90 px-4 py-3.5 flex items-center justify-between gap-2 shadow-2xs min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-purple-100/80 text-purple-600 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xl sm:text-2xl font-black text-slate-900 leading-none tabular-nums truncate">
                {loading ? '—' : totalOrdersSum.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 mt-1 truncate">
                Total Orders
              </div>
            </div>
          </div>
          <span className="text-[11px] font-extrabold text-emerald-600 shrink-0 whitespace-nowrap">
            {availablePercent}% avail
          </span>
        </div>
      </div>

      {/* Category Filter Pills Row (Real DB Categories & Counts) */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('all');
            setCurrentPage(1);
          }}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 transition shrink-0 cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] text-white shadow-sm shadow-orange-200'
              : 'bg-white border border-orange-100 text-slate-700 hover:border-orange-300'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>All Items ({menuItems.length})</span>
        </button>

        {primaryPills.map((catName, idx) => {
          const active = selectedCategory === catName;
          const count = categoryCountMap[catName] || 0;
          const iconColors = [
            'text-amber-600',
            'text-orange-500',
            'text-amber-700',
            'text-emerald-600',
            'text-sky-600',
          ];
          return (
            <button
              key={catName}
              type="button"
              onClick={() => {
                setSelectedCategory(catName);
                setCurrentPage(1);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition shrink-0 cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] text-white shadow-sm shadow-orange-200'
                  : 'bg-white border border-orange-100 text-slate-700 hover:border-orange-300'
              }`}
            >
              <UtensilsCrossed
                className={`w-3.5 h-3.5 ${
                  active ? 'text-white' : iconColors[idx % iconColors.length]
                }`}
              />
              <span>
                {catName} ({count})
              </span>
            </button>
          );
        })}

        {extraCategoryNames.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('__others__');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition shrink-0 cursor-pointer ${
              selectedCategory === '__others__'
                ? 'bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] text-white shadow-sm shadow-orange-200'
                : 'bg-white border border-orange-100 text-slate-700 hover:border-orange-300'
            }`}
          >
            <span>••• Others</span>
          </button>
        )}
      </div>

      {/* Notices & Load Errors */}
      {notice && !anyModalOpen && (
        <div
          role="alert"
          className={`flex items-center justify-between p-3 rounded-xl text-xs font-semibold border ${
            notice.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-rose-50 text-rose-700 border-rose-200'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={clearNotice}
            className="ml-3 cursor-pointer"
            aria-label="Close message"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {loadError && (
        <div
          role="alert"
          className="flex items-center justify-between p-3 rounded-xl text-xs font-semibold border bg-rose-50 text-rose-700 border-rose-200"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={reload}
            className="px-3 py-1 bg-rose-600 text-white rounded-lg cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !loadError && categories.length === 0 && (
        <div className="p-3 rounded-xl text-xs font-semibold border bg-amber-50 text-amber-800 border-amber-200">
          There are no categories yet, so dishes cannot be added. Create a category first.
        </div>
      )}

      {/* Search + Status + Sort + Grid/List Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search menu items..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-white border border-orange-100 rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[#F97316]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="appearance-none bg-white border border-orange-100 rounded-xl pl-3.5 pr-8 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#F97316] cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="unavailable">Out of Stock</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="hidden sm:inline font-medium">Sort by:</span>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-white border border-orange-100 rounded-xl pl-3 pr-8 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#F97316] cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="name">Name (A–Z)</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="flex items-center rounded-xl border border-orange-100 bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-2 transition cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#FF7A1A] text-white'
                  : 'text-slate-500 hover:bg-orange-50'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-2 transition cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#FF7A1A] text-white'
                  : 'text-slate-500 hover:bg-orange-50'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Menu Items Grid (4 Columns) or List */}
      {loading ? (
        <div className="rounded-2xl bg-white border border-orange-100 py-14 text-center text-slate-400 text-xs">
          Loading menu...
        </div>
      ) : paginatedItems.length === 0 ? (
        <div className="rounded-2xl bg-white border border-orange-100 py-14 text-center text-slate-400 text-xs">
          No menu items found. Click &quot;+ Add New Menu Item&quot; to create one.
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {paginatedItems.map((item) => {
            const isFav = Boolean(favorites[item.id]);
            const dishImage = getDishImage(item);
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-white border border-orange-100/90 hover:border-orange-300 shadow-2xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-32 w-full bg-gradient-to-br from-orange-50 to-amber-50/70 overflow-hidden flex items-center justify-center">
                    {dishImage ? (
                      <img
                        src={dishImage}
                        alt={item.name}
                        onError={() => markImageBroken(`item-${item.id}`)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-orange-300 gap-1">
                        <UtensilsCrossed className="w-8 h-8" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {item.category || 'Menu Item'}
                        </span>
                      </div>
                    )}

                    <span
                      className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shadow-2xs ${
                        item.available
                          ? 'bg-emerald-500 text-white'
                          : 'bg-amber-500 text-white'
                      }`}
                    >
                      {item.available ? 'Available' : 'Out of Stock'}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.id)}
                      aria-label="Favorite dish"
                      className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/35 hover:bg-black/55 text-white flex items-center justify-center transition cursor-pointer"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          isFav ? 'fill-rose-500 text-rose-500' : 'text-white'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-extrabold text-slate-900 text-sm truncate">
                        {item.name}
                      </h3>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 min-h-[28px]">
                      {item.description ||
                        'Delicious freshly prepared specialty dish.'}
                    </p>
                    <div className="pt-1 text-xs sm:text-sm font-black text-[#EA580C]">
                      {formatCurrency(item.price)}
                    </div>
                  </div>
                </div>

                <div className="px-3.5 py-2.5 border-t border-slate-100 flex items-center justify-between gap-1.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(item)}
                    className="px-2 py-1 rounded-lg text-slate-700 hover:bg-orange-50 hover:text-[#EA580C] inline-flex items-center gap-1 transition cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenView(item)}
                    className="px-2 py-1 rounded-lg text-slate-700 hover:bg-orange-50 hover:text-[#EA580C] inline-flex items-center gap-1 transition cursor-pointer"
                  >
                    <Eye className="w-3 h-3" />
                    <span>View</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      clearNotice();
                      setCurrentItem(item);
                      setIsDeleteOpen(true);
                    }}
                    aria-label={`Delete ${item.name}`}
                    className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-orange-100 divide-y divide-slate-100 overflow-hidden">
          {paginatedItems.map((item) => {
            const dishImage = getDishImage(item);
            return (
              <div
                key={item.id}
                className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-orange-50/40 transition"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {dishImage ? (
                    <img
                      src={dishImage}
                      alt={item.name}
                      onError={() => markImageBroken(`item-${item.id}`)}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 bg-orange-50"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-orange-50 text-orange-400 flex items-center justify-center shrink-0">
                      <UtensilsCrossed className="w-6 h-6" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-sm text-slate-900 truncate">
                        {item.name}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.available
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.available ? 'Available' : 'Out of Stock'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {item.description || 'Freshly prepared specialty dish.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <span className="text-sm font-black text-[#EA580C]">
                    {formatCurrency(item.price)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(item)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-100 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenView(item)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-100 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearNotice();
                        setCurrentItem(item);
                        setIsDeleteOpen(true);
                      }}
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Row */}
      {filteredItems.length > 0 && (
        <div className="flex items-center justify-center gap-2 pt-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            aria-label="Previous page"
            className="w-8 h-8 rounded-lg bg-white border border-orange-100 text-slate-600 hover:bg-orange-50 disabled:opacity-40 flex items-center justify-center transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => setCurrentPage(pageNum)}
              className={`w-8 h-8 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                pageNum === safePage
                  ? 'bg-[#FF7A1A] text-white shadow-xs'
                  : 'bg-white border border-orange-100 text-slate-700 hover:bg-orange-50'
              }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            aria-label="Next page"
            className="w-8 h-8 rounded-lg bg-white border border-orange-100 text-slate-600 hover:bg-orange-50 disabled:opacity-40 flex items-center justify-center transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 4-Column Quick Actions & Menu Status Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-1 items-stretch">
        <div className="md:col-span-2 rounded-2xl bg-white border border-orange-100/90 p-4 shadow-2xs space-y-3 min-w-0">
          <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#F97316] fill-[#F97316]" />
            <span>Quick Actions</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleOpenAdd}
              disabled={loading || categories.length === 0}
              className="rounded-xl bg-[#FFF7ED] hover:bg-orange-100/80 border border-orange-100 px-3.5 py-2.5 text-xs font-bold text-slate-800 flex items-center gap-2.5 transition disabled:opacity-50 cursor-pointer text-left"
            >
              <Plus className="w-4 h-4 text-[#F97316] shrink-0" />
              <span>Add New Item</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setStatusFilter('all');
                setCurrentPage(1);
              }}
              className="rounded-xl bg-white hover:bg-orange-50/60 border border-slate-100 px-3.5 py-2.5 text-xs font-semibold text-slate-700 flex items-center gap-2.5 transition cursor-pointer text-left"
            >
              <FolderKanban className="w-4 h-4 text-indigo-500 shrink-0" />
              <span>Manage Categories</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setStatusFilter((prev) =>
                  prev === 'available' ? 'all' : 'available'
                );
                setCurrentPage(1);
              }}
              className="rounded-xl bg-white hover:bg-orange-50/60 border border-slate-100 px-3.5 py-2.5 text-xs font-semibold text-slate-700 flex items-center gap-2.5 transition cursor-pointer text-left"
            >
              <Layers className="w-4 h-4 text-purple-500 shrink-0" />
              <span>Filter Available</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setStatusFilter((prev) =>
                  prev === 'unavailable' ? 'all' : 'unavailable'
                );
                setCurrentPage(1);
              }}
              className="rounded-xl bg-white hover:bg-orange-50/60 border border-slate-100 px-3.5 py-2.5 text-xs font-semibold text-slate-700 flex items-center gap-2.5 transition cursor-pointer text-left"
            >
              <Star className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Out of Stock Items</span>
            </button>
          </div>
        </div>

        <div className="md:col-span-2 rounded-2xl bg-white border border-orange-100/90 p-4 shadow-2xs flex flex-col justify-between gap-3 min-w-0">
          <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <PieChart className="w-4 h-4 text-[#F97316]" />
            <span>Menu Status</span>
          </h2>

          <div className="flex flex-wrap sm:flex-nowrap items-center justify-around gap-4 my-auto">
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="#FDBA74"
                  strokeWidth="10"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="10"
                  strokeDasharray={`${availableStroke} ${circumference}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-base font-black text-slate-900 leading-none tabular-nums">
                  {availablePercent}%
                </span>
                <span className="text-[10px] font-medium text-slate-500 mt-0.5">
                  Available
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-[150px] max-w-[240px] space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-semibold text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>Available</span>
                </span>
                <span className="font-black text-slate-900 tabular-nums">
                  {availableCount}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-semibold text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F97316] shrink-0" />
                  <span>Out of Stock</span>
                </span>
                <span className="font-black text-slate-900 tabular-nums">
                  {outOfStockCount}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* View Item Details Modal */}
      {isViewOpen && currentItem && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-orange-100 p-6 max-w-md w-full space-y-4 shadow-xl text-xs">
            <div className="flex justify-between items-center border-b pb-3 border-slate-100">
              <h3 className="font-black text-slate-900 text-sm">
                {currentItem.name}
              </h3>
              <button
                type="button"
                onClick={() => setIsViewOpen(false)}
                aria-label="Close"
                className="cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            {getDishImage(currentItem) && (
              <img
                src={getDishImage(currentItem)}
                alt={currentItem.name}
                className="w-full h-40 object-cover rounded-xl bg-orange-50"
              />
            )}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-[#EA580C] font-bold">
                  {currentItem.category || 'Uncategorized'}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-bold ${
                    currentItem.available
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {currentItem.available ? 'Available' : 'Out of Stock'}
                </span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                {currentItem.description ||
                  'Delicious freshly prepared specialty dish.'}
              </p>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-slate-500 font-semibold">Price</span>
                <span className="text-base font-black text-[#EA580C]">
                  {formatCurrency(currentItem.price)}
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsViewOpen(false);
                  handleOpenEdit(currentItem);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-orange-50 text-[#EA580C] font-bold cursor-pointer"
              >
                Edit Item
              </button>
              <button
                type="button"
                onClick={() => setIsViewOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-[#F97316] text-white font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteOpen && currentItem && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-sm w-full space-y-4 shadow-xl text-xs">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-sm text-slate-800">
                Delete &quot;{currentItem.name}&quot;?
              </h3>
            </div>
            <p className="text-slate-500">
              Are you sure you want to remove this menu item? A dish that was
              ordered before is hidden instead, so old bills stay correct.
            </p>
            <ErrorInModal />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteOpen(false)}
                className="px-3 py-1.5 rounded-xl text-slate-500 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={saving}
                className="px-4 py-1.5 bg-rose-600 disabled:opacity-60 text-white rounded-xl font-semibold cursor-pointer"
              >
                {saving ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Item Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-md w-full space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3 border-slate-100">
              <h3 className="font-bold text-slate-800 text-sm">
                Add New Menu Item
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                aria-label="Close"
                className="cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <ErrorInModal />
            <form onSubmit={handleAddItem} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">Item Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  required
                  placeholder="e.g. Shay or Tibs"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-500 mb-1">Category</label>
                  <select
                    required
                    value={form.categoryId}
                    onChange={(e) => setField('categoryId', e.target.value)}
                    className={inputClass}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Price</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={(e) => setField('price', e.target.value)}
                    required
                    placeholder="250.00"
                    className={inputClass}
                  />
                </div>
              </div>

              {renderImageFields('add-dish-image-file')}

              <div>
                <label className="block text-slate-500 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  rows="3"
                  placeholder="Short description of ingredients or preparation..."
                  className={`${inputClass} resize-none`}
                />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="add-available"
                  checked={form.available}
                  onChange={(e) => setField('available', e.target.checked)}
                  className="rounded border-slate-300 text-[#F97316] focus:ring-[#F97316]"
                />
                <label
                  htmlFor="add-available"
                  className="text-slate-700 font-medium"
                >
                  Item is currently available
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-3 py-2 rounded-xl text-slate-500 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-60 text-white rounded-xl font-semibold cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Item Modal */}
      {isEditOpen && currentItem && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-md w-full space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3 border-slate-100">
              <h3 className="font-bold text-slate-800 text-sm">
                Edit Menu Item
              </h3>
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                aria-label="Close"
                className="cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <ErrorInModal />
            <form onSubmit={handleEditItem} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">Item Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  required
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-500 mb-1">Category</label>
                  <select
                    required
                    value={form.categoryId}
                    onChange={(e) => setField('categoryId', e.target.value)}
                    className={inputClass}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Price</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={(e) => setField('price', e.target.value)}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              {renderImageFields('edit-dish-image-file')}

              <div>
                <label className="block text-slate-500 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  rows="3"
                  className={`${inputClass} resize-none`}
                />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="edit-available"
                  checked={form.available}
                  onChange={(e) => setField('available', e.target.checked)}
                  className="rounded border-slate-300 text-[#F97316] focus:ring-[#F97316]"
                />
                <label
                  htmlFor="edit-available"
                  className="text-slate-700 font-medium"
                >
                  Item is currently available
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-3 py-2 rounded-xl text-slate-500 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-60 text-white rounded-xl font-semibold cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Update Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}