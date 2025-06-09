import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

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