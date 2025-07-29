import express from "express";
import {
    createNewComment, deleteExistingComment, getCommentsByPost, getCommentsByProject, getCommentsBySolution, getMyReactionForComment,
    reactToExistingComment, unreactToExistingComment, updateExistingComment, getCommentByIdHandler,
    followCommentHandler, unfollowCommentHandler, getCommentFollowStatus
} from "../controllers/comment_controller.js";

const router = express.Router();

router.get("/post/by_id/:id", getCommentByIdHandler);
router.get("/post/by_post/:id", getCommentsByPost);
router.get("/post/by_project/:id", getCommentsByProject);
router.get("/post/by_solution/:id", getCommentsBySolution);
router.delete("/post/by_id/:id", deleteExistingComment);
router.post("/post/create", createNewComment);
router.patch("/post/by_id/:id", updateExistingComment);

router.post("/post/react/:id", reactToExistingComment);
router.delete("/post/react/:id", unreactToExistingComment);
router.get("/reaction/:id", getMyReactionForComment);

router.post("/follow/:id", followCommentHandler);
router.delete("/follow/:id", unfollowCommentHandler);
router.get("/follow-status/:id", getCommentFollowStatus);

export default router;