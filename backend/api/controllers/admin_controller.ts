// DISCLAIMER: This file was enhanced or created using Cursor (specifically the gemini 2.5-pro model). Functions within this file were enhanced or generated using Cursor.
// This file was edited, verified, and commented after AI usage to align with project requirements.

import { NextFunction, Request, Response } from 'express';
import {
    getAllUsers,
    getAllAdmins,
    promoteUserToAdmin,
    demoteAdminToUser,
    promoteAdminToSuperAdmin,
    banUser,
    unbanUser,
    getAllReports,
    deleteReport
} from '../db/actions/admin_actions.js';
import { IdRequestParams, idRequestParams } from '../dto/common.dto.js';
import { formatErrors } from '../utils/errors.js';

/*
 * @route GET /api/admin/users
 * @access Super Admin
 * @desc Get all users with pagination
 */
export const getUsersHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
        const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

        // Validate pagination parameters
        if (limit < 1 || limit > 100) {
            return res.status(400).json({
                success: false,
                message: 'Limit must be between 1 and 100'
            });
        }

        if (offset < 0) {
            return res.status(400).json({
                success: false,
                message: 'Offset must be non-negative'
            });
        }

        const users = await getAllUsers({ limit, offset });

        return res.status(200).json({
            success: true,
            data: users,
            pagination: {
                limit,
                offset,
                count: users.length
            }
        });
    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve users',
            error: error.message
        });
    }
};

/*
 * @route GET /api/admin/admins
 * @access Super Admin
 * @desc Get all admin users
 */
export const getAdminsHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const admins = await getAllAdmins();

        return res.status(200).json({
            success: true,
            data: admins
        });
    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve admins',
            error: error.message
        });
    }
};

/*
 * @route POST /api/admin/users/:id/promote
 * @access Super Admin
 * @desc Promote a user to admin
 */
export const promoteUserHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const result = idRequestParams.safeParse(req.params);
        if (!result.success) {
            return res.status(400).json(formatErrors(result.error));
        }

        const { id } = result.data;
        const promotedUser = await promoteUserToAdmin(id);

        return res.status(200).json({
            success: true,
            message: 'User promoted to admin successfully',
            data: promotedUser
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

/*
 * @route POST /api/admin/users/:id/demote
 * @access Super Admin
 * @desc Demote an admin to regular user
 */
export const demoteAdminHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const result = idRequestParams.safeParse(req.params);
        if (!result.success) {
            return res.status(400).json(formatErrors(result.error));
        }

        const { id } = result.data;
        const demotedUser = await demoteAdminToUser(id);

        return res.status(200).json({
            success: true,
            message: 'Admin demoted to user successfully',
            data: demotedUser
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

/*
 * @route POST /api/admin/admins/:id/promote-super
 * @access Super Admin
 * @desc Promote an admin to super admin
 */
export const promoteSuperAdminHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const result = idRequestParams.safeParse(req.params);
        if (!result.success) {
            return res.status(400).json(formatErrors(result.error));
        }

        const { id } = result.data;
        const promotedAdmin = await promoteAdminToSuperAdmin(id);

        return res.status(200).json({
            success: true,
            message: 'Admin promoted to super admin successfully',
            data: promotedAdmin
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

/*
 * @route POST /api/admin/users/:id/ban
 * @access Super Admin
 * @desc Ban a user
 */
export const banUserHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const result = idRequestParams.safeParse(req.params);
        if (!result.success) {
            return res.status(400).json(formatErrors(result.error));
        }

        const { id } = result.data;
        const bannedUser = await banUser(id);

        return res.status(200).json({
            success: true,
            message: 'User banned successfully',
            data: bannedUser
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

/*
 * @route POST /api/admin/users/:id/unban
 * @access Super Admin
 * @desc Unban a user
 */
export const unbanUserHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const result = idRequestParams.safeParse(req.params);
        if (!result.success) {
            return res.status(400).json(formatErrors(result.error));
        }

        const { id } = result.data;
        const unbannedUser = await unbanUser(id);

        return res.status(200).json({
            success: true,
            message: 'User unbanned successfully',
            data: unbannedUser
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

/*
 * @route GET /api/admin/reports
 * @access Admin or Super Admin
 * @desc Get all reports with pagination
 */
export const getReportsHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
        const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

        // Validate pagination parameters
        if (limit < 1 || limit > 100) {
            return res.status(400).json({
                success: false,
                message: 'Limit must be between 1 and 100'
            });
        }

        if (offset < 0) {
            return res.status(400).json({
                success: false,
                message: 'Offset must be non-negative'
            });
        }

        const reports = await getAllReports({ limit, offset });

        return res.status(200).json({
            success: true,
            data: reports,
            pagination: {
                limit,
                offset,
                count: reports.length
            }
        });
    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve reports',
            error: error.message
        });
    }
};

/*
 * @route DELETE /api/admin/reports/:id
 * @access Admin or Super Admin
 * @desc Delete a report by ID
 */
export const deleteReportHandler = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const result = idRequestParams.safeParse(req.params);
        if (!result.success) {
            return res.status(400).json(formatErrors(result.error));
        }

        const { id } = result.data;
        const deleted = await deleteReport(id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Report not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Report deleted successfully'
        });
    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: 'Failed to delete report',
            error: error.message
        });
    }
};
