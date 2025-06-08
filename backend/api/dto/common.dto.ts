import z from 'zod';
import {Request, Response} from "express";
import {formatErrors} from "../utils/errors.js";

// add all the common schemas here that will be used in multiple 
// controllers

export const idRequestParams = z.object({
    id: z.string().regex(/^\d+$/, "Invalid ID").transform(Number)
});

// id, limit, skip, sort
export const bulkRequestParams = z.object({
    id: z.string().regex(/^\d+$/, "Invalid ID").transform(Number).optional(),
    limit: z.number().int().min(1, "Limit must be at least 1").max(100, "Limit must be at most 100").default(10).optional(),
    skip: z.number().int().min(0, "Skip must be at least 0").default(0).optional(),
    sort: z.enum(["asc", "desc"]).default("desc").optional(),
});

export type IdRequestParams = z.infer<typeof idRequestParams>;
export type BulkRequestParams = z.infer<typeof bulkRequestParams>;

export const tryParse = <T>(schema: z.ZodType<any>, data: unknown, res: Response): T | null => {
    const result = schema.safeParse(data);
    if (!result.success) {
        res.status(400).json({
            success: false,
            message: formatErrors(result.error),
        });
        return null;
    }
    return result.data;
}

export const atleastOneFieldRequired = (data: any) => {
    return Object.values(data).some((value) => value !== null && value !== undefined);
};