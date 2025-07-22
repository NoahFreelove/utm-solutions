import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { NextFunction, Request, Response } from "express";

dotenv.config();

/*
 * Middleware: Verify the JWT token before allowing access to protected routes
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
