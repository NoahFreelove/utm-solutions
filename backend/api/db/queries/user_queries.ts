// DISCLAIMER: This file was enhanced or created using Cursor (specifically the gemini 2.5-pro model). Functions within this file were enhanced or generated using Cursor.
// This file was edited, verified, and commented after AI usage to align with project requirements.

import { db } from "../index.js";
import { users, userAttributes, humanAttributes, userFollows, userProfileImages, verificationCodes, humanInterests, userInterests } from "../schema.js";
import { eq, and, count } from "drizzle-orm";
import { FollowUserDto } from "../../dto/user.dto.js";

type User = typeof users.$inferSelect;
type VerificationCode = typeof verificationCodes.$inferSelect;

/**
 * Gets a user by email. will return null if user with the provided email does not exist
 */
export const getUserByEmail = async (email: string): Promise<User | null> => {
    const user = await db.select()
                        .from(users)
                        .where(eq(users.email, email));
    return user?.[0] ?? null;    
};

/*
 * Gets a verification code by email. will return null if verification code with the provided email does not exist
 */
export const getCodeByEmail= async (email: string): Promise<VerificationCode | null> => {
    const user = await db.select()
                        .from(verificationCodes)
                        .where(and(eq(verificationCodes.email, email)));
    return user?.[0] ?? null;    
};

export const getUserById = async (userId: number): Promise<User | null> => {
    if(!userId || userId <= 0) {
        throw new Error("Invalid user ID provided.");
    }
    const userData: User[] = await db.select()
                                        .from(users)
                                        .where(eq(users.id, userId));
    return userData?.[0] ?? null;    
}

export const getUserAttributes = async (userId: number): Promise<{ strengths: string[], weaknesses: string[] }> => {
    const results = await db.select({
        name: humanAttributes.name,
        description: humanAttributes.description,
        isWeakness: userAttributes.isWeakness
    })
    .from(userAttributes)
    .innerJoin(humanAttributes, eq(userAttributes.categoryId, humanAttributes.id))
    .where(eq(userAttributes.userId, userId));

    const strengths = results.filter(r => !r.isWeakness).map(r => r.name);
    const weaknesses = results.filter(r => r.isWeakness).map(r => r.name);

    return { strengths, weaknesses };
};

export const getUserInterests = async (userId: number): Promise<string[]> => {
    const results = await db.select({
        name: humanInterests.name,
    })
    .from(userInterests)
    .innerJoin(humanInterests, eq(userInterests.interestId, humanInterests.id))
    .where(eq(userInterests.userId, userId));

    return results.map(r => r.name);
}

export const getFollowerCount = async (userId: number): Promise<number> => {
    const result = await db.select({ value: count() })
        .from(userFollows)
        .where(eq(userFollows.followeeId, userId));
    return result[0].value;
};

export const getFollowingCount = async (userId: number): Promise<number> => {
    const result = await db.select({ value: count() })
        .from(userFollows)
        .where(eq(userFollows.followerId, userId));
    return result[0].value;
};

export const isFollowing = async (followerId: number, followeeId: number): Promise<boolean> => {
    if (followerId === followeeId) return false;
    const result = await db.select()
        .from(userFollows)
        .where(and(
            eq(userFollows.followerId, followerId),
            eq(userFollows.followeeId, followeeId)
        ))
        .limit(1);
    return result.length > 0;
};

export const getOwnedProfilePicture = async (userId: number): Promise<{userId: number, cloudinaryPublicId: string} | null> => {
    const result = await db.select()
        .from(userProfileImages)
        .where(eq(userProfileImages.userId, userId))
        .limit(1);
    return result[0] ?? null;
}

export const getFollowers = async (userId: number): Promise<FollowUserDto[]> => {
    const followers = await db.select({
        id: users.id,
        first_name: users.first_name,
        last_name: users.last_name,
        avatarUrl: users.avatarUrl,
    })
    .from(userFollows)
    .innerJoin(users, eq(userFollows.followerId, users.id))
    .where(eq(userFollows.followeeId, userId));

    return followers;
}

export const getFollowing = async (userId: number): Promise<FollowUserDto[]> => {
    const following = await db.select({
        id: users.id,
        first_name: users.first_name,
        last_name: users.last_name,
        avatarUrl: users.avatarUrl,
    })
    .from(userFollows)
    .innerJoin(users, eq(userFollows.followeeId, users.id))
    .where(eq(userFollows.followerId, userId));

    return following;
}