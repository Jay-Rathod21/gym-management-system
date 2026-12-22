
const mongoose = require("mongoose");

const gymSettingsSchema = new mongoose.Schema(
  {
    gymName: {
      type: String,
      required: [true, "Gym name is required"],
      trim: true,
      default: "My Gym",
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },

    address: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("GymSettings", gymSettingsSchema);
