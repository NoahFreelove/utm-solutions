import express from "express";
import {
    createNewComment, deleteExistingComment, getCommentsByPost,
    reactToExistingComment, unreactToExistingComment, updateExistingComment
} from "../controllers/comment_controller.js";

const router = express.Router();
// TODO: add project only fetching to secure the anonymous comments

router.get("/by_post/:id", getCommentsByPost);
router.delete("/by_id/:id", deleteExistingComment);
router.post("/create", createNewComment);
router.patch("/by_id/:id", updateExistingComment);

router.post("/react/:id", reactToExistingComment);
router.delete("/react/:id", unreactToExistingComment);


export default router;