const db = require("../config/database");

const toBoolFlag = (val, fallback = 1) => {
  if (val === undefined || val === null) return fallback;
  if (typeof val === "boolean") return val ? 1 : 0;
  if (typeof val === "number") return val ? 1 : 0;
  const normalized = String(val).trim().toLowerCase();
  return normalized === "true" || normalized === "active" || normalized === "1"
    ? 1
    : 0;
};

exports.getRestaurants = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM restaurants ORDER BY id DESC");
    const totalRestaurants = rows.length;
    const activeRestaurants = rows.filter(
      (r) => String(r.status).toLowerCase() === "active",
    ).length;
    const inactiveRestaurants = totalRestaurants - activeRestaurants;
    const totalBranches = rows.reduce(
      (sum, r) => sum + (Number(r.branches) || 1),
      0,
    );

    return res.json({
      success: true,
      data: rows,
      summary: {
        totalRestaurants,
        activeRestaurants,
        inactiveRestaurants,
        totalBranches,
      },
    });
  } catch (err) {
    console.error("getRestaurants error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to load restaurants" });
  }
};

exports.createRestaurant = async (req, res) => {
  try {
    const b = req.body || {};
    const name = String(b.name || b.restaurant_name || "").trim();
    if (!name) {
      return res
        .status(400)
        .json({ success: false, message: "Restaurant name is required" });
    }

    const city = String(b.city || "General").trim() || "General";
    const area = String(b.area || "").trim();
    const location =
      String(b.location || "").trim() ||
      (area && city ? `${area}, ${city}` : area || city);
    const status =
      String(b.status || "active").toLowerCase() === "inactive"
        ? "inactive"
        : "active";
    const isActive = status === "active" ? 1 : 0;
    const branches = Math.max(
      1,
      Number(b.branches ?? b.branch_count ?? 1) || 1,
    );
    const prepTime = Math.max(5, Number(b.prep_time ?? b.prepTime ?? 30) || 30);
    const imageUrl = String(b.image_url ?? b.image ?? "").trim() || null;

    const [result] = await db.query(
      `INSERT INTO restaurants
        (name, city, area, location, address, phone, email, cuisine, branches, prep_time, status, is_active, image_url, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        city,
        area || null,
        location || null,
        String(b.address || area || location || "").trim() || null,
        String(b.phone || "").trim() || null,
        String(b.email || "").trim() || null,
        String(b.cuisine || "Multi-Cuisine").trim() || "Multi-Cuisine",
        branches,
        prepTime,
        status,
        isActive,
        imageUrl,
        String(b.description || "").trim() || null,
      ],
    );

    const [createdRows] = await db.query(
      "SELECT * FROM restaurants WHERE id = ?",
      [result.insertId],
    );
    return res.status(201).json({ success: true, data: createdRows[0] });
  } catch (err) {
    console.error("createRestaurant error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to create restaurant" });
  }
};

exports.updateRestaurant = async (req, res) => {
  try {
    const { id } = req.params;
    const [existingRows] = await db.query(
      "SELECT * FROM restaurants WHERE id = ?",
      [id],
    );
    if (!existingRows.length) {
      return res
        .status(404)
        .json({ success: false, message: "Restaurant not found" });
    }
    const cur = existingRows[0];
    const b = req.body || {};

    const name =
      String(b.name ?? b.restaurant_name ?? cur.name).trim() || cur.name;
    const city = String(b.city ?? cur.city ?? "General").trim() || "General";
    const area = String(b.area ?? cur.area ?? "").trim();
    const location =
      String(b.location ?? "").trim() ||
      (area && city ? `${area}, ${city}` : area || city || cur.location);
    const statusRaw = String(b.status ?? cur.status ?? "active").toLowerCase();
    const status = statusRaw === "inactive" ? "inactive" : "active";
    const isActive = status === "active" ? 1 : 0;
    const branches = Math.max(
      1,
      Number(b.branches ?? b.branch_count ?? cur.branches ?? 1) || 1,
    );
    const prepTime = Math.max(
      5,
      Number(b.prep_time ?? b.prepTime ?? cur.prep_time ?? 30) || 30,
    );
    const imageUrl =
      b.image_url !== undefined || b.image !== undefined
        ? String(b.image_url ?? b.image ?? "").trim() || null
        : cur.image_url;

    await db.query(
      `UPDATE restaurants
       SET name = ?, city = ?, area = ?, location = ?, address = ?, phone = ?, email = ?,
           cuisine = ?, branches = ?, prep_time = ?, status = ?, is_active = ?, image_url = ?, description = ?
       WHERE id = ?`,
      [
        name,
        city,
        area || null,
        location || null,
        String(b.address ?? cur.address ?? area ?? location ?? "").trim() ||
          null,
        String(b.phone ?? cur.phone ?? "").trim() || null,
        String(b.email ?? cur.email ?? "").trim() || null,
        String(b.cuisine ?? cur.cuisine ?? "Multi-Cuisine").trim() ||
          "Multi-Cuisine",
        branches,
        prepTime,
        status,
        isActive,
        imageUrl,
        String(b.description ?? cur.description ?? "").trim() || null,
        id,
      ],
    );

    const [updatedRows] = await db.query(
      "SELECT * FROM restaurants WHERE id = ?",
      [id],
    );
    return res.json({ success: true, data: updatedRows[0] });
  } catch (err) {
    console.error("updateRestaurant error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to update restaurant" });
  }
};

exports.toggleFavorite = async (req, res) => {
  try {
    const { id } = req.params;
    const [existingRows] = await db.query(
      "SELECT id, is_favorite FROM restaurants WHERE id = ?",
      [id],
    );
    if (!existingRows.length) {
      return res
        .status(404)
        .json({ success: false, message: "Restaurant not found" });
    }

    const rawFav = req.body?.favorite ?? req.body?.is_favorite;
    const fav =
      rawFav === undefined
        ? existingRows[0].is_favorite
          ? 0
          : 1
        : toBoolFlag(rawFav, 1);

    await db.query("UPDATE restaurants SET is_favorite = ? WHERE id = ?", [
      fav,
      id,
    ]);
    return res.json({ success: true, is_favorite: fav });
  } catch (err) {
    console.error("toggleFavorite error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to update favorite" });
  }
};

exports.deleteRestaurant = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query("DELETE FROM restaurants WHERE id = ?", [
      id,
    ]);
    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Restaurant not found" });
    }
    return res.json({ success: true, message: "Restaurant deleted" });
  } catch (err) {
    if (err.code === "ER_ROW_IS_REFERENCED_2" || err.errno === 1451) {
      return res.status(409).json({
        success: false,
        message: "Set to inactive instead of delete.",
      });
    }
    console.error("deleteRestaurant error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to delete restaurant" });
  }
};
