const express = require("express");

const router = express.Router();

const officerController = require("../controllers/officer.controller");

const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");

router.use(auth);
router.use(role("officer"));

router.get(
  "/complaints",
  officerController.getDepartmentComplaints
);

router.get(
  "/complaints/:id/history",
  officerController.getComplaintHistory
);

router.get(
  "/complaints/:id",
  officerController.getComplaintById
);

router.patch(
  "/complaints/:id/status",
  officerController.updateComplaintStatus
);

router.get(
  "/dashboard",
  officerController.getDashboardStats
);

module.exports = router;
