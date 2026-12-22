const express = require("express");
const router = express.Router();

const {
  getAttendance,
  markAttendance,
  checkOutMember,
  deleteAttendance,
} = require("../controllers/attendanceController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Admin-only access to Attendance API

// Get all attendance records and mark new attendance
router
  .route("/")
  .get(protect, authorize("Admin"), getAttendance)
  .post(protect, authorize("Admin"), markAttendance);

// Check out a member
router.patch("/:id/checkout", protect, authorize("Admin"), checkOutMember);

// Delete an attendance record
router.delete("/:id", protect, authorize("Admin"), deleteAttendance);

module.exports = router;