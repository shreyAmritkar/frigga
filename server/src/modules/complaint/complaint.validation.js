
const { z } = require("zod");

const createComplaintSchema = z.object({
  title: z.string().trim().min(5).max(150),
  description: z.string().trim().min(10).max(5000),
  category: z.enum([
    "MAINTENANCE",
    "CLEANLINESS",
    "SECURITY",
    "FACILITIES",
    "IT",
    "OTHER"
  ]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional()
});

const updateComplaintSchema = z.object({
  title: z.string().trim().min(5).max(150).optional(),
  description: z.string().trim().min(10).max(5000).optional(),
  category: z.enum([
    "MAINTENANCE",
    "CLEANLINESS",
    "SECURITY",
    "FACILITIES",
    "IT",
    "OTHER"
  ]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional()
}).refine(data => Object.keys(data).length > 0, {
  message: "At least one field is required"
});

const assignComplaintSchema = z.object({
  // null removes the current assignee
  assignedTo: z.string().regex(/^[a-f\d]{24}$/i, "Invalid user ID").nullable()
});

const statusSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"])
});

const commentSchema = z.object({
  message: z.string().trim().min(1).max(2000)
});

module.exports = {
  createComplaintSchema,
  updateComplaintSchema,
  assignComplaintSchema,
  statusSchema,
  commentSchema
};
