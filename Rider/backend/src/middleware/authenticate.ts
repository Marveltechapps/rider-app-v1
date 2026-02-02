import type { Request, Response, NextFunction } from "express";

import { verifyToken } from "../utils/token.js";

export type AuthenticatedRequest = Request & {
  user?: {
    id: string;
    userId?: string;
    phoneNumber: string;
    name?: string;
    userType?: "customer" | "rider" | "admin";
    role?: "rider" | "admin" | "dispatcher" | "support";
  };
};

export const authenticate = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: "Authorization header missing" });
  }

  const token = authHeader.replace("Bearer ", "");

  try {
    const payload = verifyToken(token);
    req.user = {
      id: payload.sub,
      phoneNumber: payload.phoneNumber,
      name: payload.name
    };
    return next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

