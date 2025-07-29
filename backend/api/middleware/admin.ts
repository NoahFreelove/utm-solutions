/**
 * @file admin.ts
 * @description Middleware functions for admin authorization and access control.
 * These functions verify user admin levels and restrict access to protected routes
 * based on admin privileges.
 */

import { Request, Response, NextFunction } from 'express';


/**
 * @function requireAdminOrSuperAdmin
 * @description Middleware to verify that the authenticated user has admin (level 1) or super admin (level 2) privileges.
 * Allows access to protected routes only for users with sufficient admin privileges.
 * 
 * @param {Request} req - Express request object with authenticated user data
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {void}
 */
export const requireAdminOrSuperAdmin = (req: Request, res: Response, next: NextFunction): void => {
    const adminLevel = req.user.adminLevel;
    
    if (adminLevel === 1 || adminLevel === 2) {
        next();
        return;
    } else {
        res.status(403).json({ 
            success: false,
            message: 'Access denied. Admin or Super Admin role required.' 
        });
        return;
    }
};
  

/**
 * @function requireSuperAdmin
 * @description Middleware to verify that the authenticated user has super admin (level 2) privileges.
 * Allows access to protected routes only for users with super admin privileges.
 * 
 * @param {Request} req - Express request object with authenticated user data
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {void}
 */
export const requireSuperAdmin = (req: Request, res: Response, next: NextFunction): void => {
    if (req.user.adminLevel === 2) {
        next();
        return;
    } else {
        res.status(403).json({ 
            success: false,
            message: 'Access denied. Super Admin role required.' 
        });
        return;
    }
};