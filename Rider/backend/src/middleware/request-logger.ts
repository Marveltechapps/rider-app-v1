import type { Request, Response, NextFunction } from "express";
import { randomUUID } from "crypto";

// Extend Express Request to include request ID
declare global {
  namespace Express {
    interface Request {
      requestId?: string;
    }
  }
}

/**
 * Request logging middleware
 * Logs all incoming requests with request ID for tracing
 */
export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Generate unique request ID
  const requestId = randomUUID();
  req.requestId = requestId;

  // Log request start
  const startTime = Date.now();
  const logData = {
    requestId,
    method: req.method,
    path: req.path,
    query: req.query,
    headers: sanitizeHeaders(req.headers),
    timestamp: new Date().toISOString(),
  };

  console.log(`[Request] ${req.method} ${req.path}`, logData);

  // Log response when finished
  res.on("finish", () => {
    const duration = Date.now() - startTime;
    const responseLog = {
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      timestamp: new Date().toISOString(),
    };

    if (res.statusCode >= 400) {
      console.error(`[Response] ${req.method} ${req.path} ${res.statusCode}`, responseLog);
    } else {
      console.log(`[Response] ${req.method} ${req.path} ${res.statusCode}`, responseLog);
    }
  });

  next();
};

/**
 * Sanitize headers to remove sensitive information
 */
function sanitizeHeaders(headers: any): Record<string, string> {
  const sanitized: Record<string, string> = {};
  const sensitiveHeaders = ['authorization', 'cookie', 'x-api-key'];

  for (const [key, value] of Object.entries(headers)) {
    if (sensitiveHeaders.includes(key.toLowerCase())) {
      sanitized[key] = '[REDACTED]';
    } else {
      sanitized[key] = String(value);
    }
  }

  return sanitized;
}

