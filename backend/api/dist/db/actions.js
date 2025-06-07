import { db } from "./index.js";
import { users } from "./schema.js";
import { eq } from "drizzle-orm";
/**
 * Creates a new user in the database.
 */
export const createUser = async (user) => {
    const result = await db.insert(users)
        .values(user)
        .returning();
    return result[0];
};
/**
 * Updates a user's profile in the database.
 */
export const updateUserById = async (userId, user) => {
    const result = await db.update(users)
        .set(user)
        .where(eq(users.id, userId))
        .returning();
    return result[0];
};
