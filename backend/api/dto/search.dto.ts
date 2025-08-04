import z from 'zod';

/**
 * Schema for validating query parameters for the global search endpoint
 */
export const SearchQuerySchema = z.object({
    q: z.string().min(1, "Query string cannot be empty"),
    limit: z.preprocess(
        (val) => (val !== undefined && val !== null ? Number(val) : undefined),
        z.number().int().min(1).max(100).optional()
    ),
    skip: z.preprocess(
        (val) => (val !== undefined && val !== null ? Number(val) : undefined),
        z.number().int().min(0).optional()
    ),
}).strict();

/** Type for search query parameters */
export type SearchQueryDto = z.infer<typeof SearchQuerySchema>; 