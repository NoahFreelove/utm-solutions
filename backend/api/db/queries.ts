import { db } from "./index.js";
import { users } from "./schema.js";
import { eq } from "drizzle-orm";
import { UserSelect } from "./schema.js";

/**
 * Gets a user by email. will return null if user with the provided email does not exist
 */
export const getUserByEmail = async (email: string): Promise<UserSelect | null> => {
    const user = await db.select()
                        .from(users)
                        .where(eq(users.email, email));
    return user?.[0] ?? null;    
};

export const getUserById = async (id: number): Promise<UserSelect | null> => {
    const user = await db.select()
                        .from(users)
                        .where(eq(users.id, id));
    return user?.[0] ?? null;    
};