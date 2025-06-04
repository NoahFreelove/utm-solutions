import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
/*
* Middleware: Verify the JWT token before allowing access to protected routes
*/
export const verifyToken = (req, res, next) => {
    // only allow login and register routes without authentication
    if (req.path === '/api/auth/login' || req.path === '/api/auth/register' || req.path === "/") {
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
        // set request to have user property that points to the users id
        req.user = user;
        next();
    }
    catch (error) {
        res.status(401).json({
            success: false,
            message: 'Unauthorized',
        });
    }
};
