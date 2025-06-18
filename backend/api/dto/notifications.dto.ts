import { z } from "zod";

export const notificationResponseSchema = z.object({
    id: z.number(),
    message: z.string()
});

export type NotificationResponseDTO = z.infer<typeof notificationResponseSchema>;
