import z from 'zod';
export const UserProfileSchema = z.object({
    email: z.string().email(),
    fullName: z.string().nullable(),
    anonAlias: z.string(),
    avatarUrl: z.string().nullable(),
});
