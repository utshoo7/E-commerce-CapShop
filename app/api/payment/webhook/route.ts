import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import prisma from "@/lib/prisma";

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

// Webhook handler with comprehensive error handling and logging
export async function POST(request: NextRequest) {
  const timestamp = new Date().toISOString();
  let body: string;

  try {
    body = await request.text();
  } catch (error) {
    console.error(`[${timestamp}] Failed to read request body:`, error);
    return NextResponse.json(
      { error: "Failed to read request body" },
      { status: 400 }
    );
  }

  const sig = request.headers.get("stripe-signature");

  try {
    // Validate webhook secret
    if (!webhookSecret) {
      console.error(`[${timestamp}] CRITICAL: Stripe webhook secret not configured`);
      return NextResponse.json(
        { error: "Webhook secret not configured" },
        { status: 500 }
      );
    }

    // Validate signature header
    if (!sig) {
      console.error(`[${timestamp}] Missing Stripe signature header`);
      return NextResponse.json(
        { error: "Missing Stripe signature" },
        { status: 401 }
      );
    }

    // Construct and verify the event
    let event;
    try {
      event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
    } catch (signatureError) {
      console.error(`[${timestamp}] Webhook signature verification failed:`, signatureError);
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 401 }
      );
    }

    console.log(`[${timestamp}] ✓ Webhook signature verified | Event: ${event.type}`);

    // Handle different event types
    switch (event.type) {
      case "checkout.session.completed": {
        return await handleCheckoutSessionCompleted(event, timestamp);
      }

      case "checkout.session.expired": {
        return await handleCheckoutSessionExpired(event, timestamp);
      }

      case "checkout.session.async_payment_succeeded": {
        return await handleCheckoutSessionCompleted(event, timestamp);
      }

      case "checkout.session.async_payment_failed": {
        return await handleCheckoutSessionFailed(event, timestamp);
      }

      case "charge.refunded": {
        return await handleChargeRefunded(event, timestamp);
      }

      default:
        console.log(`[${timestamp}] ℹ️ Unhandled event type: ${event.type}`);
        return NextResponse.json({ received: true }, { status: 200 });
    }
  } catch (error) {
    console.error(`[${timestamp}] Webhook processing error:`, error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        error: "Webhook processing failed",
        message: errorMessage,
        timestamp,
      },
      { status: 500 }
    );
  }
}

// Handler for successful checkout sessions
async function handleCheckoutSessionCompleted(event: any, timestamp: string) {
  try {
    const session = event.data.object;
    const orderId = session.metadata?.orderId ? parseInt(session.metadata.orderId) : null;

    if (!orderId) {
      console.error(`[${timestamp}] ❌ Order ID not found in checkout.session.completed`);
      return NextResponse.json(
        { error: "Order ID not found in session metadata" },
        { status: 400 }
      );
    }

    // Verify order exists
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true, paymentStatus: true, status: true },
    });

    if (!order) {
      console.error(`[${timestamp}] ❌ Order ${orderId} not found in database`);
      return NextResponse.json(
        { error: `Order ${orderId} not found` },
        { status: 404 }
      );
    }

    // Update order payment status
    try {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: "completed",
          status: "PROCESSING",
          stripeSessionId: session.id,
          stripePaidAt: new Date(),
        },
      });

      console.log(`[${timestamp}] ✅ Payment completed | Order: ${orderId} | Session: ${session.id}`);
    } catch (updateError) {
      console.error(`[${timestamp}] ❌ Failed to update order ${orderId}:`, updateError);
      throw updateError;
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error(`[${timestamp}] Error in handleCheckoutSessionCompleted:`, error);
    throw error;
  }
}

// Handler for expired checkout sessions
async function handleCheckoutSessionExpired(event: any, timestamp: string) {
  try {
    const session = event.data.object;
    const orderId = session.metadata?.orderId ? parseInt(session.metadata.orderId) : null;

    if (!orderId) {
      console.warn(`[${timestamp}] ⏱️ Checkout session expired but no Order ID in metadata`);
      return NextResponse.json({ received: true }, { status: 200 });
    }

    // Verify order exists before updating
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true, paymentStatus: true },
    });

    if (!order) {
      console.error(`[${timestamp}] ⏱️ Order ${orderId} not found`);
      return NextResponse.json({ received: true }, { status: 200 });
    }

    // Only update if payment is still pending
    if (order.paymentStatus === "pending") {
      await prisma.order.update({
        where: { id: orderId },
        data: { paymentStatus: "expired" },
      });
      console.log(`[${timestamp}] ⏱️ Payment session expired | Order: ${orderId}`);
    } else {
      console.log(`[${timestamp}] ℹ️ Expired session for order ${orderId} (already ${order.paymentStatus})`);
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error(`[${timestamp}] Error in handleCheckoutSessionExpired:`, error);
    throw error;
  }
}

// Handler for failed checkout sessions
async function handleCheckoutSessionFailed(event: any, timestamp: string) {
  try {
    const session = event.data.object;
    const orderId = session.metadata?.orderId ? parseInt(session.metadata.orderId) : null;

    if (!orderId) {
      console.warn(`[${timestamp}] ❌ Async payment failed but no Order ID in metadata`);
      return NextResponse.json({ received: true }, { status: 200 });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true, paymentStatus: true },
    });

    if (!order) {
      console.error(`[${timestamp}] ❌ Order ${orderId} not found`);
      return NextResponse.json({ received: true }, { status: 200 });
    }

    if (order.paymentStatus === "pending") {
      await prisma.order.update({
        where: { id: orderId },
        data: { paymentStatus: "failed" },
      });
      console.log(`[${timestamp}] ❌ Payment failed | Order: ${orderId}`);
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error(`[${timestamp}] Error in handleCheckoutSessionFailed:`, error);
    throw error;
  }
}

// Handler for refunded charges
async function handleChargeRefunded(event: any, timestamp: string) {
  try {
    const charge = event.data.object;
    const sessionId = charge.metadata?.sessionId;

    if (!sessionId) {
      console.warn(`[${timestamp}] 💰 Charge refunded but no session ID in metadata`);
      return NextResponse.json({ received: true }, { status: 200 });
    }

    // Find session by Stripe session ID
    let sessions;
    try {
      if (!stripe) {
        throw new Error("Stripe is not initialized");
      }
      sessions = await stripe.checkout.sessions.list({ 
        limit: 100,
        // Note: Stripe API doesn't support filtering by sessionId in list
      });
    } catch (stripeError) {
      console.error(`[${timestamp}] Failed to retrieve sessions from Stripe:`, stripeError);
      throw stripeError;
    }

    const matchingSession = sessions.data.find(s => s.id === sessionId);

    if (!matchingSession?.metadata?.orderId) {
      console.warn(`[${timestamp}] 💰 Refund processed but could not find matching order`);
      return NextResponse.json({ received: true }, { status: 200 });
    }

    const orderId = parseInt(matchingSession.metadata.orderId);

    // Update order to refunded state
    try {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: "refunded",
          status: "CANCELLED",
        },
      });
      console.log(`[${timestamp}] 💰 Payment refunded | Order: ${orderId} | Charge: ${charge.id}`);
    } catch (updateError) {
      console.error(`[${timestamp}] Failed to update order ${orderId} for refund:`, updateError);
      throw updateError;
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error(`[${timestamp}] Error in handleChargeRefunded:`, error);
    throw error;
  }
}
