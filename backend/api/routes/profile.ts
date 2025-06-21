import express from "express";
import {
    getProfile,
    getHumanInterests,
    getHumanAttributes,
    follow,
    unfollow,
    updateUserAttributes,
    updateUserInterests,
    updateUserProfile,
    uploadProfilePicture,
    getUserProfile,
    getUserFollowerCount,
    getUserFollowingCount,
    getFollowersList,
    getFollowingList,
    deleteProfilePicture,
    getUserPosts,
    getUserProjects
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
router.delete('/delete-profile-picture', deleteProfilePicture);

router.get("/:id", getUserProfile);
router.get('/:id/follower-count', getUserFollowerCount);
router.get('/:id/following-count', getUserFollowingCount);
router.get('/:id/followers', getFollowersList);
router.get('/:id/following', getFollowingList);
router.get('/:id/posts', getUserPosts);
router.get('/:id/projects', getUserProjects);

export default router;
