import mongoose, { Schema, Document } from "mongoose";

export type PayoutStatus = "pending" | "approved" | "processing" | "completed" | "rejected";
export type PayoutMethod = "bank_transfer" | "upi" | "wallet";

export interface IPayout extends Document {
  payoutNumber: string;
  riderId: string;
  riderPhoneNumber: string;
  amount: number;
  baseAmount: number;
  incentiveAmount: number;
  penaltyAmount: number;
  taxAmount: number;
  method: PayoutMethod;
  accountDetails: {
    accountNumber?: string;
    ifscCode?: string;
    upiId?: string;
    walletId?: string;
    bankName?: string;
    accountHolderName?: string;
  };
  status: PayoutStatus;
  requestedAt: Date;
  approvedAt?: Date;
  approvedBy?: string;
  processedAt?: Date;
  completedAt?: Date;
  rejectedAt?: Date;
  rejectedBy?: string;
  rejectionReason?: string;
  orderIds: string[];
  periodStart: Date;
  periodEnd: Date;
  transactionId?: string;
  transactionReference?: string;
  notes: string[];
  createdAt: Date;
  updatedAt: Date;
}

const PayoutSchema = new Schema<IPayout>(
  {
    payoutNumber: { type: String, required: true, unique: true, index: true },
    riderId: { type: String, required: true, index: true },
    riderPhoneNumber: { type: String, required: true },
    amount: { type: Number, required: true },
    baseAmount: { type: Number, required: true },
    incentiveAmount: { type: Number, default: 0 },
    penaltyAmount: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    method: {
      type: String,
      enum: ["bank_transfer", "upi", "wallet"],
      required: true,
    },
    accountDetails: {
      accountNumber: { type: String },
      ifscCode: { type: String },
      upiId: { type: String },
      walletId: { type: String },
      bankName: { type: String },
      accountHolderName: { type: String },
    },
    status: {
      type: String,
      enum: ["pending", "approved", "processing", "completed", "rejected"],
      default: "pending",
    },
    requestedAt: { type: Date, default: Date.now },
    approvedAt: { type: Date },
    approvedBy: { type: String },
    processedAt: { type: Date },
    completedAt: { type: Date },
    rejectedAt: { type: Date },
    rejectedBy: { type: String },
    rejectionReason: { type: String },
    orderIds: [{ type: String }],
    periodStart: { type: Date, required: true },
    periodEnd: { type: Date, required: true },
    transactionId: { type: String },
    transactionReference: { type: String },
    notes: [{ type: String }],
  },
  {
    timestamps: true,
  }
);

PayoutSchema.index({ payoutNumber: 1 });
PayoutSchema.index({ riderId: 1 });
PayoutSchema.index({ status: 1 });
PayoutSchema.index({ requestedAt: -1 });
PayoutSchema.index({ periodStart: 1, periodEnd: 1 });

export const Payout = mongoose.model<IPayout>("Payout", PayoutSchema);

