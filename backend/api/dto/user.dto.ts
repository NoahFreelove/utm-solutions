import z from 'zod';
import { atleastOneFieldRequired } from './common.dto.js';

/**
 * Schema for user attributes (strengths/weaknesses)
 */
export const UserAttributeSchema = z.object({
    name: z.string(),
    isWeakness: z.boolean(),
}).strict();

/**
 * Schema for updating user attributes
 */
export const UpdateUserAttributesSchema = z.object({
    attributes: z.array(UserAttributeSchema),
}).strict();

/**
 * Schema for user profile response data
 */
export const UserProfileSchema = z.object({
    id: z.number(),
    email: z.string().email().optional(),
    first_name: z.string().nullable(),
    last_name: z.string().nullable(),
    anonAlias: z.string().optional(),
    avatarUrl: z.string().nullable(),
    adminLevel: z.number().nonnegative("Admin level must be between 0 and 2 inclusive").lte(2, "Admin level must be between 0 and 2 inclusive").default(0).optional(),
    followersCount: z.number().optional(),
    followingCount: z.number().optional(),
    isFollowing: z.boolean().optional(),
    attributes: z.object({
        strengths: z.array(z.string()),
        weaknesses: z.array(z.string()),
    }).optional(),
    interests: z.array(z.string()).optional(),
    language: z.string().optional(),
    region: z.string().nullable().optional(),
}).strict();

/**
 * Schema for creating a new user
 */
export const UserCreateSchema = z.object({
    email: z.string().email(),
    first_name: z.string().nullable(),
    last_name: z.string().nullable(),
    passwordHash: z.string(),
    anonAlias: z.string().optional(),
})

/**
 * Schema for updating user profile information
 */
export const UpdateUserProfileSchema = z.object({
    email: z.string().email().optional(),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    anonAlias: z.string().optional(),
    avatarUrl: z.string().nullable().optional(),
    language: z.string().optional(),
    region: z.string().optional(),
    interests: z.array(z.string()).optional(),
}).refine((data) => atleastOneFieldRequired(data), "At least one field is required");

/**
 * Schema for updating user interests
 */
export const UpdateUserInterestsSchema = z.object({
    interests: z.array(z.string()),
});

export type UserProfileResponseDto = z.infer<typeof UserProfileSchema>;
export type UserCreateDto = z.infer<typeof UserCreateSchema>;
export type UpdateUserProfileDto = z.infer<typeof UpdateUserProfileSchema>;
export type UpdateUserAttributesDto = z.infer<typeof UpdateUserAttributesSchema>;
export type UpdateUserInterestsDto = z.infer<typeof UpdateUserInterestsSchema>;

/**
 * Schema for followed user data
 */
export const FollowUserSchema = z.object({
    id: z.number(),
    first_name: z.string().nullable(),
    last_name: z.string().nullable(),
    avatarUrl: z.string().url().nullable(),
});
export type FollowUserDto = z.infer<typeof FollowUserSchema>;