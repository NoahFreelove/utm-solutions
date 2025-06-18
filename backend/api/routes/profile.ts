import express from "express";
import {
    followUserHandler,
    unfollowUserHandler,
    updateAttributesHandler,
    getProfile, 
    updateProfile,
    uploadProfilePicture,
    deleteProfilePicture
} from "../controllers/profile_controller.js";
import multer from "multer";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get("/:id", getProfile);
router.post("/follow/:id", followUserHandler);
router.delete("/follow/:id", unfollowUserHandler);
router.patch("/attributes", updateAttributesHandler);

router.post("/picture", upload.single('profilePicture'), uploadProfilePicture);
router.delete("/picture", deleteProfilePicture);

router.patch("/:id", updateProfile);

export default router;
