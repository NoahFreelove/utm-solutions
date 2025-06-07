import { db } from "../index.js";
import { users } from "../schema.js";
import {UpdateUserProfileDto, UserCreateDto, UserProfileResponseDto, UserProfileSchema} from "../../dto/user.dto.js";
import { eq } from "drizzle-orm";
import { getUserById } from "../queries/user_queries.js";

type User = typeof users.$inferSelect;

/**
 * Creates a new user in the database.
 */
export const createUser = async (user: UserCreateDto): Promise<UserProfileResponseDto> => {
    const [ result ] = await db.insert(users)
                            .values(user)
                            .returning();
    return UserProfileSchema.parse(result);
};
    
/**
 * Updates a user's profile in the database.
 */
export const updateUserAction = async (userId: number, user: UpdateUserProfileDto): Promise<UserProfileResponseDto | null> => {

    const userBefore: User | null = await getUserById(userId);
    if (userBefore === null) {
        throw new Error(`User with ID ${userId} does not exist.`);
    }

    const updatedUser: User = {
        ...userBefore,
        email: user.email ?? userBefore.email,
        first_name: user.first_name ?? userBefore.first_name,
        last_name: user.last_name ?? userBefore.last_name,
        anonAlias: user.anonAlias ?? userBefore.anonAlias,
        avatarUrl: user.avatarUrl ?? userBefore.avatarUrl,
    }

    const [ result ] = await db.update(users)
                                .set(updatedUser)
                                .where(eq(users.id, userId))
                                .returning();
    if (!result) {
        throw new Error(`Failed to update user with ID ${userId}.`);
    }
    return UserProfileSchema.parse(result);
};