import { db } from "../index.js";
import { chatrooms } from "../schema.js";

export const createChatroom = async (projectId: number, title: string) => {
    const [newChatroom] = await db.insert(chatrooms).values({ projectId, title }).returning();
    return newChatroom;
}; 