import { Request, Response, NextFunction } from 'express';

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