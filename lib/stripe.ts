import Stripe from "stripe";

// BDT to USD conversion rate (1 USD ≈ 120 BDT)
const BDT_TO_USD_RATE = 120;

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-12-15.clover",
});

type CheckoutParams = {
  orderId: number;
  items: {
    name: string;
    price: number;
    quantity: number;
    image?: string | null;
  }[];
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
};

export async function createCheckoutSession({
  orderId,
  items,
  customerEmail,
  successUrl,
  cancelUrl,
}: CheckoutParams) {
  return await stripe.checkout.sessions.create({
    mode: "payment",

    payment_method_types: ["card"],

    customer_email: customerEmail,

    success_url: successUrl,
    cancel_url: cancelUrl,

    metadata: {
      orderId: String(orderId),
    },

    line_items: items.map((item) => ({
      price_data: {
        currency: "usd", // Stripe does NOT support BDT
        product_data: {
          name: item.name,
          images:
            item.image && item.image.startsWith("http")
              ? [item.image]
              : [],
        },
        // Convert price from BDT to USD, then to cents
        unit_amount: Math.round((item.price / BDT_TO_USD_RATE) * 100),
      },
      quantity: item.quantity,
    })),
  });
}

export async function getSessionPaymentDetails(sessionId: string) {
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  
  return {
    orderId: session.metadata?.orderId,
    status: session.status,
    paymentStatus: session.payment_status,
    amountTotal: session.amount_total,
  };
}