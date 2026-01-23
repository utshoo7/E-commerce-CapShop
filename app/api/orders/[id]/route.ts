import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Fetch the order first
    const order = await prisma.order.findUnique({
      where: { id: parseInt(id) },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    // Get customer session from cookies
    const customerSessionToken = request.cookies.get('customer-session')?.value;

    // If order has a customerId, require authentication and verify ownership
    if (order.customerId) {
      if (!customerSessionToken) {
        return NextResponse.json(
          { success: false, error: 'Unauthorized - Please log in to view this order' },
          { status: 401 }
        );
      }

      // Decode the session token to get customerId
      let customerId: string;
      try {
        const sessionData = JSON.parse(
          Buffer.from(customerSessionToken, 'base64').toString('utf-8')
        );
        customerId = sessionData.customerId;
      } catch (error) {
        return NextResponse.json(
          { success: false, error: 'Invalid session' },
          { status: 401 }
        );
      }

      if (!customerId) {
        return NextResponse.json(
          { success: false, error: 'Unauthorized' },
          { status: 401 }
        );
      }

      // Check if the order belongs to the current customer
      if (order.customerId !== customerId) {
        return NextResponse.json(
          { success: false, error: 'Unauthorized - This order does not belong to you' },
          { status: 403 }
        );
      }
    }
    // If order has no customerId, it's a guest order - allow viewing

    return NextResponse.json(order, { status: 200 });
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch order', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const { paymentMethod } = body;

    if (!paymentMethod) {
      return NextResponse.json(
        { success: false, error: 'Payment method is required' },
        { status: 400 }
      );
    }

    // Update the order's payment method
    const updatedOrder = await prisma.order.update({
      where: { id: parseInt(id) },
      data: { paymentMethod },
      include: { items: true },
    });

    return NextResponse.json(updatedOrder, { status: 200 });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update order' },
      { status: 500 }
    );
  }
}