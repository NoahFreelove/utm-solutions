import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { NextFunction, Request, Response } from "express";

dotenv.config();

export const verifyToken = (req: Request, res: Response, next: NextFunction) => {
    console.log('here');
}
    