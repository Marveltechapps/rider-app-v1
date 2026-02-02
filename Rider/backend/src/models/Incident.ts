import mongoose, { Schema, Document } from "mongoose";

export interface IIncident extends Document {
  incidentNumber: string;
  riderId: string;
  riderPhoneNumber: string;
  type: "accident" | "customer_issue" | "vehicle_breakdown" | "safety_concern" | "other";
  description: string;
  location?: {
    lat: number;
    lng: number;
    address?: string;
  };
  photos?: string[];
  status: "pending" | "acknowledged" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "urgent";
  reportedAt: Date;
  acknowledgedAt?: Date;
  resolvedAt?: Date;
  resolution?: string;
  acknowledgedBy?: string;
  resolvedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const IncidentSchema = new Schema<IIncident>(
  {
    incidentNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    riderId: {
      type: String,
      required: true,
      index: true,
    },
    riderPhoneNumber: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["accident", "customer_issue", "vehicle_breakdown", "safety_concern", "other"],
      required: true,
    },
    description: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    location: {
      lat: { type: Number },
      lng: { type: Number },
      address: { type: String },
    },
    photos: [String],
    status: {
      type: String,
      enum: ["pending", "acknowledged", "resolved", "closed"],
      default: "pending",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    reportedAt: {
      type: Date,
      default: Date.now,
    },
    acknowledgedAt: Date,
    resolvedAt: Date,
    resolution: String,
    acknowledgedBy: String,
    resolvedBy: String,
  },
  {
    timestamps: true,
  }
);

IncidentSchema.index({ riderId: 1, status: 1 });
IncidentSchema.index({ status: 1, priority: 1 });
IncidentSchema.index({ reportedAt: -1 });

export const Incident = mongoose.model<IIncident>("Incident", IncidentSchema);

