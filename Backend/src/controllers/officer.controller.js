const officerService = require("../services/officer.service");

const {
  successResponse,
  errorResponse,
} = require("../utils/response");

exports.getDepartmentComplaints = async (req, res) => {
  try {

    const complaints =
      await officerService.getDepartmentComplaints(
        req.user.id,
        req.query
      );

    return successResponse(
      res,
      "Complaints fetched successfully",
      complaints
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



exports.getComplaintById = async (req, res) => {
  try {

    const complaint =
      await officerService.getComplaintById(
        req.params.id,
        req.user.id
      );

    if (!complaint) {
      return errorResponse(
        res,
        "Complaint not found",
        404
      );
    }

    return successResponse(
      res,
      "Complaint fetched successfully",
      complaint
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


exports.updateComplaintStatus = async (req, res) => {
  try {

    const { status, remarks } = req.body;

    const complaint =
      await officerService.updateComplaintStatus(
        req.params.id,
        req.user.id,
        status
      );

    if (!complaint) {
      return errorResponse(
        res,
        "Complaint not found",
        404
      );
    }

    await officerService.addStatusHistory({
      complaint_id: req.params.id,
      status,
      changed_by: req.user.id,
      remarks,
    });

    return successResponse(
      res,
      "Complaint updated successfully",
      complaint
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


exports.updateComplaintStatus = async (req, res) => {
  try {

    const { status, remarks } = req.body;

    const complaint =
      await officerService.updateComplaintStatus(
        req.params.id,
        req.user.id,
        status
      );

    if (!complaint) {
      return errorResponse(
        res,
        "Complaint not found",
        404
      );
    }

    await officerService.addStatusHistory({
      complaint_id: req.params.id,
      status,
      changed_by: req.user.id,
      remarks,
    });

    return successResponse(
      res,
      "Complaint updated successfully",
      complaint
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


exports.getDashboardStats = async (req, res) => {
  try {

    const stats =
      await officerService.getDashboardStats(
        req.user.id
      );

    return successResponse(
      res,
      "Dashboard fetched successfully",
      stats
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

exports.getComplaintHistory = async (req, res) => {
  try {
    const history = await officerService.getStatusHistory(req.params.id, req.user.id);
    return successResponse(res, "Status history fetched successfully", history);
  } catch (err) {
    console.error(err);
    return errorResponse(res, "Internal Server Error", 500);
  }
};
