import {
    getFeaturedChallengeRoute,
    createPost, deletePost, getBulkPosts, getPost,
    reactPost, unreactPost, recommendPosts, updatePost, createDraftPost, getDraftPost, deleteDraftPost, getFollowedPeoplePosts,
    logPostView,
    getMyReactionForPost, getMyFollowForPost, followPost, unfollowPost, 
    enhanceWithAI,
    promoteChallengeToFeaturedRoute,
    amIAuthorChallenge
} from "../controllers/post_controller.js";

import express from "express";

const router = express.Router();

router.get("/by_id/:id", getPost);
router.post("/view/:id", logPostView);
router.get('/bulk/', getBulkPosts)
router.get('/following', getFollowedPeoplePosts);
router.delete("/by_id/:id", deletePost);
router.post("/create", createPost)
router.patch("/update/:id", updatePost);
router.get("/challenges/featured", getFeaturedChallengeRoute);
router.post("/promote_challenge_to_featured/:id", promoteChallengeToFeaturedRoute);
router.post("/am_i_author/:id", amIAuthorChallenge);

router.post("/react/:id", reactPost)
router.delete("/react/:id", unreactPost);
router.post("/recommendPosts", recommendPosts);
router.get("/reaction/:id", getMyReactionForPost);

router.get("/follow/:id", getMyFollowForPost);
router.post("/follow/:id", followPost);
router.delete("/follow/:id", unfollowPost);

router.post("/draft", createDraftPost);
router.get("/draft", getDraftPost);
router.delete("/draft", deleteDraftPost);

router.post("/enhance_accessibility", enhanceWithAI);

export default router;