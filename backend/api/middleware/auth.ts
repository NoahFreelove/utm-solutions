/**
 * @file auth.ts
 * @description Authentication middleware for JWT token verification.
 * This middleware protects routes by validating JWT tokens from cookies
 * and attaching the authenticated user data to the request object.
 */

import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { NextFunction, Request, Response } from "express";

dotenv.config();

/**
 * @function verifyToken
 * @description Middleware to verify JWT token for protected routes. Checks for a valid
 * access token in cookies and attaches the decoded user data to the request object.
 * Allows unauthenticated access only to specific public routes like login and register.
 * 
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {void}
 */
export const verifyToken = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  // only allow login and register routes without authentication
  if (
    req.path === "/api/auth/login" ||
    req.path === "/api/auth/register" ||
    req.path === "/" ||
    req.path === "/api/auth/verify" ||
    req.path === "/api/auth/resend_verification_code" ||
    req.path === "/api/project/interests" ||
    req.path === "/api/project/attributes"
  ) {
    next();
    return;
  }

  const token = req.cookies.accessToken;
  if (!token) {
    res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
    return;
  }

  try {
    const user = jwt.verify(token, process.env.JWT_SECRET!);
    // set request to have user property that points to the users id
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
  }
};
