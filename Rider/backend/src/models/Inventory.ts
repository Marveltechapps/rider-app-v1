import mongoose, { Schema, Document } from "mongoose";

export interface IInventoryItem extends Document {
  sku: string;
  name: string;
  batch?: string;
  quantityAvailable: number;
  quantityReserved: number;
  warehouseCode: string;
  temperatureBand?: string;
  status: "available" | "low" | "reserved" | "damaged";
  lastUpdated: Date;
  createdAt: Date;
  updatedAt: Date;
}

const InventoryItemSchema = new Schema<IInventoryItem>(
  {
    sku: {
      type: String,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    batch: String,
    quantityAvailable: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    quantityReserved: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    warehouseCode: {
      type: String,
      required: true,
      index: true,
    },
    temperatureBand: String,
    status: {
      type: String,
      enum: ["available", "low", "reserved", "damaged"],
      default: "available",
      index: true,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

InventoryItemSchema.index({ warehouseCode: 1, status: 1 });
InventoryItemSchema.index({ sku: 1, warehouseCode: 1 }, { unique: true });

export const InventoryItem = mongoose.model<IInventoryItem>("InventoryItem", InventoryItemSchema);

