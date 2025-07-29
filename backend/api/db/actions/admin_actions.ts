// DISCLAIMER: This file was enhanced or created using Cursor (specifically the gemini 2.5-pro model). Functions within this file were enhanced or generated using Cursor.
// This file was edited, verified, and commented after AI usage to align with project requirements.

import { db } from "../index.js";
import { users, userAttributes, humanAttributes, userFollows, userProfileImages, verificationCodes, userInterests, humanInterests, reports } from "../schema.js";
import { UserCreateDto, UpdateUserAttributesDto } from "../../dto/user.dto.js";
import { and, eq, inArray, ne, gte, desc } from "drizzle-orm";
import { UpdateUserProfileDto, UserProfileResponseDto, UserProfileSchema } from "../../dto/user.dto.js";
import { getUserById } from "../queries/user_queries.js";

type User = typeof users.$inferSelect;
type Report = typeof reports.$inferSelect;

// Admin user type that excludes sensitive data
export type AdminUserDto = {
    id: number;
    email: string;
    first_name: string | null;
    last_name: string | null;
    anonAlias: string;
    avatarUrl: string | null;
    createdAt: Date | null;
    adminLevel: number | null;
    verified: boolean | null;
    language: "English" | "French" | null;
    region: string | null;
    banned: boolean | null;
};

/**
 * Gets all users from the database (excluding password hashes for security).
 * Supports pagination and optional admin level filtering.
 */
export const getAllUsers = async (options?: {
    limit?: number;
    offset?: number;
}): Promise<AdminUserDto[]> => {
    const { limit = 50, offset = 0} = options || {};

    const baseQuery = db.select({
        id: users.id,
        email: users.email,
        first_name: users.first_name,
        last_name: users.last_name,
        anonAlias: users.anonAlias,
        avatarUrl: users.avatarUrl,
        createdAt: users.createdAt,
        adminLevel: users.adminLevel,
        verified: users.verified,
        language: users.language,
        region: users.region,
        banned: users.banned,
    })
    .from(users);

    return await baseQuery
        .orderBy(desc(users.createdAt))
        .limit(limit)
        .offset(offset);
};

/**
 * Gets all admin users (adminLevel >= 1) from the database.
 */
export const getAllAdmins = async (): Promise<AdminUserDto[]> => {
    return await db.select({
        id: users.id,
        email: users.email,
        first_name: users.first_name,
        last_name: users.last_name,
        anonAlias: users.anonAlias,
        avatarUrl: users.avatarUrl,
        createdAt: users.createdAt,
        adminLevel: users.adminLevel,
        verified: users.verified,
        language: users.language,
        region: users.region,
        banned: users.banned,
    })
    .from(users)
    .where(gte(users.adminLevel, 1))
    .orderBy(desc(users.createdAt));
};

/**
 * Promotes a regular user to admin level (adminLevel 0 → 1).
 * Only works if the user's current adminLevel is 0 (regular user).
 */
export const promoteUserToAdmin = async (userId: number): Promise<AdminUserDto | null> => {
    // Check current user status
    const currentUser = await getUserById(userId);
    if (!currentUser) {
        throw new Error(`User with ID ${userId} does not exist.`);
    }

    if (currentUser.adminLevel !== 0) {
        throw new Error("Can only promote regular users (adminLevel 0) to admin.");
    }

    const [ result ] = await db.update(users)
        .set({ adminLevel: 1 })
        .where(eq(users.id, userId))
        .returning({
            id: users.id,
            email: users.email,
            first_name: users.first_name,
            last_name: users.last_name,
            anonAlias: users.anonAlias,
            avatarUrl: users.avatarUrl,
            createdAt: users.createdAt,
            adminLevel: users.adminLevel,
            verified: users.verified,
            language: users.language,
            region: users.region,
            banned: users.banned,
        });

    return result ?? null;
};

/**
 * Demotes an admin back to regular user (adminLevel = 0).
 * Only works if the user's current adminLevel is 1 (regular admin).
 */
export const demoteAdminToUser = async (userId: number): Promise<AdminUserDto | null> => {
    // Check current user status
    const currentUser = await getUserById(userId);
    if (!currentUser) {
        throw new Error(`User with ID ${userId} does not exist.`);
    }

    if (currentUser.adminLevel !== 1) {
        throw new Error("Can only demote regular admins (adminLevel 1) to user. Super admins (adminLevel 2) cannot be demoted.");
    }

    const [ result ] = await db.update(users)
        .set({ adminLevel: 0 })
        .where(eq(users.id, userId))
        .returning({
            id: users.id,
            email: users.email,
            first_name: users.first_name,
            last_name: users.last_name,
            anonAlias: users.anonAlias,
            avatarUrl: users.avatarUrl,
            createdAt: users.createdAt,
            adminLevel: users.adminLevel,
            verified: users.verified,
            language: users.language,
            region: users.region,
            banned: users.banned,
        });

    return result ?? null;
};

/**
 * Promotes an admin to super admin (adminLevel 1 → 2).
 * Only works if the user's current adminLevel is 1 (regular admin).
 */
export const promoteAdminToSuperAdmin = async (userId: number): Promise<AdminUserDto | null> => {
    // Check current user status
    const currentUser = await getUserById(userId);
    if (!currentUser) {
        throw new Error(`User with ID ${userId} does not exist.`);
    }

    if (currentUser.adminLevel !== 1) {
        throw new Error("Can only promote regular admins (adminLevel 1) to super admin.");
    }

    const [ result ] = await db.update(users)
        .set({ adminLevel: 2 })
        .where(eq(users.id, userId))
        .returning({
            id: users.id,
            email: users.email,
            first_name: users.first_name,
            last_name: users.last_name,
            anonAlias: users.anonAlias,
            avatarUrl: users.avatarUrl,
            createdAt: users.createdAt,
            adminLevel: users.adminLevel,
            verified: users.verified,
            language: users.language,
            region: users.region,
            banned: users.banned,
        });

    return result ?? null;
};

/**
 * Gets all reports from the database for admin review.
 */
export const getAllReports = async (options?: {
    limit?: number;
    offset?: number;
}): Promise<Report[]> => {
    const { limit = 50, offset = 0 } = options || {};

    return await db.select()
        .from(reports)
        .orderBy(desc(reports.createdAt))
        .limit(limit)
        .offset(offset);
};

/**
 * Deletes a report by ID.
 */
export const deleteReport = async (reportId: number): Promise<boolean> => {
    const result = await db.delete(reports)
        .where(eq(reports.id, reportId));
    
    return (result.rowCount ?? 0) > 0;
};

/**
 * Bans a user by setting their banned status to true.
 */
export const banUser = async (userId: number): Promise<AdminUserDto | null> => {
    // Check if user exists
    const currentUser = await getUserById(userId);
    if (!currentUser) {
        throw new Error(`User with ID ${userId} does not exist.`);
    }

    // Prevent banning super admins
    if (currentUser.adminLevel === 2) {
        throw new Error("Super admins cannot be banned.");
    }

    // Check if already banned
    if (currentUser.banned) {
        throw new Error("User is already banned.");
    }

    const [ result ] = await db.update(users)
        .set({ banned: true })
        .where(eq(users.id, userId))
        .returning({
            id: users.id,
            email: users.email,
            first_name: users.first_name,
            last_name: users.last_name,
            anonAlias: users.anonAlias,
            avatarUrl: users.avatarUrl,
            createdAt: users.createdAt,
            adminLevel: users.adminLevel,
            verified: users.verified,
            language: users.language,
            region: users.region,
            banned: users.banned,
        });

    return result ?? null;
};

/**
 * Unbans a user by setting their banned status to false.
 */
export const unbanUser = async (userId: number): Promise<AdminUserDto | null> => {
    // Check if user exists
    const currentUser = await getUserById(userId);
    if (!currentUser) {
        throw new Error(`User with ID ${userId} does not exist.`);
    }

    // Check if already unbanned
    if (!currentUser.banned) {
        throw new Error("User is not currently banned.");
    }

    const [ result ] = await db.update(users)
        .set({ banned: false })
        .where(eq(users.id, userId))
        .returning({
            id: users.id,
            email: users.email,
            first_name: users.first_name,
            last_name: users.last_name,
            anonAlias: users.anonAlias,
            avatarUrl: users.avatarUrl,
            createdAt: users.createdAt,
            adminLevel: users.adminLevel,
            verified: users.verified,
            language: users.language,
            region: users.region,
            banned: users.banned,
        });

    return result ?? null;
};
