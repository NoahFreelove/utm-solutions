/*
 * Middleware: Verify the JWT token and insure that the user is an admin or super admin
 * before allowing access to protected routes
 */
export const requireAdminOrSuperAdmin = (req, res, next) => {
    const adminLevel = req.user.adminLevel;
    if (adminLevel === 1 || adminLevel === 2) {
        next();
        return;
    }
    else {
        res.status(403).json({
            success: false,
            message: 'Access denied. Admin or Super Admin role required.'
        });
        return;
    }
};
/*
 * Middleware: Verify the JWT token and insure that the user is a super admin
 * before allowing access to protected routes
 */
export const requireSuperAdmin = (req, res, next) => {
    if (req.user.adminLevel === 2) {
        next();
        return;
    }
    else {
        res.status(403).json({
            success: false,
            message: 'Access denied. Super Admin role required.'
        });
        return;
    }
};
