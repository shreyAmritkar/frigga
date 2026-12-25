
const express = require("express");
const router = express.Router();

const authenticate = require("../../middleware/authenticate");
const validate = require("../../middleware/validate");
const controller = require("./workspace.controller");

const {
  createWorkspaceSchema,
  joinWorkspaceSchema,
  updateRoleSchema
} = require("./workspace.validation");

router.use(authenticate);

router.post(
  "/",
  validate(createWorkspaceSchema),
  controller.createWorkspace
);

router.post(
  "/join",
  validate(joinWorkspaceSchema),
  controller.joinWorkspace
);

router.get("/", controller.getMyWorkspaces);

router.get("/:id", controller.getWorkspaceDetails);

router.post("/:id/invite-code", controller.regenerateInviteCode);

router.get("/:id/members", controller.getMembers);

router.patch(
  "/:id/members/:memberId/role",
  validate(updateRoleSchema),
  controller.updateMemberRole
);

module.exports = router;
