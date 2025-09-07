// Example webhook handler
// File: pages/api/webhooks/modempay.ts or app/api/webhooks/modempay/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createModemPay, ModemPayWebhookHandler } from 'modempay-sdk';

const modempay = createModemPay({
  secretKey: process.env.MODEMPAY_SECRET_KEY!,
  webhookSecret: process.env.MODEMPAY_WEBHOOK_SECRET!,
});

// Create webhook handler with your business logic
const webhookHandler = new ModemPayWebhookHandler({
  onChargeSucceeded: async (event) => {
    console.log('Payment succeeded:', event.payload);

    const { payment_intent_id, metadata } = event.payload;

    // Update your database
    // await updatePaymentStatus(payment_intent_id, 'COMPLETED');

    // Handle successful payment
    if (metadata?.userId && metadata?.courseId) {
      // await enrollUserInCourse(metadata.userId, metadata.courseId);
      console.log(`Enrolling user ${metadata.userId} in course ${metadata.courseId}`);
    }
  },

  onChargeFailed: async (event) => {
    console.log('Payment failed:', event.payload);
    const { payment_intent_id } = event.payload;

    // Update payment status
    // await updatePaymentStatus(payment_intent_id, 'FAILED');
  },

  onChargeCancelled: async (event) => {
    console.log('Payment cancelled:', event.payload);
    const { payment_intent_id } = event.payload;

    // Update payment status
    // await updatePaymentStatus(payment_intent_id, 'CANCELLED');
  },
});

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const signature = req.headers.get('x-modem-signature');

    if (!signature) {
      return NextResponse.json(
        { error: 'Missing webhook signature' },
        { status: 400 }
      );
    }

    // Validate and parse webhook
    const event = modempay.handleWebhook(payload, signature);

    // Process the event
    await webhookHandler.processEvent(event);

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}