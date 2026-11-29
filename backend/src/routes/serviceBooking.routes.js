const express = require("express");
const router = express.Router();
const serviceBookingController = require("../controllers/serviceBooking.controller");

// Customer on-demand service booking (Electrician, Ambulance, Bike, Doctor)
router.post("/book", serviceBookingController.createBooking);
router.post("/", serviceBookingController.createBooking);

// Admin endpoints
router.get("/", serviceBookingController.getAllBookings);
router.patch("/:id/status", serviceBookingController.updateBookingStatus);
router.put("/:id", serviceBookingController.updateBookingStatus);
router.delete("/:id", serviceBookingController.deleteBooking);

module.exports = router;
