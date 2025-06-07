import z from 'zod';
export const UserProfileSchema = z.object({
    id: z.number(),
    email: z.string().email(),
    fullName: z.string().nullable(),
    anonAlias: z.string(),
    avatarUrl: z.string().nullable(),
    adminLevel: z.number().nonnegative("Admin level must be between 0 and 2 inclusive").lte(2, "Admin level must be between 0 and 2 inclusive").default(0).optional(),
});
export const UserCreateSchema = z.object({
    email: z.string().email(),
    fullName: z.string().nullable(),
    passwordHash: z.string(),
});
export const UpdateUserProfileSchema = z.object({
    fullName: z.string(),
    email: z.string().email(),
    anonAlias: z.string(),
    avatarUrl: z.string(),
});
