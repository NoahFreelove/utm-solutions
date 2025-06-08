import express from "express";
import { 
    getProfile,
    followUserHandler,
    unfollowUserHandler,
    updateAttributesHandler
} from "../controllers/profile_controller.js";

const router = express.Router();

router.get("/:id", getProfile);
router.post("/follow/:id", followUserHandler);
router.delete("/follow/:id", unfollowUserHandler);
router.patch("/attributes", updateAttributesHandler);

export default router;
