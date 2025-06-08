import z from 'zod';
import {UserProfileSchema} from "./user.dto.js";

export const CreatePostSchema = z.object({
    title: z.string({ required_error: "Title is required." }).min(1, "Title cannot be empty.").max(255, "Title must be at most 255 characters long"),
    bodyMd: z.string({ required_error: "Body content is required." }).min(1, "Body content cannot be empty."),
    isAnonymous: z.boolean().default(false).optional(),
    categories: z.array(z.string()).optional().default([]),
    type: z.enum(["idea", "challenge"], { errorMap: () => ({ message: "Post type must be either 'idea' or 'challenge'." }) }).default("idea"),
}).strict().required({
    title: true,
    bodyMd: true,
    type: true,
});

export const PostResponseSchema = z.object({
    id: z.number(),
    title: z.string(),
    bodyMd: z.string(),
    author: UserProfileSchema,
    isAnonymous: z.boolean(),
    score: z.number().default(0),
    views: z.number().default(0),
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime().optional(),
    categories: z.array(z.string()).default([]).optional(),
    type : z.enum(["idea", "challenge"]).default("idea"),
});

export const PostChallengeResponseSchema = PostResponseSchema.extend({
    status: z.enum(["not_started", "in_progress", "complete"]).default("not_started"),
    solutionCount: z.number().default(0),
    acceptedSolutionId: z.number().optional(),
    featured: z.boolean().default(false),
});

export const PostUpdateSchema = z.object({
    title: z.string().min(1, "Title cannot be empty.").max(255, "Title must be at most 255 characters long").optional(),
    bodyMd: z.string().min(1, "Body content cannot be empty.").optional(),
    isAnonymous: z.boolean().default(false).optional(),
    categories: z.array(z.string()).optional().default([]),
}).partial().strict();

export const PostChallengeUpdateSchema = PostUpdateSchema.extend({
    status: z.enum(["not_started", "in_progress", "complete"], { errorMap: () => ({ message: "Invalid challenge status." }) }).default("not_started").optional(),
    acceptedSolutionId: z.number().optional(),
    featured: z.boolean().default(false).optional(),
}).partial().strict();


export const ReactToPostSchema = z.object({
    reaction: z.enum(["upvote", "downvote"], { required_error: "Reaction type is required and must be 'upvote' or 'downvote'." }),
}).strict().required({
    reaction: true,
});

export const DraftCreateSchema = z.object({
    title: z.string().min(1, "Title is required").max(255, "Title must be at most 255 characters long"),
    bodyMd: z.string().min(1, "Content is required"),
    type: z.enum(["idea", "challenge"]).default("idea"),
}).required({
    title: true,
    bodyMd: true,
    type: true,
});



export type CreatePostDto = z.infer<typeof CreatePostSchema>;
export type PostResponseDto = z.infer<typeof PostResponseSchema>;
export type PostChallengeResponseDto = z.infer<typeof PostChallengeResponseSchema>;
export type PostUpdateDto = z.infer<typeof PostUpdateSchema>;
export type PostChallengeUpdateDto = z.infer<typeof PostChallengeUpdateSchema>;
export type ReactToPostDto = z.infer<typeof ReactToPostSchema>;
export type DraftCreateDto = z.infer<typeof DraftCreateSchema>;