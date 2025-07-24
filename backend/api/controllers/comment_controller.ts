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
                id: -1,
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

export const getCommentsByProject = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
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
