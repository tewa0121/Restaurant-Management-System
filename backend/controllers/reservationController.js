// src/controllers/reservationController.js
import {
  listReservations,
  getReservationRecordById,
  createReservationRecord,
  updateReservationRecord,
  deleteReservationRecord,
} from "../services/reservationService.js";

export const getReservations = async (req, res) => {
  try {
    const data = await listReservations(req.query);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    console.error("getReservations error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to load reservations." });
  }
};

export const getReservationById = async (req, res) => {
  try {
    const data = await getReservationRecordById(req.params.id);
    if (!data) {
      return res
        .status(404)
        .json({ success: false, message: "Reservation not found." });
    }
    return res.status(200).json({ success: true, data });
  } catch (err) {
    console.error("getReservationById error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to fetch reservation." });
  }
};

export const createReservation = async (req, res) => {
  try {
    const userId = req.user?.id ?? req.userId ?? null;
    const data = await createReservationRecord(req.body, userId);
    return res
      .status(201)
      .json({ success: true, message: "Reservation created.", data });
  } catch (err) {
    if (err.statusCode) {
      return res
        .status(err.statusCode)
        .json({ success: false, message: err.message });
    }
    console.error("createReservation error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to create reservation." });
  }
};

export const updateReservation = async (req, res) => {
  try {
    const data = await updateReservationRecord(req.params.id, req.body);
    if (!data) {
      return res
        .status(404)
        .json({ success: false, message: "Reservation not found." });
    }
    return res
      .status(200)
      .json({ success: true, message: "Reservation updated.", data });
  } catch (err) {
    console.error("updateReservation error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to update reservation." });
  }
};

export const deleteReservation = async (req, res) => {
  try {
    const deleted = await deleteReservationRecord(req.params.id);
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Reservation not found." });
    }
    return res
      .status(200)
      .json({ success: true, message: "Reservation deleted." });
  } catch (err) {
    console.error("deleteReservation error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to delete reservation." });
  }
};
