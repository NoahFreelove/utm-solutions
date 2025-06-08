import { db } from "../index.js";
import { users, userFollows, humanAttributes, userAttributes } from "../schema.js";
import {UserCreateDto, UpdateUserAttributesDto} from "../../dto/user.dto.js";
import { and, eq, inArray } from "drizzle-orm";

type User = typeof users.$inferSelect;

/**
 * Creates a new user in the database.
 */
export const createUser = async (user: UserCreateDto): Promise<User> => {
    const [newUser] = await db.insert(users)
                            .values(user)
                            .returning();
    return newUser;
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

    const validAttributes = await db.select({ id: humanAttributes.id, name: humanAttributes.name })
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
    