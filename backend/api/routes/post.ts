import {createPost, deletePost, getPost,
    reactPost, recommendPosts, unreactPost, updatePost} from "../controllers/post_controller.js";

import express from "express";

const router = express.Router();

router.get("/by_id/:id", getPost);
router.delete("/by_id/:id", deletePost);
router.post("/create", createPost)
router.patch("/update/:id", updatePost);
router.post("/react/:id", reactPost)
router.delete("/react/:id", unreactPost);
router.post("/recommendPosts", recommendPosts);
export default router;