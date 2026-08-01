const express = require("express");

const router = express.Router();

const authController = require("../controllers/auth.controller");

const {
  registerValidation,
} = require("../validators/auth.validator");

const authMiddleware = require("../middleware/auth.middleware");

router.post(
  "/register",
  registerValidation,
  authController.register
);

router.post(
  "/login",
  authController.login
);

router.get(
  "/me",
  authMiddleware,
  authController.getProfile
);

module.exports = router;