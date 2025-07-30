/**
 * @file comment_controller.ts
 * @description Controller for handling comment related operations including creating, updating, deleting,
 * and retrieving comments. This controller also handles comment reactions, following comments, and
 * manages comment anonymity based on project settings. This controller interacts with the database through
 * various query and action functions to manage comment functionality.
 */

import {NextFunction, Request, Response} from "express";
import {
    CreateCommentDto,
    CreateCommentSchema,
    ReactToCommentDto,
    ReactToCommentSchema,
    UpdateCommentDto,
    UpdateCommentSchema,
    FlatCommentResponseDto, CommentResponseDto
} from "../dto/comment.dto.js";
import {enforceSchema, idRequestParams, IdRequestParams, tryParse} from "../dto/common.dto.js";
import {createComment, deleteComment, followComment, unfollowComment, updateComment} from "../db/actions/comment_actions.js";
import {getCommentsByPostId, getCommentById, getCommentsByProjectId, getCommentsBySolutionId, getReactionForComment, isFollowingComment} from "../db/queries/comment_queries.js";
import {getUserById} from "../db/queries/user_queries.js";
import {UserProfileResponseDto} from "../dto/user.dto.js";
import {ReactionType} from "../db/actions/post_actions.js";
import {comments, NotificationType} from "../db/schema.js";
import { reactToComment, removeReaction } from "../db/actions/comment_reaction_actions.js";
import { checkProjectMembership } from "../db/actions/project_actions.js";
import { notifyUserComment, notifyUserPost, removeNotificationComment, removeNotificationPost } from "./notifications_controller.js";

type Comment = typeof comments.$inferSelect;

/**
 * @description Builds a hierarchical tree structure from a flat list of comments.
 * Organizes comments into parent-child relationships based on parentId.
 * 
 * @param {FlatCommentResponseDto[]} comments - Flat array of comment objects
 * @returns {CommentResponseDto[]} Hierarchical tree of comments with children nested
 */
const buildCommentTree = (comments: FlatCommentResponseDto[]): CommentResponseDto[] => {
    const commentMap: Map<number, CommentResponseDto> = new Map(comments.map(c => [c.id, {...c, children: []}]));
    const tree: CommentResponseDto[] = [];

    for (const comment of commentMap.values()) {
        if (comment.parentId && commentMap.has(comment.parentId)) {
            const parent = commentMap.get(comment.parentId);
            parent?.children.push(comment);
        } else {
            tree.push(comment);
        }
    }
    return tree;
}

/**
 * @description Enriches a comment with additional information including author details,
 * handling anonymity settings, and adding user-specific data like follow status.
 * 
 * @param {Comment} comment - Raw comment object from the database
 * @param {Object} options - Configuration options
 * @param {boolean} options.forceAnonymous - Whether to force the comment to be anonymous
 * @param {number} [options.userId] - Optional user ID to check for user-specific data like follow status
 * @returns {Promise<FlatCommentResponseDto | null>} Enriched comment object or null if processing failed
 */
export const fillCommentInfo = async (
    comment: Comment,
    options?: { forceAnonymous: boolean, userId?: number }
): Promise<FlatCommentResponseDto | null> => {
    const author = comment.authorId ? await getUserById(comment.authorId) : null;

    let authorDto: UserProfileResponseDto;
    
    let effectiveIsAnonymous = comment.isAnonymous;
    if (options?.forceAnonymous === true) {
        effectiveIsAnonymous = true;
    }


    if (author === null) {
        authorDto = {
            id: -1,
            first_name: "Deleted",
            last_name: "User",
            avatarUrl: null,
        };
    } else {
        if (effectiveIsAnonymous) {
            authorDto = {
                id: author.id,
                first_name: "Anonymous",
                last_name: "",
                anonAlias: author.anonAlias,
                avatarUrl: null,
                adminLevel: author.adminLevel ?? 0
            };
        } else { // not anonymous
            authorDto = {
                id: author.id,
                first_name: author.first_name,
                last_name: author.last_name,
                avatarUrl: author.avatarUrl,
                adminLevel: author.adminLevel ?? 0
            };
        }
    }
    
    if (comment.createdAt === null || (comment.postId === null && (comment as any)?.projectId === null && comment.solutionId === null)) return null;
    let isFollowing = false;
    if (options?.userId) {
        isFollowing = await isFollowingComment(options.userId, comment.id);
    }

    return {
        id: comment.id,
        author: authorDto,
        bodyMd: comment.bodyMd,
        createdAt: comment.createdAt.toISOString(),
        updatedAt: (comment as any).editedAt?.toISOString(),
        locked: comment.locked ?? false,
        previousBodyMd: comment.previousBodyMd,
        score: comment.score,
        isAnonymous: effectiveIsAnonymous,
        postId: comment.postId,
        projectId: (comment as any).projectId,
        parentId: (comment as any).parentComment,
        chatroomId: (comment as any).chatroomId,
        solutionId: (comment as any).solutionId,
        isFollowing,
    };
}

/**
 * @route GET /api/comment/post/by_post/:id
 * @access Public
 * @description Retrieves all comments for a specific post and organizes them into a hierarchical tree.
 * 
 * @param {Request} req - Express request object containing post ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, and comments tree data
 */
export const getCommentsByPost = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (reqParams === null) return;

        const allComments = await getCommentsByPostId(reqParams.id);
        const filledComments: FlatCommentResponseDto[] = [];
        for(const comment of allComments) {
            const filled = await fillCommentInfo(comment, { userId: req.user.userId, forceAnonymous: false });
            if(filled) filledComments.push(filled);
        }
        
        const commentTree = buildCommentTree(filledComments);

        return res.status(200).json({
            success: true,
            data: commentTree,
        });
    } catch (error: any) {
        next(error);
    }
}

/**
 * @route GET /api/comment/post/by_project/:id
 * @access Private
 * @description Retrieves all comments for a specific project and organizes them into a hierarchical tree.
 * Verifies that the requesting user is a member of the project before returning data.
 * Handles anonymity based on project reveal status.
 * 
 * @param {Request} req - Express request object containing project ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, and comments tree data
 */
export const getCommentsByProject = async (req: Request, res: Response, next: NextFunction): Promise < any > => {
    try {
        const reqParams: IdRequestParams | null = tryParse < IdRequestParams > (idRequestParams, req.params, res);
        if (reqParams === null) return;

        const authorId = req.user.userId;
        if (!authorId) return res.status(401).json({ success: false, message: "Unauthorized" });

        const { isMember, isRevealed } = await checkProjectMembership(authorId, reqParams.id);

        if (!isMember && req.user.adminLevel === 0) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: You must be a member of the project's team to view comments."
            });
        }

        const allComments = await getCommentsByProjectId(reqParams.id);
        const filledComments: FlatCommentResponseDto[] = [];
        
        // If team is revealed, force anonymous off. If not revealed, force on.
        const forceAnonymous = !isRevealed;

        for (const comment of allComments) {
            const filled = await fillCommentInfo(comment, { forceAnonymous, userId: authorId });
            if (filled) filledComments.push(filled);
        }

        const commentTree = buildCommentTree(filledComments);

        return res.status(200).json({
            success: true,
            data: commentTree,
        });
    } catch (error: any) {
        next(error);
    }
};


export const getCommentsBySolution = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams: IdRequestParams | null = tryParse < IdRequestParams > (idRequestParams, req.params, res);
        if (reqParams === null) return;

        const allComments = await getCommentsBySolutionId(reqParams.id);
        const filledComments: FlatCommentResponseDto[] = [];
        for(const comment of allComments) {
            const filled = await fillCommentInfo(comment, { userId: req.user.userId, forceAnonymous: false });
            if(filled) filledComments.push(filled);
        }
        
        return res.status(200).json({
            success: true,
            data: filledComments,
        });
    } catch (error: any) {
        next(error);
    }
}

/**
 * @route POST /api/comment/post/create
 * @access Private
 * @description Creates a new comment on a post or project.
 * For project comments, verifies membership and handles anonymity based on project reveal status.
 * Sends notifications to relevant users after comment creation.
 * 
 * @param {Request} req - Express request object containing comment creation data in the body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, message, and created comment data
 */
export const createNewComment = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const commentData: CreateCommentDto | null = enforceSchema(CreateCommentSchema, req.body, res);
        if (!commentData) return;

        const authorId = req.user.userId;
        if (!authorId) return res.status(401).json({
            success: false,
            message: "Unauthorized"
        });

        let isAnonymous;

        if (commentData.projectId) {
            const { isMember, isRevealed } = await checkProjectMembership(authorId, commentData.projectId);
            if (!isMember && req.user.adminLevel === 0) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden: You must be a member of the project's team to comment."
                });
            }
            // If team is revealed, force anonymous OFF. Otherwise, force ON.
            isAnonymous = !isRevealed;
        } else {
            isAnonymous = commentData.isAnonymous ?? false;
        }


        const newComment = await createComment(
            authorId,
            commentData.bodyMd,
            isAnonymous, 
            {
                postId: commentData.postId,
                projectId: commentData.projectId,
                parentId: commentData.parentId,
                solutionId: commentData.solutionId
            }
        );

        const filledComment = await fillCommentInfo(newComment);

        res.status(201).json({
            success: true,
            message: "Comment created successfully",
            data: filledComment
        });

        // if the comment is on a post, notify the author
        // will handle nested comments later
        if (newComment.parentComment !== null){
            // notify the parent comment author but dont notify the author of the comment
            // this gets messy fast as there will be hundreds of notis for a popular post
            // with nested comments
            notifyUserComment(newComment.id, authorId, NotificationType.COMMENT);
        }
        else if (newComment.postId !== null){
            notifyUserPost(newComment.postId, authorId, NotificationType.COMMENT);
        }
        
    } catch (error: any) {
        next(error);
    }
}

/**
 * @route PATCH /api/comment/post/by_id/:id
 * @access Private
 * @description Updates an existing comment.
 * Verifies that the requesting user is the author of the comment or an admin.
 * Checks if the comment is locked before allowing updates.
 * 
 * @param {Request} req - Express request object containing comment ID in params and update data in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, message, and updated comment data
 */
export const updateExistingComment = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (!reqParams) return;

        const commentUpdateData = enforceSchema<UpdateCommentDto>(UpdateCommentSchema, req.body, res);
        if (!commentUpdateData) return;

        const userId = req.user.userId;
        const commentToUpdate = await getCommentById(reqParams.id);

        if (!commentToUpdate) return res.status(404).json({ success: false, message: "Comment not found" });
        if (commentToUpdate.authorId !== userId && req.user.adminLevel === 0) return res.status(403).json({ success: false, message: "Forbidden" });
        if (commentToUpdate.locked && req.user.adminLevel === 0) return res.status(403).json({ success: false, message: "Comment is locked" });

        const updated = await updateComment(reqParams.id, commentUpdateData);
        if(!updated) return res.status(500).json({ success: false, message: "Failed to update comment" });

        const filledComment = await fillCommentInfo(updated);

        return res.status(200).json({
            success: true,
            message: "Comment updated",
            data: filledComment,
        });
    } catch (error: any) {
        next(error);
    }
}

/**
 * @route DELETE /api/comment/post/by_id/:id
 * @access Private
 * @description Deletes an existing comment.
 * Verifies that the requesting user is the author of the comment or an admin.
 * 
 * @param {Request} req - Express request object containing comment ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, and message
 */
export const deleteExistingComment = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (!reqParams) return;

        const userId = req.user.userId;
        const commentToDelete = await getCommentById(reqParams.id);

        if (!commentToDelete) return res.status(404).json({ success: false, message: "Comment not found" });
        
        // allow author or admin to delete
        if (commentToDelete.authorId !== userId && req.user.adminLevel === 0) {
            return res.status(403).json({ success: false, message: "Forbidden" });
        }

        const deleted = await deleteComment(reqParams.id);
        if (!deleted) return res.status(500).json({ success: false, message: "Failed to delete comment" });

        return res.status(200).json({ success: true, message: "Comment deleted" });

    } catch (error: any) {
        next(error);
    }
}

/**
 * @route POST /api/comment/post/react/:id
 * @access Private
 * @description Adds a reaction (upvote or downvote) to a comment.
 * Sends a notification to the comment author about the reaction.
 * 
 * @param {Request} req - Express request object containing comment ID in params and reaction type in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, and message
 */
export const reactToExistingComment = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (!reqParams) return;

        const reactionData = enforceSchema<ReactToCommentDto>(ReactToCommentSchema, req.body, res);
        if (!reactionData) return;

        const userId = req.user.userId;
        if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" });

        const reactionType = reactionData.reaction === "upvote" ? ReactionType.UPVOTE : ReactionType.DOWNVOTE;
        const success = await reactToComment(reqParams.id, userId, reactionType);

        if (!success) return res.status(500).json({ success: false, message: "Failed to apply reaction" });
        
        res.status(200).json({ success: true, message: "Reaction applied" });
        return notifyUserComment(reqParams.id, userId, NotificationType.REACTION);
    } catch (error: any) {
        next(error);
    }
}

/**
 * @route DELETE /api/comment/post/react/:id
 * @access Private
 * @description Removes a user's reaction from a comment.
 * Removes the corresponding notification.
 * 
 * @param {Request} req - Express request object containing comment ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, and message
 */
export const unreactToExistingComment = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (!reqParams) return;

        const userId = req.user.userId;
        if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" });

        const success = await removeReaction(reqParams.id, userId);
        if (!success) return res.status(500).json({ success: false, message: "Failed to remove reaction" });
        
        res.status(200).json({ success: true, message: "Reaction removed" });
        return removeNotificationComment(reqParams.id, userId);
    } catch (error: any) {
        next(error);
    }
}

/**
 * @route GET /api/comment/reaction/:id
 * @access Private
 * @description Retrieves the current user's reaction to a specific comment.
 * 
 * @param {Request} req - Express request object containing comment ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, message, and reaction data
 */
export const getMyReactionForComment = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (reqParams === null) {
            return;
        }
        const commentId = reqParams.id;
        const userId = req.user.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized',
            });
        }
        const reaction = await getReactionForComment(commentId, userId);
        return res.status(200).json({
            success: true,
            message: 'Reaction retrieved successfully',
            data: reaction,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * @route POST /api/comment/follow/:id
 * @access Private
 * @description Allows a user to follow a comment to receive notifications about replies.
 * 
 * @param {Request} req - Express request object containing comment ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, and message
 */
export const followCommentHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (!reqParams) return;

        const userId = req.user.userId;
        if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" });

        const success = await followComment(userId, reqParams.id);
        if (!success) return res.status(500).json({ success: false, message: "Failed to follow comment" });

        return res.status(200).json({ success: true, message: "Comment followed" });
    } catch (error) {
        next(error);
    }
}

/**
 * @route DELETE /api/comment/follow/:id
 * @access Private
 * @description Allows a user to unfollow a comment to stop receiving notifications about replies.
 * 
 * @param {Request} req - Express request object containing comment ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, and message
 */
export const unfollowCommentHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (!reqParams) return;

        const userId = req.user.userId;
        if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" });

        const success = await unfollowComment(userId, reqParams.id);
        if (!success) return res.status(500).json({ success: false, message: "Failed to unfollow comment" });

        return res.status(200).json({ success: true, message: "Comment unfollowed" });
    } catch (error) {
        next(error);
    }
}

/**
 * @route GET /api/comment/follow-status/:id
 * @access Private
 * @description Checks if the current user is following a specific comment.
 * 
 * @param {Request} req - Express request object containing comment ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, and follow status
 */
export const getCommentFollowStatus = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (!reqParams) return;

        const userId = req.user.userId;
        if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" });

        const isFollowing = await isFollowingComment(userId, reqParams.id);
        return res.status(200).json({ success: true, data: { isFollowing }, message: "Follow status retrieved" });
    } catch (error) {
        next(error);
    }
}

/**
 * @route GET /api/comment/post/by_id/:id
 * @access Private
 * @description Retrieves a specific comment by its ID.
 * For project comments, verifies that the requesting user is a member of the project.
 * Handles anonymity based on project reveal status.
 * 
 * @param {Request} req - Express request object containing comment ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, and comment data
 */
export const getCommentByIdHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (reqParams === null) return;

        const comment = await getCommentById(reqParams.id);
        if (!comment) {
            return res.status(404).json({ success: false, message: "Comment not found" });
        }

        const userId = req.user.userId;

        let filledComment: FlatCommentResponseDto | null;

        if ((comment as any).projectId) {
            if (!userId) {
                return res.status(401).json({ success: false, message: "Unauthorized" });
            }
            const { isMember, isRevealed } = await checkProjectMembership(userId, (comment as any).projectId);

            if (!isMember && req.user.adminLevel === 0) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden: You must be a member of the project's team to view this comment."
                });
            }
            const forceAnonymous = !isRevealed;
            filledComment = await fillCommentInfo(comment, { forceAnonymous, userId });
        } else {
            filledComment = await fillCommentInfo(comment, { userId, forceAnonymous: false });
        }
        
        if (!filledComment) {
            return res.status(404).json({ success: false, message: "Comment not found or processing failed" });
        }
        
        return res.status(200).json({
            success: true,
            data: filledComment,
        });

    } catch (error: any) {
        next(error);
    }
};
