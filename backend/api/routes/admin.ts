// DISCLAIMER: This file was enhanced or created using Cursor (specifically the Claude 4 Sonnet model). Functions within this file were enhanced or generated using Cursor.
// This file was edited, verified, and commented after AI usage to align with project requirements.
import express from "express";
import {
    getUsersHandler,
    getAdminsHandler,
    promoteUserHandler,
    demoteAdminHandler,
    promoteSuperAdminHandler,
    banUserHandler,
    unbanUserHandler,
    getReportsHandler,
    deleteReportHandler
} from "../controllers/admin_controller.js";
import { requireSuperAdmin, requireAdminOrSuperAdmin } from "../middleware/admin.js";

const router = express.Router();

// User management routes (Super Admin only)
router.get("/users", requireSuperAdmin, getUsersHandler);
router.get("/admins", requireSuperAdmin, getAdminsHandler);

// User promotion/demotion routes (Super Admin only)
router.post("/users/:id/promote", requireSuperAdmin, promoteUserHandler);
router.post("/users/:id/demote", requireSuperAdmin, demoteAdminHandler);
router.post("/admins/:id/promote-super", requireSuperAdmin, promoteSuperAdminHandler);

// User moderation routes (Super Admin only)
router.post("/users/:id/ban", requireSuperAdmin, banUserHandler);
router.post("/users/:id/unban", requireSuperAdmin, unbanUserHandler);

// Report management routes (Admin or Super Admin)
router.get("/reports", requireAdminOrSuperAdmin, getReportsHandler);
router.delete("/reports/:id", requireAdminOrSuperAdmin, deleteReportHandler);

export default router;
