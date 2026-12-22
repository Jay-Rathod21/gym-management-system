const Member = require("../models/Member");

// Membership duration in months
const membershipDurations = {
  Monthly: 1,
  Quarterly: 3,
  "Half-Yearly": 6,
  Yearly: 12,
};

// Calculate membership expiry date
const calculateExpiryDate = (startDate, membershipType) => {
  const duration = membershipDurations[membershipType];

  if (!duration) {
    throw new Error("Invalid membership type");
  }

  const date = new Date(startDate);
  const originalDay = date.getDate();

  date.setDate(1);
  date.setMonth(date.getMonth() + duration);

  const lastDayOfTargetMonth = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
  ).getDate();

  date.setDate(Math.min(originalDay, lastDayOfTargetMonth));

  return date;
};

// Automatically synchronize membership statuses in MongoDB
const syncMembershipStatuses = async () => {
  const now = new Date();

  // Membership has not started
  await Member.updateMany(
    {
      membershipStartDate: { $gt: now },
      membershipEndDate: { $ne: null },
      membershipStatus: { $ne: "Pending" },
    },
    { $set: { membershipStatus: "Pending" } },
  );

  // Membership has expired
  await Member.updateMany(
    {
      membershipEndDate: { $lt: now },
      membershipStatus: { $ne: "Expired" },
    },
    { $set: { membershipStatus: "Expired" } },
  );

  // Membership is currently valid
  await Member.updateMany(
    {
      membershipStartDate: { $lte: now },
      membershipEndDate: { $gte: now },
      membershipStatus: { $ne: "Active" },
    },
    { $set: { membershipStatus: "Active" } },
  );
};

// Get all members
exports.getMembers = async (req, res, next) => {
  try {
    await syncMembershipStatuses();

    const members = await Member.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: members.length,
      members,
    });
  } catch (error) {
    next(error);
  }
};

// Add a member
exports.addMember = async (req, res, next) => {
  try {
    const memberData = { ...req.body };

    const startDate =
      memberData.membershipStartDate || memberData.joiningDate || new Date();

    memberData.membershipStartDate = startDate;

    if (!memberData.membershipEndDate) {
      memberData.membershipEndDate = calculateExpiryDate(
        startDate,
        memberData.membershipType,
      );
    }

    const now = new Date();

    if (new Date(startDate) > now) {
      memberData.membershipStatus = "Pending";
    } else if (new Date(memberData.membershipEndDate) < now) {
      memberData.membershipStatus = "Expired";
    } else {
      memberData.membershipStatus = "Active";
    }

    const member = await Member.create(memberData);

    res.status(201).json({
      success: true,
      message: "Member added successfully",
      member,
    });
  } catch (error) {
    next(error);
  }
};

// Get one member
exports.getMemberById = async (req, res, next) => {
  try {
    await syncMembershipStatuses();

    const member = await Member.findById(req.params.id);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    res.status(200).json({ success: true, member });
  } catch (error) {
    next(error);
  }
};

// Update a member
exports.updateMember = async (req, res, next) => {
  try {
    const member = await Member.findById(req.params.id);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    const updates = { ...req.body };

    const membershipTypeChanged =
      updates.membershipType &&
      updates.membershipType !== member.membershipType;

    const startDateChanged =
      updates.membershipStartDate &&
      new Date(updates.membershipStartDate).getTime() !==
        new Date(member.membershipStartDate).getTime();

    if (membershipTypeChanged || startDateChanged) {
      const startDate =
        updates.membershipStartDate || member.membershipStartDate;

      const membershipType = updates.membershipType || member.membershipType;

      updates.membershipEndDate = calculateExpiryDate(
        startDate,
        membershipType,
      );
    }

    Object.assign(member, updates);

    const now = new Date();
    const startDate = member.membershipStartDate || member.joiningDate;

    if (startDate && new Date(startDate) > now) {
      member.membershipStatus = "Pending";
    } else if (
      member.membershipEndDate &&
      new Date(member.membershipEndDate) < now
    ) {
      member.membershipStatus = "Expired";
    } else if (member.membershipEndDate) {
      member.membershipStatus = "Active";
    }

    await member.save();

    res.status(200).json({
      success: true,
      message: "Member updated successfully",
      member,
    });
  } catch (error) {
    next(error);
  }
};

// Delete a member
exports.deleteMember = async (req, res, next) => {
  try {
    const member = await Member.findByIdAndDelete(req.params.id);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Member deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Get member statistics for dashboard
exports.getMemberStats = async (req, res, next) => {
  try {
    await syncMembershipStatuses();

    const totalMembers = await Member.countDocuments();

    const activeMembers = await Member.countDocuments({
      membershipStatus: "Active",
    });

    const expiredMembers = await Member.countDocuments({
      membershipStatus: "Expired",
    });

    const pendingMembers = await Member.countDocuments({
      membershipStatus: "Pending",
    });

    res.status(200).json({
      success: true,
      stats: {
        totalMembers,
        activeMembers,
        expiredMembers,
        pendingMembers,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get memberships expiring within the next 7 days
exports.getExpiringMembers = async (req, res, next) => {
  try {
    await syncMembershipStatuses();

    const now = new Date();
    const sevenDaysLater = new Date(now);
    sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);

    const members = await Member.find({
      membershipStatus: "Active",
      membershipStartDate: { $lte: now },
      membershipEndDate: {
        $gte: now,
        $lte: sevenDaysLater,
      },
    }).sort({ membershipEndDate: 1 });

    res.status(200).json({
      success: true,
      count: members.length,
      members,
    });
  } catch (error) {
    next(error);
  }
};

// Get all expired memberships
exports.getExpiredMembers = async (req, res, next) => {
  try {
    await syncMembershipStatuses();

    const members = await Member.find({
      membershipStatus: "Expired",
      membershipEndDate: { $lt: new Date() },
    }).sort({ membershipEndDate: -1 });

    res.status(200).json({
      success: true,
      count: members.length,
      members,
    });
  } catch (error) {
    next(error);
  }
};
