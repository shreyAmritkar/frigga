
const mongoose = require("mongoose");

const workspaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    type: {
      type: String,
      required: true,
      enum: ["RESIDENTIAL", "EDUCATIONAL", "CORPORATE"]
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    inviteCodeHash: {
      type: String,
      required: true,
      select: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Workspace", workspaceSchema);
