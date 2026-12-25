
import api from "./axios";

export const getWorkspaces = () =>
  api.get("/workspaces");

export const createWorkspace = (data) =>
  api.post("/workspaces", data);

export const joinWorkspace = (data) =>
  api.post("/workspaces/join", data);

export const getWorkspace = (id) =>
  api.get(`/workspaces/${id}`);

export const getMembers = (id) =>
  api.get(`/workspaces/${id}/members`);

export const updateMemberRole = (workspaceId, memberId, role) =>
  api.patch(`/workspaces/${workspaceId}/members/${memberId}/role`, {
    role
  });

export const regenerateInviteCode = (id) =>
  api.post(`/workspaces/${id}/invite-code`);
