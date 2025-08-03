/**
 * @file report_controller.ts
 * @description Controller for handling user reports for content moderation purposes.
 * Allows authenticated users to submit reports about other users, content, or behavior
 * that violates platform guidelines.
 */

import {NextFunction, Request, Response} from "express";
import {enforceSchema} from "../dto/common.dto.js";
import {CreateReportDto, CreateReportSchema} from "../dto/report.dto.js";
import {db} from "../db/index.js";
import {reports} from "../db/schema.js";
import { id } from "zod/v4/locales";

/**
 * @function createReport
 * @description Creates a new report submission from an authenticated user.
 * Reports can target users, content, or other platform entities for moderation review.
 * 
 * @route POST /api/report
 * @access Private - Requires authentication
 * 
 * @param {Request} req - Express request object with report data in body
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function for error handling
 * @returns {Promise<any>} JSON response confirming report submission or error message
 */
export const createReport = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const reportData: CreateReportDto | null = enforceSchema(CreateReportSchema, req.body, res);
        if (!reportData) {
            return;
        }

        const reporterId = req.user.userId;
        if (!reporterId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }
        
        if (reportData.reportedUserId && reportData.reportedUserId === reporterId) {
            return res.status(400).json({
                success: false,
                message: "You cannot report yourself."
            });
        }

        await db.insert(reports).values({
            ...reportData,
            reporterId,
        });

        res.status(201).json({
            success: true,
            message: "Report submitted successfully."
        });

    } catch (error) {
        next(error);
    }
} 