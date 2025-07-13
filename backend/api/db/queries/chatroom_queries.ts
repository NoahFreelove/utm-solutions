import { db } from "../index.js";
import { chatrooms } from "../schema.js";
import { eq } from "drizzle-orm";

export const getChatroomsByProjectId = async (projectId: number) => {
    return db.select().from(chatrooms).where(eq(chatrooms.projectId, projectId));
};

export const getChatroomById = async (id: number) => {
    const result = await db.select().from(chatrooms).where(eq(chatrooms.id, id)).limit(1);
    return result[0] ?? null;
}; 