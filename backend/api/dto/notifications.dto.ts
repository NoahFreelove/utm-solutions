import { z } from "zod";

export const notificationResponseSchema = z.object({
    id: z.string().regex(/^\d+$/, "ID must be a positive integer.").transform(Number),
    message: z.string()
});

export type NotificationResponseDTO = z.infer<typeof notificationResponseSchema>;
