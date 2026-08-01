const express = require("express");
const authRoutes = require("./routes/auth.routes");
const cors = require('cors');
const path = require("path");
const app = express();
app.use(
    "/uploads",
    express.static(
        path.join(__dirname, "../uploads")
    )
);
const adminRoutes = require("./routes/admin.routes");
const officerRoutes = require("./routes/officer.routes");
const complaintRoute=require("../src/routes/complaint.routes")


app.use(cors());
app.use(express.json());
app.use('/api/auth',authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/officer", officerRoutes);
app.use("/api/complaints", complaintRoute);


module.exports = app;