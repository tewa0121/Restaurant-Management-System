// /**
//  * Safe, repeatable VIP migration.
//  *  - adds discounts.min_visits (only if it is missing)
//  *  - adds the VIP10 discount code (only if it is missing)
//  *  - never UPDATEs or DELETEs existing rows
//  * Run once:  node scripts/migrateVip.js
//  */
// const path = require("path");
// require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
// const mysql = require("mysql2/promise");
// const {
//   VIP_CODE,
//   VIP_MIN_VISITS,
//   VIP_DISCOUNT_PERCENT,
// } = require("../services/vipRules");

// async function main() {
//   const conn = await mysql.createConnection({
//     host: process.env.DB_HOST,
//     port: process.env.DB_PORT,
//     user: process.env.DB_USER,
//     password: process.env.DB_PASSWORD,
//     database: process.env.DB_NAME,
//   });

//   try {
//     // 1. The column
//     const [cols] = await conn.execute(
//       `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
//        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'discounts' AND COLUMN_NAME = 'min_visits'`,
//     );
//     if (Number(cols[0].n) === 0) {
//       await conn.query(
//         "ALTER TABLE discounts ADD COLUMN min_visits INT NULL DEFAULT NULL AFTER first_order_only",
//       );
//       console.log("Added column discounts.min_visits");
//     } else {
//       console.log("Column discounts.min_visits already exists");
//     }

//     // 2. The VIP code
//     const [result] = await conn.execute(
//       `INSERT IGNORE INTO discounts
//          (restaurant_id, code, description, discount_type, value, min_order_amount,
//           first_order_only, min_visits, start_date, end_date, usage_limit)
//        VALUES (1, ?, ?, 'percentage', ?, 0, FALSE, ?, '2025-01-01', '2035-12-31', 1000000)`,
//       [
//         VIP_CODE,
//         `${VIP_DISCOUNT_PERCENT}% off for VIP customers (${VIP_MIN_VISITS}+ visits)`,
//         VIP_DISCOUNT_PERCENT,
//         VIP_MIN_VISITS,
//       ],
//     );
//     console.log(
//       result.affectedRows
//         ? `Added discount code ${VIP_CODE}`
//         : `Discount code ${VIP_CODE} already exists`,
//     );
//   } catch (err) {
//     console.error("VIP migration failed:", err.sqlMessage || err.message);
//     process.exitCode = 1;
//   } finally {
//     await conn.end();
//   }
// }

// main();



// src/pages/customer/MyOrders.jsx
// The logged-in customer's own orders, from the server. Reorder, track, or cancel a pending one.
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw, Navigation, XCircle } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import useOrders from '../../hooks/useOrders';

const BADGE = {
  pending: 'bg-blue-50 text-blue-700',
  preparing: 'bg-amber-50 text-amber-700',
  ready: 'bg-emerald-50 text-emerald-700',
  served: 'bg-sky-50 text-sky-700',
  completed: 'bg-green-50 text-green-700',
  cancelled: 'bg-rose-50 text-rose-700',
};
const dateOf = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default function MyOrders() {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { orders, loading, error, notice, changeStatus } = useOrders({ my: true, pollMs: 15000 });
  const [actionError, setActionError] = useState('');

  // put every dish of an old order back into the cart (same quantities)
  const handleReorder = (order) => {
    order.items.forEach((i) => {
      for (let n = 0; n < i.quantity; n += 1) addToCart({ id: i.menuItemId, name: i.name, price: i.unitPrice, image: '' });
    });
    navigate('/customer/cart');
  };

  const handleCancel = async (order) => {
    setActionError('');
    const r = await changeStatus(order.id, 'cancelled', `Order ${order.orderNumber} was cancelled.`);
    if (!r.ok) setActionError(r.message);
  };

  return (
    <div className="space-y-5 pb-8">
      <h1 className="text-xl font-bold text-gray-900">Order History</h1>

      {notice && <div className="p-3 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">{notice}</div>}
      {(error || actionError) && <div role="alert" className="p-3 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-100">{actionError || error}</div>}
      {loading && <p className="text-xs text-gray-400">Loading your orders...</p>}
      {!loading && !error && orders.length === 0 && (
        <div className="bg-white rounded-2xl p-10 text-center border text-gray-400 space-y-3">
          <p className="text-xs font-semibold">You have not placed any orders yet.</p>
          <button type="button" onClick={() => navigate('/customer/menu')} className="bg-green-600 text-white text-xs font-bold px-4 py-2 rounded-xl">Browse Menu</button>
        </div>
      )}

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="bg-white rounded-2xl p-4 border space-y-3">
            <div className="flex justify-between items-center border-b pb-2">
              <span className="font-bold text-xs">{order.orderNumber} - {dateOf(order.orderedAt)}</span>
              <span className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${BADGE[order.status] || 'bg-gray-100 text-gray-600'}`}>{order.displayStatus}</span>
                <span className="text-xs font-extrabold text-green-600">${order.total.toFixed(2)}</span>
              </span>
            </div>

            <ul className="text-xs text-gray-600 space-y-0.5">
              {order.items.map((i) => (
                <li key={i.id} className="flex justify-between"><span>{i.quantity}x {i.name}</span><span>${i.subtotal.toFixed(2)}</span></li>
              ))}
            </ul>
            <p className="text-[10px] text-gray-400">Subtotal ${order.subtotal.toFixed(2)} + tax ${order.tax.toFixed(2)}</p>

            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => handleReorder(order)} className="bg-green-600 text-white text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold">
                <RotateCcw size={12} /> Reorder All
              </button>
              {['pending', 'preparing', 'ready'].includes(order.status) && (
                <button type="button" onClick={() => navigate('/customer/track', { state: { orderId: order.id } })} className="bg-white border border-green-600 text-green-700 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold">
                  <Navigation size={12} /> Track
                </button>
              )}
              {order.status === 'pending' && (
                <button type="button" onClick={() => handleCancel(order)} className="bg-white border border-rose-300 text-rose-600 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold">
                  <XCircle size={12} /> Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}