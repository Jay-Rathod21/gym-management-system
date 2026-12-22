
const MembershipPlan = require("../models/MembershipPlan");

// Get active membership plans for the public website
const getPublicMembershipPlans = async (req, res, next) => {
  try {
    const plans = await MembershipPlan.find({ status: "Active" })
      .select("name duration price description status")
      .sort({ price: 1 });

    res.status(200).json({
      success: true,
      count: plans.length,
      plans,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicMembershipPlans,
};
