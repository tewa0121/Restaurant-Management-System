// backend/services/menuService.js
const db = require("../config/database");

const toBool = (val, defaultVal = true) => {
  if (val === undefined || val === null || val === "") return defaultVal;
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val !== 0;
  if (typeof val === "string") {
    const lower = val.trim().toLowerCase();
    if (lower === "true" || lower === "1" || lower === "yes") return true;
    if (lower === "false" || lower === "0" || lower === "no") return false;
  }
  return Boolean(val);
};

const createHttpError = (status, message) => {
  const err = new Error(message);
  err.statusCode = status;
  return err;
};

// ---- Menu Items ----

exports.listMenu = async (restaurantId, query = {}) => {
  const params = [restaurantId];
  let sql = `
    SELECT
      m.id,
      m.restaurant_id,
      m.category_id AS categoryId,
      c.name AS category,
      m.name,
      m.description,
      m.price,
      m.image_url,
      m.is_available AS available
    FROM menu_items m
    LEFT JOIN menu_categories c ON m.category_id = c.id
    WHERE m.restaurant_id = ?
      AND m.is_available = 1
  `;

  if (query.category && query.category !== "all") {
    sql += " AND m.category_id = ?";
    params.push(Number(query.category));
  }

  if (query.search && String(query.search).trim()) {
    const term = `%${String(query.search).trim()}%`;
    sql += " AND (m.name LIKE ? OR m.description LIKE ?)";
    params.push(term, term);
  }

  sql += " ORDER BY m.id DESC";
  const [rows] = await db.query(sql, params);
  return rows.map((r) => ({ ...r, available: Boolean(r.available) }));
};

exports.listAllItems = async (restaurantId, query = {}) => {
  const params = [restaurantId];
  let sql = `
    SELECT
      m.id,
      m.restaurant_id,
      m.category_id AS categoryId,
      c.name AS category,
      m.name,
      m.description,
      m.price,
      m.image_url,
      m.is_available AS available
    FROM menu_items m
    LEFT JOIN menu_categories c ON m.category_id = c.id
    WHERE m.restaurant_id = ?
  `;

  if (query.category && query.category !== "all") {
    sql += " AND m.category_id = ?";
    params.push(Number(query.category));
  }

  if (query.search && String(query.search).trim()) {
    const term = `%${String(query.search).trim()}%`;
    sql += " AND (m.name LIKE ? OR m.description LIKE ?)";
    params.push(term, term);
  }

  sql += " ORDER BY m.id DESC";
  const [rows] = await db.query(sql, params);
  return rows.map((r) => ({ ...r, available: Boolean(r.available) }));
};

exports.getItem = async (id, restaurantId) => {
  const [rows] = await db.query(
    `
    SELECT
      m.id,
      m.restaurant_id,
      m.category_id AS categoryId,
      c.name AS category,
      m.name,
      m.description,
      m.price,
      m.image_url,
      m.is_available AS available
    FROM menu_items m
    LEFT JOIN menu_categories c ON m.category_id = c.id
    WHERE m.id = ? AND m.restaurant_id = ?
    `,
    [Number(id), restaurantId],
  );

  if (!rows.length) {
    throw createHttpError(404, "Menu item not found");
  }
  return { ...rows[0], available: Boolean(rows[0].available) };
};

exports.createItem = async (restaurantId, payload = {}) => {
  const name = String(payload.name || "").trim();
  const categoryId = Number(payload.categoryId ?? payload.category_id);
  const price = Number(payload.price);
  const description = payload.description
    ? String(payload.description).trim()
    : "";
  const imageUrl =
    typeof payload.image_url === "string" && payload.image_url.trim()
      ? payload.image_url.trim()
      : null;
  const isAvailable = toBool(payload.available, true) ? 1 : 0;

  if (!name) {
    throw createHttpError(400, "Item name is required");
  }
  if (!categoryId) {
    throw createHttpError(400, "Category is required");
  }
  if (Number.isNaN(price) || price < 0) {
    throw createHttpError(400, "Valid price is required");
  }

  const [result] = await db.query(
    `
    INSERT INTO menu_items
      (restaurant_id, category_id, name, description, price, image_url, is_available)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    [restaurantId, categoryId, name, description, price, imageUrl, isAvailable],
  );

  return exports.getItem(result.insertId, restaurantId);
};

exports.updateItem = async (id, restaurantId, payload = {}) => {
  const existing = await exports.getItem(id, restaurantId);

  const name =
    payload.name !== undefined ? String(payload.name).trim() : existing.name;
  const categoryId =
    payload.categoryId !== undefined || payload.category_id !== undefined
      ? Number(payload.categoryId ?? payload.category_id)
      : Number(existing.categoryId);
  const price =
    payload.price !== undefined
      ? Number(payload.price)
      : Number(existing.price);
  const description =
    payload.description !== undefined
      ? String(payload.description).trim()
      : existing.description || "";
  const isAvailable =
    payload.available !== undefined
      ? toBool(payload.available, existing.available)
        ? 1
        : 0
      : existing.available
        ? 1
        : 0;

  let imageUrl = existing.image_url ?? null;
  if (payload.image_url !== undefined) {
    imageUrl =
      typeof payload.image_url === "string" && payload.image_url.trim()
        ? payload.image_url.trim()
        : null;
  }

  if (!name) {
    throw createHttpError(400, "Item name is required");
  }
  if (!categoryId) {
    throw createHttpError(400, "Category is required");
  }
  if (Number.isNaN(price) || price < 0) {
    throw createHttpError(400, "Valid price is required");
  }

  await db.query(
    `
    UPDATE menu_items
    SET category_id = ?, name = ?, description = ?, price = ?, image_url = ?, is_available = ?
    WHERE id = ? AND restaurant_id = ?
    `,
    [
      categoryId,
      name,
      description,
      price,
      imageUrl,
      isAvailable,
      Number(id),
      restaurantId,
    ],
  );

  return exports.getItem(id, restaurantId);
};

exports.setAvailability = async (id, restaurantId, available) => {
  await exports.getItem(id, restaurantId);
  const flag = toBool(available, true) ? 1 : 0;
  await db.query(
    "UPDATE menu_items SET is_available = ? WHERE id = ? AND restaurant_id = ?",
    [flag, Number(id), restaurantId],
  );
  return exports.getItem(id, restaurantId);
};

exports.deleteItem = async (id, restaurantId) => {
  await exports.getItem(id, restaurantId);
  await db.query("DELETE FROM menu_items WHERE id = ? AND restaurant_id = ?", [
    Number(id),
    restaurantId,
  ]);
  return { id: Number(id), deleted: true };
};

// ---- Categories ----

exports.listCategories = async (restaurantId) => {
  const [rows] = await db.query(
    `
    SELECT id, name
    FROM menu_categories
    WHERE restaurant_id = ?
    ORDER BY name ASC
    `,
    [restaurantId],
  );
  return rows;
};

exports.createCategory = async (restaurantId, payload = {}) => {
  const name = String(payload.name || "").trim();
  if (!name) {
    throw createHttpError(400, "Category name is required");
  }
  const [result] = await db.query(
    "INSERT INTO menu_categories (restaurant_id, name) VALUES (?, ?)",
    [restaurantId, name],
  );
  return { id: result.insertId, name };
};

exports.updateCategory = async (id, restaurantId, payload = {}) => {
  const name = String(payload.name || "").trim();
  if (!name) {
    throw createHttpError(400, "Category name is required");
  }
  await db.query(
    "UPDATE menu_categories SET name = ? WHERE id = ? AND restaurant_id = ?",
    [name, Number(id), restaurantId],
  );
  return { id: Number(id), name };
};

exports.deleteCategory = async (id, restaurantId) => {
  await db.query(
    "DELETE FROM menu_categories WHERE id = ? AND restaurant_id = ?",
    [Number(id), restaurantId],
  );
  return { id: Number(id), deleted: true };
};
