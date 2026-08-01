const express = require("express");

const router = express.Router();

const adminController = require("../controllers/admin.controller");

const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");

router.use(auth);
router.use(role("admin"));

router.get("/dashboard", adminController.getDashboard);
router.get("/departments", adminController.getDepartments);
router.get("/complaints", adminController.getComplaints);
router.get("/complaints/:id", adminController.getComplaintById);
router.patch("/complaints/:id", adminController.updateComplaint);
router.delete("/complaints/:id", adminController.deleteComplaint);

router.post("/officers", adminController.createOfficer);

router.get("/officers", adminController.getAllOfficers);

router.get("/officers/:id", adminController.getOfficerById);

router.put("/officers/:id", adminController.updateOfficer);
router.delete("/officers/:id", adminController.deleteOfficer);

module.exports = router;
