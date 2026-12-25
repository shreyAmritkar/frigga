const rateLimit = require("express-rate-limit");

// Slows down password guessing on the login and register routes.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  message: { success: false, message: "Too many attempts. Try again in 15 minutes." }
});

module.exports = authLimiter;
