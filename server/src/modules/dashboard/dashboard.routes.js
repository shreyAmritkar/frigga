
const express = require("express");
const router = express.Router();

const authenticate = require("../../middleware/authenticate");
const controller = require("./dashboard.controller");

router.use(authenticate);

router.get(
  "/workspaces/:workspaceId/dashboard",
  controller.getDashboard
);

module.exports = router;
