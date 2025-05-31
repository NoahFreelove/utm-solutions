import { db } from "./index.js";
import { UserInsert, users } from "./schema.js";

/**
 * Creates a new user in the database.
 */
export const createUser = async (user: UserInsert): Promise<void> => {
    await db.insert(users)
            .values(user);
};
    