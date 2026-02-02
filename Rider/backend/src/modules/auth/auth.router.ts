import { Router } from "express";
import { z } from "zod";
import { authenticate, type AuthenticatedRequest } from "../../middleware/authenticate.js";
import { authLimiter, otpLimiter } from "../../middleware/rateLimiter.js";
import { requestOtp, verifyOtp, refreshToken, getProfile } from "./auth.service.js";
import { requestOtpSchema, verifyOtpSchema, refreshTokenSchema } from "./auth.schema.js";
import { createRider } from "../delivery/rider.service.js";
import {
  generateMFASecret,
  verifyTOTP,
  verifyBackupCode,
  enableMFA,
  disableMFA,
  isMFAEnabled,
} from "./mfa.service.js";

export const authRouter = Router();

// Apply strict rate limiting to OTP endpoints
authRouter.post("/send-otp", otpLimiter, async (req, res) => {
  const parseResult = requestOtpSchema.safeParse(req.body);

  if (!parseResult.success) {
    res.status(400).json({ error: parseResult.error.flatten() });
    return;
  }

  const { phoneNumber } = parseResult.data;
  const placeholderName = `Rider ${phoneNumber.slice(-4)}`;

  await createRider({
    name: placeholderName,
    phoneNumber,
    vehicleType: "bike",
  });

  const otpResult = await requestOtp(phoneNumber);

  res.json({
    success: true,
    message: "OTP sent successfully",
    sessionId: otpResult.expiresAt, // Using expiresAt as sessionId for simplicity
    expiresAt: otpResult.expiresAt,
    // Expose code in development only
    code: process.env.NODE_ENV === "production" ? undefined : otpResult.code
  });
});

authRouter.post("/verify-otp", authLimiter, async (req, res) => {
  const parseResult = verifyOtpSchema.safeParse(req.body);

  if (!parseResult.success) {
    res.status(400).json({ error: parseResult.error.flatten() });
    return;
  }

  try {
    const { phoneNumber, code, userType } = parseResult.data;
    const deviceId = req.headers["x-device-id"] as string;
    const deviceName = req.headers["x-device-name"] as string;
    const ipAddress = (req.ip || req.socket.remoteAddress || "unknown") as string;
    const userAgent = req.headers["user-agent"] || "unknown";
    
    const result = await verifyOtp(phoneNumber, code, userType, deviceId, deviceName, ipAddress, userAgent);

    res.json({
      success: true,
      message: "Authentication successful",
      ...result
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(400).json({ error: "OTP verification failed" });
    }
  }
});

authRouter.post("/refresh-token", authLimiter, async (req, res) => {
  const parseResult = refreshTokenSchema.safeParse(req.body);

  if (!parseResult.success) {
    res.status(400).json({ error: parseResult.error.flatten() });
    return;
  }

  try {
    const { refreshToken: token } = parseResult.data;
    const result = await refreshToken(token);

    res.json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(401).json({ error: error.message });
    } else {
      res.status(401).json({ error: "Failed to refresh token" });
    }
  }
});

authRouter.post("/logout", authenticate, async (_req: AuthenticatedRequest, res) => {
  // In a stateless JWT system, logout is handled client-side by removing the token
  // But we can add token blacklisting here if needed
  res.json({ success: true, message: "Logged out successfully" });
});

authRouter.get("/me", authenticate, async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const profile = await getProfile(req.user.phoneNumber);

  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  res.json({ profile });
});

// MFA endpoints
const mfaSetupSchema = z.object({
  riderId: z.string(),
});

const mfaVerifySchema = z.object({
  riderId: z.string(),
  token: z.string().length(6),
});

const mfaEnableSchema = z.object({
  riderId: z.string(),
  token: z.string().length(6),
});

const mfaDisableSchema = z.object({
  riderId: z.string(),
  token: z.string().length(6),
});

const mfaBackupCodeSchema = z.object({
  riderId: z.string(),
  code: z.string().min(8).max(10),
});

// Generate MFA secret and QR code
authRouter.post("/mfa/setup", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

        const parseResult = mfaSetupSchema.safeParse({ riderId: req.user.id });
        if (!parseResult.success) {
          res.status(400).json({ error: parseResult.error.flatten() });
          return;
        }

        const { riderId } = parseResult.data;
        const mfaSetup = await generateMFASecret(riderId);

        res.json({
          success: true,
          ...mfaSetup,
        });
      } catch (error) {
        if (error instanceof Error) {
          res.status(400).json({ error: error.message });
        } else {
          res.status(400).json({ error: "Failed to setup MFA" });
        }
      }
    });

// Verify TOTP token (before enabling)
authRouter.post("/mfa/verify", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const parseResult = mfaVerifySchema.safeParse({ ...req.body, riderId: req.user.id });
    if (!parseResult.success) {
      res.status(400).json({ error: parseResult.error.flatten() });
      return;
    }

    const { riderId, token } = parseResult.data;
    const isValid = await verifyTOTP(riderId, token);

    if (!isValid) {
      res.status(400).json({ error: "Invalid TOTP token" });
      return;
    }

    res.json({ success: true, message: "TOTP token verified" });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(400).json({ error: "Failed to verify TOTP" });
    }
  }
});

// Enable MFA
authRouter.post("/mfa/enable", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const parseResult = mfaEnableSchema.safeParse({ ...req.body, riderId: req.user.id });
    if (!parseResult.success) {
      res.status(400).json({ error: parseResult.error.flatten() });
      return;
    }

    const { riderId, token } = parseResult.data;
    await enableMFA(riderId, token);

    res.json({ success: true, message: "MFA enabled successfully" });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(400).json({ error: "Failed to enable MFA" });
    }
  }
});

// Disable MFA
authRouter.post("/mfa/disable", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const parseResult = mfaDisableSchema.safeParse({ ...req.body, riderId: req.user.id });
    if (!parseResult.success) {
      res.status(400).json({ error: parseResult.error.flatten() });
      return;
    }

    const { riderId, token } = parseResult.data;
    await disableMFA(riderId, token);

    res.json({ success: true, message: "MFA disabled successfully" });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(400).json({ error: "Failed to disable MFA" });
    }
  }
});

// Check if MFA is enabled
authRouter.get("/mfa/status", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const enabled = await isMFAEnabled(req.user.id);
    res.json({ enabled });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(400).json({ error: "Failed to check MFA status" });
    }
  }
});

// Verify backup code
authRouter.post("/mfa/verify-backup", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const parseResult = mfaBackupCodeSchema.safeParse({ ...req.body, riderId: req.user.id });
    if (!parseResult.success) {
      res.status(400).json({ error: parseResult.error.flatten() });
      return;
    }

    const { riderId, code } = parseResult.data;
    const isValid = await verifyBackupCode(riderId, code);

    if (!isValid) {
      res.status(400).json({ error: "Invalid backup code" });
      return;
    }

    res.json({ success: true, message: "Backup code verified" });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(400).json({ error: "Failed to verify backup code" });
    }
  }
});

