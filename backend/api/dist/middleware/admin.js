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
