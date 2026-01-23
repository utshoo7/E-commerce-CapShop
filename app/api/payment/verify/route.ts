import { NextRequest, NextResponse } from "next/server";
import { getSessionPaymentDetails } from "@/lib/stripe";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");

    if (!sessionId || typeof sessionId !== "string") {
      return NextResponse.json(
        { success: false, error: "Valid Session ID is required" },
        { status: 400 }
      );
    }

    // Get payment details from Stripe
    let paymentDetails;
    try {
      paymentDetails = await getSessionPaymentDetails(sessionId);
    } catch (stripeError) {
      console.error("Error retrieving Stripe session:", stripeError);
      return NextResponse.json(
        { 
          success: false, 
          error: "Failed to retrieve payment details from Stripe",
          sessionId 
        },
        { status: 500 }
      );
    }

    const orderId = paymentDetails.orderId ? parseInt(paymentDetails.orderId as string) : null;

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: "Order ID not found in session" },
        { status: 400 }
      );
    }

    // Get order from database
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        email: true,
        total: true,
        paymentStatus: true,
        stripeSessionId: true,
        stripePaidAt: true,
        items: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Order not found" },
        { status: 404 }
      );
    }

    // Determine payment status
    const isPaid = paymentDetails.paymentStatus === "paid";
    
    // If payment is marked as paid but order status is pending, update it
    if (isPaid && order.paymentStatus !== "completed") {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: "completed",
          status: "PROCESSING",
          stripePaidAt: new Date(),
          stripeSessionId: sessionId,
        },
      });
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          orderId: order.id,
          email: order.email,
          total: order.total,
          paymentStatus: isPaid ? "completed" : order.paymentStatus,
          sessionStatus: paymentDetails.status,
          sessionPaymentStatus: paymentDetails.paymentStatus,
          isPaid,
          amountTotal: paymentDetails.amountTotal,
          stripePaidAt: isPaid ? new Date().toISOString() : order.stripePaidAt?.toISOString(),
          itemCount: order.items.length,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error verifying payment:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
