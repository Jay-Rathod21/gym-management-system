const express = require("express");
const router = express.Router();

const {
  getPayments,
  addPayment,
  getPaymentById,
  updatePayment,
  deletePayment,
} = require("../controllers/paymentController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Admin-only access to Payments API

// Get all payments and add a new payment
router
  .route("/")
  .get(protect, authorize("Admin"), getPayments)
  .post(protect, authorize("Admin"), addPayment);

// Get, update and delete a payment by ID
router
  .route("/:id")
  .get(protect, authorize("Admin"), getPaymentById)
  .put(protect, authorize("Admin"), updatePayment)
  .delete(protect, authorize("Admin"), deletePayment);

module.exports = router;
