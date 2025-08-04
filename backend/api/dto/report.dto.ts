import z from 'zod';

/**
 * Schema for creating a report on content or users
 */
export const CreateReportSchema = z.object({
    reason: z.string().min(1, "A reason is required for the report."),
    postId: z.number().optional(),
    commentId: z.number().optional(),
    projectId: z.number().optional(),
    reportedUserId: z.number().optional(),
}).refine(data => {
    const { postId, commentId, projectId, reportedUserId } = data;
    const contentCount = [postId, commentId, projectId].filter(Boolean).length;
    
    // Must have at least one ID
    if (contentCount === 0 && !reportedUserId) return false;

    // Cannot have more than one content ID
    if (contentCount > 1) return false;

    return true;
}, {
    message: "You can report at most one piece of content (post, comment, or project)."
});

/** Type for creating a report */
export type CreateReportDto = z.infer<typeof CreateReportSchema>; 