import express from "express";
import {
    getProfile,
    updateUserProfile,
    updateUserAttributes,
    follow,
    unfollow,
    uploadProfilePicture,
    getUserProfile,
    updateUserInterests,
    getHumanInterests,
    getHumanAttributes
} from "../controllers/profile_controller.js";
import multer from "multer";
const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

router.get("/me", getProfile);
router.get("/valid-interests", getHumanInterests);
router.get("/valid-attributes", getHumanAttributes);

router.post("/follow/:id", follow);
router.post("/unfollow/:id", unfollow);
router.post("/attributes", updateUserAttributes);
router.post("/interests", updateUserInterests);
router.patch("/update", updateUserProfile);
router.post('/upload-profile-picture', upload.single('profilePicture'), uploadProfilePicture);
router.get("/:id", getUserProfile);

export default router;
