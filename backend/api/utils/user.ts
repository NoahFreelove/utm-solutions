import { UserProfileResponseDto, UserProfileSchema } from "../dto/user.dto.js";
import { users } from '../db/schema.js';

type User = typeof users.$inferSelect;

/**
 * Converts a database user object to a user profile response DTO,
 * removing sensitive and unnecessary fields.
 * @param user The user object from the database.
 * @returns A validated user profile response DTO.
 */
export const toUserProfileResponse = (user: User): UserProfileResponseDto => {
    const sanitizedUser = {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        anonAlias: user.anonAlias,
        avatarUrl: user.avatarUrl,
        adminLevel: user.adminLevel,
    };
    return UserProfileSchema.parse(sanitizedUser);
}; 