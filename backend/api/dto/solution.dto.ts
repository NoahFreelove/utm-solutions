import {z} from 'zod';

/**
 * Schema for creating a solution to a challenge
 */
export const CreateSolutionSchema = z.object({
    challengeId: z.number().int().positive(),
    bodyMd: z.string().min(1, {message: "Solution body cannot be empty."}),
    isAnonymous: z.boolean().optional(),
}).strict();

/**
 * Schema for updating an existing solution
 */
export const UpdateSolutionSchema = z.object({
    bodyMd: z.string().min(1, {message: "Solution body cannot be empty."}),
    isAnonymous: z.boolean().optional(),
}).strict();

/**
 * Schema for updating a pro/con entry
 */
export const UpdateProConSchema = z.object({
    title: z.string().min(1, {message: "Title cannot be empty."}),
    bodyMd: z.string().min(1, {message: "Body cannot be empty."}),
    type: z.enum(['pro', 'con']),
    isAnonymous: z.boolean().optional(),
}).strict();

/**
 * Schema for creating a pro/con entry for a solution
 */
export const CreateProConSchema = z.object({
    title: z.string().min(1, {message: "Title cannot be empty."}),
    bodyMd: z.string().min(1, {message: "Body cannot be empty."}),
    type: z.enum(['pro', 'con']),
    isAnonymous: z.boolean().optional(),
}).strict();

/**
 * Schema for voting on a solution with optional feedback
 */
export const VoteOnSolutionSchema = z.object({
    feedbackMd: z.string().optional(),
}).strict();

/**
 * Schema for solution author information
 */
const SolutionAuthorSchema = z.object({
    id: z.number().nullable(),
    first_name: z.string().nullable(),
    last_name: z.string().nullable(),
    avatarUrl: z.string().nullable(),
    anonAlias: z.string().nullable().optional(),
});

/** Schema for pro/con author (same as solution author) */
const ProConAuthorSchema = SolutionAuthorSchema;

/**
 * Schema for pro/con response data
 */
export const ProConResponseSchema = z.object({
    id: z.number(),
    author: ProConAuthorSchema,
    title: z.string(),
    bodyMd: z.string(),
    type: z.enum(['pro', 'con']),
    isAnonymous: z.boolean(),
});

/**
 * Schema for solution response with pro/con list
 */
export const SolutionResponseSchema = z.object({
    id: z.number(),
    author: SolutionAuthorSchema,
    bodyMd: z.string(),
    createdAt: z.string(),
    editedAt: z.string().nullable(),
    isAnonymous: z.boolean(),
    prosCons: z.array(ProConResponseSchema),
});

export type CreateProConDto = z.infer<typeof CreateProConSchema>;
export type CreateSolutionDto = z.infer<typeof CreateSolutionSchema>;
export type UpdateProConDto = z.infer<typeof UpdateProConSchema>;
export type UpdateSolutionDto = z.infer<typeof UpdateSolutionSchema>;
export type VoteOnSolutionDto = z.infer<typeof VoteOnSolutionSchema>;
export type SolutionResponseDto = z.infer<typeof SolutionResponseSchema>;
export type ProConResponseDto = z.infer<typeof ProConResponseSchema>;