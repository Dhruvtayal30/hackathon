const complaintService = require("../services/complaint.service");
const gemini = require("../Services/gemini.service")
const axios = require("axios");
const pool = require("../config/db");
const fs = require("fs/promises");

const {
    successResponse,
    errorResponse,
} = require("../utils/response");



exports.createComplaint = async (req, res) => {
    try {
     console.log(req.body);
        const { complaint, latitude, longitude } = req.body;

        // ======================================
        // 1. AI ANALYSIS
        // ======================================

        const aiResponse = await axios.post(
            "http://127.0.0.1:8000/analyze",
            {
                complaint,
                latitude: Number(latitude),
                longitude: Number(longitude),
            }
        );

        const ai = aiResponse.data;
        console.log(ai)

        if (!ai.success || !ai.complaint.is_valid) {
            return errorResponse(
                res,
                "Invalid civic complaint.",
                400
            );
        }

        // ======================================
        // 2. IMAGE VERIFICATION
        // ======================================

        if (req.file) {
            const imageResult =
                await gemini.verifyComplaintImage(
                    req.file.path,
                    complaint
                );

            if (!imageResult.is_valid) {
                await fs.unlink(req.file.path).catch(() => undefined);
                return errorResponse(
                    res,
                    "Uploaded image does not match the complaint description.",
                    400
                );
            }

        }

        // ======================================
        // 3. CATEGORY -> DEPARTMENT
        // ======================================

        const category =
            ai.category_analysis.category;

        let department;

        switch (category) {

            case "electricity":
            case "street_lighting":
                department =
                    "Electricity Department";
                break;

            case "sanitation":
                department =
                    "Sanitation Department";
                break;

            case "water_supply":
                department =
                    "Water Supply Department";
                break;

            case "drainage":
                department =
                    "Drainage Department";
                break;

            case "roads":
                department =
                    "Roads Department";
                break;

            case "transport":
                department =
                    "Transport Department";
                break;

            case "public_health":
                department =
                    "Public Health Department";
                break;

            default:

                return errorResponse(
                    res,
                    "Unable to map category.",
                    400
                );

        }

        const departmentResult =
            await pool.query(
                `
                SELECT id
                FROM departments
                WHERE name=$1
                `,
                [department]
            );

        if (
            departmentResult.rows.length === 0
        ) {

            return errorResponse(
                res,
                "Department not found.",
                400
            );

        }

        const departmentId =
            departmentResult.rows[0].id;

        // ======================================
        // 4. DUPLICATE DETECTION (only after image validation)
        // ======================================

        const duplicateResponse = await axios.post(
            "http://127.0.0.1:8000/duplicates",
            {
                complaint,
                latitude: Number(latitude),
                longitude: Number(longitude),
                category,
            }
        );

        const duplicateAnalysis = duplicateResponse.data;

        // ======================================
        // 5. BASE PRIORITY
        // ======================================

        let finalPriority =
            ai.final_priority.score;

        if (req.file) finalPriority *= 1.10;

        finalPriority = Math.min(
            100,
            Math.max(
                0,
                Math.round(finalPriority)
            )
        );

        let priority = "low";

        if (finalPriority >= 80)
            priority = "critical";
        else if (finalPriority >= 60)
            priority = "high";
        else if (finalPriority >= 30)
            priority = "medium";

        // ======================================
        // 6. DUPLICATE
        // ======================================

        if (
            duplicateAnalysis &&
            duplicateAnalysis.duplicate_found
        ) {

            const complaintId =
                duplicateAnalysis
                    .matched_complaint_id;

            // Check whether this user is already linked
            const existingLink =
                await pool.query(
                    `
        SELECT 1
        FROM user_complaints
        WHERE user_id = $1
        AND complaint_id = $2
        `,
                    [
                        req.user.id,
                        complaintId,
                    ]
                );

            if (existingLink.rows.length === 0) {

                await pool.query(
                    `
                    INSERT INTO user_complaints
                    (
                        user_id,
                        complaint_id,
                        relation
                    )
                    VALUES
                    (
                        $1,
                        $2,
                        'supporter'
                    )
                    `,
                    [
                        req.user.id,
                        complaintId,
                    ]
                );

            }

            // ======================================
            // Count affected users
            // ======================================

            const countResult =
                await pool.query(
                    `
                    SELECT COUNT(*) AS affected_users
                    FROM user_complaints
                    WHERE complaint_id = $1
                    `,
                    [complaintId]
                );

            const affectedUsers =
                Number(
                    countResult.rows[0]
                        .affected_users
                );

            // ======================================
            // Duplicate Multiplier
            // ======================================

            const duplicateMultiplier =
                Math.min(
                    1.5,
                    1 + Math.log2(affectedUsers + 1) * 0.08
                );

            finalPriority =
                Math.min(
                    100,
                    Math.round(
                        finalPriority *
                        duplicateMultiplier
                    )
                );

            // ======================================
            // Priority Enum
            // ======================================

            if (finalPriority >= 80)
                priority = "critical";
            else if (finalPriority >= 60)
                priority = "high";
            else if (finalPriority >= 30)
                priority = "medium";
            else
                priority = "low";

            // ======================================
            // Update Existing Complaint
            // ======================================

            await pool.query(
                `
                UPDATE complaints
                SET
                    priority = $1
                WHERE id = $2
                `,
                [
                    priority,
                    complaintId,
                ]
            );

            const complaintResult =
                await pool.query(
                    `
                    SELECT *
                    FROM complaints
                    WHERE id = $1
                    `,
                    [complaintId]
                );

            return successResponse(
                res,
                "Complaint merged with existing complaint.",
                complaintResult.rows[0]
            );

        }

        // ======================================
        // 6. NEW COMPLAINT
        // ======================================

        const complaintResult =
            await pool.query(
                `
                INSERT INTO complaints
                (
                    description,
                    category,
                    priority,
                    status,
                    latitude,
                    longitude,
                    image_path,
                    department_id
                )
                VALUES
                (
                    $1,$2,$3,$4,$5,$6,$7,$8
                )
                RETURNING *
                `,
                [
                    complaint,
                    category,
                    priority,
                    "pending",
                    Number(latitude),
                    Number(longitude),
                    req.file
                        ? `/uploads/complaints/${req.file.filename}`
                        : null,
                    departmentId,
                ]
            );

        const savedComplaint =
            complaintResult.rows[0];

        // ======================================
        // Link creator
        // ======================================

        await pool.query(
            `
            INSERT INTO user_complaints
            (
                user_id,
                complaint_id,
                relation
            )
            VALUES
            (
                $1,
                $2,
                'creator'
            )
            `,
            [
                req.user.id,
                savedComplaint.id,
            ]
        );

        await pool.query(
            `INSERT INTO status_history (complaint_id, status, changed_by, remarks)
             VALUES ($1, 'pending', $2, 'Complaint submitted')`,
            [savedComplaint.id, req.user.id]
        );

        return successResponse(
            res,
            "Complaint submitted successfully.",
            savedComplaint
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

exports.getMyComplaints = async (req, res) => {
    try {

        const complaints =
            await complaintService.getMyComplaints(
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
            await complaintService.getComplaintById(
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

exports.getComplaintHistory = async (req, res) => {
    try {

        const history =
            await complaintService.getStatusHistory(
                req.params.id,
                req.user.id
            );

        return successResponse(
            res,
            "Status history fetched successfully",
            history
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
            await complaintService.getDashboardStats(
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
