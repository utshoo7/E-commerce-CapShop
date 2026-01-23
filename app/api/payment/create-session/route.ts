import { NextRequest, NextResponse } from "next/server";
import { createCheckoutSession } from "@/lib/stripe";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    // Check for required environment variables
    if (!process.env.STRIPE_SECRET_KEY) {
      console.warn("⚠️ STRIPE_SECRET_KEY is not configured - using COD only mode");
      return NextResponse.json(
        { 
          success: false, 
          error: "Online payment is currently unavailable. Please use Cash on Delivery instead.",
          isConfigurationIssue: true 
        },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    
    if (!body) {
      return NextResponse.json(
        { success: false, error: "Invalid request body" },
        { status: 400 }
      );
    }

    const { orderId } = body;

    if (!orderId || typeof orderId !== "number") {
      return NextResponse.json(
        { success: false, error: "Valid Order ID is required" },
        { status: 400 }
      );
    }

    // Get the order from database with items
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: `Order #${orderId} not found` },
        { status: 404 }
      );
    }

    // Check if order has already been paid
    if (order.paymentStatus === "completed") {
      return NextResponse.json(
        { 
          success: false, 
          error: "Order has already been paid",
          orderId: order.id 
        },
        { status: 400 }
      );
    }

    // Check if order has items
    if (!order.items || order.items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Order has no items" },
        { status: 400 }
      );
    }

    // Validate order total
    if (order.total <= 0) {
      return NextResponse.json(
        { success: false, error: "Invalid order total" },
        { status: 400 }
      );
    }

    // Build success and cancel URLs with proper error handling
    const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
    const host = request.headers.get("host") || "localhost:3000";
    
    if (!host) {
      return NextResponse.json(
        { success: false, error: "Unable to determine return URL" },
        { status: 500 }
      );
    }

    const baseUrl = `${protocol}://${host}`;
    // Use Stripe's {CHECKOUT_SESSION_ID} placeholder format (with curly braces)
    const successUrl = `${baseUrl}/payment/success?sessionId={CHECKOUT_SESSION_ID}&orderId=${orderId}`;
    const cancelUrl = `${baseUrl}/payment/cancel?orderId=${orderId}`;

    // Validate URLs before sending to Stripe (replace placeholder for validation)
    try {
      // Replace Stripe placeholder temporarily for URL validation
      const testSuccessUrl = successUrl.replace('{CHECKOUT_SESSION_ID}', 'test_session_id');
      new URL(testSuccessUrl);
      new URL(cancelUrl);
    } catch (urlError) {
      console.error("Invalid URL constructed:", { baseUrl, successUrl, cancelUrl, urlError });
      return NextResponse.json(
        { 
          success: false, 
          error: "Invalid return URL configuration",
          details: `${successUrl} or ${cancelUrl} is not a valid URL`
        },
        { status: 500 }
      );
    }

    console.log("Creating Stripe session for order:", orderId, "with URLs:", { successUrl, cancelUrl });

    // Create Stripe checkout session with error handling
    let session;
    try {
      console.log("About to call createCheckoutSession with:", {
        orderId: order.id,
        itemsCount: order.items.length,
        email: order.email,
        total: order.total,
      });
      
      session = await createCheckoutSession({
        orderId: order.id,
        items: order.items.map((item) => ({
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        customerEmail: order.email || "customer@example.com",
        total: order.total,
        successUrl,
        cancelUrl,
      });
      console.log("Stripe session created successfully:", session.id, "URL:", session.url);
    } catch (stripeError) {
      console.error("Stripe session creation error:", stripeError);
      const errorMsg = stripeError instanceof Error ? stripeError.message : "Failed to create payment session";
      console.error("Stripe error message:", errorMsg);
      console.error("Stripe error details:", stripeError);
      return NextResponse.json(
        {
          success: false,
          error: errorMsg,
          details: process.env.NODE_ENV === "development" ? String(stripeError) : undefined,
        },
        { status: 500 }
      );
    }

    if (!session || !session.url) {
      console.error("Invalid session object:", session);
      return NextResponse.json(
        { success: false, error: "Failed to generate payment URL" },
        { status: 500 }
      );
    }

    // Update order with payment session ID
    try {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          stripeSessionId: session.id,
          paymentStatus: "pending", // Mark as pending payment
        },
      });
    } catch (updateError) {
      console.error("Error updating order:", updateError);
      // Don't fail the whole request, just log it
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          checkoutUrl: session.url,
          sessionId: session.id,
          orderId: order.id,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error creating payment session:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal server error";
    console.error("Error stack:", error instanceof Error ? error.stack : null);
    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
        timestamp: new Date().toISOString(),
        errorType: error instanceof Error ? error.constructor.name : typeof error,
      },
      { status: 500 }
    );
  }
}