import { Rider } from "../../models/Rider.js";
import { signToken } from "../../utils/token.js";
import { v4 as uuidv4 } from "uuid";

export interface SessionInfo {
  sessionId: string;
  deviceId: string;
  deviceName: string;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
  lastActivity: Date;
}

const MAX_CONCURRENT_SESSIONS = 5;
const SESSION_TIMEOUT_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * Create a new session for a rider
 */
export const createSession = async (
  riderId: string,
  deviceId: string,
  deviceName: string,
  ipAddress: string,
  userAgent: string
): Promise<{ sessionId: string; accessToken: string; refreshToken: string }> => {
  const rider = await Rider.findOne({ riderId });
  if (!rider) {
    throw new Error("Rider not found");
  }

  const sessionId = uuidv4();
  const now = new Date();

  // Initialize sessions array if it doesn't exist
  if (!rider.sessions) {
    rider.sessions = [];
  }

  // Remove expired sessions
  rider.sessions = rider.sessions.filter(
    (session) => now.getTime() - session.lastActivity.getTime() < SESSION_TIMEOUT_MS
  );

  // Enforce max concurrent sessions
  if (rider.sessions.length >= MAX_CONCURRENT_SESSIONS) {
    // Remove oldest session
    rider.sessions.sort((a, b) => a.lastActivity.getTime() - b.lastActivity.getTime());
    rider.sessions.shift();
  }

  // Create new session
  const newSession: SessionInfo = {
    sessionId,
    deviceId,
    deviceName,
    ipAddress,
    userAgent,
    createdAt: now,
    lastActivity: now,
  };

  rider.sessions.push(newSession);
  await rider.save();

  // Generate tokens
  const accessToken = signToken({
    sub: rider.riderId,
    phoneNumber: rider.phoneNumber,
    name: rider.name,
    sessionId,
  });

  const refreshToken = signToken(
    {
      sub: rider.riderId,
      phoneNumber: rider.phoneNumber,
      sessionId,
    },
    "30d"
  );

  return {
    sessionId,
    accessToken,
    refreshToken,
  };
};

/**
 * Update session activity
 */
export const updateSessionActivity = async (
  riderId: string,
  sessionId: string
): Promise<void> => {
  const rider = await Rider.findOne({ riderId });
  if (!rider || !rider.sessions) {
    return;
  }

  const session = rider.sessions.find((s) => s.sessionId === sessionId);
  if (session) {
    session.lastActivity = new Date();
    await rider.save();
  }
};

/**
 * Revoke a session
 */
export const revokeSession = async (riderId: string, sessionId: string): Promise<void> => {
  const rider = await Rider.findOne({ riderId });
  if (!rider || !rider.sessions) {
    return;
  }

  rider.sessions = rider.sessions.filter((s) => s.sessionId !== sessionId);
  await rider.save();
};

/**
 * Revoke all sessions for a rider
 */
export const revokeAllSessions = async (riderId: string): Promise<void> => {
  const rider = await Rider.findOne({ riderId });
  if (!rider) {
    return;
  }

  rider.sessions = [];
  await rider.save();
};

/**
 * Get all active sessions for a rider
 */
export const getActiveSessions = async (riderId: string): Promise<SessionInfo[]> => {
  const rider = await Rider.findOne({ riderId });
  if (!rider || !rider.sessions) {
    return [];
  }

  const now = new Date();
  return rider.sessions.filter(
    (session) => now.getTime() - session.lastActivity.getTime() < SESSION_TIMEOUT_MS
  );
};

/**
 * Rotate session token (for security)
 */
export const rotateSessionToken = async (
  riderId: string,
  oldSessionId: string
): Promise<{ sessionId: string; accessToken: string }> => {
  const rider = await Rider.findOne({ riderId });
  if (!rider || !rider.sessions) {
    throw new Error("Session not found");
  }

  const session = rider.sessions.find((s) => s.sessionId === oldSessionId);
  if (!session) {
    throw new Error("Session not found");
  }

  // Generate new session ID
  const newSessionId = uuidv4();
  session.sessionId = newSessionId;
  session.lastActivity = new Date();

  await rider.save();

  // Generate new access token
  const accessToken = signToken({
    sub: rider.riderId,
    phoneNumber: rider.phoneNumber,
    name: rider.name,
    sessionId: newSessionId,
  });

  return {
    sessionId: newSessionId,
    accessToken,
  };
};

