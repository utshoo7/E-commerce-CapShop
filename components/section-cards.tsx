import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface SectionCardsProps {
  totalRevenue?: number
  revenueGrowth?: number
  newCustomers?: number
  customerGrowth?: number
  activeAccounts?: number
  growthRate?: number
}

export function SectionCards({
  totalRevenue = 0,
  revenueGrowth = 0,
  newCustomers = 0,
  customerGrowth = 0,
  activeAccounts = 0,
  growthRate = 0,
}: SectionCardsProps) {
  const getTrendIcon = (value: number) => 
    value >= 0 ? <IconTrendingUp /> : <IconTrendingDown />

  const formatCurrency = (value: number) => {
    return "৳ " + new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
    }).format(Math.round(value))
  }

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat("en-US").format(value)
  }

  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Revenue</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {formatCurrency(totalRevenue)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              {getTrendIcon(revenueGrowth)}
              {revenueGrowth >= 0 ? "+" : ""}{revenueGrowth.toFixed(1)}%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {revenueGrowth >= 0 ? "Trending up" : "Trending down"} this month{" "}
            {getTrendIcon(revenueGrowth) && <div className="size-4" />}
          </div>
          <div className="text-muted-foreground">
            Based on last 30 days
          </div>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>New Customers</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {formatNumber(newCustomers)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              {getTrendIcon(customerGrowth)}
              {customerGrowth >= 0 ? "+" : ""}{customerGrowth.toFixed(1)}%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {customerGrowth >= 0 ? "Up" : "Down"} {Math.abs(customerGrowth).toFixed(1)}% this period{" "}
            {getTrendIcon(customerGrowth) && <div className="size-4" />}
          </div>
          <div className="text-muted-foreground">
            {customerGrowth >= 0 ? "Acquisition is strong" : "Acquisition needs attention"}
          </div>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Active Accounts</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {formatNumber(activeAccounts)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <IconTrendingUp />
              {activeAccounts > 0 ? "Active" : "0"}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            User retention <IconTrendingUp className="size-4" />
          </div>
          <div className="text-muted-foreground">Active users in system</div>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Growth Rate</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {growthRate.toFixed(1)}%
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              {getTrendIcon(growthRate)}
              {growthRate >= 0 ? "+" : ""}{growthRate.toFixed(1)}%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {growthRate >= 0 ? "Steady" : "Declining"} performance {growthRate >= 0 ? "increase" : "decrease"}{" "}
            {getTrendIcon(growthRate) && <div className="size-4" />}
          </div>
          <div className="text-muted-foreground">Revenue growth compared to previous period</div>
        </CardFooter>
      </Card>
    </div>
  )
}
