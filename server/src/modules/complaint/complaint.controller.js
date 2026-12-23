
const service = require("./complaint.service");

const createComplaint = async (req, res, next) => {
  try {
    const complaint = await service.createComplaint(
      req.user.id,
      req.params.workspaceId,
      req.body
    );

    res.status(201).json({ success: true, complaint });
  } catch (error) {
    next(error);
  }
};

const getComplaints = async (req, res, next) => {
  try {
    const result = await service.getComplaints(
      req.user.id,
      req.params.workspaceId,
      req.query
    );

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

const getComplaintDetails = async (req, res, next) => {
  try {
    const complaint = await service.getComplaintDetails(
      req.user.id,
      req.params.workspaceId,
      req.params.complaintId
    );

    res.status(200).json({ success: true, complaint });
  } catch (error) {
    next(error);
  }
};

const updateComplaint = async (req, res, next) => {
  try {
    const complaint = await service.updateComplaint(
      req.user.id,
      req.params.workspaceId,
      req.params.complaintId,
      req.body
    );

    res.status(200).json({ success: true, complaint });
  } catch (error) {
    next(error);
  }
};

const assignComplaint = async (req, res, next) => {
  try {
    const complaint = await service.assignComplaint(
      req.user.id,
      req.params.workspaceId,
      req.params.complaintId,
      req.body.assignedTo
    );

    res.status(200).json({ success: true, complaint });
  } catch (error) {
    next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const complaint = await service.updateStatus(
      req.user.id,
      req.params.workspaceId,
      req.params.complaintId,
      req.body.status
    );

    res.status(200).json({ success: true, complaint });
  } catch (error) {
    next(error);
  }
};

const addComment = async (req, res, next) => {
  try {
    const comment = await service.addComment(
      req.user.id,
      req.params.workspaceId,
      req.params.complaintId,
      req.body.message
    );

    res.status(201).json({ success: true, comment });
  } catch (error) {
    next(error);
  }
};

const getComments = async (req, res, next) => {
  try {
    const comments = await service.getComments(
      req.user.id,
      req.params.workspaceId,
      req.params.complaintId
    );

    res.status(200).json({ success: true, comments });
  } catch (error) {
    next(error);
  }
};

const getActivity = async (req, res, next) => {
  try {
    const activity = await service.getActivity(
      req.user.id,
      req.params.workspaceId,
      req.params.complaintId
    );

    res.status(200).json({ success: true, activity });
  } catch (error) {
    next(error);
  }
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
