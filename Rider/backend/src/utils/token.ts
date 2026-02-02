import jwt from "jsonwebtoken";

import { env } from "../config/env.js";

type JwtPayload = {
  sub: string;
  phoneNumber: string;
  name?: string;
  sessionId?: string;
  role?: "rider" | "admin" | "dispatcher" | "support";
};

const jwtSecret: jwt.Secret = env.JWT_SECRET;

export const signToken = (
  payload: JwtPayload,
  expiresIn: jwt.SignOptions["expiresIn"] = "7d"
) => {
  return jwt.sign(payload, jwtSecret, { expiresIn });
};

export const verifyToken = (token: string): JwtPayload =>
  jwt.verify(token, jwtSecret) as JwtPayload;

