import z from 'zod';
import {UserProfileSchema} from "./user.dto.js";
import { SolutionResponseSchema } from './solution.dto.js';

/**
 * Schema for creating a new post (idea or challenge)
 */
export const CreatePostSchema = z.object({
    title: z.string().min(1).max(255),
    bodyMd: z.string().min(1),
    type: z.enum(['idea', 'challenge']),
    isAnonymous: z.boolean(),
    categories: z.array(z.string()),
});

/**
 * Schema for post response data
 */
export const PostResponseSchema = z.object({
    id: z.number(),
    title: z.string(),
    bodyMd: z.string(),
    author: UserProfileSchema,
    isAnonymous: z.boolean(),
    score: z.number().default(0),
    views: z.number().default(0),
    commentCount: z.number().default(0),
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime().optional(),
    categories: z.array(z.string()).default([]).optional(),
    type : z.enum(["idea", "challenge"]).default("idea"),
});

/**
 * Schema for challenge post response with solutions
 */
export const PostChallengeResponseSchema = PostResponseSchema.extend({
    solutions: z.array(SolutionResponseSchema).default([]),
    acceptedSolutionId: z.number().optional(),
    featured: z.boolean().default(false),
});

/**
 * Base schema for post updates
 */
const PostUpdateBaseSchema = z.object({
    title: z.string().min(1, "Title cannot be empty.").max(255, "Title must be at most 255 characters long"),
    bodyMd: z.string().min(1, "Body content cannot be empty."),
    isAnonymous: z.boolean(),
    categories: z.array(z.string()),
});

/** Schema for updating posts */
export const PostUpdateSchema = PostUpdateBaseSchema.partial().strict();

/** Schema for updating challenge posts */
export const PostChallengeUpdateSchema = PostUpdateBaseSchema.extend({
    acceptedSolutionId: z.number().nullish(),
    featured: z.boolean(),
}).partial().strict();

/**
 * Schema for reacting to a post (upvote/downvote)
 */
export const ReactToPostSchema = z.object({
    reaction: z.enum(["upvote", "downvote"], { required_error: "Reaction type is required and must be 'upvote' or 'downvote'." }),
}).strict().required({
    reaction: true,
});

/**
 * Schema for creating a draft post
 */
export const DraftCreateSchema = z.object({
    title: z.string().min(1, "Title is required").max(255, "Title must be at most 255 characters long"),
    bodyMd: z.string().min(1, "Content is required"),
    type: z.enum(["idea", "challenge"]).default("idea"),
}).required({
    title: true,
    bodyMd: true,
    type: true,
});

/**
 * Schema for post creation request
 */
export const CreatePostRequestDto = z.object({
    title: z.string().min(1).max(255),
    bodyMd: z.string().min(1),
    type: z.enum(['idea', 'challenge']),
    isAnonymous: z.boolean(),
    categories: z.array(z.string()),
});

/**
 * Schema for enhancing post accessibility
 */
export const EnhanceAccessibilitySchema = z.object({
    title: z.string().min(1, "Title cannot be empty"),
    bodyMd: z.string().min(1, "Body cannot be empty"),
});

/**
 * Schema for accessibility enhancement response
 */
export const EnhanceAccessibilityResponse = z.object({
    title: z.string(),
    bodyMd: z.string(),
});

export type CreatePostDto = z.infer<typeof CreatePostSchema>;
export type PostResponseDto = z.infer<typeof PostResponseSchema>;
export type PostChallengeResponseDto = z.infer<typeof PostChallengeResponseSchema>;
export type PostUpdateDto = z.infer<typeof PostUpdateSchema>;
export type PostChallengeUpdateDto = z.infer<typeof PostChallengeUpdateSchema>;
export type ReactToPostDto = z.infer<typeof ReactToPostSchema>;
export type DraftCreateDto = z.infer<typeof DraftCreateSchema>;
export type CreatePostRequest = z.infer<typeof CreatePostRequestDto>;
export type EnhanceAccessibilityRequestDTO = z.infer<typeof EnhanceAccessibilitySchema>;
export type EnhanceAccessibilityResponseDTO = z.infer<typeof EnhanceAccessibilityResponse>;
