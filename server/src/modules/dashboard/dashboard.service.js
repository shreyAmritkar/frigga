
const Complaint = require("../complaint/complaint.model");
const Membership = require("../membership/membership.model");
const mongoose = require("mongoose");

const getDashboard = async (userId, workspaceId) => {
  const membership = await Membership.findOne({
    user: userId,
    workspace: workspaceId
  });

  if (!membership) {
    const error = new Error("Workspace access denied");
    error.statusCode = 403;
    throw error;
  }

  const baseFilter = { workspace: workspaceId };

  const [
    total,
    open,
    inProgress,
    resolved,
    closed,
    highPriority,
    assignedToMe,
    categoryBreakdown,
    recentComplaints
  ] = await Promise.all([
    Complaint.countDocuments(baseFilter),
    Complaint.countDocuments({ ...baseFilter, status: "OPEN" }),
    Complaint.countDocuments({ ...baseFilter, status: "IN_PROGRESS" }),
    Complaint.countDocuments({ ...baseFilter, status: "RESOLVED" }),
    Complaint.countDocuments({ ...baseFilter, status: "CLOSED" }),
    Complaint.countDocuments({ ...baseFilter, priority: "HIGH" }),
    Complaint.countDocuments({
      ...baseFilter,
      assignedTo: userId,
      status: { $nin: ["RESOLVED", "CLOSED"] }
    }),
    Complaint.aggregate([
      
      { $match: { workspace: new mongoose.Types.ObjectId(workspaceId) } },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]),
    Complaint.find(baseFilter)
      .populate("createdBy", "name")
      .populate("assignedTo", "name")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean()
  ]);

  return {
    summary: {
      total,
      open,
      inProgress,
      resolved,
      closed,
      highPriority,
      assignedToMe
    },
    categoryBreakdown,
    recentComplaints
  };
};

module.exports = { getDashboard };
