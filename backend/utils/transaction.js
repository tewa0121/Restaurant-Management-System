// ============================================================================
// utils/transaction.js  -  "all or nothing" saving
// ----------------------------------------------------------------------------
// An order touches many tables at once (orders, order_items, order_tables,
// kitchen_queue, delivery_orders, discounts, tables ...). If the server stops
// half way, you would have an order with no items, or a promo code used for an
// order that does not exist.
//
// A TRANSACTION fixes that:
//     BEGIN  -> do all the writes -> COMMIT   (everything is saved together)
//                    └─ any error -> ROLLBACK (NOTHING is saved)
//
// Usage:
//     const id = await withTransaction(async (conn) => {   // may run more than once after a deadlock,
//                                                          // so keep it free of side effects outside the database
//       await conn.execute('INSERT ...');     // use conn, NOT db, inside the function
//       await conn.execute('UPDATE ...');
//       return something;                     // becomes the return value
//     });
// ============================================================================
const db = require("../config/database");

// MySQL sometimes cancels one of two transactions that lock the same rows in a different
// order ("Deadlock found"). It is not a bug in the data: the cancelled one is simply
// run again. We retry up to 3 times, with a short random pause so they do not collide again.
const isDeadlock = (err) =>
  err && (err.code === "ER_LOCK_DEADLOCK" || err.errno === 1213);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

exports.withTransaction = async (work, attempts = 3) => {
  for (let attempt = 1; ; attempt += 1) {
    const conn = await db.getConnection(); // one dedicated connection from the pool
    try {
      await conn.beginTransaction();
      const result = await work(conn);
      await conn.commit();
      return result;
    } catch (err) {
      await conn.rollback(); // undo everything this function wrote
      if (isDeadlock(err) && attempt < attempts) {
        await sleep(20 + Math.floor(Math.random() * 60));
        continue; // run the whole function again from the start
      }
      throw err; // a real error: let the caller (controller) report it
    } finally {
      conn.release(); // ALWAYS give the connection back, or the pool runs dry
    }
  }
};
