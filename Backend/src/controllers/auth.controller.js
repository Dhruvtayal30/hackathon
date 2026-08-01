const bcrypt = require("bcrypt");
const { validationResult } = require("express-validator");

const authService = require("../services/auth.service");

const { generateToken } = require("../utils/jwt");

const {
  successResponse,
  errorResponse,
} = require("../utils/response");

exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return errorResponse(
        res,
        errors.array()[0].msg,
        400
      );
    }

    const {
      full_name,
      email,
      phone,
      password,
      role = "citizen",
      department_id = null,
    } = req.body;

    const existingUser =
      await authService.findUserByEmail(email);

    if (existingUser) {
      return errorResponse(
        res,
        "Email already registered",
        409
      );
    }

    const password_hash =
      await bcrypt.hash(password, 10);

    const user =
      await authService.createUser({
        full_name,
        email,
        phone,
        password_hash,
        role,
        department_id,
      });

    const token = generateToken(user);

    return successResponse(
      res,
      "User registered successfully",
      {
        token,
        user,
      },
      201
    );
  } catch (err) {
    console.log(err);

    return errorResponse(
      res,
      "Internal Server Error",
      500
    );
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user =
      await authService.findUserByEmail(email);

    if (!user) {
      return errorResponse(
        res,
        "Invalid email or password",
        401
      );
    }

    const match =
      await bcrypt.compare(
        password,
        user.password_hash
      );

    if (!match) {
      return errorResponse(
        res,
        "Invalid email or password",
        401
      );
    }

    const token = generateToken(user);

    delete user.password_hash;

    return successResponse(
      res,
      "Login successful",
      {
        token,
        user,
      }
    );
  } catch (err) {
    console.log(err);

    return errorResponse(
      res,
      "Internal Server Error",
      500
    );
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user =
      await authService.findUserById(req.user.id);

    return successResponse(
      res,
      "Profile fetched successfully",
      user
    );
  } catch (err) {
    console.log(err);

    return errorResponse(
      res,
      "Internal Server Error",
      500
    );
  }
};

