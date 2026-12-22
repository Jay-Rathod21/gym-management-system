const express = require("express");
const router = express.Router();

const { getReportOverview } = require("../controllers/reportController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Admin-only access to Reports & Analytics
router.get("/overview", protect, authorize("Admin"), getReportOverview);

module.exports = router;
