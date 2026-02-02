import rateLimit from "express-rate-limit";
import { Request, Response } from "express";

// Simple in-memory store (will be replaced with Redis when available)
// For production, use a proper Redis store implementation
const createStore = () => {
  // If Redis is configured, we could use a Redis store here
  // For now, using default memory store
  return undefined;
};

// General API rate limiter
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  // Store will be configured when Redis is fully integrated
  store: createStore(),
      handler: (_req: Request, res: Response) => {
        res.status(429).json({
          error: "Too many requests",
          message: "Too many requests from this IP, please try again later.",
          retryAfter: 900, // 15 minutes in seconds
        });
      },
});

// Stricter rate limiter for authentication endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: "Too many authentication attempts, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  store: createStore(),
  skipSuccessfulRequests: true, // Don't count successful requests
  handler: (_req: Request, res: Response) => {
      res.status(429).json({
        error: "Too many authentication attempts",
        message: "Too many authentication attempts from this IP, please try again later.",
        retryAfter: 900, // 15 minutes in seconds
      });
    },
});

// Rate limiter for OTP endpoints (very strict)
export const otpLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 3, // Limit each IP to 3 OTP requests per minute
  message: "Too many OTP requests, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  store: createStore(),
  handler: (_req: Request, res: Response) => {
    res.status(429).json({
      error: "Too many OTP requests",
      message: "Too many OTP requests from this IP, please try again in a minute.",
      retryAfter: 60,
    });
  },
});
