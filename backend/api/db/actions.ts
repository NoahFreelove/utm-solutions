import { db } from "./index.js";
import { UserInsert, users, UserSelect } from "./schema.js";

/**
 * Creates a new user in the database.
 */
export const createUser = async (user: UserInsert): Promise<UserSelect> => {
    const result = await db.insert(users)
                            .values(user)
                            .returning();
    return result[0];
};
    