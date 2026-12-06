// backend/routes/reservations.js
const express = require("express");
const router = express.Router();
const {
  getReservations,
  getReservationById,
  createReservation,
  updateReservation,
  deleteReservation,
} = require("../controllers/reservationController");

router.get("/", getReservations);
router.get("/:id", getReservationById);
router.post("/", createReservation);
router.patch("/:id", updateReservation);
router.put("/:id", updateReservation);
router.delete("/:id", deleteReservation);

module.exports = router;
