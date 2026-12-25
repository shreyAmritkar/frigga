
const Complaint = require("./complaint.model");
const Comment = require("../comment/comment.model");
const ActivityLog = require("../activity/activity.model");
const Membership = require("../membership/membership.model");

const fail = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
};

const getMembership = async (userId, workspaceId) => {
    const membership = await Membership.findOne({
        user: userId,
        workspace: workspaceId
    });

    if (!membership) fail("Workspace access denied", 403);
    return membership;
};

const getComplaint = async (userId, workspaceId, complaintId) => {
    await getMembership(userId, workspaceId);

    const complaint = await Complaint.findOne({
        _id: complaintId,
        workspace: workspaceId
    }).populate("createdBy", "name email")
        .populate("assignedTo", "name email");

    if (!complaint) fail("Complaint not found", 404);
    return complaint;
};

const logActivity = async ({
    complaint,
    workspace,
    performedBy,
    action,
    oldValue = null,
    newValue = null
}) => {
    await ActivityLog.create({
        complaint,
        workspace,
        performedBy,
        action,
        oldValue,
        newValue
    });
};

// CREATE
const createComplaint = async (userId, workspaceId, data) => {
    await getMembership(userId, workspaceId);

    const complaint = await Complaint.create({
        ...data,
        workspace: workspaceId,
        createdBy: userId
    });

    await logActivity({
        complaint: complaint._id,
        workspace: workspaceId,
        performedBy: userId,
        action: "CREATED",
        newValue: { title: complaint.title }
    });

    return complaint;
};

// LIST WITH SEARCH, FILTER AND PAGINATION
const getComplaints = async (userId, workspaceId, query) => {
    await getMembership(userId, workspaceId);

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));

    const filter = { workspace: workspaceId };

    if (query.status) {
        if (!["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].includes(query.status)) {
            fail("Invalid status filter", 400);
        }
        filter.status = query.status;
    }

    if (query.priority) {
        if (!["LOW", "MEDIUM", "HIGH"].includes(query.priority)) {
            fail("Invalid priority filter", 400);
        }
        filter.priority = query.priority;
    }

    if (query.category) {
        if (
          !["MAINTENANCE", "CLEANLINESS", "SECURITY", "FACILITIES", "IT", "OTHER"].includes(
            query.category
          )
        ) {
          fail("Invalid category filter", 400);
        }
        filter.category = query.category;
    }
    if (query.search && typeof query.search !== "string") {
        fail("Invalid search query", 400);
    }
    if (query.search) {
        const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.$or = [
            { title: { $regex: escaped, $options: "i" } },
            { description: { $regex: escaped, $options: "i" } }
        ];
    }

    const [complaints, total] = await Promise.all([
        Complaint.find(filter)
            .populate("createdBy", "name email")
            .populate("assignedTo", "name email")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit),
        Complaint.countDocuments(filter)
    ]);

    return {
        complaints,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};

// DETAILS
const getComplaintDetails = async (userId, workspaceId, complaintId) => {
    return getComplaint(userId, workspaceId, complaintId);
};

// UPDATE
const updateComplaint = async (userId, workspaceId, complaintId, data) => {
    const membership = await getMembership(userId, workspaceId);

    const complaint = await Complaint.findOne({
        _id: complaintId,
        workspace: workspaceId
    });

    if (!complaint) fail("Complaint not found", 404);

    const canEdit =
        membership.role === "OWNER" ||
        membership.role === "MANAGER" ||
        (
            membership.role === "MEMBER" &&
            complaint.createdBy.toString() === userId.toString() &&
            complaint.status === "OPEN"
        );

    if (!canEdit) fail("You cannot edit this complaint", 403);

    const oldValue = {};
    const newValue = {};

    for (const [key, value] of Object.entries(data)) {
        oldValue[key] = complaint[key];
        newValue[key] = value;
        complaint[key] = value;
    }

    await complaint.save();

    await logActivity({
        complaint: complaint._id,
        workspace: workspaceId,
        performedBy: userId,
        action: "UPDATED",
        oldValue,
        newValue
    });

    return complaint;
};

// ASSIGN
const assignComplaint = async (
    userId,
    workspaceId,
    complaintId,
    assignedTo
) => {
    const membership = await getMembership(userId, workspaceId);

    if (!["OWNER", "MANAGER"].includes(membership.role)) {
        fail("Only owners and managers can assign complaints", 403);
    }

    const complaint = await Complaint.findOne({
        _id: complaintId,
        workspace: workspaceId
    });

    if (!complaint) fail("Complaint not found", 404);

    if (assignedTo) {
        const assigneeMembership = await Membership.findOne({
            user: assignedTo,
            workspace: workspaceId
        });

        if (!assigneeMembership) {
            fail("Assignee must be a member of this workspace", 400);
        }
    }

    const previousAssignee = complaint.assignedTo;
    complaint.assignedTo = assignedTo;
    await complaint.save();

    await logActivity({
        complaint: complaint._id,
        workspace: workspaceId,
        performedBy: userId,
        action: "ASSIGNED",
        oldValue: previousAssignee,
        newValue: assignedTo
    });

    return complaint.populate("assignedTo", "name email");
};

// STATUS TRANSITION
const updateStatus = async (userId, workspaceId, complaintId, status) => {
    const membership = await getMembership(userId, workspaceId);

    if (!["OWNER", "MANAGER"].includes(membership.role)) {
        fail("Only owners and managers can change complaint status", 403);
    }

    const complaint = await Complaint.findOne({
        _id: complaintId,
        workspace: workspaceId
    });

    if (!complaint) fail("Complaint not found", 404);

    const allowedTransitions = {
        OPEN: ["IN_PROGRESS"],
        IN_PROGRESS: ["RESOLVED"],
        RESOLVED: ["CLOSED", "OPEN"],
        CLOSED: []
    };

    if (!allowedTransitions[complaint.status].includes(status)) {
        fail(`Cannot change status from ${complaint.status} to ${status}`, 400);
    }

    const oldStatus = complaint.status;
    complaint.status = status;
    await complaint.save();

    await logActivity({
        complaint: complaint._id,
        workspace: workspaceId,
        performedBy: userId,
        action: "STATUS_CHANGED",
        oldValue: oldStatus,
        newValue: status
    });

    return complaint;
};

// COMMENTS
const addComment = async (userId, workspaceId, complaintId, message) => {
    await getComplaint(userId, workspaceId, complaintId);

    const comment = await Comment.create({
        complaint: complaintId,
        workspace: workspaceId,
        author: userId,
        message
    });

    await logActivity({
        complaint: complaintId,
        workspace: workspaceId,
        performedBy: userId,
        action: "COMMENT_ADDED",
        newValue: { commentId: comment._id }
    });

    return comment.populate("author", "name email");
};

const getComments = async (userId, workspaceId, complaintId) => {
    await getComplaint(userId, workspaceId, complaintId);

    return Comment.find({
        complaint: complaintId,
        workspace: workspaceId
    })
        .populate("author", "name email")
        .sort({ createdAt: 1 });
};

// ACTIVITY HISTORY
const getActivity = async (userId, workspaceId, complaintId) => {
    await getComplaint(userId, workspaceId, complaintId);

    return ActivityLog.find({
        complaint: complaintId,
        workspace: workspaceId
    })
        .populate("performedBy", "name email")
        .sort({ createdAt: -1 });
};

module.exports = {
    createComplaint,
    getComplaints,
    getComplaintDetails,
    updateComplaint,
    assignComplaint,
    updateStatus,
    addComment,
    getComments,
    getActivity
};
