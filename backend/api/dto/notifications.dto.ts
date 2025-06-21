import { z } from "zod";

export const notificationResponseSchema = z.object({
    id: z.number(),
    message: z.string(),
    created_at: z.string().datetime(),
});

export type NotificationResponseDTO = z.infer<typeof notificationResponseSchema>;
