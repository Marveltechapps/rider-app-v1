import { randomUUID } from "node:crypto";
import { Payout, IPayout, PayoutMethod } from "../../models/Payout.js";
import { Rider } from "../../models/Rider.js";
import { Order } from "../../models/Order.js";

const generatePayoutNumber = (): string => {
  const timestamp = Date.now().toString().slice(-6);
  const random = randomUUID().slice(0, 4).toUpperCase();
  return `PAY-${timestamp}-${random}`;
};

export const calculateEarnings = async (
  riderId: string,
  periodStart: Date,
  periodEnd: Date
): Promise<{
  baseAmount: number;
  incentiveAmount: number;
  penaltyAmount: number;
  taxAmount: number;
  totalAmount: number;
  orderIds: string[];
}> => {
  const orders = await Order.find({
    "riderAssignment.riderId": riderId,
    status: "delivered",
    "riderAssignment.deliveredAt": {
      $gte: periodStart,
      $lte: periodEnd,
    },
  });

  let baseAmount = 0;
  const orderIds: string[] = [];

  orders.forEach((order) => {
    baseAmount += order.pricing.deliveryFee || 30;
    orderIds.push(String(order._id));
  });

  let incentiveAmount = 0;
  const deliveryCount = orders.length;
  
  if (deliveryCount >= 20) {
    incentiveAmount += 200;
  }
  if (deliveryCount >= 50) {
    incentiveAmount += 500;
  }

  const penaltyAmount = 0;
  const grossAmount = baseAmount + incentiveAmount - penaltyAmount;
  const taxAmount = grossAmount > 10000 ? Math.floor(grossAmount * 0.05) : 0;
  const totalAmount = grossAmount - taxAmount;

  return {
    baseAmount,
    incentiveAmount,
    penaltyAmount,
    taxAmount,
    totalAmount,
    orderIds,
  };
};

export const createPayoutRequest = async (input: {
  riderId: string;
  riderPhoneNumber: string;
  periodStart: Date;
  periodEnd: Date;
  method: PayoutMethod;
  accountDetails: IPayout["accountDetails"];
}): Promise<IPayout> => {
  const earnings = await calculateEarnings(
    input.riderId,
    input.periodStart,
    input.periodEnd
  );

  if (earnings.totalAmount < 100) {
    throw new Error("Minimum payout amount is ₹100");
  }

  const pendingPayout = await Payout.findOne({
    riderId: input.riderId,
    status: { $in: ["pending", "approved", "processing"] },
  });

  if (pendingPayout) {
    throw new Error("You have a pending payout request. Please wait for it to be processed.");
  }

  const payoutNumber = generatePayoutNumber();

  const payout = new Payout({
    payoutNumber,
    riderId: input.riderId,
    riderPhoneNumber: input.riderPhoneNumber,
    amount: earnings.totalAmount,
    baseAmount: earnings.baseAmount,
    incentiveAmount: earnings.incentiveAmount,
    penaltyAmount: earnings.penaltyAmount,
    taxAmount: earnings.taxAmount,
    method: input.method,
    accountDetails: input.accountDetails,
    status: "pending",
    requestedAt: new Date(),
    orderIds: earnings.orderIds,
    periodStart: input.periodStart,
    periodEnd: input.periodEnd,
    notes: [],
  });

  await payout.save();

  const rider = await Rider.findOne({ riderId: input.riderId });
  if (rider) {
    rider.earnings.pendingAmount -= earnings.totalAmount;
    await rider.save();
  }

  return payout;
};

export const getRiderPayouts = async (
  riderId: string,
  limit: number = 20
): Promise<IPayout[]> => {
  return Payout.find({ riderId })
    .sort({ requestedAt: -1 })
    .limit(limit);
};

export const getPayoutById = async (payoutId: string): Promise<IPayout | null> => {
  return Payout.findById(payoutId);
};

export const getPayoutStatement = async (
  riderId: string,
  startDate: Date,
  endDate: Date
): Promise<{
  periodStart: Date;
  periodEnd: Date;
  totalEarnings: number;
  breakdown: {
    baseEarnings: number;
    incentives: number;
    penalties: number;
    tax: number;
  };
  orders: Array<{
    orderId: string;
    orderNumber: string;
    amount: number;
    completedAt: Date;
  }>;
}> => {
  const payouts = await Payout.find({
    riderId,
    requestedAt: {
      $gte: startDate,
      $lte: endDate,
    },
  });

  const totalEarnings = payouts.reduce((sum, p) => sum + p.baseAmount + p.incentiveAmount, 0);
  const baseEarnings = payouts.reduce((sum, p) => sum + p.baseAmount, 0);
  const incentives = payouts.reduce((sum, p) => sum + p.incentiveAmount, 0);
  const penalties = payouts.reduce((sum, p) => sum + p.penaltyAmount, 0);
  const tax = payouts.reduce((sum, p) => sum + p.taxAmount, 0);

  // Get orders for the period
  const orders = await Order.find({
    "riderAssignment.riderId": riderId,
    status: "delivered",
    "riderAssignment.deliveredAt": {
      $gte: startDate,
      $lte: endDate,
    },
  }).select("_id orderNumber pricing.deliveryFee riderAssignment.deliveredAt");

  return {
    periodStart: startDate,
    periodEnd: endDate,
    totalEarnings,
    breakdown: {
      baseEarnings,
      incentives,
      penalties,
      tax,
    },
    orders: orders.map((order) => ({
      orderId: String(order._id),
      orderNumber: order.orderNumber,
      amount: order.pricing.deliveryFee || 30,
      completedAt: order.riderAssignment?.deliveredAt || order.createdAt,
    })),
  };
};

