import z from 'zod';

export const UserAttributeSchema = z.object({
    name: z.string(),
    isWeakness: z.boolean(),
}).strict();

export const UpdateUserAttributesSchema = z.object({
    attributes: z.array(UserAttributeSchema),
}).strict();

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
}).strict();

const UserCreateSchema = z.object({
    email: z.string().email(),
    first_name: z.string().nullable(),
    last_name: z.string().nullable(),
    passwordHash: z.string(),
})

export type UserProfileResponseDto = z.infer<typeof UserProfileSchema>;
export type UserCreateDto = z.infer<typeof UserCreateSchema>;
export type UpdateUserAttributesDto = z.infer<typeof UpdateUserAttributesSchema>;