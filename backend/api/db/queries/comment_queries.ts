// DISCLAIMER: This file was enhanced or created using Cursor (specifically the gemini 2.5-pro model). Functions within this file were enhanced or generated using Cursor.
// This file was edited, verified, and commented after AI usage to align with project requirements.
import {db} from "../index.js";
import {comments, commentFollows, commentReactions, users} from "../schema.js";
import {and, eq, count, isNull} from "drizzle-orm";


type Comment = typeof comments.$inferSelect;

export const getCommentById = async (commentId: number): Promise<Comment | null> => {
    const commentData: Comment[] = await db.select()
        .from(comments)
        .where(eq(comments.id, commentId));
    return commentData?.[0] ?? null;
}

export const getCommentsByPostId = async (postId: number): Promise<Comment[]> => {
    return await db.query.comments.findMany({
        where: eq(comments.postId, postId)
    });
}

export const getCommentsByProjectId = async (projectId: number): Promise<Comment[]> => {
    return await db.query.comments.findMany({
        where: eq((comments as any).projectId, projectId)
    });
}

export const getCommentsByChatroomId = async (chatroomId: number, limit: number = 50, offset: number = 0): Promise<Comment[]> => {
    return await db.query.comments.findMany({
        where: eq((comments as any).chatroomId, chatroomId),
        orderBy: (comments, { desc }) => [desc(comments.createdAt)],
        limit,
        offset,
    });
}

export const getCommentsBySolutionId = async (solutionId: number): Promise<Comment[]> => {
    return await db.query.comments.findMany({
        where: eq((comments as any).solutionId, solutionId)
    });
}

export const getCommentCountByPostId = async (postId: number): Promise<number> => {
    const result = await db.select({
        count: count(comments.id)
    }).from(comments).where(and(eq(comments.postId, postId), isNull(comments.deletedAt)));
    return result[0].count;
}

export const isFollowingComment = async (userId: number, commentId: number): Promise<boolean> => {
    const result = await db.select()
        .from(commentFollows)
        .where(and(eq(commentFollows.userId, userId), eq(commentFollows.commentId, commentId)))
        .limit(1);
    return result.length > 0;
};

export const getFollowedComments = async (userId: number, limit: number = 10, skip: number = 0): Promise<Comment[]> => {
    const result = await db.select()
        .from(comments)
        .innerJoin(commentFollows, eq(comments.id, commentFollows.commentId))
        .where(eq(commentFollows.userId, userId))
        .limit(limit)
        .offset(skip);
    return result.map(r => r.comments);
};

export const getCommentFollowers = async (commentId: number): Promise<{id: number, email: string, first_name: string | null, last_name: string | null}[]> => {
    const followers = await db.select({
        id: users.id,
        email: users.email,
        first_name: users.first_name,
        last_name: users.last_name,
    })
    .from(users)
    .innerJoin(commentFollows, eq(users.id, commentFollows.userId))
    .where(eq(commentFollows.commentId, commentId));

    return followers;
};

export const getReactionForComment = async (commentId: number, userId: number): Promise<{ kind: string } | null> => {
    const reaction = await db.query.commentReactions.findFirst({
        where: and(
            eq(commentReactions.commentId, commentId),
            eq(commentReactions.userId, userId)
        )
    });
    if (!reaction) return null;
    return { kind: reaction.kind };
}
