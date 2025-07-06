import { UserProfileResponseDto, UserProfileSchema } from "../dto/user.dto.js";
import { users } from '../db/schema.js';

type User = typeof users.$inferSelect;

/**
 * Converts a database user object and related data to a user profile response DTO.
 * This function sanitizes the user object and combines it with attributes and interests.
 * @param user The user object from the database.
 * @param attributes An object containing user's strengths and weaknesses.
 * @param interests An array of user's interests.
 * @returns A validated user profile response DTO.
 */
export const toUserProfileResponse = (
    user: User,
    attributes?: { strengths: string[], weaknesses: string[] },
    interests?: string[]
): UserProfileResponseDto => {
    const profileData = {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        anonAlias: user.anonAlias,
        avatarUrl: user.avatarUrl,
        adminLevel: user.adminLevel,
        language: user.language,
        region: user.region?? "Not specified",
        attributes: attributes?? {"strengths": [], "weaknesses": []},
        interests: interests?? [],
    };
    return UserProfileSchema.parse(profileData);
}; 