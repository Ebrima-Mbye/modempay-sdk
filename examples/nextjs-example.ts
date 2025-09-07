// Example Next.js API route for creating payment intents
// File: pages/api/create-payment.ts or app/api/create-payment/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createModemPay } from 'modempay-sdk';

const modempay = createModemPay({
  secretKey: process.env.MODEMPAY_SECRET_KEY!,
});

export async function POST(req: NextRequest) {
  try {
    const { amount, courseId, userId } = await req.json();

    const payment = await modempay.createPaymentIntent({
      amount,
      currency: 'GMD',
      metadata: {
        userId,
        courseId,
      },
      returnUrl: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success`,
      cancelUrl: `${process.env.NEXT_PUBLIC_APP_URL}/payment/cancel`,
    });

    return NextResponse.json({
      paymentLink: payment.paymentLink,
      paymentIntentId: payment.paymentIntentId,
    });
  } catch (error) {
    console.error('Payment creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create payment' },
      { status: 500 }
    );
  }
}