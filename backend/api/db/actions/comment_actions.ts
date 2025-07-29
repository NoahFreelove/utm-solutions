// DISCLAIMER: This file was enhanced or created using Cursor (specifically the gemini 2.5-pro model). Functions within this file were enhanced or generated using Cursor.
// This file was edited, verified, and commented after AI usage to align with project requirements.
import {db} from "../index.js";
import {comments, commentFollows} from "../schema.js";
import {eq, and} from "drizzle-orm";
import {getCommentById} from "../queries/comment_queries.js";

export enum ReactionType {
    UPVOTE = 'upvote',
    DOWNVOTE = 'downvote',
}

type Comment = typeof comments.$inferSelect;

// Creates a comment in the database, optionally anonymous, and associates it with a post or project.
export const createComment = async (
    authorId: number,
    bodyMd: string,
    isAnonymous: boolean = false,
    options: { postId?: number; projectId?: number; chatroomId?: number; parentId?: number; solutionId?: number },
): Promise<Comment> => {
    const { postId, projectId, chatroomId, parentId, solutionId } = options;
    const [newComment] = await db.insert(comments).values({
        postId: postId ?? null,
        projectId: projectId ?? null,
        chatroomId: chatroomId ?? null,
        solutionId: solutionId ?? null,
        authorId,
        bodyMd,
        parentComment: parentId,
        isAnonymous,
        createdAt: new Date(),
        editedAt: new Date(),
        locked: false,
        score: 0,
        previousBodyMd: "",
    } as any).returning();
    return newComment;
};

// Modifies an existing comment in the database.
export const updateComment = async (commentId: number, updates: { bodyMd?: string; locked?: boolean }): Promise<Comment | null> => {
    const currentComment = await getCommentById(commentId);
    if (!currentComment || currentComment.locked) return null;

    let previousBodyMd = currentComment.previousBodyMd || '';
    if (updates.bodyMd && updates.bodyMd !== currentComment.bodyMd) {
        const timestamp = new Date().toISOString();
        previousBodyMd += `\n\n--- Edit on ${timestamp} ---\n\n${currentComment.bodyMd}`;
    }

    const [updatedComment] = await db.update(comments)
        .set({
            ...updates,
            editedAt: new Date(),
            previousBodyMd: updates.bodyMd ? previousBodyMd : currentComment.previousBodyMd,
        })
        .where(eq(comments.id, commentId))
        .returning();

    return updatedComment ?? null;
};

// soft delete as to not purge sub-threads
export const deleteComment = async (commentId: number): Promise<boolean> => {
    const result = await db.update(comments)
        .set({
            bodyMd: '[deleted]',
            authorId: null,
            isAnonymous: true,
            deletedAt: new Date(),
        })
        .where(eq(comments.id, commentId));
    return (result.rowCount ?? 0) > 0;
};

// follow a comment
export const followComment = async (userId: number, commentId: number): Promise<boolean> => {
    const comment = await getCommentById(commentId);
    if (!comment) {
        return false;
    }

    const alreadyFollowing = await db.select().from(commentFollows).where(
        and(
            eq(commentFollows.userId, userId),
            eq(commentFollows.commentId, commentId)
        )
    ).limit(1);

    if (alreadyFollowing.length > 0) {
        return true;
    }

    await db.insert(commentFollows).values({userId, commentId});
    return true;
}

// unfollow a comment
export const unfollowComment = async (userId: number, commentId: number): Promise<boolean> => {
    const result = await db.delete(commentFollows).where(
        and(
            eq(commentFollows.userId, userId),
            eq(commentFollows.commentId, commentId)
        )
    );
    return (result.rowCount ?? 0) > 0;
}
