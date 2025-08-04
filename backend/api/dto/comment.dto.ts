import z from 'zod';
import { UserProfileSchema } from './user.dto.js';

const BaseCommentResponseSchema = z.object({
    id: z.number(),
    author: UserProfileSchema,
    bodyMd: z.string(),
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime().optional().nullable(),
    locked: z.boolean(),
    hasEdited: z.boolean().optional(),
    previousBodyMd: z.string().optional().nullable(),
    score: z.number(),
    isAnonymous: z.boolean(),
    postId: z.number().nullable(),
    projectId: z.number().optional().nullable(),
    parentId: z.number().nullable(),
    chatroomId: z.number().optional().nullable(),
    solutionId: z.number().optional().nullable(),
    isFollowing: z.boolean().optional(),
});

type CommentWithChildren = z.infer<typeof BaseCommentResponseSchema> & {
    children: CommentWithChildren[];
};

/**
 * Schema for comment response with nested children
 */
export const CommentResponseSchema: z.ZodType<CommentWithChildren> = BaseCommentResponseSchema.extend({
    children: z.lazy(() => CommentResponseSchema.array()),
});

export const CreateCommentSchema = z.object({
    postId: z.number({invalid_type_error: "Post ID must be a number."}).optional(),
    projectId: z.number({invalid_type_error: "Project ID must be a number."}).optional(),
    chatroomId: z.number({invalid_type_error: "Chatroom ID must be a number."}).optional(),
    solutionId: z.number({invalid_type_error: "Solution ID must be a number"}).optional(),
    parentId: z.number().optional(),
    bodyMd: z.string({ required_error: "Comment body is required." }).min(1, "Comment body cannot be empty"),
    isAnonymous: z.boolean().optional().default(false),
}).strict().refine(data => {
    const defined = [data.postId !== undefined, data.projectId !== undefined, data.chatroomId !== undefined, data.solutionId !== undefined].filter(Boolean).length;
    return defined === 1; // exactly one context should be provided
}, {
    message: "Exactly one of postId, projectId, or chatroomId must be provided.",
    path: ["postId", "projectId", "chatroomId"],
});

export const UpdateCommentSchema = z.object({
    bodyMd: z.string().min(1, "Comment body cannot be empty").optional(),
    locked: z.boolean().optional(), // for moderators
}).partial().strict().refine(data => Object.keys(data).length > 0, {
    message: "At least one field must be provided to update",
    path: [],
});

export const ReactToCommentSchema = z.object({
    reaction: z.enum(["upvote", "downvote"], { required_error: "Reaction type is required and must be 'upvote' or 'downvote'." }),
}).strict().required({
    reaction: true,
});


export type CreateCommentDto = z.infer<typeof CreateCommentSchema>;
export type UpdateCommentDto = z.infer<typeof UpdateCommentSchema>;
export type CommentResponseDto = z.infer<typeof CommentResponseSchema>;
export type FlatCommentResponseDto = z.infer<typeof BaseCommentResponseSchema>;
export type ReactToCommentDto = z.infer<typeof ReactToCommentSchema>;
