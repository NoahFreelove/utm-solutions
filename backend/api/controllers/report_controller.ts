import {NextFunction, Request, Response} from "express";
import {enforceSchema} from "../dto/common.dto.js";
import {CreateReportDto, CreateReportSchema} from "../dto/report.dto.js";
import {db} from "../db/index.js";
import {reports} from "../db/schema.js";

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