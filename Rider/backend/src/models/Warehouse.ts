import mongoose, { Schema, Document } from "mongoose";

export interface IWarehouse extends Document {
  code: string;
  name: string;
  region: string;
  address: {
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  capacity: {
    total: number;
    used: number;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const WarehouseSchema = new Schema<IWarehouse>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    region: {
      type: String,
      required: true,
    },
    address: {
      addressLine1: { type: String, required: true },
      addressLine2: String,
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    capacity: {
      total: { type: Number, required: true, min: 0 },
      used: { type: Number, required: true, min: 0, default: 0 },
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

WarehouseSchema.index({ region: 1, isActive: 1 });

export const Warehouse = mongoose.model<IWarehouse>("Warehouse", WarehouseSchema);

