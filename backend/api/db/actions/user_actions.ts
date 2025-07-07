// DISCLAIMER: This file was enhanced or created using Cursor (specifically the gemini 2.5-pro model). Functions within this file were enhanced or generated using Cursor.
// This file was edited, verified, and commented after AI usage to align with project requirements.

import { db } from "../index.js";
import { users, userAttributes, humanAttributes, userFollows, userProfileImages, verificationCodes, userInterests, humanInterests } from "../schema.js";
import { UserCreateDto, UpdateUserAttributesDto } from "../../dto/user.dto.js";
import { and, eq, inArray } from "drizzle-orm";
import { UpdateUserProfileDto, UserProfileResponseDto, UserProfileSchema } from "../../dto/user.dto.js";
import { getUserById } from "../queries/user_queries.js";

type User = typeof users.$inferSelect;
type VerificationCode = typeof verificationCodes.$inferSelect;


/**
 * Creates a new user in the database.
 */
export const createUser = async (user: UserCreateDto): Promise<User> => {
    const [ result ] = await db.insert(users)
                            .values(user)
                            .returning();
    return result;
};

export const getVerificationStatus = async (email: string): Promise<boolean> => {
    const user = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return user?.[0]?.verified ?? false;
};

export const verifyUser = async (email: string): Promise<void> => {
    await db.update(users)
        .set({ verified: true })
        .where(eq(users.email, email));
};

export const createVerificationCode = async (email: string, code: string, expires: Date): Promise<VerificationCode> => {
    const [ result ] = await db.insert(verificationCodes)
        .values({ email, code, expires })
        .returning();
    return result;
};

export const updateVerificationCode = async (email: string, code: string, expires: Date): Promise<VerificationCode> => {
    const [ result ] = await db.update(verificationCodes)
        .set({ code, expires })
        .where(eq(verificationCodes.email, email))
        .returning();
    return result;
};

export const deleteVerificationCode = async (email: string): Promise<void> => {
    await db.delete(verificationCodes)
        .where(eq(verificationCodes.email, email));
};

export const followUser = async (followerId: number, followeeId: number): Promise<boolean> => {
    if (followerId === followeeId) {
        throw new Error("Cannot follow yourself.");
    }
    const result = await db.insert(userFollows)
        .values({ followerId, followeeId })
        .onConflictDoNothing()
        .returning();
    return result.length > 0;
};

export const unfollowUser = async (followerId: number, followeeId: number): Promise<boolean> => {
    const result = await db.delete(userFollows)
        .where(and(
            eq(userFollows.followerId, followerId),
            eq(userFollows.followeeId, followeeId)
        ));
    return (result.rowCount ?? 0) > 0;
};

export const setUserAttributes = async (userId: number, attributes: UpdateUserAttributesDto['attributes']): Promise<void> => {
    if (attributes.length === 0) {
        await db.delete(userAttributes).where(eq(userAttributes.userId, userId));
        return;
    }

    const attributeNames = attributes.map(a => a.name);

    const validAttributes = await db.select({ id: humanAttributes.id, name: humanAttributes.name, description: humanAttributes.description })
        .from(humanAttributes)
        .where(inArray(humanAttributes.name, attributeNames));

    if (validAttributes.length !== attributeNames.length) {
        throw new Error("One or more provided attributes are invalid.");
    }

    const attributesToInsert = attributes.map(attr => {
        const validAttr = validAttributes.find(v => v.name === attr.name);
        return {
            userId,
            categoryId: validAttr!.id,
            isWeakness: attr.isWeakness
        };
    });

    await db.transaction(async (tx) => {
        await tx.delete(userAttributes).where(eq(userAttributes.userId, userId));
        if (attributesToInsert.length > 0) {
            await tx.insert(userAttributes).values(attributesToInsert);
        }
    });
};

export const setUserInterests = async (userId: number, interests: string[]): Promise<void> => {
    if (interests.length === 0) {
        await db.delete(userInterests).where(eq(userInterests.userId, userId));
        return;
    }

    const validInterests = await db.select({ id: humanInterests.id, name: humanInterests.name })
        .from(humanInterests)
        .where(inArray(humanInterests.name, interests));

    if (validInterests.length !== interests.length) {
        throw new Error("One or more provided interests are invalid.");
    }

    const interestsToInsert = validInterests.map(interest => ({
        userId,
        interestId: interest.id,
    }));

    await db.transaction(async (tx) => {
        await tx.delete(userInterests).where(eq(userInterests.userId, userId));
        if (interestsToInsert.length > 0) {
            await tx.insert(userInterests).values(interestsToInsert);
        }
    });
}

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
        // @ts-ignore
        language: user.language ?? userBefore.language,
        region: user.region ?? userBefore.region,
    }

    const [ result ] = await db.update(users)
                                .set(updatedUser)
                                .where(eq(users.id, userId))
                                .returning();
    if (!result) {
        throw new Error(`Failed to update user with ID ${userId}.`);
    }
    // Format the result to match UserProfileResponseDto
    const userProfile: UserProfileResponseDto = {
        email: result.email,
        first_name: result.first_name,
        last_name: result.last_name,
        anonAlias: result.anonAlias,
        avatarUrl: result.avatarUrl,
        id: result.id,
        // @ts-ignore
        language: result.language,
        region: result.region,
    };
    return userProfile;
};

export const setOwnedProfilePicture = async (userId: number, cloudinaryPublicId: string) => {
    return db.insert(userProfileImages).values({ userId, cloudinaryPublicId })
        .onConflictDoUpdate({ target: userProfileImages.userId, set: { cloudinaryPublicId } });
};

export const deleteOwnedProfilePicture = async (userId: number) => {
    return db.delete(userProfileImages).where(eq(userProfileImages.userId, userId));
};