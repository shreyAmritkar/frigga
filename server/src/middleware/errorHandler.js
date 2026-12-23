
const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid ID"
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Record already exists"
    });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.statusCode ? err.message : "Internal server error"
  });
};

module.exports = errorHandler;
