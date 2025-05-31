import { db } from "./index.js";
import { users } from "./schema.js";
export const createUser = async (user) => {
    try {
        await db.insert(users).values(user);
    }
    catch (error) {
        throw error;
    }
};
