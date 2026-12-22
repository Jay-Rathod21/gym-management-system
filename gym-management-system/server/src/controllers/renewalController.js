
const mongoose = require("mongoose");

const RenewalRequest = require("../models/RenewalRequest");
const Member = require("../models/Member");
const Payment = require("../models/Payment");

// Membership duration in months
const membershipDurations = {
  Monthly: 1,
  Quarterly: 3,
  "Half-Yearly": 6,
  Yearly: 12,
};

// Calculate membership expiry date
const calculateExpiryDate = (startDate, duration) => {
  const endDate = new Date(startDate);
  const originalDay = endDate.getDate();

  endDate.setDate(1);
  endDate.setMonth(endDate.getMonth() + duration);

  const lastDay = new Date(
    endDate.getFullYear(),
    endDate.getMonth() + 1,
    0
  ).getDate();

  endDate.setDate(Math.min(originalDay, lastDay));

  return endDate;
};

// MEMBER: Submit a renewal request
exports.createRenewalRequest = async (req, res, next) => {
  try {
    const member = await Member.findById(req.user.memberId);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member record not found.",
      });
    }

    const { requestedPlan } = req.body;

    if (!membershipDurations[requestedPlan]) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid membership plan.",
      });
    }

    const existingRequest = await RenewalRequest.findOne({
      member: member._id,
      $or: [
        { status: "Pending" },
        {
          status: "Approved",
          paymentStatus: "Pending",
        },
      ],
    });

    if (existingRequest) {
      return res.status(409).json({
        success: false,
        message: "You already have an unresolved renewal request.",
      });
    }

    const renewalRequest = await RenewalRequest.create({
      member: member._id,
      requestedPlan,
      status: "Pending",
      paymentStatus: "Pending",
    });

    res.status(201).json({
      success: true,
      message: "Renewal request submitted successfully.",
      renewalRequest,
    });
  } catch (error) {
    next(error);
  }
};

// MEMBER: View own renewal requests
exports.getMyRenewalRequests = async (req, res, next) => {
  try {
    const member = await Member.findById(req.user.memberId);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member record not found.",
      });
    }

    const requests = await RenewalRequest.find({
      member: member._id,
    })
      .populate("payment")
      .sort({ requestDate: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: View all renewal requests
exports.getAllRenewalRequests = async (req, res, next) => {
  try {
    const requests = await RenewalRequest.find()
      .populate(
        "member",
        "name email phone membershipType membershipStatus membershipEndDate"
      )
      .populate("payment")
      .sort({ requestDate: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: Approve or reject a renewal request
exports.reviewRenewalRequest = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Approved or Rejected.",
      });
    }

    const renewalRequest = await RenewalRequest.findById(req.params.id);

    if (!renewalRequest) {
      return res.status(404).json({
        success: false,
        message: "Renewal request not found.",
      });
    }

    if (renewalRequest.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "This renewal request has already been reviewed.",
      });
    }

    renewalRequest.status = status;
    renewalRequest.paymentStatus =
      status === "Approved" ? "Pending" : "Not Required";
    renewalRequest.adminNote = adminNote || "";
    renewalRequest.reviewedAt = new Date();

    await renewalRequest.save();

    res.status(200).json({
      success: true,
      message:
        status === "Approved"
          ? "Renewal approved. Please record payment to activate the membership."
          : "Renewal request rejected successfully.",
      renewalRequest,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: Record renewal payment and update membership
exports.processRenewalPayment = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const { amount, paymentMethod, paymentDate, description } = req.body;

    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid payment amount greater than zero.",
      });
    }

    const allowedMethods = ["Cash", "UPI", "Card", "Bank Transfer"];

    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid payment method.",
      });
    }

    if (paymentDate && Number.isNaN(new Date(paymentDate).getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid payment date.",
      });
    }

    let result;

    await session.withTransaction(async () => {
      const renewalRequest = await RenewalRequest.findById(
        req.params.id
      ).session(session);

      if (!renewalRequest) {
        const error = new Error("Renewal request not found.");
        error.status = 404;
        throw error;
      }

      if (renewalRequest.status !== "Approved") {
        const error = new Error(
          "Only approved renewal requests can receive payment."
        );
        error.status = 400;
        throw error;
      }

      if (
        renewalRequest.paymentStatus === "Paid" ||
        renewalRequest.payment
      ) {
        const error = new Error(
          "Payment has already been recorded for this renewal."
        );
        error.status = 409;
        throw error;
      }

      const member = await Member.findById(
        renewalRequest.member
      ).session(session);

      if (!member) {
        const error = new Error("Member record not found.");
        error.status = 404;
        throw error;
      }

      const now = new Date();

      const currentEndDate = member.membershipEndDate
        ? new Date(member.membershipEndDate)
        : null;

      // Start after the previous membership's expiry date.
      // If there is no future expiry date, start immediately.
      let startDate;

      if (currentEndDate && currentEndDate > now) {
        startDate = new Date(currentEndDate);
        startDate.setDate(startDate.getDate() + 1);
      } else {
        startDate = now;
      }

      const duration =
        membershipDurations[renewalRequest.requestedPlan];

      if (!duration) {
        const error = new Error(
          "Invalid renewal membership plan."
        );
        error.status = 400;
        throw error;
      }

      const endDate = calculateExpiryDate(startDate, duration);

      const [payment] = await Payment.create(
        [
          {
            member: member._id,
            renewalRequest: renewalRequest._id,
            amount,
            paymentDate: paymentDate || now,
            paymentMethod,
            status: "Paid",
            description:
              description ||
              `Membership renewal - ${renewalRequest.requestedPlan}`,
          },
        ],
        { session }
      );

      // Update member membership details
      member.membershipType = renewalRequest.requestedPlan;
      member.membershipStartDate = startDate;
      member.membershipEndDate = endDate;
      member.membershipStatus =
        startDate > now ? "Pending" : "Active";

      await member.save({ session });

      // Update renewal request payment details
      renewalRequest.paymentStatus = "Paid";
      renewalRequest.payment = payment._id;

      await renewalRequest.save({ session });

      result = {
        payment,
        member,
        renewalRequest,
      };
    });

    res.status(200).json({
      success: true,
      message:
        "Renewal payment recorded and membership updated successfully.",
      payment: result.payment,
      member: result.member,
      renewalRequest: result.renewalRequest,
    });
  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};
