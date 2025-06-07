import express from "express";
import { getUserProfile, updateUserProfile } from "../controllers/profile.js";
const router = express.Router();
router.get("/:id", getUserProfile);
router.put("/", updateUserProfile);
export default router;
