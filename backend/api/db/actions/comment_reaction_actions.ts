// DISCLAIMER: This file was enhanced or created using Cursor (specifically the gemini 2.5-pro model). Functions within this file were enhanced or generated using Cursor.
// This file was edited, verified, and commented after AI usage to align with project requirements.
import {db} from "../index.js";
import {comments, commentReactions} from "../schema.js";
import {and, eq} from "drizzle-orm";
import {getCommentById} from "../queries/comment_queries.js";
import {ReactionType} from "./comment_actions.js";

type Comment = typeof comments.$inferSelect;

const removeReactionComment = async(commentRef: Comment, userId: number): Promise<boolean> => {
    if (commentRef === null) {
        return false;
    }
    const commentId = commentRef.id;
    const existingReaction = await db.select()
        .from(commentReactions)
        .where(and(eq(commentReactions.commentId, commentId), eq(commentReactions.userId, userId)))
        .limit(1);

    if (existingReaction.length > 0) {
        const reactionType = existingReaction[0].kind;
        await db.delete(commentReactions)
            .where(and(eq(commentReactions.commentId, commentId), eq(commentReactions.userId, userId)));

        if (reactionType === ReactionType.UPVOTE) {
            await db.update(comments)
                .set({score: commentRef.score - 1})
                .where(eq(comments.id, commentId));
        } else if (reactionType === ReactionType.DOWNVOTE) {
            await db.update(comments)
                .set({score: commentRef.score + 1})
                .where(eq(comments.id, commentId));
        }
        commentRef.score = reactionType === ReactionType.UPVOTE ? commentRef.score - 1 : commentRef.score + 1;
        return true;
    }
    return false;
}

export const reactToComment = async (commentId: number, userId: number, voteType: ReactionType): Promise<boolean> => {
    const commentRef: Comment | null = await getCommentById(commentId);
    if (commentRef === null) {
        return false;
    }

    const existingReaction = await db.select()
        .from(commentReactions)
        .where(and(eq(commentReactions.commentId, commentId), eq(commentReactions.userId, userId)))
        .limit(1);

    if (existingReaction.length > 0) {
        await removeReactionComment(commentRef, userId);
    }

    await db.insert(commentReactions).values({
        commentId,
        userId,
        kind: voteType,
        createdAt: new Date(),
    });

    if (voteType === ReactionType.UPVOTE) {
        await db.update(comments)
            .set({score: commentRef.score + 1})
            .where(eq(comments.id, commentId));
    } else if (voteType === ReactionType.DOWNVOTE) {
        await db.update(comments)
            .set({score: commentRef.score - 1})
            .where(eq(comments.id, commentId));
    }
    return true;
}

export const removeReaction = async (commentId: number, userId: number): Promise<boolean> => {
    const commentRef: Comment | null = await getCommentById(commentId);
    if (commentRef === null) {
        return false;
    }
    return removeReactionComment(commentRef, userId);
} 