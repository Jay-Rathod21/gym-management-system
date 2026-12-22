const express = require("express");
const router = express.Router();

const {
  getMyProfile,
  updateMyProfile,
  getMyMembership,
  getMyAttendance,
  getMyPayments,
  getMyDashboard,
} = require("../controllers/memberPortalController");

const { protect, authorize } = require("../middleware/authMiddleware");

// All Member Portal routes require Member authentication
router.use(protect, authorize("Member"));

// Member Dashboard
router.get("/dashboard", getMyDashboard);

// Member Profile
router.get("/profile", getMyProfile);
router.put("/profile", updateMyProfile);

// Member Membership
router.get("/membership", getMyMembership);

// Member Attendance
router.get("/attendance", getMyAttendance);

// Member Payments
router.get("/payments", getMyPayments);

module.exports = router;
