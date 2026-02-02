import speakeasy from "speakeasy";
import QRCode from "qrcode";
import { Rider } from "../../models/Rider.js";

export interface MFASecret {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

export interface MFASetup {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

/**
 * Generate MFA secret for a rider
 */
export const generateMFASecret = async (riderId: string): Promise<MFASetup> => {
  const rider = await Rider.findOne({ riderId });
  if (!rider) {
    throw new Error("Rider not found");
  }

  // Generate secret
  const secret = speakeasy.generateSecret({
    name: `Rider App (${rider.phoneNumber})`,
    issuer: "Rider App",
    length: 32,
  });

  // Generate QR code
  const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url || "");

  // Generate backup codes (10 codes)
  const backupCodes = Array.from({ length: 10 }, () =>
    Math.random().toString(36).substring(2, 10).toUpperCase()
  );

  // Store secret temporarily (encrypted) - in production, use proper encryption
  // For now, we'll store it in the rider document
  if (!rider.mfa) {
    rider.mfa = {
      enabled: false,
      secret: secret.base32 || "",
      backupCodes: backupCodes.map((code) => ({
        code,
        used: false,
      })),
    };
  } else {
    rider.mfa.secret = secret.base32 || "";
    rider.mfa.backupCodes = backupCodes.map((code) => ({
      code,
      used: false,
    }));
  }

  await rider.save();

  return {
    secret: secret.base32 || "",
    qrCodeUrl,
    backupCodes,
  };
};

/**
 * Verify TOTP token
 */
export const verifyTOTP = async (riderId: string, token: string): Promise<boolean> => {
  const rider = await Rider.findOne({ riderId });
  if (!rider || !rider.mfa || !rider.mfa.enabled || !rider.mfa.secret) {
    throw new Error("MFA not enabled for this rider");
  }

  const verified = speakeasy.totp.verify({
    secret: rider.mfa.secret,
    encoding: "base32",
    token,
    window: 2, // Allow 2 time steps (60 seconds) of tolerance
  });

  return verified;
};

/**
 * Verify backup code
 */
export const verifyBackupCode = async (riderId: string, code: string): Promise<boolean> => {
  const rider = await Rider.findOne({ riderId });
  if (!rider || !rider.mfa || !rider.mfa.enabled || !rider.mfa.backupCodes) {
    throw new Error("MFA not enabled for this rider");
  }

  const backupCode = rider.mfa.backupCodes.find(
    (bc) => bc.code === code.toUpperCase() && !bc.used
  );

  if (!backupCode) {
    return false;
  }

  // Mark backup code as used
  backupCode.used = true;
  await rider.save();

  return true;
};

/**
 * Enable MFA for a rider (after verification)
 */
export const enableMFA = async (riderId: string, token: string): Promise<void> => {
  const isValid = await verifyTOTP(riderId, token);
  if (!isValid) {
    throw new Error("Invalid TOTP token");
  }

  const rider = await Rider.findOne({ riderId });
  if (!rider || !rider.mfa) {
    throw new Error("MFA not set up");
  }

  rider.mfa.enabled = true;
  await rider.save();
};

/**
 * Disable MFA for a rider
 */
export const disableMFA = async (riderId: string, token: string): Promise<void> => {
  const rider = await Rider.findOne({ riderId });
  if (!rider || !rider.mfa || !rider.mfa.enabled) {
    throw new Error("MFA not enabled");
  }

  // Verify token before disabling
  const isValid = await verifyTOTP(riderId, token);
  if (!isValid) {
    throw new Error("Invalid TOTP token");
  }

  rider.mfa.enabled = false;
  rider.mfa.secret = "";
  rider.mfa.backupCodes = [];
  await rider.save();
};

/**
 * Check if MFA is enabled for a rider
 */
export const isMFAEnabled = async (riderId: string): Promise<boolean> => {
  const rider = await Rider.findOne({ riderId });
  return rider?.mfa?.enabled === true;
};

