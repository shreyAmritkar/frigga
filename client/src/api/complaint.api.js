
import api from "./axios";

export const getDashboard = (workspaceId) =>
  api.get(`/workspaces/${workspaceId}/dashboard`);

export const getComplaints = (workspaceId, params = {}) =>
  api.get(`/workspaces/${workspaceId}/complaints`, { params });

export const getComplaint = (workspaceId, complaintId) =>
  api.get(`/workspaces/${workspaceId}/complaints/${complaintId}`);

export const createComplaint = (workspaceId, data) =>
  api.post(`/workspaces/${workspaceId}/complaints`, data);

export const updateComplaint = (workspaceId, complaintId, data) =>
  api.patch(`/workspaces/${workspaceId}/complaints/${complaintId}`, data);

export const assignComplaint = (workspaceId, complaintId, assignedTo) =>
  api.patch(`/workspaces/${workspaceId}/complaints/${complaintId}/assign`, {
    assignedTo
  });

export const updateComplaintStatus = (workspaceId, complaintId, status) =>
  api.patch(`/workspaces/${workspaceId}/complaints/${complaintId}/status`, {
    status
  });

export const addComment = (workspaceId, complaintId, message) =>
  api.post(`/workspaces/${workspaceId}/complaints/${complaintId}/comments`, {
    message
  });

export const getComments = (workspaceId, complaintId) =>
  api.get(`/workspaces/${workspaceId}/complaints/${complaintId}/comments`);

export const getActivity = (workspaceId, complaintId) =>
  api.get(`/workspaces/${workspaceId}/complaints/${complaintId}/activity`);
