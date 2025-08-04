import z from 'zod';

// Roles accepted by the OpenAI Chat API
export const MessageRoleEnum = z.enum(['system', 'user', 'assistant']);
export type MessageRole = z.infer<typeof MessageRoleEnum>;

// Each message is a tuple of [role, content]
export const ChatBotMessageTuple = z.tuple([MessageRoleEnum, z.string()]);

/**
 * Schema for chatbot request with query and optional context
 */
export const ChatBotRequestSchema = z.object({
    query: z.string({ required_error: "Query is required." }).min(1, "Query cannot be empty"),
    // [(role, message), ...]
    // The first message should usually be a system message set by the server
    context: z.array(ChatBotMessageTuple).optional().default([]),
});

export type ChatBotRequestDto = z.infer<typeof ChatBotRequestSchema>;

// The chatbot response is expected to contain the model's answer and a list of resource links.
// The model must append the links at the end of its reply using the exact format:
// LINKS: [("Resource Name", "https://example.com"), ...]
export const ChatBotResponseSchema = z.object({
    response: z.string(),
    links: z.array(z.tuple([z.string(), z.string().url()])).default([]),
    context: z.array(ChatBotMessageTuple).default([]),
});

export type ChatBotResponseDto = z.infer<typeof ChatBotResponseSchema>;
