import express from "express";
import {
    createNewComment, deleteExistingComment, getCommentsByPost, getCommentsByProject,
    reactToExistingComment, unreactToExistingComment, updateExistingComment
} from "../controllers/comment_controller.js";

const router = express.Router();
// TODO: add project only fetching to secure the anonymous comments

router.get("/post/by_post/:id", getCommentsByPost);
router.get("/post/by_project/:id", getCommentsByProject);
router.delete("/post/by_id/:id", deleteExistingComment);
router.post("/post/create", createNewComment);
router.patch("/post/by_id/:id", updateExistingComment);

router.post("/post/react/:id", reactToExistingComment);
router.delete("/post/react/:id", unreactToExistingComment);


export default router;