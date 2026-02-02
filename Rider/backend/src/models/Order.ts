import mongoose, { Schema, Document } from "mongoose";

export interface IOrder extends Document {
  orderNumber: string;
  customerPhoneNumber: string;
  warehouseCode: string;
  items: Array<{
    skuId: string;
    productName: string;
    quantity: number;
    unit: string;
    pricePerUnit: number;
    totalPrice: number;
  }>;
  delivery: {
    address: {
      addressLine1: string;
      addressLine2?: string;
      city: string;
      state: string;
      pincode: string;
      landmark?: string;
      coordinates?: {
        lat: number;
        lng: number;
      };
    };
    slot: "asap" | "scheduled";
    scheduledTime?: Date;
    instructions?: string;
  };
  payment: {
    method: "cod" | "card" | "upi" | "wallet";
    status: "pending" | "completed" | "failed" | "refunded";
    transactionId?: string;
    amount: number;
  };
  pricing: {
    subtotal: number;
    deliveryFee: number;
    discount: number;
    tax: number;
    total: number;
  };
  status:
    | "placed"
    | "confirmed"
    | "assigned"
    | "picked"
    | "out_for_delivery"
    | "delivered"
    | "cancelled";
  riderAssignment?: {
    riderId: string;
    assignedAt: Date;
    acceptedAt?: Date;
    pickedAt?: Date;
    deliveredAt?: Date;
  };
  timeline: Array<{
    status: string;
    timestamp: Date;
    note?: string;
  }>;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    customerPhoneNumber: {
      type: String,
      required: true,
      index: true,
    },
    warehouseCode: {
      type: String,
      required: true,
      index: true,
    },
    items: [
      {
        skuId: { type: String, required: true },
        productName: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        unit: { type: String, required: true },
        pricePerUnit: { type: Number, required: true, min: 0 },
        totalPrice: { type: Number, required: true, min: 0 },
      },
    ],
    delivery: {
      address: {
        addressLine1: { type: String, required: true },
        addressLine2: String,
        city: { type: String, required: true },
        state: { type: String, required: true },
        pincode: { type: String, required: true },
        landmark: String,
        coordinates: {
          lat: Number,
          lng: Number,
        },
      },
      slot: {
        type: String,
        enum: ["asap", "scheduled"],
        required: true,
      },
      scheduledTime: Date,
      instructions: String,
    },
    payment: {
      method: {
        type: String,
        enum: ["cod", "card", "upi", "wallet"],
        required: true,
      },
      status: {
        type: String,
        enum: ["pending", "completed", "failed", "refunded"],
        required: true,
        default: "pending",
      },
      transactionId: String,
      amount: {
        type: Number,
        required: true,
        min: 0,
      },
    },
    pricing: {
      subtotal: { type: Number, required: true, min: 0 },
      deliveryFee: { type: Number, required: true, min: 0 },
      discount: { type: Number, required: true, min: 0, default: 0 },
      tax: { type: Number, required: true, min: 0 },
      total: { type: Number, required: true, min: 0 },
    },
    status: {
      type: String,
      enum: [
        "placed",
        "confirmed",
        "assigned",
        "picked",
        "out_for_delivery",
        "delivered",
        "cancelled",
      ],
      required: true,
      default: "placed",
      index: true,
    },
    riderAssignment: {
      riderId: String,
      assignedAt: Date,
      acceptedAt: Date,
      pickedAt: Date,
      deliveredAt: Date,
    },
    timeline: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, required: true, default: Date.now },
        note: String,
      },
    ],
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ "riderAssignment.riderId": 1 });

export const Order = mongoose.model<IOrder>("Order", OrderSchema);

