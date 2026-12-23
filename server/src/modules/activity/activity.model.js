
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Complaint",
      required: true
    },
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    action: {
      type: String,
      enum: [
        "CREATED",
        "UPDATED",
        "ASSIGNED",
        "STATUS_CHANGED",
        "COMMENT_ADDED"
      ],
      required: true
    },
    oldValue: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    newValue: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    }
  },
  { timestamps: true }
);

activitySchema.index({ complaint: 1, createdAt: -1 });

module.exports = mongoose.model("ActivityLog", activitySchema);
