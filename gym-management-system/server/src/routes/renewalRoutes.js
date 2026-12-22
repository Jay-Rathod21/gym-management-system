
const express = require("express");
const router = express.Router();

const {
  createRenewalRequest,
  getMyRenewalRequests,
  getAllRenewalRequests,
  reviewRenewalRequest,
  processRenewalPayment,
} = require("../controllers/renewalController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Member routes
router.post(
  "/",
  protect,
  authorize("Member"),
  createRenewalRequest
);

router.get(
  "/my-requests",
  protect,
  authorize("Member"),
  getMyRenewalRequests
);

// Admin routes
router.get(
  "/",
  protect,
  authorize("Admin"),
  getAllRenewalRequests
);

router.patch(
  "/:id/review",
  protect,
  authorize("Admin"),
  reviewRenewalRequest
);

// Admin: Record renewal payment
router.post(
  "/:id/payment",
  protect,
  authorize("Admin"),
  processRenewalPayment
);

module.exports = router;
