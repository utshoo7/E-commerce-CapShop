"use client"

import { useEffect, useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { ChartAreaInteractive } from "@/components/chart-area-interactive"
import { DataTable } from "@/components/data-table"
import { SectionCards } from "@/components/section-cards"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"

interface AnalyticsData {
  totalRevenue: number
  revenueGrowth: number
  newCustomers: number
  customerGrowth: number
  activeAccounts: number
  growthRate: number
  chartData: Array<{
    date: string
    desktop: number
    mobile: number
  }>
}

interface ReportData {
  id: number
  header: string
  type: string
  status: string
  target?: string
  limit?: string
  reviewer: string
  quantity: number
}

export default function Page() {
  const [reports, setReports] = useState<ReportData[]>([])
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    try {
      const [reportsRes, analyticsRes] = await Promise.all([
        fetch("/api/admin/reports", { cache: "no-store" }),
        fetch("/api/admin/analytics", { cache: "no-store" }),
      ])

      const reportsResult = await reportsRes.json()
      const analyticsResult = await analyticsRes.json()

      if (reportsResult.success) {
        setReports(reportsResult.data)
      } else {
        setError("Failed to fetch reports")
      }

      if (analyticsResult.success) {
        setAnalytics(analyticsResult.data)
      } else {
        setError("Failed to fetch analytics")
      }
    } catch (err) {
      console.error("Error fetching data:", err)
      setError("An error occurred while fetching data")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()

    // Refresh data every 5 seconds
    const interval = setInterval(fetchData, 5000)

    return () => clearInterval(interval)
  }, [])

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              {!loading && !error && analytics && (
                <SectionCards
                  totalRevenue={analytics.totalRevenue}
                  revenueGrowth={analytics.revenueGrowth}
                  newCustomers={analytics.newCustomers}
                  customerGrowth={analytics.customerGrowth}
                  activeAccounts={analytics.activeAccounts}
                  growthRate={analytics.growthRate}
                />
              )}
              <div className="px-4 lg:px-6">
                {!loading && !error && analytics && (
                  <ChartAreaInteractive data={analytics.chartData} />
                )}
              </div>
              {loading && <div className="px-4 py-4">Loading dashboard...</div>}
              {error && <div className="px-4 py-4 text-red-600">{error}</div>}
              {!loading && !error && <DataTable data={reports} />}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
