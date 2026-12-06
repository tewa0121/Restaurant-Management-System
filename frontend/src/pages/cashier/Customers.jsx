// // src/pages/cashier/Customers.jsx
// import React, { useState } from 'react';
// import { Users, Search, Award, Phone, Mail, Plus } from 'lucide-react';

// export function Customers() {
//   const [searchTerm, setSearchTerm] = useState('');
//   const [customers, setCustomers] = useState([
//     { id: 1, name: 'John Smith', phone: '+1 555-0192', email: 'john.smith@example.com', tier: 'Gold', points: 1420, visits: 24 },
//     { id: 2, name: 'Sarah Johnson', phone: '+1 555-0481', email: 'sarah.j@example.com', tier: 'Platinum', points: 3150, visits: 48 },
//     { id: 3, name: 'Michael Brown', phone: '+1 555-0923', email: 'mbrown@example.com', tier: 'Silver', points: 650, visits: 12 },
//     { id: '4', name: 'Emily Davis', phone: '+1 555-0314', email: 'emily.d@example.com', tier: 'Gold', points: 1890, visits: 30 },
//   ]);

//   const [showAddModal, setShowAddModal] = useState(false);
//   const [newName, setNewName] = useState('');
//   const [newPhone, setNewPhone] = useState('');
//   const [newEmail, setNewEmail] = useState('');

//   const filteredCustomers = customers.filter(c => 
//     c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
//     c.phone.includes(searchTerm)
//   );

//   const handleAddCustomer = (e) => {
//     e.preventDefault();
//     if (!newName || !newPhone) return;

//     const newCust = {
//       id: customers.length + 1,
//       name: newName,
//       phone: newPhone,
//       email: newEmail || 'N/A',
//       tier: 'Bronze',
//       points: 100,
//       visits: 1
//     };

//     setCustomers([newCust, ...customers]);
//     setNewName('');
//     setNewPhone('');
//     setNewEmail('');
//     setShowAddModal(false);
//   };

//   const getTierBadge = (tier) => {
//     switch (tier) {
//       case 'Platinum': return 'bg-purple-100 text-purple-700';
//       case 'Gold': return 'bg-amber-100 text-amber-700';
//       case 'Silver': return 'bg-slate-100 text-slate-700';
//       default: return 'bg-orange-100 text-orange-700';
//     }
//   };

//   return (
//     <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen text-slate-800 font-sans">
//       {/* Header & Controls */}
//       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 border-slate-200">
//         <div>
//           <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
//             <Users className="w-6 h-6 text-blue-500" /> Cashier Customer Directory
//           </h1>
//           <p className="text-xs text-slate-500 font-medium">Manage loyalty profiles, view points balance, and register new members.</p>
//         </div>

//         <div className="flex items-center gap-3 w-full sm:w-auto">
//           <div className="relative flex-1 sm:w-64">
//             <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
//             <input
//               type="text"
//               placeholder="Search by name or phone..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full pl-10 pr-4 py-2 bg-white rounded-xl text-xs font-medium border border-slate-200 outline-none shadow-sm"
//             />
//           </div>
//           <button
//             onClick={() => setShowAddModal(true)}
//             className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm shrink-0"
//           >
//             <Plus className="w-4 h-4" /> Add Customer
//           </button>
//         </div>
//       </div>

//       {/* Customers Table */}
//       <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
//         <table className="w-full text-left text-xs">
//           <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200">
//             <tr>
//               <th className="p-4">Customer Name</th>
//               <th className="p-4">Contact Phone</th>
//               <th className="p-4">Email Address</th>
//               <th className="p-4">Loyalty Tier</th>
//               <th className="p-4">Points Balance</th>
//               <th className="p-4 text-right">Total Visits</th>
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
//             {filteredCustomers.map((c) => (
//               <tr key={c.id} className="hover:bg-slate-50/50">
//                 <td className="p-4 font-bold text-slate-900 flex items-center gap-2">
//                   <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 font-black flex items-center justify-center text-[10px]">
//                     {c.name.charAt(0)}
//                   </div>
//                   {c.name}
//                 </td>
//                 <td className="p-4 text-slate-600 flex items-center gap-1">
//                   <Phone className="w-3 h-3 text-slate-400" /> {c.phone}
//                 </td>
//                 <td className="p-4 text-slate-500 flex items-center gap-1">
//                   <Mail className="w-3 h-3 text-slate-400" /> {c.email}
//                 </td>
//                 <td className="p-4">
//                   <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getTierBadge(c.tier)}`}>
//                     {c.tier}
//                   </span>
//                 </td>
//                 <td className="p-4 font-black text-emerald-600 flex items-center gap-1">
//                   <Award className="w-3.5 h-3.5" /> {c.points} pts
//                 </td>
//                 <td className="p-4 text-right font-bold text-slate-900">{c.visits} visits</td>
//               </tr>
//             ))}
//             {filteredCustomers.length === 0 && (
//               <tr>
//                 <td colSpan="6" className="text-center py-12 text-slate-400 font-bold">No customers found matching search.</td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Add Customer Modal */}
//       {showAddModal && (
//         <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
//             <h3 className="font-bold text-sm text-slate-900 border-b pb-2">Register New Loyalty Customer</h3>
//             <form onSubmit={handleAddCustomer} className="space-y-3 text-xs">
//               <div>
//                 <label className="block font-semibold text-slate-600 mb-1">Full Name</label>
//                 <input
//                   type="text"
//                   required
//                   value={newName}
//                   onChange={(e) => setNewName(e.target.value)}
//                   placeholder="e.g. Alex Turner"
//                   className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-medium"
//                 />
//               </div>
//               <div>
//                 <label className="block font-semibold text-slate-600 mb-1">Phone Number</label>
//                 <input
//                   type="text"
//                   required
//                   value={newPhone}
//                   onChange={(e) => setNewPhone(e.target.value)}
//                   placeholder="e.g. +1 555-0199"
//                   className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-medium"
//                 />
//               </div>
//               <div>
//                 <label className="block font-semibold text-slate-600 mb-1">Email Address (Optional)</label>
//                 <input
//                   type="email"
//                   value={newEmail}
//                   onChange={(e) => setNewEmail(e.target.value)}
//                   placeholder="e.g. alex@example.com"
//                   className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-medium"
//                 />
//               </div>

//               <div className="flex justify-end gap-2 pt-3 border-t">
//                 <button
//                   type="button"
//                   onClick={() => setShowAddModal(false)}
//                   className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl cursor-pointer"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl cursor-pointer shadow-sm"
//                 >
//                   Save Member
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// export default Customers;




// src/pages/cashier/Customers.jsx
// Find a customer by name, phone or email, see their history, and add a walk-in customer.
// Data: GET /api/customers, GET /api/customers/:id, POST /api/customers
import React, { useState } from "react";
import { Users, Search, Award, Plus, X, Loader2 } from "lucide-react";
import { billing, formatMoney, useLoad } from "../../hooks/useBilling";
import { PageHeader, ErrorBox, Loading, Empty, StatusBadge, Pager, when } from "../../components/billing/BillingUI";

function AddDialog({ onClose, onDone }) {
  const [form, setForm] = useState({ firstName: "", lastName: "", phone: "", email: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      onDone(await billing.createCustomer(form));
    } catch (err) {
      setError(err.message); // e.g. "This phone number already belongs to Sara Johnson."
    } finally {
      setBusy(false);
    }
  };
  const input = "mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium";
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <form onSubmit={save} className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6 space-y-3">
        <div className="flex justify-between items-center">
          <h2 className="font-black text-slate-900">Add customer</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs font-bold text-slate-600">First name<input value={form.firstName} onChange={set("firstName")} className={input} /></label>
          <label className="text-xs font-bold text-slate-600">Last name<input value={form.lastName} onChange={set("lastName")} className={input} /></label>
        </div>
        <label className="block text-xs font-bold text-slate-600">Phone<input value={form.phone} onChange={set("phone")} inputMode="tel" className={input} placeholder="+251 911 000 000" /></label>
        <label className="block text-xs font-bold text-slate-600">Email (optional)<input value={form.email} onChange={set("email")} type="email" className={input} /></label>
        <ErrorBox message={error} />
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer">Cancel</button>
          <button type="submit" disabled={busy} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-60 cursor-pointer">
            {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Save customer
          </button>
        </div>
      </form>
    </div>
  );
}

function Detail({ id, onClose }) {
  const { data: c, loading, error } = useLoad(() => billing.getCustomer(id), [id]);
  return (
    <div className="fixed inset-0 z-40 bg-slate-900/50 flex justify-end">
      <div className="w-full max-w-md bg-white h-full overflow-y-auto p-6 space-y-5">
        <div className="flex justify-between items-start">
          <h2 className="font-black text-lg text-slate-900">{c ? c.name : "Customer"}</h2>
          <button onClick={onClose} aria-label="Close" className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <ErrorBox message={error} />
        {loading && !c ? <Loading /> : c && (
          <>
            <div className="text-xs font-medium text-slate-600 space-y-1">
              <p>{c.phone}</p>
              {c.email && <p>{c.email}</p>}
              <p className="text-slate-400">Customer since {when(c.since)} · {c.hasAccount ? "has a website account" : "walk-in"}</p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[["Visits", c.visits], ["Points", c.points], ["Spent", formatMoney(c.spent)]].map(([k, v]) => (
                <div key={k} className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] uppercase font-bold text-slate-400">{k}</p>
                  <p className="font-black text-slate-900">{v}</p>
                </div>
              ))}
            </div>
            <div>
              <h3 className="text-xs font-black uppercase text-slate-400 mb-2">Latest orders</h3>
              {c.recentOrders.length === 0 ? <p className="text-xs text-slate-400 font-bold">No orders yet.</p> : (
                <ul className="divide-y divide-slate-100 text-xs">
                  {c.recentOrders.map((o) => (
                    <li key={o.id} className="py-2 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-blue-600">{o.orderNumber}</p>
                        <p className="text-[10px] text-slate-400">{when(o.createdAt)} · {o.type.replace("_", " ")}</p>
                      </div>
                      <div className="text-right"><p className="font-black">{formatMoney(o.total)}</p><StatusBadge status={o.status} /></div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function Customers() {
  const [search, setSearch] = useState("");
  const [vip, setVip] = useState(false);
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useLoad(() => billing.listCustomers({ search, vip: vip ? "true" : "", page, limit: 20 }), [search, vip, page]);
  const [adding, setAdding] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [notice, setNotice] = useState("");

  const rows = data || [];
  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen text-slate-800 font-sans">
      <PageHeader icon={Users} color="text-indigo-500" title="Customers" subtitle="Look up a customer or add a walk-in.">
        <button onClick={() => { setNotice(""); setAdding(true); }} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> Add customer
        </button>
      </PageHeader>

      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Name, phone or email" className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium w-64" />
        </div>
        <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={vip} onChange={(e) => { setVip(e.target.checked); setPage(1); }} /> VIP only
        </label>
      </div>
      <ErrorBox message={error} onRetry={reload} />
      {notice && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">{notice}</div>}

      {loading && !data ? <Loading /> : rows.length === 0 ? <Empty>No customers found.</Empty> : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200">
              <tr><th className="p-4">Customer</th><th className="p-4">Phone</th><th className="p-4">Email</th><th className="p-4 text-right">Visits</th><th className="p-4 text-right">Points</th><th className="p-4 text-right">Spent</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {rows.map((c) => (
                <tr key={c.id} onClick={() => setOpenId(c.id)} className="hover:bg-slate-50/50 cursor-pointer">
                  <td className="p-4 font-bold text-slate-900">
                    {c.name} {c.isVip && <span className="ml-1 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold"><Award className="w-3 h-3" />VIP</span>}
                  </td>
                  <td className="p-4">{c.phone}</td>
                  <td className="p-4 text-slate-500">{c.email || "—"}</td>
                  <td className="p-4 text-right">{c.visits}</td>
                  <td className="p-4 text-right">{c.points}</td>
                  <td className="p-4 text-right font-black">{formatMoney(c.spent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager meta={meta} onPage={setPage} />
      {adding && <AddDialog onClose={() => setAdding(false)} onDone={(c) => { setAdding(false); setNotice(`${c.name} was added.`); reload(true); }} />}
      {openId && <Detail id={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}

export default Customers;
