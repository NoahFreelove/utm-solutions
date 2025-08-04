import { z } from "zod";

/**
 * Schema for notification response data
 */
export const notificationResponseSchema = z.object({
    id: z.number(),
    message: z.string(),
    created_at: z.string().datetime(),
});

/** Type for notification response */
export type NotificationResponseDTO = z.infer<typeof notificationResponseSchema>;
