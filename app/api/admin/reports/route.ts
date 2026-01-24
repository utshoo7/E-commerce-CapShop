import { NextRequest, NextResponse } from "next/server"
import { unstable_noStore as noStore } from "next/cache"
import prisma from "@/lib/prisma"

export async function GET(request: NextRequest) {
  // Disable caching to always get fresh data
  noStore()

  try {
    // Fetch all orders with their items
    const orders = await prisma.order.findMany({
      include: {
        items: true,
        customer: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Transform orders into report format
    const reports = orders.map((order) => {
      // Map lowercase status values to display status
      const statusMap: { [key: string]: string } = {
        pending: "Pending",
        processing: "Processing",
        shipped: "Shipped",
        delivered: "Delivered",
        cancelled: "Cancelled",
      }

      return {
        id: order.id,
        header: `Order #${order.id}`,
        type: "Order",
        status: statusMap[order.status.toLowerCase()] || order.status,
        target: order.items.length.toString(),
        limit: order.items.reduce((sum, item) => sum + item.quantity, 0).toString(),
        reviewer: order.fullName,
        total: order.total,
        email: order.email,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt,
      }
    })

    return NextResponse.json({
      success: true,
      data: reports,
      total: reports.length,
    })
  } catch (error) {
    console.error("Error fetching reports:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch reports",
      },
      { status: 500 }
    )
  }
}
