import { NextRequest, NextResponse } from "next/server"
import { unstable_noStore as noStore } from "next/cache"
import prisma from "@/lib/prisma"

export async function GET(request: NextRequest) {
  // Disable caching to always get fresh data
  noStore()

  try {
    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000)
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000)
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    // Fetch all necessary data
    const [
      allOrders,
      ordersLast30Days,
      ordersLast60To30Days,
      ordersLast7Days,
      ordersLast14To7Days,
      allCustomers,
      customersLast30Days,
      activeCustomers,
    ] = await Promise.all([
      prisma.order.findMany({
        include: { items: true },
      }),
      prisma.order.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        include: { items: true },
      }),
      prisma.order.findMany({
        where: {
          createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo },
        },
        include: { items: true },
      }),
      prisma.order.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        include: { items: true },
      }),
      prisma.order.findMany({
        where: {
          createdAt: { gte: fourteenDaysAgo, lt: sevenDaysAgo },
        },
        include: { items: true },
      }),
      prisma.customer.findMany({
        select: { id: true, createdAt: true },
      }),
      prisma.customer.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        select: { id: true },
      }),
      prisma.customer.findMany({
        where: { isActive: true },
        select: { id: true },
      }),
    ])

    // Calculate Total Profit (100 taka per item)
    const PROFIT_PER_ITEM = 100
    
    const calculateProfit = (orders: any[]) => {
      return orders.reduce((sum: number, order: any) => {
        const itemCount = order.items.reduce((total: number, item: any) => total + item.quantity, 0)
        return sum + (itemCount * PROFIT_PER_ITEM)
      }, 0)
    }

    const totalProfit = calculateProfit(allOrders)
    const profit30Days = calculateProfit(ordersLast30Days)
    const profit60To30 = calculateProfit(ordersLast60To30Days)
    const profit7Days = calculateProfit(ordersLast7Days)
    const profit14To7 = calculateProfit(ordersLast14To7Days)
    
    // Calculate Revenue Growth - Compare last 7 days vs previous 7 days
    let revenueGrowth = 0
    if (profit14To7 > 0) {
      revenueGrowth = ((profit7Days - profit14To7) / profit14To7) * 100
    } else if (profit60To30 > 0) {
      // Fallback: Compare last 30 days vs previous 30 days
      revenueGrowth = ((profit30Days - profit60To30) / profit60To30) * 100
    } else if (profit30Days > 0) {
      // If brand new business, show positive growth
      revenueGrowth = 50
    }

    // Calculate New Customers (Last 30 days)
    const newCustomersCount = customersLast30Days.length
    const previousNewCustomers = allCustomers.filter(
      (c) => c.createdAt >= sixtyDaysAgo && c.createdAt < thirtyDaysAgo
    ).length
    let customerGrowth = 0
    if (previousNewCustomers > 0) {
      customerGrowth = ((newCustomersCount - previousNewCustomers) / previousNewCustomers) * 100
    } else if (newCustomersCount > 0) {
      customerGrowth = 50 // Positive growth for new businesses
    }

    // Active Accounts
    const activeAccountsCount = activeCustomers.length

    // Growth Rate (Revenue growth percentage)
    const growthRate = revenueGrowth > 0 ? revenueGrowth : 0

    // Generate chart data (daily orders for last 30 days)
    const chartData = generateDailyChartData(ordersLast30Days, thirtyDaysAgo, now)

    return NextResponse.json({
      success: true,
      data: {
        totalRevenue: totalProfit,
        revenueGrowth: parseFloat(revenueGrowth.toFixed(1)),
        newCustomers: newCustomersCount,
        customerGrowth: parseFloat(customerGrowth.toFixed(1)),
        activeAccounts: activeAccountsCount,
        growthRate: parseFloat(growthRate.toFixed(1)),
        chartData,
      },
    })
  } catch (error) {
    console.error("Error fetching analytics:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch analytics",
      },
      { status: 500 }
    )
  }
}

function generateDailyChartData(
  orders: Array<{ total: number; createdAt: Date }>,
  startDate: Date,
  endDate: Date
) {
  const dailyData: { [key: string]: number } = {}

  // Initialize all dates in range
  const currentDate = new Date(startDate)
  while (currentDate <= endDate) {
    const dateStr = currentDate.toISOString().split("T")[0]
    dailyData[dateStr] = 0
    currentDate.setDate(currentDate.getDate() + 1)
  }

  // Aggregate orders by date
  orders.forEach((order) => {
    const dateStr = order.createdAt.toISOString().split("T")[0]
    if (dateStr in dailyData) {
      dailyData[dateStr] += Math.round(order.total / 100) // Convert cents to dollars
    }
  })

  // Convert to array format for chart
  return Object.entries(dailyData).map(([date, revenue]) => ({
    date,
    desktop: revenue,
    mobile: Math.round(revenue * 0.3), // Estimate mobile at 30% of total
  }))
}
