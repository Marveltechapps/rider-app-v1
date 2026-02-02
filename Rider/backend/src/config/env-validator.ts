import { env } from "./env.js";

/**
 * Validate environment configuration and log warnings/errors
 */
export function validateEnvironment(): void {
  const warnings: string[] = [];
  const errors: string[] = [];

  // Validate API base URL format
  const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:5001";
  try {
    const url = new URL(apiBaseUrl);
    if (!['http:', 'https:'].includes(url.protocol)) {
      errors.push(`Invalid API_BASE_URL protocol: ${url.protocol}. Must be http:// or https://`);
    }
  } catch (error) {
    errors.push(`Invalid API_BASE_URL format: ${apiBaseUrl}`);
  }

  // Validate WebSocket URL derivation
  const wsUrl = apiBaseUrl
    .replace(/^https:/, "wss:")
    .replace(/^http:/, "ws:");
  
  try {
    const wsUrlObj = new URL(wsUrl);
    if (!['ws:', 'wss:'].includes(wsUrlObj.protocol)) {
      warnings.push(`WebSocket URL protocol may be invalid: ${wsUrlObj.protocol}`);
    }
  } catch (error) {
    warnings.push(`WebSocket URL derivation may be invalid: ${wsUrl}`);
  }

  // Validate PORT
  if (env.PORT < 1 || env.PORT > 65535) {
    errors.push(`Invalid PORT: ${env.PORT}. Must be between 1 and 65535`);
  }

  // Validate JWT_SECRET in production
  if (env.NODE_ENV === "production" && env.JWT_SECRET === "dev-insecure-secret-please-change") {
    errors.push("JWT_SECRET must be changed in production environment");
  }

  // Validate MongoDB URI
  if (!env.MONGO_URI || !env.MONGO_URI.startsWith("mongodb")) {
    errors.push("MONGO_URI must be a valid MongoDB connection string");
  }

  // Log warnings
  if (warnings.length > 0) {
    console.warn("[Env Validator] Warnings:", warnings);
  }

  // Log errors and exit if critical
  if (errors.length > 0) {
    console.error("[Env Validator] Errors:", errors);
    if (env.NODE_ENV === "production") {
      throw new Error(`Environment validation failed: ${errors.join(", ")}`);
    }
  }

  // Log successful validation
  if (warnings.length === 0 && errors.length === 0) {
    console.log("[Env Validator] ✅ Environment configuration validated successfully");
    console.log(`[Env Validator] API Base URL: ${apiBaseUrl}`);
    console.log(`[Env Validator] WebSocket URL: ${wsUrl}`);
    console.log(`[Env Validator] Port: ${env.PORT}`);
    console.log(`[Env Validator] Environment: ${env.NODE_ENV}`);
  }
}

