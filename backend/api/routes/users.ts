import express from "express";
import { updateUserProfile } from "../controllers/users.js";
import { requireAdminOrSuperAdmin } from "../middleware/admin.js";

const router = express.Router();

router.patch("/:id", requireAdminOrSuperAdmin, updateUserProfile);

export default router;

