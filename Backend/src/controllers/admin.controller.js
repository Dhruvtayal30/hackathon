const bcrypt = require("bcrypt");

const adminService = require("../services/admin.service");

const {
  successResponse,
  errorResponse,
} = require("../utils/response");

exports.getDashboard = async (req, res) => {
  try {
    const dashboard = await adminService.getDashboard();

    return successResponse(
      res,
      "Admin dashboard fetched successfully",
      dashboard
    );
  } catch (err) {
    console.error(err);

    return errorResponse(
      res,
      "Internal Server Error",
      500
    );
  }
};

exports.getComplaints = async (req, res) => {
  try {
    const complaints = await adminService.getComplaints(req.query);
    return successResponse(res, "Complaints fetched successfully", complaints);
  } catch (err) {
    console.error(err);
    return errorResponse(res, "Internal Server Error", 500);
  }
};


exports.createOfficer = async (req, res) => {
  try {
    const {
      full_name,
      email,
      phone,
      password,
      department_id,
    } = req.body;

    const existingOfficer =
      await adminService.findOfficerByEmail(email);

    if (existingOfficer) {
      return errorResponse(
        res,
        "Officer already exists",
        409
      );
    }

    const password_hash =
      await bcrypt.hash(password, 10);

    const officer =
      await adminService.createOfficer({
        full_name,
        email,
        phone,
        password_hash,
        department_id,
      });

    return successResponse(
      res,
      "Officer created successfully",
      officer,
      201
    );
  } catch (err) {
    console.error(err);

    return errorResponse(
      res,
      "Internal Server Error",
      500
    );
  }
};


exports.getAllOfficers = async (req, res) => {
  try {

    const officers =
      await adminService.getAllOfficers();

    return successResponse(
      res,
      "Officers fetched successfully",
      officers
    );

  } catch (err) {

    console.error(err);

    return errorResponse(
      res,
      "Internal Server Error",
      500
    );

  }
};


exports.getOfficerById = async (req, res) => {
  try {

    const officer =
      await adminService.getOfficerById(
        req.params.id
      );

    if (!officer) {
      return errorResponse(
        res,
        "Officer not found",
        404
      );
    }

    return successResponse(
      res,
      "Officer fetched successfully",
      officer
    );

  } catch (err) {

    console.error(err);

    return errorResponse(
      res,
      "Internal Server Error",
      500
    );

  }
};



exports.updateOfficer = async (req, res) => {
  try {

    const {
      full_name,
      phone,
      department_id,
    } = req.body;

    const officer =
      await adminService.updateOfficer(
        req.params.id,
        full_name,
        phone,
        department_id
      );

    if (!officer) {
      return errorResponse(
        res,
        "Officer not found",
        404
      );
    }

    return successResponse(
      res,
      "Officer updated successfully",
      officer
    );

  } catch (err) {

    console.error(err);

    return errorResponse(
      res,
      "Internal Server Error",
      500
    );

  }
};




