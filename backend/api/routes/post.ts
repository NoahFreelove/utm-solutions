import {
    createPost, deletePost, getBulkPosts, getPost,
    reactPost, unreactPost, updatePost, createDraftPost, getDraftPost, deleteDraftPost
} from "../controllers/post_controller.js";

import express from "express";

const router = express.Router();

router.get("/by_id/:id", getPost);
router.get('/bulk/:limit/:skip', getBulkPosts)
router.delete("/by_id/:id", deletePost);
router.post("/create", createPost)
router.patch("/update/:id", updatePost);
router.post("/react/:id", reactPost)
router.delete("/react/:id", unreactPost);
export default router;