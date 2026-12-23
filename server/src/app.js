const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const authRoutes = require("./modules/auth/auth.routes");
const workspaceRoutes = require("./modules/workspace/workspace.routes");
const errorHandler = require("./middleware/errorHandler");
const complaintRoutes = require("./modules/complaint/complaint.routes");
const dashboardRoutes = require("./modules/dashboard/dashboard.routes");
const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/workspaces", workspaceRoutes);
app.use("/api", complaintRoutes);
app.use("/api", dashboardRoutes);
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CivicTrack API is running"
  });
});

app.use(errorHandler);
module.exports = app;