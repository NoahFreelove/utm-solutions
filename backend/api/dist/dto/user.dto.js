import z from 'zod';
export const UserProfileSchema = z.object({
    id: z.number(),
    email: z.string().email(),
    fullName: z.string().nullable(),
    anonAlias: z.string(),
    avatarUrl: z.string().nullable(),
});
const UserCreateSchema = z.object({
    email: z.string().email(),
    fullName: z.string().nullable(),
    passwordHash: z.string(),
});
