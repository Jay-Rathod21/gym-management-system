const express = require("express");

const router = express.Router();

const {
  getGymSettings,
  updateGymSettings,
} = require("../controllers/gymSettingsController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Admin-only access to Gym Settings

// Get Gym Information
router.get("/", protect, authorize("Admin"), getGymSettings);

// Update Gym Information
router.put("/", protect, authorize("Admin"), updateGymSettings);

module.exports = router;