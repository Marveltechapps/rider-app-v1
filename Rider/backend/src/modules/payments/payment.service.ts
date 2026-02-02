
export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: "pending" | "succeeded" | "failed" | "canceled";
  paymentMethod: string;
  metadata?: Record<string, unknown>;
}

export interface PaymentGateway {
  name: string;
  createPaymentIntent(amount: number, currency: string, metadata?: Record<string, unknown>): Promise<PaymentIntent>;
  verifyPayment(paymentId: string): Promise<boolean>;
  refundPayment(paymentId: string, amount?: number): Promise<boolean>;
}

/**
 * Payment service for handling multiple payment gateways
 */
export class PaymentService {
  private gateways: Map<string, PaymentGateway> = new Map();

  /**
   * Register a payment gateway
   */
  registerGateway(name: string, gateway: PaymentGateway): void {
    this.gateways.set(name, gateway);
    console.log(`[Payment] Registered gateway: ${name}`);
  }

  /**
   * Create payment intent using specified gateway
   */
  async createPaymentIntent(
    gatewayName: string,
    amount: number,
    currency: string = "INR",
    metadata?: Record<string, unknown>
  ): Promise<PaymentIntent> {
    const gateway = this.gateways.get(gatewayName);
    if (!gateway) {
      throw new Error(`Payment gateway ${gatewayName} not found`);
    }

    return gateway.createPaymentIntent(amount, currency, metadata);
  }

  /**
   * Verify payment
   */
  async verifyPayment(gatewayName: string, paymentId: string): Promise<boolean> {
    const gateway = this.gateways.get(gatewayName);
    if (!gateway) {
      throw new Error(`Payment gateway ${gatewayName} not found`);
    }

    return gateway.verifyPayment(paymentId);
  }

  /**
   * Process refund
   */
  async refundPayment(
    gatewayName: string,
    paymentId: string,
    amount?: number
  ): Promise<boolean> {
    const gateway = this.gateways.get(gatewayName);
    if (!gateway) {
      throw new Error(`Payment gateway ${gatewayName} not found`);
    }

    return gateway.refundPayment(paymentId, amount);
  }

  /**
   * Get available payment gateways
   */
  getAvailableGateways(): string[] {
    return Array.from(this.gateways.keys());
  }
}

// Export singleton instance
export const paymentService = new PaymentService();

