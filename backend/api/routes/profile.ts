import express from "express";
import {
    followUserHandler,
    unfollowUserHandler,
    updateAttributesHandler
} from "../controllers/profile_controller.js";
import { getProfile, updateProfile } from "../controllers/profile.js";

const router = express.Router();

router.get("/:id", getProfile);
router.post("/follow/:id", followUserHandler);
router.delete("/follow/:id", unfollowUserHandler);
router.patch("/attributes", updateAttributesHandler);

router.patch("/:id", updateProfile);


export default router;
