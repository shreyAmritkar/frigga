export const CATEGORIES = ["MAINTENANCE", "CLEANLINESS", "SECURITY", "FACILITIES", "IT", "OTHER"];
export const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
export const STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];

// Mirrors the server rules in complaint.service.js; the server is what enforces them.
export const TRANSITIONS = {
  OPEN: ["IN_PROGRESS"],
  IN_PROGRESS: ["RESOLVED"],
  RESOLVED: ["CLOSED", "OPEN"],
  CLOSED: []
};

export const label = (value = "") =>
  value === "IT" ? "IT" : value.charAt(0) + value.slice(1).toLowerCase().replaceAll("_", " ");

export const canManage = (role) => role === "OWNER" || role === "MANAGER";
