import ModemPaySDK from "modem-pay";
import {
  PaymentStatus,
  PAYMENT_STATUS,
  PaymentIntentOptions,
  PaymentIntent,
  PaymentVerificationResult,
  ModemPayConfig,
  CreatePaymentResult,
} from "./types";

export class ModemPay {
  private client: any;
  private config: ModemPayConfig;

  constructor(config: ModemPayConfig) {
    this.config = config;
    this.client = new ModemPaySDK(config.secretKey);
  }

  /**
   * Create a payment intent
   */
  async createPaymentIntent(options: PaymentIntentOptions): Promise<CreatePaymentResult> {
    try {
      const intent = await this.client.paymentIntents.create({
        amount: options.amount,
        currency: options.currency || "GMD",
        metadata: options.metadata || {},
        customer_name: options.customerName,
        customer_email: options.customerEmail,
        customer_phone: options.customerPhone,
        return_url: options.returnUrl,
        cancel_url: options.cancelUrl,
      });

      return {
        paymentLink: intent.data.payment_link,
        paymentIntentId: intent.data.intent_secret || intent.data.id,
      };
    } catch (error) {
      throw new Error(`Failed to create payment intent: ${error}`);
    }
  }

  /**
   * Verify payment status
   */
  async verifyPayment(paymentIntentId: string): Promise<PaymentVerificationResult> {
    try {
      const paymentIntent = await this.client.paymentIntents.retrieve(paymentIntentId);

      const modemPayStatus = (paymentIntent as any).status;
      let paymentStatus: PaymentStatus = PAYMENT_STATUS.PENDING;

      // Map ModemPay status to our internal status
      if (modemPayStatus === "successful" || modemPayStatus === "completed") {
        paymentStatus = PAYMENT_STATUS.COMPLETED;
      } else if (modemPayStatus === "failed") {
        paymentStatus = PAYMENT_STATUS.FAILED;
      } else if (modemPayStatus === "cancelled") {
        paymentStatus = PAYMENT_STATUS.CANCELLED;
      }

      return {
        success: true,
        paymentStatus,
        modemPayStatus,
        message: `Payment status: ${modemPayStatus}`,
      };
    } catch (error) {
      return {
        success: false,
        paymentStatus: PAYMENT_STATUS.PENDING,
        modemPayStatus: "unknown",
        message: `Unable to verify payment status: ${error}`,
      };
    }
  }

  /**
   * Get payment intent details
   */
  async getPaymentIntent(paymentIntentId: string): Promise<PaymentIntent> {
    try {
      const intent = await this.client.paymentIntents.retrieve(paymentIntentId);
      return intent.data;
    } catch (error) {
      throw new Error(`Failed to retrieve payment intent: ${error}`);
    }
  }

  /**
   * Handle webhook events
   */
  handleWebhook(payload: any, signature: string): any {
    if (!this.config.webhookSecret) {
      throw new Error("Webhook secret not configured");
    }

    try {
      return this.client.webhooks.composeEventDetails(payload, signature, this.config.webhookSecret);
    } catch (error) {
      throw new Error(`Invalid webhook signature: ${error}`);
    }
  }

  /**
   * Get public key for frontend integration
   */
  getPublicKey(): string | undefined {
    return this.config.publicKey;
  }
}

// Factory function for easier usage
export function createModemPay(config: ModemPayConfig): ModemPay {
  return new ModemPay(config);
}