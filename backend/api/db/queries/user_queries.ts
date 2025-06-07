import { db } from "../index.js";
import { users } from "../schema.js";
import { eq } from "drizzle-orm";

type User = typeof users.$inferSelect;

/**
 * Gets a user by email. will return null if user with the provided email does not exist
 */
export const getUserByEmail = async (email: string): Promise<User | null> => {
    const user = await db.select()
                        .from(users)
                        .where(eq(users.email, email));
    return user?.[0] ?? null;    
};

export const getUserById = async (userId: number): Promise<User | null> => {
    const userData: User[] = await db.select()
                                        .from(users)
                                        .where(eq(users.id, userId));
    return userData?.[0] ?? null;    
}