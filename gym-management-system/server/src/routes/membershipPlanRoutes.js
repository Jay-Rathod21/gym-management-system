const express = require("express");
const router = express.Router();

const {
  getPlans,
  addPlan,
  getPlanById,
  updatePlan,
  deletePlan,
} = require("../controllers/membershipPlanController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Admin-only access to Membership Plans API

// Get all plans and add a new plan
router
  .route("/")
  .get(protect, authorize("Admin"), getPlans)
  .post(protect, authorize("Admin"), addPlan);

// Get, update, or delete a specific plan
router
  .route("/:id")
  .get(protect, authorize("Admin"), getPlanById)
  .put(protect, authorize("Admin"), updatePlan)
  .delete(protect, authorize("Admin"), deletePlan);

module.exports = router;
