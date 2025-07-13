import z from 'zod';

export const ChatroomCreateSchema = z.object({
    projectId: z.number({ invalid_type_error: "Project ID must be a number." }),
    title: z.string().min(1, "Title cannot be empty"),
}).strict();

export const ChatroomResponseSchema = z.object({
    id: z.number(),
    projectId: z.number(),
    title: z.string(),
    createdAt: z.string().datetime(),
});

export const ChatroomMessageCreateSchema = z.object({
    chatroomId: z.number(),
    bodyMd: z.string().min(1, "Message body cannot be empty"),
    isAnonymous: z.boolean().optional(),
    parentId: z.number().optional(),
}).strict();

export const ChatroomMessagesQuerySchema = z.object({
    limit: z.string().optional().default('50').transform(Number),
    offset: z.string().optional().default('0').transform(Number),
});

export type ChatroomCreateDto = z.infer<typeof ChatroomCreateSchema>;
export type ChatroomResponseDto = z.infer<typeof ChatroomResponseSchema>;
export type ChatroomMessageCreateDto = z.infer<typeof ChatroomMessageCreateSchema>;
export type ChatroomMessagesQueryDto = z.infer<typeof ChatroomMessagesQuerySchema>; 