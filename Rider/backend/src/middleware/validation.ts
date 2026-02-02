import { Request, Response, NextFunction } from "express";
import { validationResult, ValidationChain } from "express-validator";
import mongoSanitize from "express-mongo-sanitize";

/**
 * Middleware to validate request data using express-validator
 */
export const validate = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Run all validations
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        error: "Validation failed",
        errors: errors.array(),
      });
      return;
    }

    next();
  };
};

/**
 * Middleware to sanitize MongoDB operator injection
 */
export const sanitizeMongo = mongoSanitize({
  replaceWith: "_",
  onSanitize: ({ key }) => {
    console.warn(`[Sanitize] Removed MongoDB operator from ${key} in request`);
  },
});

/**
 * Middleware to prevent HTTP Parameter Pollution
 */
export const preventHPP = (req: Request, _res: Response, next: NextFunction): void => {
  // Remove duplicate parameters, keeping only the first occurrence
  if (req.query) {
    const query: Record<string, string | string[]> = {};
    for (const [key, value] of Object.entries(req.query)) {
      if (Array.isArray(value)) {
        query[key] = value[0] as string; // Take first value
      } else if (typeof value === "string") {
        query[key] = value;
      }
    }
    req.query = query as any;
  }

  if (req.body && typeof req.body === "object") {
    const body: Record<string, any> = {};
    for (const [key, value] of Object.entries(req.body)) {
      if (Array.isArray(value)) {
        body[key] = value[0]; // Take first value
      } else {
        body[key] = value;
      }
    }
    req.body = body;
  }

  next();
};

