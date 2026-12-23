
const express = require("express");
const router = express.Router();

const authenticate = require("../../middleware/authenticate");
const validate = require("../../middleware/validate");
const controller = require("./complaint.controller");

const {
  createComplaintSchema,
  updateComplaintSchema,
  assignComplaintSchema,
  statusSchema,
  commentSchema
} = require("./complaint.validation");

router.use(authenticate);

router.post(
  "/workspaces/:workspaceId/complaints",
  validate(createComplaintSchema),
  controller.createComplaint
);

router.get(
  "/workspaces/:workspaceId/complaints",
  controller.getComplaints
);

router.get(
  "/workspaces/:workspaceId/complaints/:complaintId",
  controller.getComplaintDetails
);

router.patch(
  "/workspaces/:workspaceId/complaints/:complaintId",
  validate(updateComplaintSchema),
  controller.updateComplaint
);

router.patch(
  "/workspaces/:workspaceId/complaints/:complaintId/assign",
  validate(assignComplaintSchema),
  controller.assignComplaint
);

router.patch(
  "/workspaces/:workspaceId/complaints/:complaintId/status",
  validate(statusSchema),
  controller.updateStatus
);

router.post(
  "/workspaces/:workspaceId/complaints/:complaintId/comments",
  validate(commentSchema),
  controller.addComment
);

router.get(
  "/workspaces/:workspaceId/complaints/:complaintId/comments",
  controller.getComments
);

router.get(
  "/workspaces/:workspaceId/complaints/:complaintId/activity",
  controller.getActivity
);

module.exports = router;
