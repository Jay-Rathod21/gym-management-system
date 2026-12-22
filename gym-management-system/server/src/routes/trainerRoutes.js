const express = require("express");
const router = express.Router();

const {
  getTrainers,
  addTrainer,
  getTrainerById,
  updateTrainer,
  deleteTrainer,
} = require("../controllers/trainerController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Admin-only access to Trainers API

// Get all trainers and add a trainer
router
  .route("/")
  .get(protect, authorize("Admin"), getTrainers)
  .post(protect, authorize("Admin"), addTrainer);

// Get, update and delete one trainer
router
  .route("/:id")
  .get(protect, authorize("Admin"), getTrainerById)
  .put(protect, authorize("Admin"), updateTrainer)
  .delete(protect, authorize("Admin"), deleteTrainer);

module.exports = router;
