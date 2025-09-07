export enum PaymentStatus {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
  CANCELLED = "CANCELLED",
}

export const PAYMENT_STATUS = {
  PENDING: PaymentStatus.PENDING,
  COMPLETED: PaymentStatus.COMPLETED,
  FAILED: PaymentStatus.FAILED,
  CANCELLED: PaymentStatus.CANCELLED,
} as const;

export interface PaymentIntentOptions {
  amount: number;
  currency?: string;
  metadata?: Record<string, any>;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  returnUrl?: string;
  cancelUrl?: string;
}

export interface PaymentIntent {
  id: string;
  intent_secret: string;
  payment_link: string;
  amount: number;
  currency: string;
  status: string;
  metadata?: Record<string, any>;
}

export interface PaymentVerificationResult {
  success: boolean;
  paymentStatus: PaymentStatus;
  modemPayStatus: string;
  message: string;
}

export interface WebhookEvent {
  event: string;
  payload: any;
}

export interface ModemPayConfig {
  secretKey: string;
  webhookSecret?: string;
  publicKey?: string;
}

export interface CreatePaymentResult {
  paymentLink: string;
  paymentIntentId: string;
}