import z from 'zod';

// add all the common schemas here that will be used in multiple 
// controllers

export const idRequestParams = z.object({
    id: z.string().regex(/^\d+$/, "Invalid ID").transform(Number)
});

export type IdRequestParams = z.infer<typeof idRequestParams>;
