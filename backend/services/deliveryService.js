
const db = require("../config/database");

const DeliveryModel = require("../models/deliveryModel");

async function getAllDeliveries(query) {
  return DeliveryModel.findAll(query);
}

async function getDeliveryById(id) {
  return DeliveryModel.findById(id);
}

async function createDelivery(payload) {
  return DeliveryModel.create(payload);
}

async function updateDelivery(id, payload) {
  return DeliveryModel.updateById(id, payload);
}

async function deleteDelivery(id) {
  return DeliveryModel.deleteById(id);
}

module.exports = {
  getAllDeliveries,
  getDeliveryById,
  createDelivery,
  updateDelivery,
  deleteDelivery,
};
