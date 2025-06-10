import { createPost, deletePost, getPost, updatePost, getFeaturedChallengeRoute } from "../controllers/post.js";
import express from "express";
const router = express.Router();
router.get("/by_id/:id", getPost);
router.delete("/by_id/:id", deletePost);
router.post("/create", createPost);
router.patch("/update/:id", updatePost);
router.get("/challenges/featured", getFeaturedChallengeRoute);
export default router;
