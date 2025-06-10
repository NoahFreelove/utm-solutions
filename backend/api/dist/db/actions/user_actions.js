import { db } from "../index.js";
import { users } from "../schema.js";
/**
 * Creates a new user in the database.
 */
export const createUser = async (user) => {
    const result = await db.insert(users)
        .values(user)
        .returning();
    return result[0];
};
