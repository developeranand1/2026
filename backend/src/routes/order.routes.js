const express = require("express");
const router = express.Router();
const orderController = require("../controllers/order.controller");

// Customer direct order endpoint (public / authenticated)
router.post("/create", orderController.createOrder);
router.post("/", orderController.createOrder);

// Admin endpoints
router.get("/", orderController.getAllOrders);
router.patch("/:id/status", orderController.updateOrderStatus);
router.put("/:id", orderController.updateOrderStatus);
router.delete("/:id", orderController.deleteOrder);

module.exports = router;
