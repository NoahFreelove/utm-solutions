import { db } from "../index.js";
import { users } from "../schema.js";
import { eq } from "drizzle-orm";
/**
 * Gets a user by email. will return null if user with the provided email does not exist
 */
export const getUserByEmail = async (email) => {
    const user = await db.select()
        .from(users)
        .where(eq(users.email, email));
    return user?.[0] ?? null;
};
export const getUserById = async (userId) => {
    const userData = await db.select()
        .from(users)
        .where(eq(users.id, userId));
    return userData?.[0] ?? null;
};
