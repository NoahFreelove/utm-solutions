import express from "express";
import { getProfile, updateOwnProfile } from "../controllers/profile.js";

const router = express.Router();

router.get("/:id", getProfile);

// authenticated user only endpoint
router.patch("/", updateOwnProfile);


export default router;
