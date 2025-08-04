import { db } from "../index.js";
import { chatrooms } from "../schema.js";
import { eq } from "drizzle-orm";

/**
 * Get all chatrooms for a specific project
 * @param projectId - The project ID to get chatrooms for
 * @returns Array of chatrooms
 */
export const getChatroomsByProjectId = async (projectId: number) => {
    return db.select().from(chatrooms).where(eq(chatrooms.projectId, projectId));
};

/**
 * Get a single chatroom by its ID
 * @param id - The chatroom ID
 * @returns Chatroom object or null if not found
 */
export const getChatroomById = async (id: number) => {
    const result = await db.select().from(chatrooms).where(eq(chatrooms.id, id)).limit(1);
    return result[0] ?? null;
}; 