import mongoose, { Schema, Document } from "mongoose";

export interface IFulfillmentTask extends Document {
  orderId: string;
  type: "pickup" | "pack" | "handoff" | "delivery";
  priority: "high" | "medium" | "low";
  status: "pending" | "in_progress" | "blocked" | "complete";
  etaMinutes: number;
  customerName: string;
  addressSummary: string;
  warehouseCode: string;
  assignedRiderId?: string;
  notes?: string;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const FulfillmentTaskSchema = new Schema<IFulfillmentTask>(
  {
    orderId: {
      type: String,
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["pickup", "pack", "handoff", "delivery"],
      required: true,
    },
    priority: {
      type: String,
      enum: ["high", "medium", "low"],
      default: "medium",
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "in_progress", "blocked", "complete"],
      default: "pending",
      index: true,
    },
    etaMinutes: {
      type: Number,
      required: true,
      min: 0,
    },
    customerName: {
      type: String,
      required: true,
    },
    addressSummary: {
      type: String,
      required: true,
    },
    warehouseCode: {
      type: String,
      required: true,
      index: true,
    },
    assignedRiderId: {
      type: String,
      index: true,
    },
    notes: String,
    startedAt: Date,
    completedAt: Date,
  },
  {
    timestamps: true,
  }
);

FulfillmentTaskSchema.index({ warehouseCode: 1, status: 1 });
FulfillmentTaskSchema.index({ assignedRiderId: 1, status: 1 });

export const FulfillmentTask = mongoose.model<IFulfillmentTask>("FulfillmentTask", FulfillmentTaskSchema);

