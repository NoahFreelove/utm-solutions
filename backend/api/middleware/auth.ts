import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { NextFunction, Request, Response } from "express";

dotenv.config();

export const verifyToken = (req: Request, res: Response, next: NextFunction) => {
    // only allow login and register routes without authentication
    if(req.path === '/api/auth/login' || req.path === '/api/auth/register'){
        return next();
    }
    console.log('here');
}
    