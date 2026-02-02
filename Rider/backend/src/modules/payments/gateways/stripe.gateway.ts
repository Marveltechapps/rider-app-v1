import { PaymentGateway, PaymentIntent } from "../payment.service.js";

/**
 * Stripe payment gateway implementation
 */
export class StripeGateway implements PaymentGateway {
  name = "stripe";
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey; // Store for future use when implementing actual Stripe API
  }

  async createPaymentIntent(
    amount: number,
    currency: string,
    metadata?: Record<string, unknown>
  ): Promise<PaymentIntent> {
    // TODO: Implement actual Stripe API integration using this.apiKey
    // For now, return mock implementation
    console.log(`[Stripe] Creating payment intent: ${amount} ${currency} (API key configured: ${this.apiKey ? 'yes' : 'no'})`);
    
    return {
      id: `pi_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      amount,
      currency,
      status: "pending",
      paymentMethod: "stripe",
      metadata,
    };
  }

  async verifyPayment(paymentId: string): Promise<boolean> {
    // TODO: Implement actual Stripe payment verification
    console.log(`[Stripe] Verifying payment: ${paymentId}`);
    return true;
  }

  async refundPayment(paymentId: string, amount?: number): Promise<boolean> {
    // TODO: Implement actual Stripe refund
    console.log(`[Stripe] Processing refund: ${paymentId}, amount: ${amount || "full"}`);
    return true;
  }
}

