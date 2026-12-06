// backend/controllers/roleController.js
const roleModel = require("../models/roleModel");

exports.getAllRoles = async (req, res, next) => {
  try {
    const roles = await roleModel.findAll();
    return res.status(200).json({ success: true, data: roles });
  } catch (err) {
    console.error("Error fetching roles:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
