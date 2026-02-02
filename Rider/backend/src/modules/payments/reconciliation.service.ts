import { Payment } from "../../models/Payment.js";
import { Order } from "../../models/Order.js";

export interface ReconciliationRecord {
  paymentId: string;
  orderId: string;
  amount: number;
  status: "pending" | "matched" | "discrepancy" | "resolved";
  discrepancy?: {
    expected: number;
    actual: number;
    reason: string;
  };
  reconciledAt?: Date;
}

/**
 * Payment reconciliation service
 */
export class ReconciliationService {
  /**
   * Reconcile payments for a date range
   */
  async reconcilePayments(startDate: Date, endDate: Date): Promise<ReconciliationRecord[]> {
    const records: ReconciliationRecord[] = [];

    // Fetch all payments in date range
    const payments = await Payment.find({
      createdAt: { $gte: startDate, $lte: endDate },
    });

    for (const payment of payments) {
      // Find associated order
      const order = await Order.findOne({ "payment.transactionId": payment.transactionId });

      if (!order) {
        records.push({
          paymentId: String(payment._id),
          orderId: "unknown",
          amount: payment.amount,
          status: "discrepancy",
          discrepancy: {
            expected: 0,
            actual: payment.amount,
            reason: "Order not found for payment",
          },
        });
        continue;
      }

      // Compare amounts
      const expectedAmount = order.pricing.total;
      const actualAmount = payment.amount;

      if (expectedAmount === actualAmount) {
        records.push({
          paymentId: String(payment._id),
          orderId: String(order._id),
          amount: actualAmount,
          status: "matched",
          reconciledAt: new Date(),
        });
      } else {
        records.push({
          paymentId: String(payment._id),
          orderId: String(order._id),
          amount: actualAmount,
          status: "discrepancy",
          discrepancy: {
            expected: expectedAmount,
            actual: actualAmount,
            reason: "Amount mismatch",
          },
        });
      }
    }

    return records;
  }

  /**
   * Resolve a reconciliation discrepancy
   */
  async resolveDiscrepancy(
    paymentId: string,
    resolution: {
      reason: string;
      adjustedAmount?: number;
      action: "accept" | "refund" | "adjust";
    }
  ): Promise<void> {
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      throw new Error("Payment not found");
    }

    // Update payment status based on resolution
    if (resolution.action === "accept") {
      payment.status = "completed";
    } else if (resolution.action === "refund") {
      payment.status = "refunded";
    } else if (resolution.action === "adjust") {
      payment.amount = resolution.adjustedAmount || payment.amount;
      payment.status = "completed";
    }

    payment.metadata = {
      ...payment.metadata,
      reconciliation: {
        resolvedAt: new Date(),
        resolution,
      },
    };

    await payment.save();
  }

  /**
   * Get reconciliation report
   */
  async getReconciliationReport(startDate: Date, endDate: Date) {
    const records = await this.reconcilePayments(startDate, endDate);

    const summary = {
      total: records.length,
      matched: records.filter((r) => r.status === "matched").length,
      discrepancies: records.filter((r) => r.status === "discrepancy").length,
      pending: records.filter((r) => r.status === "pending").length,
      totalAmount: records.reduce((sum, r) => sum + r.amount, 0),
      discrepancyAmount: records
        .filter((r) => r.status === "discrepancy")
        .reduce((sum, r) => sum + (r.discrepancy?.actual || 0) - (r.discrepancy?.expected || 0), 0),
    };

    return {
      summary,
      records,
    };
  }
}

// Export singleton instance
export const reconciliationService = new ReconciliationService();

