import { z } from "zod";

export const requestOtpSchema = z.object({
  phoneNumber: z
    .string()
    .min(10)
    .max(15)
    .regex(/^\+?[0-9]+$/, "phoneNumber must contain digits only"),
  userType: z.enum(["rider"]).optional().default("rider"),
});

export const verifyOtpSchema = z.object({
  phoneNumber: requestOtpSchema.shape.phoneNumber,
  code: z
    .string()
    .length(6)
    .regex(/^[0-9]+$/, "code must be numeric"),
  sessionId: z.string().optional(),
  userType: z.enum(["rider"]).optional().default("rider"),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

