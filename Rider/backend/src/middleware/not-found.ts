import type { Request, Response, NextFunction } from "express";

export const notFoundHandler = (
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.warn(`[404] Route not found: ${req.method} ${req.path}`, {
    query: req.query,
    timestamp: new Date().toISOString(),
  });
  
  res.status(404).json({
    error: "Route not found",
    code: "ROUTE_NOT_FOUND",
    path: req.path,
    method: req.method,
  });
};

