import { WebhookEvent, PaymentStatus, PAYMENT_STATUS } from "./types";

export interface WebhookHandler {
  onChargeSucceeded?: (event: WebhookEvent) => Promise<void> | void;
  onChargeFailed?: (event: WebhookEvent) => Promise<void> | void;
  onChargeCancelled?: (event: WebhookEvent) => Promise<void> | void;
  onPaymentIntentCreated?: (event: WebhookEvent) => Promise<void> | void;
}

export class ModemPayWebhookHandler {
  private handlers: WebhookHandler;

  constructor(handlers: WebhookHandler = {}) {
    this.handlers = handlers;
  }

  /**
   * Process webhook event
   */
  async processEvent(event: WebhookEvent): Promise<void> {
    switch (event.event) {
      case "charge.succeeded":
        if (this.handlers.onChargeSucceeded) {
          await this.handlers.onChargeSucceeded(event);
        }
        break;

      case "charge.failed":
        if (this.handlers.onChargeFailed) {
          await this.handlers.onChargeFailed(event);
        }
        break;

      case "charge.cancelled":
        if (this.handlers.onChargeCancelled) {
          await this.handlers.onChargeCancelled(event);
        }
        break;

      case "payment_intent.created":
        if (this.handlers.onPaymentIntentCreated) {
          await this.handlers.onPaymentIntentCreated(event);
        }
        break;

      default:
        console.log("Unhandled webhook event:", event.event);
    }
  }

  /**
   * Extract payment intent ID from webhook event
   */
  static extractPaymentIntentId(event: WebhookEvent): string | null {
    const payload = event.payload;

    switch (event.event) {
      case "charge.succeeded":
      case "charge.failed":
      case "charge.cancelled":
        return payload?.payment_intent_id || null;
      case "payment_intent.created":
        return payload?.id || null;
      default:
        return null;
    }
  }

  /**
   * Map webhook status to PaymentStatus
   */
  static mapWebhookStatus(event: WebhookEvent): PaymentStatus {
    switch (event.event) {
      case "charge.succeeded":
        return PAYMENT_STATUS.COMPLETED;
      case "charge.failed":
        return PAYMENT_STATUS.FAILED;
      case "charge.cancelled":
        return PAYMENT_STATUS.CANCELLED;
      default:
        return PAYMENT_STATUS.PENDING;
    }
  }
}

/**
 * Express.js middleware for handling ModemPay webhooks
 */
export function createWebhookMiddleware(
  modemPayInstance: any,
  webhookHandler: ModemPayWebhookHandler
) {
  return async (req: any, res: any) => {
    try {
      const payload = req.body;
      const signature = req.headers["x-modem-signature"];

      if (!signature) {
        return res.status(400).json({ error: "Missing webhook signature" });
      }

      const event = modemPayInstance.handleWebhook(payload, signature);
      await webhookHandler.processEvent(event);

      res.json({ received: true });
    } catch (error) {
      console.error("Webhook processing error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
}