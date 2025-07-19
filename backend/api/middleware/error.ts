/**
 * @file error.ts
 * @description Global error handling middleware for the Express application.
 * Provides centralized error processing with special handling for validation errors
 * from Zod and fallback handling for unexpected server errors.
 */

import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

/**
 * @function errorHandler
 * @description Express middleware for centralized error handling. Provides special handling
 * for Zod validation errors with detailed field-specific error messages. Falls back to
 * generic 500 error handling for unexpected errors with server-side logging.
 * 
 * @param {any} err - The error object passed from previous middleware or route handlers
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {void}
 */
export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (err instanceof ZodError) {
    const errors = err.issues.map((issue) => {
      if (issue.code === "unrecognized_keys") {
        return {
          field: "body",
          message: `Unrecognized key(s) in object: '${issue.keys.join(
            ", ",
          )}'`,
        };
      }
      return {
        field: issue.path.join(".") || "body",
        message: issue.message,
      };
    });
    res.status(400).json({ message: "Validation failed", errors });
    return;
  }

  // Pass other errors along if they have a specific handler
  if (res.headersSent) {
    next(err);
    return;
  }
  
  console.error(err);
  res.status(500).json({ message: "An unexpected error occurred." });
}; 