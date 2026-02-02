import { Order, IOrder } from "../../models/Order.js";
import { Rider } from "../../models/Rider.js";

export const getOrderById = async (orderId: string): Promise<IOrder | null> => {
  return Order.findById(orderId);
};

export const listOrders = async (filters?: {
  status?: string;
  warehouseCode?: string;
  riderId?: string;
  customerPhoneNumber?: string;
  limit?: number;
}): Promise<IOrder[]> => {
  const query: any = {};

  if (filters?.status) {
    query.status = filters.status;
  }

  if (filters?.warehouseCode) {
    query.warehouseCode = filters.warehouseCode;
  }

  if (filters?.riderId) {
    query["riderAssignment.riderId"] = filters.riderId;
  }

  if (filters?.customerPhoneNumber) {
    query.customerPhoneNumber = filters.customerPhoneNumber;
  }

  const limit = filters?.limit || 50;
  return Order.find(query).sort({ createdAt: -1 }).limit(limit);
};

export const markOrderPicked = async (orderId: string, riderId: string): Promise<IOrder | null> => {
  const order = await Order.findById(orderId);

  if (!order || !order.riderAssignment) {
    throw new Error("Order not found or not assigned");
  }

  if (order.riderAssignment.riderId !== riderId) {
    throw new Error("Order not assigned to this rider");
  }

  if (order.status !== "assigned") {
    throw new Error(`Order cannot be picked. Current status: ${order.status}`);
  }

  order.status = "picked";
  if (order.riderAssignment) {
    order.riderAssignment.pickedAt = new Date();
  }
  order.timeline.push({
    status: "picked",
    timestamp: new Date(),
    note: "Order picked from warehouse",
  });

  await order.save();
  return order;
};

export const markOrderOutForDelivery = async (orderId: string, riderId: string): Promise<IOrder | null> => {
  const order = await Order.findById(orderId);

  if (!order || !order.riderAssignment) {
    throw new Error("Order not found or not assigned");
  }

  if (order.riderAssignment.riderId !== riderId) {
    throw new Error("Order not assigned to this rider");
  }

  if (order.status !== "picked") {
    throw new Error("Order must be picked first");
  }

  order.status = "out_for_delivery";
  order.timeline.push({
    status: "out_for_delivery",
    timestamp: new Date(),
    note: "Order out for delivery",
  });

  await order.save();
  return order;
};

export const markOrderDelivered = async (
  orderId: string,
  riderId: string,
  proofOfDelivery?: {
    type: "otp" | "signature" | "photo";
    value: string;
  }
): Promise<IOrder | null> => {
  const order = await Order.findById(orderId);

  if (!order || !order.riderAssignment) {
    throw new Error("Order not found or not assigned");
  }

  if (order.riderAssignment.riderId !== riderId) {
    throw new Error("Order not assigned to this rider");
  }

  if (order.status !== "out_for_delivery") {
    throw new Error("Order must be out for delivery");
  }

  order.status = "delivered";
  if (order.riderAssignment) {
    order.riderAssignment.deliveredAt = new Date();
  }
  order.timeline.push({
    status: "delivered",
    timestamp: new Date(),
    note: proofOfDelivery
      ? `Delivered with ${proofOfDelivery.type} verification`
      : "Order delivered successfully",
  });

  // Update payment status for COD
  if (order.payment.method === "cod" && order.payment.status === "pending") {
    order.payment.status = "completed";
  }

  // Update rider stats and availability
  if (order.riderAssignment) {
    const rider = await Rider.findOne({ riderId: order.riderAssignment.riderId });
    if (rider) {
      rider.stats.totalDeliveries += 1;
      rider.stats.completedDeliveries += 1;
      // Calculate earnings (example: ₹30 base + delivery fee)
      const baseEarning = order.pricing.deliveryFee || 30;
      rider.earnings.totalEarned += baseEarning;
      rider.earnings.pendingAmount += baseEarning;
      rider.availability = "available";
      await rider.save();
    }
  }

  await order.save();
  return order;
};

export const acceptOrder = async (orderId: string, riderId: string): Promise<IOrder | null> => {
  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error("Order not found");
  }

  if (order.status !== "assigned") {
    throw new Error(`Order cannot be accepted. Current status: ${order.status}`);
  }

  if (order.riderAssignment?.riderId !== riderId) {
    throw new Error("Order not assigned to this rider");
  }

  order.riderAssignment = {
    ...order.riderAssignment,
    riderId,
    assignedAt: order.riderAssignment?.assignedAt || new Date(),
    acceptedAt: new Date(),
  };

  order.timeline.push({
    status: "assigned",
    timestamp: new Date(),
    note: "Order accepted by rider",
  });

  await order.save();
  return order;
};

export const rejectOrder = async (orderId: string, riderId: string, reason?: string): Promise<IOrder | null> => {
  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error("Order not found");
  }

  if (order.riderAssignment?.riderId !== riderId) {
    throw new Error("Order not assigned to this rider");
  }

  // Remove rider assignment and reset status
  order.riderAssignment = undefined;
  order.status = "confirmed";

  order.timeline.push({
    status: "confirmed",
    timestamp: new Date(),
    note: reason || "Order rejected by rider",
  });

  await order.save();
  return order;
};

