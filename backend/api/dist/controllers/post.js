import { idRequestParams, tryParse } from "../dto/common.dto.js";
import { getChallengeByPostId, getPostById, getPostCategories, getFeaturedChallenge } from "../db/queries/post_queries.js";
import { posts, challenges } from "../db/schema.js";
import { getUserById } from "../db/queries/user_queries.js";
import { db } from "../db/index.js";
import { eq } from "drizzle-orm";
import { updateChallengePost } from "../db/actions/post_actions.js";
import { updatePostAction } from "../db/actions/post_actions.js";
/**
 * Posts are complex, they can be ideas or challenges.
 * Ideas are simple posts with a title and body.
 * Challenges require data from a whole other table and a different response type.
 * This function fills the post information based on the type of post.
 * @param post
 */
const fillPostInfo = async (post) => {
    const hiddenMode = post.isAnonymous;
    let name = "No Author";
    if (post.authorId !== null) {
        const author = await getUserById(post.authorId);
        if (author) {
            name = hiddenMode ? author.anonAlias || "Unknown" : `${author.first_name} ${author.last_name}`;
        }
        else {
            name = "Unknown";
        }
    }
    const postCats = await getPostCategories(post.id);
    if (post.type == "challenge") {
        const challenge = await getChallengeByPostId(post.id);
        if (challenge === null) {
            return null;
        }
        const postChallengeResponse = {
            id: post.id,
            title: post.title,
            bodyMd: post.bodyMd,
            isAnonymous: hiddenMode,
            authorName: name,
            createdAt: post.createdAt.toISOString(),
            updatedAt: post.updatedAt?.toISOString() || "",
            score: post.score,
            views: post.views,
            type: post.type,
            status: challenge.status,
            acceptedSolutionId: challenge.acceptedSolutionId || undefined,
            featured: challenge.featured || false,
            categories: postCats
        };
        return postChallengeResponse;
    }
    else {
        const postResponse = {
            id: post.id,
            title: post.title,
            bodyMd: post.bodyMd,
            isAnonymous: hiddenMode,
            authorName: name,
            createdAt: post.createdAt.toISOString(),
            updatedAt: post.updatedAt?.toISOString() || "",
            score: post.score,
            views: post.views,
            type: post.type,
            categories: postCats
        };
        return postResponse;
    }
};
export const getPost = async (req, res) => {
    const reqParams = tryParse(idRequestParams, req.params, res);
    if (reqParams === null) {
        return;
    }
    const postId = reqParams.id;
    const post = await getPostById(postId);
    if (post === null) {
        return res.status(404).json({
            success: false,
            message: 'Post not found',
        });
    }
    const postResponse = await fillPostInfo(post);
    if (postResponse === null) {
        return res.status(404).json({
            success: false,
            message: 'Post not found or challenge not found',
        });
    }
    return res.status(200).json({
        success: true,
        message: 'Post retrieved successfully',
        data: postResponse,
    });
};
export const deletePost = async (req, res) => {
    const reqParams = tryParse(idRequestParams, req.params, res);
    if (reqParams === null) {
        return;
    }
    const postId = reqParams.id;
    const userId = req.user.userId; // 
    if (!userId) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized',
        });
    }
    const post = await getPostById(postId);
    if (post === null) {
        return res.status(404).json({
            success: false,
            message: 'Post not found',
        });
    }
    if (post.authorId !== userId) {
        return res.status(403).json({
            success: false,
            message: 'Forbidden: You can only delete your own posts',
        });
    }
    // Delete the post
    const deleted = await db.delete(posts).where(eq(posts.id, postId)).returning();
    if (deleted.length === 0) {
        return res.status(500).json({
            success: false,
            message: 'Error deleting post',
        });
    }
    return res.status(200).json({
        success: true,
        message: 'Post deleted successfully',
    });
};
export const createPost = async (req, res) => {
    const authorId = req.user.userId;
    const postData = req.body;
    if (!postData.title || !postData.bodyMd || !postData.type) {
        return res.status(400).json({
            success: false,
            message: 'title, bodyMd and type are required',
        });
    }
    const newPost = {
        title: postData.title,
        bodyMd: postData.bodyMd,
        authorId: authorId,
        isAnonymous: postData.isAnonymous || false,
        type: postData.type,
        createdAt: new Date(),
        updatedAt: new Date(),
        score: 0,
        views: 0,
    };
    const [createdPost] = await db.insert(posts).values(newPost).returning();
    if (!createdPost) {
        return res.status(500).json({
            success: false,
            message: 'Error creating post',
        });
    }
    // If the post is a challenge, we need to create a challenge entry
    // create blank challenge entry if post type is challenge
    if (postData.type === 'challenge') {
        const challengeData = {
            postId: createdPost.id,
            status: 'not_started',
            acceptedSolutionId: null,
            featured: false,
        };
        const [createdChallenge] = await db.insert(challenges).values(challengeData).returning();
        if (!createdChallenge) {
            return res.status(500).json({
                success: false,
                message: 'Error creating challenge',
            });
        }
    }
    const postResponse = await fillPostInfo(createdPost);
    if (postResponse === null) {
        return res.status(500).json({
            success: false,
            message: 'Error filling post information',
        });
    }
    return res.status(201).json({
        success: true,
        message: 'Post created successfully',
        data: postResponse,
    });
};
export const updatePost = async (req, res) => {
    const reqParams = tryParse(idRequestParams, req.params, res);
    if (reqParams === null) {
        return;
    }
    const postId = reqParams.id;
    const userId = req.user.userId;
    if (!userId) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized',
        });
    }
    // get post
    const post = await getPostById(postId);
    if (post === null) {
        return res.status(404).json({
            success: false,
            message: 'Post not found',
        });
    }
    if (post.authorId !== userId) {
        return res.status(403).json({
            success: false,
            message: 'Forbidden: You can only delete your own posts',
        });
    }
    if (post.type == "challenge") {
        const postChallenge = req.body;
        if (postChallenge === null) {
            return res.status(400).json({
                success: false,
                message: 'Invalid post challenge data',
            });
        }
        postChallenge.id = postId;
        const result = await updateChallengePost(postChallenge, userId);
        if (result === null) {
            return res.status(500).json({
                success: false,
                message: 'Error updating challenge post',
            });
        }
        return res.status(200).json({
            success: true,
            message: 'Challenge post updated successfully',
            data: result,
        });
    }
    const postUpdate = req.body;
    if (postUpdate === null) {
        return res.status(400).json({
            success: false,
            message: 'Invalid post data',
        });
    }
    if (!postUpdate.title || !postUpdate.bodyMd) {
        return res.status(400).json({
            success: false,
            message: 'title and bodyMd are required',
        });
    }
    postUpdate.id = postId;
    const result = await updatePostAction(postUpdate, userId);
    if (result === null) {
        return res.status(500).json({
            success: false,
            message: 'Error updating post',
        });
    }
    return res.status(200).json({
        success: true,
        message: 'Post updated successfully',
        data: result,
    });
};
export const getFeaturedChallengeRoute = async (req, res) => {
    try {
        const challenge = await getFeaturedChallenge();
        return res.status(200).json({
            success: true,
            message: "Featured challenge retrieved successfully",
            data: challenge,
        });
    }
    catch (error) {
        return res.status(404).json({
            success: false,
            message: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
