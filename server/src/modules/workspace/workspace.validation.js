
const { z } = require("zod");

const createWorkspaceSchema = z.object({
  name: z.string().trim().min(2).max(100),
  type: z.enum(["RESIDENTIAL", "EDUCATIONAL", "CORPORATE"]),
  description: z.string().trim().max(500).optional()
});

const joinWorkspaceSchema = z.object({
  inviteCode: z.string().trim().min(6).max(30).transform(v => v.toUpperCase())
});

const updateRoleSchema = z.object({
  role: z.enum(["MANAGER", "MEMBER"])
});

module.exports = {
  createWorkspaceSchema,
  joinWorkspaceSchema,
  updateRoleSchema
};
