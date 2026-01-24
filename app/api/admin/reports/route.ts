import { NextRequest, NextResponse } from "next/server"
import { unstable_noStore as noStore } from "next/cache"
import prisma from "@/lib/prisma"
import { CANCELLED } from "dns"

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
        PENDING: "Pending",
        PROCESSING: "Processing",
        SHIPPED: "Shipped",
        DELIVERED: "Delivered",
        CANCELLED: "Cancelled",
      }

      const totalQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0)

      return {
        id: order.id,
        header: `Order #${order.id}`,
        type: "Order",
        status: statusMap[order.status.toLowerCase()] || order.status,
        quantity: totalQuantity,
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
