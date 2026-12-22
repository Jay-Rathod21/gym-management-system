
const mongoose = require("mongoose");

const membershipPlanSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Plan name is required"],
      trim: true,
      unique: true,
    },

    duration: {
      type: Number,
      required: [true, "Plan duration is required"],
      min: 1,
    },

    price: {
      type: Number,
      required: [true, "Plan price is required"],
      min: 0,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "MembershipPlan",
  membershipPlanSchema
);
