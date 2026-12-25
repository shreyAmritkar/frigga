
const crypto = require("crypto");
const Workspace = require("./workspace.model");
const Membership = require("../membership/membership.model");

const hashInviteCode = (code) =>
  crypto.createHash("sha256").update(code).digest("hex");

const generateInviteCode = () => crypto.randomBytes(5).toString("hex").toUpperCase();

const createWorkspace = async (userId, data) => {
  const inviteCode = generateInviteCode();

  const workspace = await Workspace.create({
    ...data,
    createdBy: userId,
    inviteCodeHash: hashInviteCode(inviteCode)
  });

  try {
    await Membership.create({
      user: userId,
      workspace: workspace._id,
      role: "OWNER"
    });
  } catch (error) {
    await Workspace.findByIdAndDelete(workspace._id);
    throw error;
  }

  return { workspace, inviteCode };
};

const joinWorkspace = async (userId, inviteCode) => {
  const workspace = await Workspace.findOne({
    inviteCodeHash: hashInviteCode(inviteCode)
  });

  if (!workspace) {
    const error = new Error("Invalid invite code");
    error.statusCode = 404;
    throw error;
  }

  const existing = await Membership.findOne({
    user: userId,
    workspace: workspace._id
  });

  if (existing) {
    const error = new Error("Already a member of this workspace");
    error.statusCode = 409;
    throw error;
  }

  await Membership.create({
    user: userId,
    workspace: workspace._id,
    role: "MEMBER"
  });

  return workspace;
};

// Only the hash is stored, so a lost code is replaced rather than recovered.
const regenerateInviteCode = async (userId, workspaceId) => {
  const membership = await Membership.findOne({ user: userId, workspace: workspaceId });

  if (!membership || membership.role !== "OWNER") {
    const error = new Error("Only workspace owners can create invite codes");
    error.statusCode = 403;
    throw error;
  }

  const inviteCode = generateInviteCode();
  await Workspace.findByIdAndUpdate(workspaceId, {
    inviteCodeHash: hashInviteCode(inviteCode)
  });

  return inviteCode;
};

const getMyWorkspaces = async (userId) => {
  const memberships = await Membership.find({ user: userId })
    .populate("workspace")
    .sort({ createdAt: -1 });

  return memberships.map(m => ({
    workspace: m.workspace,
    role: m.role,
    joinedAt: m.joinedAt
  }));
};

const getWorkspaceDetails = async (userId, workspaceId) => {
  const membership = await Membership.findOne({
    user: userId,
    workspace: workspaceId
  });

  if (!membership) {
    const error = new Error("Workspace access denied");
    error.statusCode = 403;
    throw error;
  }

  const workspace = await Workspace.findById(workspaceId)
    .populate("createdBy", "name email");

  if (!workspace) {
    const error = new Error("Workspace not found");
    error.statusCode = 404;
    throw error;
  }

  return { workspace, role: membership.role };
};

const getMembers = async (userId, workspaceId) => {
  const membership = await Membership.findOne({
    user: userId,
    workspace: workspaceId
  });

  if (!membership) {
    const error = new Error("Workspace access denied");
    error.statusCode = 403;
    throw error;
  }

  return Membership.find({ workspace: workspaceId })
    .populate("user", "name email")
    .sort({ joinedAt: 1 });
};

const updateMemberRole = async (
  userId,
  workspaceId,
  memberId,
  role
) => {
  const actor = await Membership.findOne({
    user: userId,
    workspace: workspaceId
  });

  if (!actor || actor.role !== "OWNER") {
    const error = new Error("Only workspace owners can manage roles");
    error.statusCode = 403;
    throw error;
  }

  const target = await Membership.findOne({
    _id: memberId,
    workspace: workspaceId
  });

  if (!target) {
    const error = new Error("Member not found");
    error.statusCode = 404;
    throw error;
  }

  if (target.role === "OWNER") {
    const error = new Error("Owner role cannot be changed here");
    error.statusCode = 400;
    throw error;
  }

  target.role = role;
  await target.save();

  return target.populate("user", "name email");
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
