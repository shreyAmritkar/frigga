
const dashboardService = require("./dashboard.service");

const getDashboard = async (req, res, next) => {
  try {
    const data = await dashboardService.getDashboard(
      req.user.id,
      req.params.workspaceId
    );

    res.status(200).json({
      success: true,
      dashboard: data
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard };
