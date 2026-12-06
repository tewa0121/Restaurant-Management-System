



// backend/controllers/userController.js
const UserService = require("../services/userService");
const db = require("../config/database"); // Adjust path to your mysql2/promise pool

const getAuthUserId = (req) => req.user?.id || req.user?.userId || null;

const resolveUserId = (req) =>
  getAuthUserId(req) ||
  req.params?.id ||
  req.body?.userId ||
  req.body?.user_id ||
  req.body?.id ||
  null;

const getExistingRecord = async (id) => {
  if (typeof UserService.getUserById === "function") {
    const row = await UserService.getUserById(id);
    if (row) return row;
  }
  const all = await UserService.getAllUsers();
  return all.find((u) => String(u.id) === String(id)) || null;
};

const ensureAddressesTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS customer_addresses (
      id VARCHAR(100) PRIMARY KEY,
      user_id VARCHAR(100) NOT NULL,
      title VARCHAR(100) NOT NULL DEFAULT 'Home',
      full_address VARCHAR(255) NOT NULL DEFAULT '',
      city VARCHAR(100) NOT NULL DEFAULT 'Addis Ababa',
      region VARCHAR(100) NOT NULL DEFAULT '',
      phone VARCHAR(50) NOT NULL DEFAULT '',
      is_default TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_customer_addresses_user_id (user_id)
    )
  `);
};

const queryUserAddresses = async (userId, fallbackPhone = "") => {
  await ensureAddressesTable();
  const [rows] = await db.query(
    `SELECT id, title, full_address AS fullAddress, city, region, phone, is_default AS isDefault
     FROM customer_addresses
     WHERE user_id = ?
     ORDER BY is_default DESC, created_at ASC`,
    [String(userId)],
  );

  return rows.map((r) => ({
    ...r,
    phone: r.phone || fallbackPhone || "",
    isDefault: Boolean(r.isDefault),
  }));
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await UserService.getAllUsers();
    return res.status(200).json({ success: true, data: users });
  } catch (err) {
    return next(err);
  }
};

exports.createUser = async (req, res, next) => {
  try {
    const userId = await UserService.createUser(req.body);
    return res.status(201).json({
      success: true,
      message: "User created successfully",
      id: userId,
    });
  } catch (err) {
    if (err?.code === "ER_DUP_ENTRY" || err?.errno === 1062) {
      return res.status(409).json({
        success: false,
        message: "Already exist",
      });
    }
    return next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const id = req.params.id || resolveUserId(req);
    if (!id) {
      return res
        .status(400)
        .json({ success: false, message: "User ID is required" });
    }

    const existing = await getExistingRecord(id);
    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    await UserService.updateUser(id, req.body);
    const updatedUser = (await getExistingRecord(id)) || { id, ...req.body };

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: { user: updatedUser },
      user: updatedUser,
    });
  } catch (err) {
    if (err?.message === "User not found") {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    if (err?.code === "ER_DUP_ENTRY" || err?.errno === 1062) {
      return res.status(409).json({
        success: false,
        message: "Already exist",
      });
    }
    return next(err);
  }
};

exports.updateMe = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const existingUser = await getExistingRecord(userId);
    if (!existingUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const {
      name,
      fullName,
      full_name,
      first_name,
      last_name,
      email,
      phone,
      address,
      location,
      username,
      is_active,
    } = req.body || {};

    const combinedName =
      name ??
      fullName ??
      full_name ??
      [first_name, last_name].filter(Boolean).join(" ") ??
      existingUser.full_name ??
      existingUser.name ??
      "";

    const resolvedName = String(combinedName).trim();
    const resolvedEmail = String(email ?? existingUser.email ?? "")
      .trim()
      .toLowerCase();

    if (!resolvedName || !resolvedEmail) {
      return res
        .status(400)
        .json({ success: false, message: "Name and email are required." });
    }

    const resolvedPhone =
      phone !== undefined
        ? String(phone).trim()
        : String(existingUser.phone ?? "").trim();

    const resolvedAddress =
      address !== undefined
        ? String(address).trim()
        : location !== undefined
          ? String(location).trim()
          : String(existingUser.address ?? existingUser.location ?? "").trim();

    const resolvedUsername = String(
      username ??
        existingUser.username ??
        req.user?.username ??
        resolvedEmail.split("@")[0] ??
        `user_${userId}`,
    ).trim();

    const resolvedActive =
      is_active ??
      existingUser.is_active ??
      existingUser.active ??
      req.user?.is_active ??
      1;

    const currentName = String(
      existingUser.full_name ?? existingUser.name ?? "",
    ).trim();
    const currentEmail = String(existingUser.email ?? "")
      .trim()
      .toLowerCase();
    const currentPhone = String(existingUser.phone ?? "").trim();
    const currentAddress = String(
      existingUser.address ?? existingUser.location ?? "",
    ).trim();
    const currentUsername = String(existingUser.username ?? "").trim();

    const hasChanges =
      resolvedName !== currentName ||
      resolvedEmail !== currentEmail ||
      resolvedPhone !== currentPhone ||
      resolvedAddress !== currentAddress ||
      (currentUsername && resolvedUsername !== currentUsername);

    if (!hasChanges) {
      const addresses = await queryUserAddresses(
        existingUser.id ?? userId,
        existingUser.phone || "",
      );
      const userWithAddresses = { ...existingUser, addresses };
      return res.status(200).json({
        success: true,
        message: "Profile is already up to date",
        data: { user: userWithAddresses, addresses },
        user: userWithAddresses,
        addresses,
      });
    }

    const nameParts = resolvedName.split(/\s+/).filter(Boolean);
    const payload = {
      username: resolvedUsername,
      first_name: first_name ?? nameParts[0] ?? "",
      last_name:
        last_name ?? (nameParts.slice(1).join(" ") || nameParts[0] || ""),
      name: resolvedName,
      full_name: resolvedName,
      fullName: resolvedName,
      email: resolvedEmail,
      phone: resolvedPhone,
      address: resolvedAddress,
      location: resolvedAddress,
      is_active: resolvedActive,
    };

    if (typeof UserService.updateMe === "function") {
      await UserService.updateMe(userId, payload);
    } else if (typeof UserService.updateUser === "function") {
      await UserService.updateUser(userId, payload);
    }

    const updatedUser = (await getExistingRecord(userId)) || {
      id: userId,
      ...payload,
    };
    const addresses = await queryUserAddresses(
      updatedUser.id ?? userId,
      updatedUser.phone || "",
    );
    const userWithAddresses = { ...updatedUser, addresses };

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: { user: userWithAddresses, addresses },
      user: userWithAddresses,
      addresses,
    });
  } catch (err) {
    if (err?.message === "User not found") {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    if (err?.code === "ER_DUP_ENTRY" || err?.errno === 1062) {
      return res.status(409).json({
        success: false,
        message: "Already exist",
      });
    }
    return next(err);
  }
};

exports.toggleStatus = async (req, res, next) => {
  try {
    const status = await UserService.toggleStatus(req.params.id);
    return res.status(200).json({ success: true, active: status });
  } catch (err) {
    return next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    await UserService.deleteUser(req.params.id);
    return res
      .status(200)
      .json({ success: true, message: "User deleted successfully" });
  } catch (err) {
    return next(err);
  }
};

exports.getMyProfile = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const user = await getExistingRecord(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const targetId = user.id ?? userId;
    const addresses = await queryUserAddresses(targetId, user.phone || "");

    return res.status(200).json({
      success: true,
      user: { ...user, addresses },
      addresses,
      data: { user: { ...user, addresses }, addresses },
    });
  } catch (err) {
    return next(err);
  }
};

exports.getMyAddresses = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const user = await getExistingRecord(userId);
    const targetId = user?.id ?? userId;
    const addresses = await queryUserAddresses(targetId, user?.phone || "");

    return res.status(200).json({
      success: true,
      userId: targetId,
      addresses,
      data: { addresses },
    });
  } catch (err) {
    return next(err);
  }
};

exports.saveMyAddresses = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const user = await getExistingRecord(userId);
    const targetId = String(user?.id ?? userId);

    await ensureAddressesTable();

    const list = Array.isArray(req.body?.addresses) ? req.body.addresses : [];
    const connection = await db.getConnection();

    try {
      await connection.beginTransaction();
      await connection.query(
        `DELETE FROM customer_addresses WHERE user_id = ?`,
        [targetId],
      );

      for (let i = 0; i < list.length; i += 1) {
        const item = list[i];
        await connection.query(
          `INSERT INTO customer_addresses (id, user_id, title, full_address, city, region, phone, is_default)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            String(item.id || `addr-${Date.now()}-${i}`),
            targetId,
            String(item.title || "Address").trim(),
            String(item.fullAddress || item.full_address || item.label || "").trim(),
            String(item.city || "Addis Ababa").trim(),
            String(item.region || "").trim(),
            String(item.phone || user?.phone || "").trim(),
            item.isDefault || item.is_default ? 1 : 0,
          ],
        );
      }

      await connection.commit();
    } catch (txErr) {
      await connection.rollback();
      throw txErr;
    } finally {
      connection.release();
    }

    const saved = await queryUserAddresses(targetId, user?.phone || "");
    return res.status(200).json({
      success: true,
      message: "Addresses saved to database",
      addresses: saved,
      data: { addresses: saved },
    });
  } catch (err) {
    return next(err);
  }
};