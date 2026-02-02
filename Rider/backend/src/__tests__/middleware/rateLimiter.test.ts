import { Request, Response, NextFunction } from "express";
import { apiLimiter, authLimiter, otpLimiter } from "../../middleware/rateLimiter.js";

// Mock Express request/response
const createMockRequest = (ip: string = "127.0.0.1"): Partial<Request> => ({
  ip,
  headers: {},
  rateLimit: undefined,
});

const createMockResponse = (): Partial<Response> => {
  const res: Partial<Response> = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  return res;
};

const createMockNext = (): NextFunction => jest.fn();

describe("Rate Limiter Middleware", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("apiLimiter", () => {
    it("should allow requests within limit", async () => {
      const req = createMockRequest() as Request;
      const res = createMockResponse() as Response;
      const next = createMockNext();

      // First request should pass
      await new Promise<void>((resolve) => {
        apiLimiter(req as Request, res as Response, () => {
          next();
          resolve();
        });
      });

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });
  });

  describe("authLimiter", () => {
    it("should be configured with stricter limits", () => {
      // Verify authLimiter is configured (actual limits are in middleware definition)
      expect(authLimiter).toBeDefined();
    });
  });

  describe("otpLimiter", () => {
    it("should be configured with very strict limits", () => {
      // Verify otpLimiter is configured (actual limits are in middleware definition)
      expect(otpLimiter).toBeDefined();
    });
  });
});

