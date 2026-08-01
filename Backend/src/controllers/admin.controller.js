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

exports.getDepartments = async (req, res) => {
  try { return successResponse(res, "Departments fetched successfully", await adminService.getDepartments()); }
  catch (err) { console.error(err); return errorResponse(res, "Internal Server Error", 500); }
};

exports.getComplaintById = async (req, res) => {
  try {
    const complaint = await adminService.getComplaintById(req.params.id);
    if (!complaint) return errorResponse(res, "Complaint not found", 404);
    return successResponse(res, "Complaint fetched successfully", complaint);
  } catch (err) { console.error(err); return errorResponse(res, "Internal Server Error", 500); }
};

exports.updateComplaint = async (req, res) => {
  try {
    const complaint = await adminService.updateComplaint(req.params.id, { ...req.body, changed_by: req.user.id });
    if (!complaint) return errorResponse(res, "Complaint not found", 404);
    return successResponse(res, "Complaint updated successfully", complaint);
  } catch (err) { console.error(err); return errorResponse(res, "Unable to update complaint", 400); }
};

exports.deleteComplaint = async (req, res) => {
  try {
    const complaint = await adminService.deleteComplaint(req.params.id);
    if (!complaint) return errorResponse(res, "Complaint not found", 404);
    return successResponse(res, "Complaint deleted successfully", complaint);
  } catch (err) { console.error(err); return errorResponse(res, "Internal Server Error", 500); }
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

    if (!full_name || !email || !phone || !password || !department_id) {
      return errorResponse(res, "Name, email, phone, password and department are required", 400);
    }

    if (!await adminService.departmentExists(department_id)) {
      return errorResponse(res, "Selected department was not found", 400);
    }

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

    if (!full_name || !phone || !department_id) {
      return errorResponse(res, "Name, phone and department are required", 400);
    }

    if (!await adminService.departmentExists(department_id)) {
      return errorResponse(res, "Selected department was not found", 400);
    }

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

exports.deleteOfficer = async (req, res) => {
  try {
    const officer = await adminService.deleteOfficer(req.params.id);
    if (!officer) return errorResponse(res, "Officer not found", 404);
    return successResponse(res, "Officer deleted successfully", officer);
  } catch (err) { console.error(err); return errorResponse(res, "Internal Server Error", 500); }
};


