import z from 'zod';

export const UserProfileSchema = z.object({
    id: z.number(),
    email: z.string().email(),
    fullName: z.string().nullable(),
    anonAlias: z.string(),
    avatarUrl: z.string().nullable(),
});
    
export type UserProfileResponseDto = z.infer<typeof UserProfileSchema>;
