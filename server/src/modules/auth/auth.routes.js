
const express = require("express");
const controller = require("./auth.controller");
const validate = require("../../middleware/validate");
const { registerSchema, loginSchema } = require("./auth.validation");
const authenticate = require("../../middleware/authenticate");
const authLimiter = require("../../middleware/authLimiter");
const router = express.Router();

router.post("/register", authLimiter, validate(registerSchema), controller.register);
router.post("/login", authLimiter, validate(loginSchema), controller.login);
router.post("/logout", controller.logout);
router.get("/me", authenticate, controller.getMe);
module.exports = router;
