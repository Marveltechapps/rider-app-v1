import { config } from "dotenv";
import { z } from "zod";

config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(5001),
  JWT_SECRET: z
    .string()
    .min(16, "JWT_SECRET must be at least 16 characters long")
    .default("dev-insecure-secret-please-change"),
  OTP_EXPIRY_MINUTES: z.coerce.number().min(1).default(5),
  MONGO_URI: z
    .string()
    .url()
    .default("mongodb+srv://marveltech32_db_user:d8gzgC2jyBLaSFA9@cluster0.hptceac.mongodb.net/rider-app?retryWrites=true&w=majority&appName=Cluster0"),
  DEBUG_MODE: z.coerce.number().optional().default(0),
  VIN_API_KEY: z.string().optional(),
  VIN_API_OWNER: z.string().optional(),
  VIN_BASE_URL: z.string().optional(),
  VIN_ORDER_URL: z.string().optional(),
  VIN_CACHE_FLAG: z.coerce.number().optional().default(0),
  SMS_VENDOR_URL: z.string().optional(),
  ALLOWED_ORIGINS: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

export const env: Env = envSchema.parse(process.env);

