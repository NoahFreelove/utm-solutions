import {z} from 'zod';

export const CreateSolutionSchema = z.object({
    challengeId: z.number().int().positive(),
    bodyMd: z.string().min(1, {message: "Solution body cannot be empty."}),
    isAnonymous: z.boolean().optional(),
}).strict();

export const CreateProConSchema = z.object({
    title: z.string().min(1, {message: "Title cannot be empty."}),
    bodyMd: z.string().min(1, {message: "Body cannot be empty."}),
    type: z.enum(['pro', 'con']),
}).strict();

export const VoteOnSolutionSchema = z.object({
    feedbackMd: z.string().optional(),
}).strict();

export type CreateProConDto = z.infer<typeof CreateProConSchema>;
export type CreateSolutionDto = z.infer<typeof CreateSolutionSchema>;
export type VoteOnSolutionDto = z.infer<typeof VoteOnSolutionSchema>;