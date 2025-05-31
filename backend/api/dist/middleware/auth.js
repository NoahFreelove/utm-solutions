import dotenv from "dotenv";
dotenv.config();
export const verifyToken = (req, res, next) => {
    if (req.path === '/api/auth/login' || req.path === '/api/auth/register') {
        next();
    }
    console.log('here');
};
