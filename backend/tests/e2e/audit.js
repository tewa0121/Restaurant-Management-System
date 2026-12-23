/* End-to-end behavioural audit. Prints PASS / FAIL / NOTE lines. */
const B = process.env.E2E_API || 'http://localhost:5055/api';
const results = [];
const rec = (area, label, ok, detail = '') => {
  results.push({ area, label, ok, detail });
  console.log(`${ok === true ? 'PASS' : ok === false ? 'FAIL' : 'NOTE'} [${area}] ${label}${detail ? '  -> ' + detail : ''}`);
};

async function api(method, path, token, body, extraHeaders = {}) {
  const res = await fetch(B + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...extraHeaders },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json = null;
  try { json = await res.json(); } catch (e) { /* none */ }
  return { status: res.status, json, headers: res.headers };
}
const data = (r) => (r.json && (r.json.data !== undefined ? r.json.data : r.json)) || {};
const money = (n) => Math.round(Number(n) * 100) / 100;

async function login(email, password = 'password123') {
  const r = await api('POST', '/auth/login', null, { email, password });
  const d = data(r);
  return { status: r.status, token: d.token || (r.json && r.json.token), user: d.user || (r.json && r.json.user) };
}

(async () => {
  // ---------------------------------------------------------------- A. AUTH
  const T = {};
  for (const [k, e] of Object.entries({ admin: 'admin@resto.com', manager: 'manager@resto.com', waiter: 'waiter@resto.com', cashier: 'cashier@resto.com', kitchen: 'kitchen@resto.com', customer: 'customer@resto.com' })) {
    const r = await login(e);
    T[k] = r.token;
    rec('auth', `login as ${k}`, r.status === 200 && !!r.token, `status ${r.status}`);
  }

  let r = await api('POST', '/auth/login', null, { email: 'admin@resto.com', password: 'wrong' });
  rec('auth', 'wrong password rejected with 401', r.status === 401, `status ${r.status}`);
  r = await api('GET', '/orders', null);
  rec('authz', 'no token -> 401', r.status === 401, `status ${r.status}`);
  r = await api('GET', '/users', T.customer);
  rec('authz', 'customer cannot list users (403)', r.status === 403, `status ${r.status}`);
  r = await api('GET', '/reports/summary', T.customer);
  rec('authz', 'customer cannot read reports (403)', r.status === 403, `status ${r.status}`);
  r = await api('GET', '/reports/summary', T.waiter);
  rec('authz', 'waiter cannot read reports (403)', r.status === 403, `status ${r.status}`);
  r = await api('GET', '/logs', T.cashier);
  rec('authz', 'cashier cannot read audit logs (403)', r.status === 403, `status ${r.status}`);
  r = await api('PUT', '/settings', T.manager, { tax_rate: 0 });
  rec('authz', 'manager cannot change settings (admin-only)', r.status === 403, `status ${r.status}`);

  // mass assignment / weak password on register
  const em = `probe${Date.now()}@example.com`;
  r = await api('POST', '/auth/register', null, { fullName: 'Probe User', email: em, password: '12345678', phone: '0911000002', role: 'Admin', roles: ['Admin'] });
  const regUser = (data(r).user) || (r.json && r.json.user) || {};
  rec('auth', 'weak password "12345678" is rejected (letter + number required)', r.status === 422, `register status ${r.status}`);
  r = await api('POST', '/auth/register', null, { fullName: 'Probe User', email: em, password: 'Sup3rSecret9', phone: '0911000002', role: 'Admin', roles: ['Admin'] });
  const regUser2 = (data(r).user) || (r.json && r.json.user) || {};
  rec('auth', 'register ignores injected role=Admin (mass-assignment)', r.status === 201 || r.status === 200 ? (regUser2.roles || []).join() === 'Customer' : false, `status ${r.status}, roles=${(regUser2.roles || []).join()}`);
  const probeToken = data(r).token || (r.json && r.json.token);

  // logout revokes
  r = await api('POST', '/auth/logout', probeToken);
  r = await api('GET', '/auth/me', probeToken);
  rec('auth', 'token is unusable after logout (server-side revocation)', r.status === 401, `status ${r.status}`);

  // deactivation kills live sessions
  const victim = await api('POST', '/auth/register', null, { fullName: 'Victim User', email: `victim${Date.now()}@example.com`, password: 'Passw0rd!x', phone: '0911000003' });
  const vTok = data(victim).token || (victim.json && victim.json.token);
  const vId = (data(victim).user || (victim.json && victim.json.user) || {}).id;
  await api('PATCH', `/users/${vId}/status`, T.admin, { status: 'inactive' });
  r = await api('GET', '/auth/me', vTok);
  rec('auth', 'admin deactivating a user invalidates that user\'s live token immediately', r.status === 401, `status ${r.status}`);

  // headers / CORS
  const h = await fetch('http://localhost:5055/', { headers: { Origin: 'https://evil.example' } });
  rec('hardening', 'helmet headers present (x-content-type-options)', h.headers.get('x-content-type-options') === 'nosniff');
  rec('hardening', 'CORS does not echo a foreign origin', !h.headers.get('access-control-allow-origin'), `ACAO=${h.headers.get('access-control-allow-origin')}`);
  rec('hardening', 'x-powered-by disabled', !h.headers.get('x-powered-by'));

  // ---------------------------------------------------------------- B. SETUP DATA
  r = await api('POST', '/menu/categories', T.manager, { name: 'Mains' });
  const catId = data(r).id;
  rec('setup', 'manager creates category', r.status === 201 || r.status === 200, `status ${r.status} id=${catId}`);
  const mk = async (name, price) => {
    const x = await api('POST', '/menu/items', T.manager, { name, price, categoryId: catId });
    return data(x).id;
  };
  const burger = await mk('Burger', 100);
  const fries = await mk('Fries', 50);
  rec('setup', 'menu items created', !!burger && !!fries, `burger=${burger} fries=${fries}`);

  const mkTable = async (n) => data(await api('POST', '/tables', T.manager, { tableNumber: n, capacity: 4 })).id;
  const t1 = await mkTable('T1'), t2 = await mkTable('T2'), t3 = await mkTable('T3');
  rec('setup', 'tables created', !!t1 && !!t2 && !!t3);

  r = await api('POST', '/inventory/ingredients', T.manager, { name: 'Beef', unit: 'kg', currentStock: 10, minStockLevel: 2, costPerUnit: 20 });
  const beef = data(r).id;
  r = await api('PUT', `/inventory/recipes/items/${burger}`, T.manager, { ingredients: [{ ingredientId: beef, quantityRequired: 1 }] });
  rec('setup', 'ingredient + recipe created', !!beef && (r.status === 200 || r.status === 201), `status ${r.status}`);
  const stock = async () => Number(data(await api('GET', `/inventory/ingredients/${beef}`, T.manager)).current_stock);

  const today = new Date().toISOString().slice(0, 10);
  const nextYear = new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10);
  r = await api('POST', '/discounts', T.manager, { code: 'SAVE10', discountType: 'percentage', value: 10, minOrderAmount: 0, startDate: today, endDate: nextYear, usageLimit: 1 });
  rec('setup', 'promo SAVE10 (limit 1) created', r.status === 201 || r.status === 200, `status ${r.status}`);

  // ---------------------------------------------------------------- C. PRICING INTEGRITY
  r = await api('POST', '/orders', T.customer, { orderType: 'takeaway', items: [{ menuItemId: burger, quantity: 2, price: 1, unitPrice: 0.01, total: 0.02 }] });
  let o = data(r);
  rec('pricing', 'client-supplied price fields are ignored (server prices 2x100 +15% tax = 230)', money(o.total_amount) === 230, `status ${r.status}, total=${o.total_amount}`);
  r = await api('POST', '/orders', T.customer, { orderType: 'takeaway', items: [{ menuItemId: burger, quantity: -3 }] });
  rec('pricing', 'negative quantity rejected', r.status >= 400 && r.status < 500, `status ${r.status}`);
  r = await api('POST', '/orders', T.customer, { orderType: 'takeaway', items: [{ menuItemId: burger, quantity: 1000 }] });
  rec('pricing', 'absurd quantity (1000) rejected', r.status >= 400 && r.status < 500, `status ${r.status}`);
  r = await api('POST', '/orders', T.customer, { orderType: 'dine_in', tableId: t3, items: [{ menuItemId: burger, quantity: 1 }] });
  rec('authz', 'customer cannot create dine-in order', r.status === 403, `status ${r.status}`);

  // Concurrency: single-use promo claimed by two customers at once
  const c2 = await api('POST', '/auth/register', null, { fullName: 'Second Customer', email: `c2${Date.now()}@example.com`, password: 'Passw0rd!x', phone: '0911000004' });
  const c2Tok = data(c2).token || (c2.json && c2.json.token);
  const body = { orderType: 'takeaway', discountCode: 'SAVE10', items: [{ menuItemId: fries, quantity: 1 }] };
  const [p1, p2] = await Promise.all([api('POST', '/orders', T.customer, body), api('POST', '/orders', c2Tok, body)]);
  const okCount = [p1, p2].filter((x) => x.status === 201 || x.status === 200).length;
  rec('concurrency', 'single-use promo cannot be claimed twice by simultaneous orders', okCount === 1, `successes=${okCount} (${p1.status},${p2.status})`);

  // Double-submit
  const dbl = { orderType: 'takeaway', items: [{ menuItemId: fries, quantity: 1 }] };
  const idem = { 'Idempotency-Key': `e2e-${Date.now()}-abcdef` };
  const [d1, d2] = await Promise.all([api('POST', '/orders', T.customer, dbl, idem), api('POST', '/orders', T.customer, dbl, idem)]);
  const d3 = await api('POST', '/orders', T.customer, dbl, idem);
  const ids = [d1, d2, d3].filter((x) => x.status === 200 || x.status === 201).map((x) => String(data(x).id || data(x).orderId));
  rec('robustness', 'same Idempotency-Key never creates two orders', new Set(ids).size === 1 && ids.length >= 1, `statuses ${d1.status},${d2.status},${d3.status} ids=${[...new Set(ids)].join()}`);
  rec('robustness', 'a replay returns the original order with 200 (not 201)', d3.status === 200, `status ${d3.status}`);
  r = await api('POST', '/orders', T.customer, dbl, { 'Idempotency-Key': 'bad key!' });
  rec('robustness', 'malformed Idempotency-Key rejected', r.status === 422, `status ${r.status}`);

  // ---------------------------------------------------------------- D. KITCHEN + INVENTORY
  const startStock = await stock();
  r = await api('POST', '/orders', T.waiter, { orderType: 'dine_in', tableId: t1, guestCount: 2, items: [{ menuItemId: burger, quantity: 2 }] });
  const dine = data(r);
  rec('order', 'waiter creates dine-in order on T1', r.status === 201 || r.status === 200, `status ${r.status} ${dine.order_number}`);
  r = await api('GET', `/tables/${t1}`, T.waiter);
  rec('table', 'table becomes occupied after seating via order', data(r).status === 'occupied', `status=${data(r).status}`);

  r = await api('PATCH', `/orders/${dine.id}/status`, T.waiter, { status: 'preparing' });
  rec('authz', 'waiter cannot move order to preparing (kitchen-only)', r.status === 403, `status ${r.status}`);
  r = await api('PATCH', `/orders/${dine.id}/status`, T.kitchen, { status: 'preparing' });
  const afterPrep = await stock();
  rec('inventory', 'stock deducted once when cooking starts (10 -> 8)', afterPrep === startStock - 2, `before=${startStock} after=${afterPrep}`);
  await api('PATCH', `/orders/${dine.id}/status`, T.kitchen, { status: 'ready' });
  await api('PATCH', `/orders/${dine.id}/status`, T.kitchen, { status: 'preparing' });
  await api('PATCH', `/orders/${dine.id}/status`, T.kitchen, { status: 'ready' });
  const afterBounce = await stock();
  rec('inventory', 'deduction is idempotent across preparing/ready bounces', afterBounce === afterPrep, `after=${afterBounce}`);
  r = await api('PATCH', `/orders/${dine.id}/status`, T.kitchen, { status: 'completed' });
  rec('authz', 'kitchen cannot complete an order', r.status === 403, `status ${r.status}`);
  r = await api('PATCH', `/orders/${dine.id}/status`, T.waiter, { status: 'served' });
  rec('order', 'waiter marks served', r.status === 200, `status ${r.status}`);

  // ---------------------------------------------------------------- E. COMPLETE WITHOUT PAYMENT
  const before = data(await api('GET', '/reports/summary', T.manager));
  r = await api('PATCH', `/orders/${dine.id}/status`, T.cashier, { status: 'completed' });
  rec('integrity', 'cashier CANNOT complete an unpaid order (409 PAYMENT_REQUIRED)', r.status === 409 && r.json.code === 'PAYMENT_REQUIRED', `status ${r.status} ${r.json && r.json.code}`);
  r = await api('PATCH', `/orders/${dine.id}/status`, T.waiter, { status: 'completed' });
  rec('integrity', 'waiter CANNOT complete an unpaid order', r.status === 409, `status ${r.status}`);
  r = await api('GET', `/orders/${dine.id}`, T.cashier);
  rec('integrity', 'order stays "served" after the blocked attempts', data(r).status === 'served', `status=${data(r).status}`);
  const sBeforeOv = data(await api('GET', '/reports/summary', T.manager));
  r = await api('PATCH', `/orders/${dine.id}/status`, T.manager, { status: 'completed' });
  rec('integrity', 'manager override can complete (e.g. comped meal)', r.status === 200, `status ${r.status}`);
  r = await api('GET', `/tables/${t1}`, T.waiter);
  rec('table', 'manager-completed order frees its table', data(r).status !== 'occupied', `table status=${data(r).status}`);

  // ---------------------------------------------------------------- F. CANCEL SIDE-EFFECTS
  const s0 = await stock();
  r = await api('POST', '/orders', T.waiter, { orderType: 'dine_in', tableId: t2, guestCount: 2, items: [{ menuItemId: burger, quantity: 3 }] });
  const cx = data(r);
  await api('PATCH', `/orders/${cx.id}/status`, T.kitchen, { status: 'preparing' });
  const s1 = await stock();
  r = await api('PATCH', `/orders/${cx.id}/status`, T.cashier, { status: 'cancelled' });
  const s2 = await stock();
  rec('inventory', 'cancelling a started order restores consumed stock', s2 === s0, `start=${s0} afterPrep=${s1} afterCancel=${s2}`);
  r = await api('GET', `/tables/${t2}`, T.waiter);
  rec('table', 'cancelling a dine-in order frees its table', data(r).status !== 'occupied', `table status=${data(r).status}`);

  // ---------------------------------------------------------------- G. PAYMENTS
  r = await api('POST', '/orders', T.customer, { orderType: 'takeaway', items: [{ menuItemId: fries, quantity: 4 }] });
  const to = data(r); // 4*50=200 +15% = 230
  await api('PATCH', `/orders/${to.id}/status`, T.kitchen, { status: 'preparing' });
  await api('PATCH', `/orders/${to.id}/status`, T.kitchen, { status: 'ready' });
  r = await api('POST', '/invoices', T.cashier, { orderId: to.id });
  const invoice = data(r);
  const invId = invoice.id || (invoice.invoice && invoice.invoice.id);
  rec('billing', 'cashier generates invoice', !!invId, `status ${r.status} total=${invoice.total}`);

  r = await api('POST', '/payments', T.cashier, { invoiceId: invId, method: 'cash', amount: 30 });
  rec('billing', 'cashier cannot take cash without an open cash session (409)', r.status === 409, `status ${r.status} ${r.json && r.json.code}`);
  r = await api('POST', '/cash-sessions/open', T.cashier, { openingAmount: 100 });
  rec('billing', 'cashier opens cash session', r.status === 201 || r.status === 200, `status ${r.status}`);
  r = await api('POST', '/payments', T.cashier, { invoiceId: invId, method: 'cash', amount: 9999 });
  rec('billing', 'overpayment rejected', r.status === 422, `status ${r.status}`);
  r = await api('POST', '/payments', T.cashier, { invoiceId: invId, method: 'telebirr', amount: 30 });
  rec('billing', 'mobile payment without reference rejected', r.status === 422, `status ${r.status}`);
  r = await api('POST', '/payments', T.cashier, { invoiceId: invId, method: 'telebirr', amount: 30, transactionId: 'TB-100001' });
  rec('billing', 'partial payment accepted', r.status === 201 || r.status === 200, `status ${r.status}`);
  r = await api('POST', '/payments', T.cashier, { invoiceId: invId, method: 'telebirr', amount: 10, transactionId: 'TB-100001' });
  rec('billing', 'duplicate transaction reference rejected', r.status === 409, `status ${r.status}`);
  r = await api('POST', '/payments', T.cashier, { invoiceId: invId, method: 'telebirr', amount: 10, transactionId: 'x' });
  rec('billing', 'malformed payment reference rejected (too short)', r.status === 422, `status ${r.status}`);
  r = await api('POST', '/payments', T.cashier, { invoiceId: invId, method: 'telebirr', amount: 10, transactionId: 'FAKE-ANYTHING-123' });
  rec('billing', 'well-formed reference accepted (provider verification is not integrated)', null, `status ${r.status}`);

  // concurrent final payments: balance is 230-30-10 = 190
  const [f1, f2] = await Promise.all([
    api('POST', '/payments', T.cashier, { invoiceId: invId, method: 'cash', amount: 190, tendered: 200 }),
    api('POST', '/payments', T.cashier, { invoiceId: invId, method: 'cash', amount: 190, tendered: 200 }),
  ]);
  const paidOk = [f1, f2].filter((x) => x.status === 200 || x.status === 201).length;
  rec('concurrency', 'two simultaneous full payments: exactly one wins (row lock)', paidOk === 1, `successes=${paidOk} (${f1.status},${f2.status})`);
  r = await api('GET', `/orders/${to.id}`, T.cashier);
  rec('billing', 'paying in full completes a ready takeaway order', data(r).status === 'completed', `order status=${data(r).status}`);

  // refunds
  r = await api('GET', `/payments?invoiceId=${invId}`, T.manager);
  const pays = (data(r).rows || data(r).payments || data(r) || []);
  const cashPay = (Array.isArray(pays) ? pays : []).find((p) => (p.method || p.payment_method) === 'cash');
  const payId = cashPay && (cashPay.id || cashPay.payment_id);
  r = await api('POST', '/refunds', T.cashier, { paymentId: payId, amount: 50, reason: 'Customer complaint' });
  const refund = data(r);
  rec('refund', 'cashier refund request is PENDING (needs manager)', (refund.status || '').toLowerCase() === 'pending', `status ${r.status} refund=${refund.status}`);
  r = await api('PATCH', `/refunds/${refund.id}/approve`, T.cashier);
  rec('authz', 'cashier cannot approve own refund', r.status === 403, `status ${r.status}`);
  const [a1, a2] = await Promise.all([api('PATCH', `/refunds/${refund.id}/approve`, T.manager), api('PATCH', `/refunds/${refund.id}/approve`, T.manager)]);
  const apOk = [a1, a2].filter((x) => x.status === 200).length;
  rec('concurrency', 'double-click approve applies the refund exactly once', apOk === 1, `successes=${apOk} (${a1.status},${a2.status})`);
  r = await api('GET', `/invoices/${invId}`, T.manager);
  const ii = data(r);
  rec('refund', 'original billed amount is preserved after a refund (audit trail)', Number(ii.originalTotal) === 230 && Number(ii.refundedTotal) === 50, `total=${ii.total} originalTotal=${ii.originalTotal} refundedTotal=${ii.refundedTotal}`);
  const stats = data(await api('GET', '/reports/summary', T.manager));
  rec('reports', 'report sales = gross sales minus refunds', money(stats.sales) === money(Number(stats.grossSales) - Number(stats.refunded)), `gross=${stats.grossSales} refunded=${stats.refunded} sales=${stats.sales}`);
  rec('reports', 'net revenue = collected minus refunded', money(stats.netRevenue) === money(Number(stats.collected) - Number(stats.refunded)), `collected=${stats.collected} net=${stats.netRevenue}`);

  // ---------------------------------------------------------------- G2. MENU CATEGORIES (admin + manager)
  for (const who of ['admin', 'manager']) {
    const nm = `Cat-${who}-${Date.now()}`;
    r = await api('POST', '/menu/categories', T[who], { name: nm });
    const cid = data(r).id;
    rec('categories', `${who} can create a category`, (r.status === 201 || r.status === 200) && !!cid, `status ${r.status}`);
    r = await api('POST', '/menu/categories', T[who], { name: nm });
    rec('categories', `${who}: duplicate name gives 409 CATEGORY_EXISTS`, r.status === 409 && r.json.code === 'CATEGORY_EXISTS', `status ${r.status} ${r.json && r.json.code}`);
    r = await api('POST', '/menu/categories', T[who], { name: 'A' });
    rec('categories', `${who}: one-letter name rejected (422)`, r.status === 422, `status ${r.status}`);
    r = await api('PUT', `/menu/categories/${cid}`, T[who], { name: nm + '-renamed' });
    rec('categories', `${who} can rename`, r.status === 200 && data(r).name === nm + '-renamed', `status ${r.status}`);
    r = await api('PUT', `/menu/categories/${cid}`, T[who], { isActive: false });
    const listed = data(await api('GET', '/menu/categories?includeInactive=true', T[who]));
    const rows = Array.isArray(listed) ? listed : listed.rows || [];
    rec('categories', `${who} can hide; hidden one still listed with includeInactive`, r.status === 200 && rows.some((c) => c.id === cid && c.isActive === false), `status ${r.status}`);
    const pub = data(await api('GET', '/menu/categories', T.customer));
    const pubRows = Array.isArray(pub) ? pub : pub.rows || [];
    rec('categories', `${who}: hidden category is not shown to customers`, !pubRows.some((c) => c.id === cid));
    await api('PUT', `/menu/categories/${cid}`, T[who], { isActive: true });
    const it = await api('POST', '/menu/items', T[who], { name: `Item-${who}-${Date.now()}`, price: 10, categoryId: cid });
    r = await api('DELETE', `/menu/categories/${cid}`, T[who]);
    rec('categories', `${who}: category with items cannot be deleted (409)`, r.status === 409, `status ${r.status}`);
    await api('DELETE', `/menu/items/${data(it).id}`, T[who]);
    r = await api('DELETE', `/menu/categories/${cid}`, T[who]);
    rec('categories', `${who}: empty category can be deleted`, r.status === 200 || r.status === 204, `status ${r.status}`);
  }
  r = await api('POST', '/menu/categories', T.waiter, { name: 'Nope' });
  rec('categories', 'waiter cannot create a category (403)', r.status === 403, `status ${r.status}`);
  r = await api('POST', '/menu/categories', T.customer, { name: 'Nope' });
  rec('categories', 'customer cannot create a category (403)', r.status === 403, `status ${r.status}`);

  // ---------------------------------------------------------------- H. SEGREGATION OF DUTIES
  const sBefore = await stock();
  r = await api('POST', `/inventory/ingredients/${beef}/movements`, T.kitchen, { type: 'adjustment', quantity: 5000, note: 'probe' });
  const sAfter = await stock();
  rec('segregation', 'KITCHEN role can arbitrarily adjust stock (+5000) with no approval', r.status === 200 || r.status === 201 ? false : true, `status ${r.status} stock ${sBefore} -> ${sAfter}`);

  // ---------------------------------------------------------------- I. IDOR
  const mine = data(await api('GET', '/orders/mine', c2Tok));
  r = await api('GET', `/orders/${to.id}`, c2Tok);
  rec('idor', 'customer B cannot read customer A\'s order (404)', r.status === 404, `status ${r.status}`);
  r = await api('PATCH', `/orders/${to.id}/cancel`, c2Tok);
  rec('idor', 'customer B cannot cancel customer A\'s order', r.status === 404 || r.status === 409, `status ${r.status}`);
  r = await api('GET', `/invoices/${invId}`, c2Tok);
  rec('idor', 'customer B cannot read customer A\'s invoice', r.status === 404 || r.status === 403, `status ${r.status}`);
  r = await api('GET', `/payments/${payId}`, T.waiter);
  rec('idor', 'waiter cannot read payments', r.status === 403, `status ${r.status}`);

  // ---------------------------------------------------------------- J. BRUTE FORCE
  let last = 0, firstLimited = null;
  for (let i = 1; i <= 30; i++) {
    const x = await api('POST', '/auth/login', null, { email: 'victimless@example.com', password: 'bad' + i });
    last = x.status;
    if (x.status === 429 && !firstLimited) firstLimited = i;
  }
  rec('hardening', 'login brute-force limiter engages', !!firstLimited, `first 429 at attempt ${firstLimited} (limit 20 per ip+email / 15 min)`);
  // limiter keyed by ip+email: attacker rotating emails is not throttled per-IP
  let rotated429 = 0;
  for (let i = 0; i < 90; i++) {
    const x = await api('POST', '/auth/login', null, { email: `rot${i}@example.com`, password: 'bad' });
    if (x.status === 429) rotated429++;
  }
  rec('hardening', 'password-spraying (rotating emails, one IP) is throttled per IP', rotated429 > 0, `429s in 90 attempts across 90 emails: ${rotated429} (limit 100 incl. the 30 above)`);

  // ---------------------------------------------------------------- SUMMARY
  const fails = results.filter((x) => x.ok === false);
  console.log(`\n==== ${results.filter((x) => x.ok === true).length} pass / ${fails.length} fail / ${results.filter((x) => x.ok === null).length} notes ====`);
  if (fails.length) {
    console.error(`\n${fails.length} check(s) FAILED:`);
    fails.forEach((f) => console.error(` - [${f.area}] ${f.label} -> ${f.detail}`));
    process.exit(1);
  }
})().catch((e) => { console.error('HARNESS ERROR', e); process.exit(1); });
