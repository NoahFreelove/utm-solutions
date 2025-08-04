import z from 'zod';

/**
 * Schema for creating a new chatroom in a project
 */
export const ChatroomCreateSchema = z.object({
    projectId: z.number({ invalid_type_error: "Project ID must be a number." }),
    title: z.string().min(1, "Title cannot be empty"),
}).strict();

/**
 * Schema for chatroom response data
 */
export const ChatroomResponseSchema = z.object({
    id: z.number(),
    projectId: z.number(),
    title: z.string(),
    createdAt: z.string().datetime(),
});

/**
 * Schema for creating a new message in a chatroom
 */
export const ChatroomMessageCreateSchema = z.object({
    chatroomId: z.number(),
    bodyMd: z.string().min(1, "Message body cannot be empty"),
    isAnonymous: z.boolean().optional(),
    parentId: z.number().optional(),
}).strict();

/**
 * Schema for querying chatroom messages with pagination
 */
export const ChatroomMessagesQuerySchema = z.object({
    limit: z.string().optional().default('50').transform(Number),
    offset: z.string().optional().default('0').transform(Number),
});

/** Type for chatroom creation */
export type ChatroomCreateDto = z.infer<typeof ChatroomCreateSchema>;
/** Type for chatroom response */
export type ChatroomResponseDto = z.infer<typeof ChatroomResponseSchema>;
/** Type for chatroom message creation */
export type ChatroomMessageCreateDto = z.infer<typeof ChatroomMessageCreateSchema>;
/** Type for chatroom messages query */
export type ChatroomMessagesQueryDto = z.infer<typeof ChatroomMessagesQuerySchema>; 