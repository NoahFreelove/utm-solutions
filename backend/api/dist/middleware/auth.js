import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
export const verifyToken = (req, res, next) => {
    // only allow login and register routes without authentication
    if (req.path === '/api/auth/login' || req.path === '/api/auth/register') {
        next();
        return;
    }
    const token = req.cookies.accessToken;
    if (!token) {
        res.status(401).json({
            success: false,
            message: 'Unauthorized',
        });
        return;
    }
    try {
        const user = jwt.verify(token, process.env.JWT_SECRET);
        req.user = user;
        next();
        return;
    }
    catch (error) {
        res.status(401).json({
            success: false,
            message: 'Unauthorized',
        });
        return;
    }
};
