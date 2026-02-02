import mongoose, { Schema, Document } from "mongoose";

export interface IPayment extends Document {
  transactionId: string;
  orderId: string;
  riderId?: string;
  amount: number;
  currency: string;
  paymentMethod: "stripe" | "razorpay" | "paypal" | "upi" | "cod" | "card" | "wallet";
  status: "pending" | "processing" | "completed" | "failed" | "refunded" | "canceled";
  gateway: string;
  gatewayTransactionId?: string;
  metadata?: Record<string, unknown>;
  refundedAmount?: number;
  refundedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    transactionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    orderId: {
      type: String,
      required: true,
      index: true,
    },
    riderId: {
      type: String,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "INR",
    },
    paymentMethod: {
      type: String,
      enum: ["stripe", "razorpay", "paypal", "upi", "cod", "card", "wallet"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed", "refunded", "canceled"],
      default: "pending",
      index: true,
    },
    gateway: {
      type: String,
      required: true,
    },
    gatewayTransactionId: {
      type: String,
      index: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
    refundedAmount: {
      type: Number,
    },
    refundedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

PaymentSchema.index({ orderId: 1, status: 1 });
PaymentSchema.index({ riderId: 1, status: 1 });
PaymentSchema.index({ createdAt: -1 });

export const Payment = mongoose.model<IPayment>("Payment", PaymentSchema);

