
const express = require("express");
const router = express.Router();

const {
  getMembers,
  addMember,
  getMemberById,
  updateMember,
  deleteMember,
  getMemberStats,
  getExpiringMembers,
  getExpiredMembers,
} = require("../controllers/memberController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Admin-only access to Members API

// Dashboard statistics route
router.get("/stats", protect, authorize("Admin"), getMemberStats);

// Membership expiry alert routes
router.get("/expiring", protect, authorize("Admin"), getExpiringMembers);
router.get("/expired", protect, authorize("Admin"), getExpiredMembers);

// Get all members and add a member
router
  .route("/")
  .get(protect, authorize("Admin"), getMembers)
  .post(protect, authorize("Admin"), addMember);

// Get, update and delete one member
router
  .route("/:id")
  .get(protect, authorize("Admin"), getMemberById)
  .put(protect, authorize("Admin"), updateMember)
  .delete(protect, authorize("Admin"), deleteMember);

module.exports = router;
