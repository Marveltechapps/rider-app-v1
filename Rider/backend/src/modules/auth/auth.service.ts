import { randomInt } from "node:crypto";
import { env } from "../../config/env.js";
import { signToken } from "../../utils/token.js";
import { Rider } from "../../models/Rider.js";
import { Otp } from "../../models/Otp.js";

const generateOtpCode = () => randomInt(100000, 999999);

const sanitizePhoneNumber = (phoneNumber: string) => phoneNumber.replace(/[^\d+]/g, "");

const buildSmsUrl = (phoneNumber: string, code: number) => {
  if (!env.SMS_VENDOR_URL) {
    return null;
  }

  const base = env.SMS_VENDOR_URL.trim();
  const separator = base.includes("?") ? (base.endsWith("&") || base.endsWith("?") ? "" : "&") : "?";
  const message = `Your Selorg Rider verification code is ${code}. Do not share this OTP.`;

  return `${base}${separator}to=${encodeURIComponent(sanitizePhoneNumber(phoneNumber))}&message=${encodeURIComponent(
    message
  )}`;
};

const sendOtpSms = async (phoneNumber: string, code: number) => {
  const requestUrl = buildSmsUrl(phoneNumber, code);

  if (!requestUrl) {
    if (env.DEBUG_MODE) {
      console.warn("[OTP] SMS_VENDOR_URL not configured. OTP not sent via SMS.");
    }
    return;
  }

  try {
    const response = await fetch(requestUrl);

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      console.error("[OTP] Failed to send SMS", response.status, body);
    }
  } catch (error) {
    console.error("[OTP] Error sending SMS:", error);
  }
};

export const requestOtp = async (phoneNumber: string) => {
  const code = generateOtpCode();
  const expiresAt = new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000);

  await Otp.findOneAndUpdate(
    { phoneNumber },
    { code, expiresAt, attempts: 0 },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await sendOtpSms(phoneNumber, code);

  return {
    phoneNumber,
    code,
    expiresAt: expiresAt.toISOString(),
  };
};

export const verifyOtp = async (
  phoneNumber: string,
  code: string,
  userType?: string,
  deviceId?: string,
  deviceName?: string,
  ipAddress?: string,
  userAgent?: string
) => {
  const record = await Otp.findOne({ phoneNumber });

  if (!record) {
    throw new Error("OTP not requested or expired");
  }

  if (new Date() > record.expiresAt) {
    await Otp.deleteOne({ phoneNumber });
    throw new Error("OTP expired");
  }

  // For riders, check account lockout
  if (userType === "rider") {
    const rider = await Rider.findOne({ phoneNumber });
    if (rider) {
      // Check if account is locked
      if (rider.accountLockedUntil && new Date() < rider.accountLockedUntil) {
        const lockoutMinutes = Math.ceil(
          (rider.accountLockedUntil.getTime() - Date.now()) / 60000
        );
        throw new Error(
          `Account is locked due to too many failed attempts. Please try again in ${lockoutMinutes} minutes.`
        );
      }

      // Reset lockout if it has expired
      if (rider.accountLockedUntil && new Date() >= rider.accountLockedUntil) {
        rider.accountLockedUntil = undefined;
        rider.failedLoginAttempts = 0;
        await rider.save();
      }
    }
  }

  const normalizedCode = code.trim();

  if (record.code.toString() !== normalizedCode) {
    record.attempts += 1;
    await record.save();
    if (record.attempts >= 3) {
      await Otp.deleteOne({ phoneNumber });
      throw new Error("Too many failed attempts. Please request a new OTP.");
    }
    throw new Error("Invalid OTP code");
  }

  await Otp.deleteOne({ phoneNumber });

  // For riders, check if rider exists
  if (userType === "rider") {
    let rider = await Rider.findOne({ phoneNumber });
    
    if (!rider) {
      throw new Error("Rider not found. Please register first.");
    }

    // Reset failed login attempts on successful login
    rider.failedLoginAttempts = 0;
    rider.accountLockedUntil = undefined;
    await rider.save();

    // Create session
    const { createSession } = await import("./session.service.js");
    const session = await createSession(
      rider.riderId,
      deviceId || "unknown",
      deviceName || "Unknown Device",
      ipAddress || "unknown",
      userAgent || "unknown"
    );

    return {
      tokens: {
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
        expiresIn: 7 * 24 * 60 * 60, // 7 days in seconds
      },
      riderId: rider.riderId,
      phoneNumber: rider.phoneNumber,
      name: rider.name,
      status: rider.status,
      sessionId: session.sessionId,
      mfaRequired: rider.mfa?.enabled === true,
    };
  }

  throw new Error("Invalid user type");
};

export const refreshToken = async (refreshToken: string) => {
  try {
    const { verifyToken } = await import("../../utils/token.js");
    const payload = verifyToken(refreshToken);
    
    const rider = await Rider.findOne({ riderId: payload.sub });
    if (!rider) {
      throw new Error("Rider not found");
    }

    const newAccessToken = signToken({
      sub: rider.riderId,
      phoneNumber: rider.phoneNumber,
      name: rider.name,
    });

    return {
      accessToken: newAccessToken,
      refreshToken: refreshToken,
    };
  } catch (error) {
    throw new Error("Invalid refresh token");
  }
};

export const getProfile = async (phoneNumber: string) => {
  const rider = await Rider.findOne({ phoneNumber });
  if (!rider) {
    return null;
  }

  return {
    id: rider.riderId,
    phoneNumber: rider.phoneNumber,
    name: rider.name,
    email: rider.email,
    status: rider.status,
  };
};

