import {createPost, deletePost, getPost,
    reactPost, unreactPost, updatePost,
    createDraftPost, deleteDraftPost, getDraftPost} from "../controllers/post.js";

import express from "express";

const router = express.Router();

router.get("/by_id/:id", getPost);
router.delete("/by_id/:id", deletePost);
router.post("/create", createPost)
router.patch("/update/:id", updatePost);

router.post("/react/:id", reactPost)
router.delete("/react/:id", unreactPost);

router.post("/draft", createDraftPost)
router.get("/draft", getDraftPost);
router.delete("/draft", deleteDraftPost);




export default router;