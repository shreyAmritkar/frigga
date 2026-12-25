
const service = require("./workspace.service");

const createWorkspace = async (req, res, next) => {
  try {
    const result = await service.createWorkspace(req.user.id, req.body);

    res.status(201).json({
      success: true,
      message: "Workspace created",
      workspace: result.workspace,
      inviteCode: result.inviteCode
    });
  } catch (error) {
    next(error);
  }
};

const joinWorkspace = async (req, res, next) => {
  try {
    const workspace = await service.joinWorkspace(
      req.user.id,
      req.body.inviteCode
    );

    res.status(200).json({
      success: true,
      message: "Joined workspace successfully",
      workspace
    });
  } catch (error) {
    next(error);
  }
};

const regenerateInviteCode = async (req, res, next) => {
  try {
    const inviteCode = await service.regenerateInviteCode(req.user.id, req.params.id);
    res.status(200).json({ success: true, inviteCode });
  } catch (error) {
    next(error);
  }
};

const getMyWorkspaces = async (req, res, next) => {
  try {
    const workspaces = await service.getMyWorkspaces(req.user.id);
    res.status(200).json({ success: true, workspaces });
  } catch (error) {
    next(error);
  }
};

const getWorkspaceDetails = async (req, res, next) => {
  try {
    const result = await service.getWorkspaceDetails(
      req.user.id,
      req.params.id
    );

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

const getMembers = async (req, res, next) => {
  try {
    const members = await service.getMembers(
      req.user.id,
      req.params.id
    );

    res.status(200).json({ success: true, members });
  } catch (error) {
    next(error);
  }
};

const updateMemberRole = async (req, res, next) => {
  try {
    const member = await service.updateMemberRole(
      req.user.id,
      req.params.id,
      req.params.memberId,
      req.body.role
    );

    res.status(200).json({
      success: true,
      message: "Member role updated",
      member
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createWorkspace,
  joinWorkspace,
  regenerateInviteCode,
  getMyWorkspaces,
  getWorkspaceDetails,
  getMembers,
  updateMemberRole
};
