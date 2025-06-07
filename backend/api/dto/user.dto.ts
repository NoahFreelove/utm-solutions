import { type } from 'os';
import z from 'zod';

export const UserProfileSchema = z.object({
    id: z.number(),
    email: z.string().email(),
    first_name: z.string().nullable(),
    last_name: z.string().nullable(),
    anonAlias: z.string(),
    avatarUrl: z.string().nullable(),
    adminLevel: z.number().nonnegative("Admin level must be between 0 and 2 inclusive").lte(2, "Admin level must be between 0 and 2 inclusive").default(0).optional(),
});

export const UserCreateSchema = z.object({
    email: z.string().email(),
    first_name: z.string().nullable(),
    last_name: z.string().nullable(),
    passwordHash: z.string(),
})

export const UpdateUserProfileSchema = z.object({
    fullName: z.string(),
    email: z.string().email(),
    anonAlias: z.string(),
    avatarUrl: z.string(),
})

export type UserProfileResponseDto = z.infer<typeof UserProfileSchema>;
export type UserCreateDto = z.infer<typeof UserCreateSchema>;
export type UpdateUserProfileDto = z.infer<typeof UpdateUserProfileSchema>;