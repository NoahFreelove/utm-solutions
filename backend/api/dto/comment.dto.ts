import z from 'zod';
import { UserProfileSchema } from './user.dto.js';

// Comment{
//  id: int
//  author: User // (if isAnonymous is true make sure to erase everything but the anonymous alias)
//  body: string
//  title: string -> OMITTED as comments don't usually have titles
//  created_at: Date,
//  edited_at: Date,
//  locked: bool, // if this is true do NOT allow any edits to this comment or any children
//  previousBodyMd: string, // append to this when editing a comment
//  score: number, // sum of upvotes - downvotes. Implemented a similar system in post_actions.
//  children: Comment[]
// }

const BaseCommentResponseSchema = z.object({
    id: z.number(),
    author: UserProfileSchema,
    bodyMd: z.string(),
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime().optional().nullable(),
    locked: z.boolean(),
    hasEdited: z.boolean().optional(), // Indicates if the comment has been edited
    previousBodyMd: z.string().optional().nullable(),
    score: z.number(),
    isAnonymous: z.boolean(),
    postId: z.number().nullable(),
    projectId: z.number().optional().nullable(),
    parentId: z.number().nullable(),
});

type CommentWithChildren = z.infer<typeof BaseCommentResponseSchema> & {
    children: CommentWithChildren[];
};

export const CommentResponseSchema: z.ZodType<CommentWithChildren> = BaseCommentResponseSchema.extend({
    children: z.lazy(() => CommentResponseSchema.array()),
});

export const CreateCommentSchema = z.object({
    postId: z.number({invalid_type_error: "Post ID must be a number."}).optional(),
    projectId: z.number({invalid_type_error: "Project ID must be a number."}).optional(),
    parentId: z.number().optional(),
    bodyMd: z.string({ required_error: "Comment body is required." }).min(1, "Comment body cannot be empty"),
    isAnonymous: z.boolean().optional().default(false),
}).strict().refine(data => {
    return data.postId !== undefined || data.projectId !== undefined;
}, {
    message: "Either postId or projectId must be provided, but not both.",
    path: ["postId", "projectId"],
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
