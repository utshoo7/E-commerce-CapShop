import Stripe from "stripe";

// Initialize Stripe only if the API key is available
let stripe: Stripe | null = null;

if (process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2025-12-15.clover",
  });
} else {
  console.warn("⚠️ STRIPE_SECRET_KEY is not configured - Stripe payments will be unavailable");
}

export { stripe };

// Use USD for Stripe (Stripe doesn't support BDT in all regions)
// We'll convert BDT to USD at ~104 BDT = 1 USD rate
export const STRIPE_CURRENCY = "usd";
export const BDT_TO_USD_RATE = 0.0096; // Approximate rate

// Convert BDT amount to USD (in cents)
export function convertBdtToUsdCents(bdtAmount: number): number {
  const usdAmount = bdtAmount * BDT_TO_USD_RATE;
  return Math.round(usdAmount * 100); // Convert to cents
}

export async function createCheckoutSession({
  orderId,
  items,
  customerEmail,
  total,
  successUrl,
  cancelUrl,
}: {
  orderId: number;
  items: Array<{ name: string; price: number; quantity: number; image?: string | null }>;
  customerEmail: string;
  total: number;
  successUrl: string;
  cancelUrl: string;
}) {
  try {
    if (!stripe) {
      console.error("Stripe is not initialized - STRIPE_SECRET_KEY is missing");
      throw new Error("Stripe is not configured. Please set STRIPE_SECRET_KEY environment variable.");
    }

    // Validate required fields
    if (!orderId || !customerEmail) {
      throw new Error("Missing required fields: orderId and customerEmail");
    }

    if (!items || items.length === 0) {
      throw new Error("No items provided for checkout");
    }

    // Validate items
    for (const item of items) {
      if (!item.name || item.price <= 0 || item.quantity <= 0) {
        throw new Error(`Invalid item data: ${JSON.stringify(item)}`);
      }
    }

    // Validate URLs
    try {
      new URL(successUrl);
      new URL(cancelUrl);
    } catch (urlError) {
      console.error("Invalid URL:", { successUrl, cancelUrl, urlError });
      throw new Error(`Invalid URL - successUrl: ${successUrl}, cancelUrl: ${cancelUrl}`);
    }

    console.log("Creating Stripe session with:", { orderId, items: items.length, total, successUrl, cancelUrl });

    // Create line items with proper currency conversion
    const lineItems = items.map((item) => ({
      price_data: {
        currency: STRIPE_CURRENCY,
        product_data: {
          name: item.name,
          description: `Order #${orderId}`,
          images: item.image ? [item.image] : [],
        },
        unit_amount: convertBdtToUsdCents(item.price), // Convert BDT to USD cents
      },
      quantity: item.quantity,
    }));

    console.log("Line items prepared:", lineItems.length, "items");

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      customer_email: customerEmail,
      locale: "en",
      metadata: {
        orderId: String(orderId),
        totalBdt: String(total), // Store original BDT amount
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
      automatic_tax: { enabled: false },
      billing_address_collection: "auto",
      phone_number_collection: {
        enabled: true,
      },
    });

    if (!session || !session.id || !session.url) {
      console.error("Invalid session returned from Stripe:", session);
      throw new Error("Failed to create Stripe session - no URL returned");
    }

    console.log("Stripe session created successfully:", session.id, "URL:", session.url);
    return session;
  } catch (error) {
    console.error("Error creating checkout session:", error);
    throw error;
  }
}

export async function retrieveSession(sessionId: string) {
  try {
    if (!sessionId) {
      throw new Error("Session ID is required");
    }

    if (!stripe) {
      throw new Error("Stripe is not configured");
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    
    if (!session) {
      throw new Error("Session not found");
    }

    return session;
  } catch (error) {
    console.error("Error retrieving session:", error);
    throw error;
  }
}

// Get payment details from session
export async function getSessionPaymentDetails(sessionId: string) {
  try {
    const session = await retrieveSession(sessionId);
    
    return {
      sessionId: session.id,
      paymentStatus: session.payment_status, // paid, unpaid, no_payment_required
      paymentIntentId: session.payment_intent as string,
      orderId: session.metadata?.orderId,
      totalBdt: session.metadata?.totalBdt,
      amountTotal: session.amount_total, // in cents
      status: session.status, // complete, open, expired
    };
  } catch (error) {
    console.error("Error getting payment details:", error);
    throw error;
  }
}

export function constructEvent(body: string, sig: string, secret: string) {
  try {
    if (!body || !sig || !secret) {
      throw new Error("Missing webhook parameters");
    }

    if (!stripe) {
      throw new Error("Stripe is not configured");
    }

    const event = stripe.webhooks.constructEvent(body, sig, secret);
    
    if (!event) {
      throw new Error("Failed to construct webhook event");
    }

    return event;
  } catch (error) {
    console.error("Webhook signature verification failed:", error);
    throw error;
  }
}

// Refund a payment
export async function refundPayment(paymentIntentId: string, reason?: string) {
  try {
    if (!paymentIntentId) {
      throw new Error("Payment Intent ID is required");
    }

    if (!stripe) {
      throw new Error("Stripe is not configured");
    }

    const refund = await stripe.refunds.create({
      payment_intent: paymentIntentId,
      reason: reason as "requested_by_customer" | "duplicate" | "fraudulent" | undefined,
    });

    return refund;
  } catch (error) {
    console.error("Error refunding payment:", error);
    throw error;
  }
}
