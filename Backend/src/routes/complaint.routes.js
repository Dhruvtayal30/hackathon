const express = require("express");

const router = express.Router();

const complaintController =
    require("../controllers/complaint.controller");

const auth =
    require("../middleware/auth.middleware");

const role =
    require("../middleware/role.middleware");

const upload =
    require("../middleware/upload.middleware");

router.use(auth);

router.post(
    "/",
    role("citizen"),
    upload.single("image"),
    complaintController.createComplaint
);

router.get(
    "/my",
    role("citizen"),
    complaintController.getMyComplaints
);

router.get(
    "/dashboard",
    role("citizen"),
    complaintController.getDashboardStats
);

router.get(
    "/:id",
    role("citizen"),
    complaintController.getComplaintById
);

router.get(
    "/:id/history",
    role("citizen"),
    complaintController.getComplaintHistory
);

module.exports = router;