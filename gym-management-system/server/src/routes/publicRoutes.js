
const express = require("express");
const router = express.Router();

const {
  getPublicMembershipPlans,
} = require("../controllers/publicController");

// Public route: no login required
router.get("/membership-plans", getPublicMembershipPlans);

module.exports = router;
