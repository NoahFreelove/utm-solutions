// DISCLAIMER: This file was created using Cursor (specifically the gemini 2.5-pro model). Functions within this file were enhanced or generated using Cursor.
// This file was edited, verified, and commented after AI usage to align with project requirements.
import {db} from "../index.js";
import {comments} from "../schema.js";
import {and, eq} from "drizzle-orm";


type Comment = typeof comments.$inferSelect;

export const getCommentById = async (commentId: number): Promise<Comment | null> => {
    const commentData: Comment[] = await db.select()
        .from(comments)
        .where(eq(comments.id, commentId));
    return commentData?.[0] ?? null;
}

export const getCommentsByPostId = async (postId: number): Promise<Comment[]> => {
    return db.select()
        .from(comments)
        .where(eq(comments.postId, postId));
}

export const getCommentsByProjectId = async (projectId: number): Promise<Comment[]> => {
    return db.select()
        .from(comments)
        .where(eq((comments as any).projectId, projectId));
}
