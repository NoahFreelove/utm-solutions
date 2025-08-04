import z from 'zod';
import {Request, Response} from "express";
import {formatErrors} from "../utils/errors.js";

/**
 * Common schemas used across multiple controllers
 */

/**
 * Schema for validating numeric ID in request params
 */
export const idRequestParams = z.object({
    id: z.string().regex(/^\d+$/, "ID must be a positive integer.").transform(Number)
}).strict();

/**
 * Schema for bulk request params with pagination and sorting
 */
export const bulkRequestParams = z.object({
    id: z.string().regex(/^\d+$/, "Invalid ID").transform(Number).optional(),
    limit: z.preprocess(
        (val) => (val ? Number(val) : undefined),
        z.number().int().min(1).max(100).optional()
    ),
    skip: z.preprocess(
        (val) => (val ? Number(val) : undefined),
        z.number().int().min(0).optional()
    ),
    sort: z.enum(["asc", "desc"]).default("desc").optional(),
}).strict();

/**
 * Schema for post-specific bulk requests with type and form filters
 */
export const postBulkRequestParams = bulkRequestParams.extend({
    type: z.enum(["idea", "challenge", "any"]).default("idea").optional(),
    form: z.enum(["recent", "top", "interests"]).default("recent").optional(),
    interestSort: z.enum(["recent", "top"]).default("recent").optional(),
}).strict();

/** Type for ID request params */
export type IdRequestParams = z.infer<typeof idRequestParams>;
/** Type for bulk request params */
export type BulkRequestParams = z.infer<typeof bulkRequestParams>;
/** Type for post bulk request params */
export type PostBulkRequestParams = z.infer<typeof postBulkRequestParams>;

/**
 * Tries to parse data with schema, returns null and sends error response on failure
 */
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

/**
 * Enforces schema validation, returns null and sends error response on failure
 */
export const enforceSchema = <T>(schema: z.ZodType<any>, data: unknown, res: Response): T | null => {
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

/**
 * Enforces validation with either of two schemas, returns null if neither matches
 */
export const enforceEitherSchema = <T, E>(schema: z.ZodType<any>, schema2: z.ZodType<any>, data: unknown, res: Response): T | E | null => {
    // return null if neither schema matches
    const result = schema.safeParse(data);
    if (result.success) {
        return result.data;
    }
    const result2 = schema2.safeParse(data);
    if (result2.success) {
        return result2.data;
    }
    res.status(400).json({
        success: false,
        message: formatErrors(result.error),
    });
    return null;
}

/**
 * Helper function to check if at least one field has a value
 */
export const atleastOneFieldRequired = (data: any) => {
    // we check if any field is not null or undefined. will be used in zod schemas to enforce at least
    // one field is required
    return Object.values(data).some((value) => value !== null && value !== undefined);
};
