import mongoose, { Schema, Document } from "mongoose";

export interface IRider extends Document {
  riderId: string;
  name: string;
  phoneNumber: string;
  email?: string;
  profilePicture?: string;
  documents: {
    aadhar?: {
      number: string;
      verified: boolean;
      documentUrl?: string;
    };
    drivingLicense?: {
      number: string;
      verified: boolean;
      documentUrl?: string;
      expiryDate?: Date;
    };
    vehicleRC?: {
      number: string;
      verified: boolean;
      documentUrl?: string;
    };
  };
  vehicle: {
    type: "bike" | "scooter" | "bicycle";
    registrationNumber?: string;
    model?: string;
  };
  status: "pending" | "approved" | "active" | "inactive" | "suspended";
  currentShift?: {
    shiftId: string;
    startedAt: Date;
    warehouseCode: string;
  };
  currentLocation?: {
    lat: number;
    lng: number;
    updatedAt: Date;
  };
  availability: "available" | "busy" | "offline";
  stats: {
    totalDeliveries: number;
    completedDeliveries: number;
    cancelledDeliveries: number;
    averageRating: number;
    totalRatings: number;
  };
  earnings: {
    totalEarned: number;
    pendingAmount: number;
    lastPayoutAt?: Date;
  };
  bankDetails?: {
    accountNumber: string;
    ifscCode: string;
    accountHolderName: string;
  };
  mfa?: {
    enabled: boolean;
    secret: string;
    backupCodes: Array<{
      code: string;
      used: boolean;
    }>;
  };
  role?: "rider" | "admin" | "dispatcher" | "support";
  failedLoginAttempts?: number;
  accountLockedUntil?: Date;
  trustedDevices?: Array<{
    deviceId: string;
    deviceName: string;
    lastUsed: Date;
  }>;
  sessions?: Array<{
    sessionId: string;
    deviceId: string;
    deviceName: string;
    ipAddress: string;
    userAgent: string;
    createdAt: Date;
    lastActivity: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const RiderSchema = new Schema<IRider>(
  {
    riderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    phoneNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: String,
    profilePicture: String,
    documents: {
      aadhar: {
        number: String,
        verified: { type: Boolean, default: false },
        documentUrl: String,
      },
      drivingLicense: {
        number: String,
        verified: { type: Boolean, default: false },
        documentUrl: String,
        expiryDate: Date,
      },
      vehicleRC: {
        number: String,
        verified: { type: Boolean, default: false },
        documentUrl: String,
      },
    },
    vehicle: {
      type: {
        type: String,
        enum: ["bike", "scooter", "bicycle"],
        required: true,
      },
      registrationNumber: String,
      model: String,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "active", "inactive", "suspended"],
      default: "pending",
      index: true,
    },
    currentShift: {
      shiftId: String,
      startedAt: Date,
      warehouseCode: String,
    },
    currentLocation: {
      lat: Number,
      lng: Number,
      updatedAt: Date,
    },
    availability: {
      type: String,
      enum: ["available", "busy", "offline"],
      default: "offline",
      index: true,
    },
    stats: {
      totalDeliveries: { type: Number, default: 0 },
      completedDeliveries: { type: Number, default: 0 },
      cancelledDeliveries: { type: Number, default: 0 },
      averageRating: { type: Number, default: 0 },
      totalRatings: { type: Number, default: 0 },
    },
    earnings: {
      totalEarned: { type: Number, default: 0 },
      pendingAmount: { type: Number, default: 0 },
      lastPayoutAt: Date,
    },
    bankDetails: {
      accountNumber: String,
      ifscCode: String,
      accountHolderName: String,
    },
    mfa: {
      enabled: { type: Boolean, default: false },
      secret: String,
      backupCodes: [
        {
          code: String,
          used: { type: Boolean, default: false },
        },
      ],
    },
    role: {
      type: String,
      enum: ["rider", "admin", "dispatcher", "support"],
      default: "rider",
      index: true,
    },
    failedLoginAttempts: { type: Number, default: 0 },
    accountLockedUntil: Date,
    trustedDevices: [
      {
        deviceId: String,
        deviceName: String,
        lastUsed: Date,
      },
    ],
    sessions: [
      {
        sessionId: String,
        deviceId: String,
        deviceName: String,
        ipAddress: String,
        userAgent: String,
        createdAt: Date,
        lastActivity: Date,
      },
    ],
  },
  {
    timestamps: true,
  }
);

RiderSchema.index({ currentLocation: "2dsphere" });
RiderSchema.index({ availability: 1, status: 1 });

export const Rider = mongoose.model<IRider>("Rider", RiderSchema);

