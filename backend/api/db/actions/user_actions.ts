import { db } from "../index.js";
import { users } from "../schema.js";
import {UpdateUserProfileDto, UserCreateDto, UserProfileResponseDto} from "../../dto/user.dto.js";
import { eq } from "drizzle-orm";

/**
 * Creates a new user in the database.
 */
export const createUser = async (user: UserCreateDto): Promise<UserProfileResponseDto> => {
    const result = await db.insert(users)
                            .values(user)
                            .returning();
    return result[0] as UserProfileResponseDto;
};
    
/**
 * Updates a user's profile in the database.
 */
export const updateUserById = async (userId: number, user: UpdateUserProfileDto): Promise<UserProfileResponseDto> => {
    const result = await db.update(users)
                            .set(user)
                            .where(eq(users.id, userId))
                            .returning();
    return result[0] as UserProfileResponseDto;
};