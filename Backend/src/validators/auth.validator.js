const { body } = require("express-validator");

exports.registerValidation = [
  body("full_name")
    .notEmpty()
    .withMessage("Name is required"),

  body("email")
    .isEmail()
    .withMessage("Valid email required"),

  body("phone")
    .isLength({ min: 10, max: 10 })
    .withMessage("Phone must be 10 digits"),

  body("password")
    .isLength({ min: 6 })
    .withMessage("Minimum 6 characters"),

  body("role")
    .optional()
    .isIn(["citizen", "officer", "admin"]),
];