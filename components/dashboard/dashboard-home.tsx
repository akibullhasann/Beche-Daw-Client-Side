"use client"

import Link from "next/link"
import { ShieldCheck } from "lucide-react"

import {
  AdminOverview,
  BuyerOverview,
  SellerOverview,
} from "@/components/dashboard/dashboard-overview"
import { NotificationsList } from "@/components/notifications-list"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { UserAvatar } from "@/components/user-avatar"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type Role = "user" | "seller" | "admin"

function sellerStatusLabel(status?: string | null) {
  if (status === "approved") return "Approved"
  if (status === "rejected") return "Rejected"
  if (status === "suspended") return "Suspended"
  return "Pending approval"
}

// The first dashboard page. It shows the overview of the logged-in user's role.
export function DashboardHome() {
  const { data: session } = authClient.useSession()
  const user = session?.user

  if (!user) {
    return (
      <main className="space-y-4 p-4 sm:p-6 lg:p-8">
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </main>
    )
  }

  const role = (user.role ?? "user") as Role
  const sellerStatus = (user as { sellerStatus?: string | null }).sellerStatus
  const firstName = user.name.trim().split(" ")[0] || "there"

  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <Card>
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center">
          <UserAvatar
            name={user.name}
            image={user.image}
            className="size-14 text-lg"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                Welcome, {firstName}
              </h1>
              <Badge variant="secondary" className="capitalize">
                {role}
              </Badge>
              {role === "seller" && (
                <Badge
                  variant={sellerStatus === "approved" ? "default" : "outline"}
                  className={cn(
                    sellerStatus === "pending" && "border-chart-4 text-chart-4",
                    (sellerStatus === "rejected" || sellerStatus === "suspended") && "border-destructive text-destructive"
                  )}
                >
                  {sellerStatusLabel(sellerStatus)}
                </Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Here is your Bechedaw account overview.
            </p>
          </div>
        </CardContent>
      </Card>

      {role !== "admin" && <NotificationsList />}

      {role === "user" && <BuyerOverview />}
      {role === "seller" && sellerStatus === "approved" && <SellerOverview />}
      {role === "admin" && <AdminOverview />}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Account details</CardTitle>
            <CardDescription>Information saved to your BetterAuth account</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Name</span>
              <span className="truncate font-medium text-foreground">{user.name}</span>
            </div>
            <Separator />
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Email</span>
              <span className="truncate font-medium text-foreground">{user.email}</span>
            </div>
            <Separator />
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Role</span>
              <span className="font-medium capitalize text-foreground">{role}</span>
            </div>
            {role === "seller" && (
              <>
                <Separator />
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Seller status</span>
                  <span className="font-medium text-foreground">
                    {sellerStatusLabel(sellerStatus)}
                  </span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {role === "seller" && sellerStatus !== "approved" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">What&apos;s next</CardTitle>
              <CardDescription>
                {role === "seller" && sellerStatus === "pending"
                  ? "Your seller account is under review"
                  : "Your role-based workspace"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
              {role === "seller" && sellerStatus === "pending" && (
                <p className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-1 size-4 shrink-0 text-chart-4" aria-hidden="true" />
                  <span>
                    An admin needs to approve your seller account before you can create listings. You can still sign in and browse.
                  </span>
                </p>
              )}
              {role === "seller" && sellerStatus === "rejected" && (
                <p>
                  Your seller application was rejected. Contact support if you believe this is a mistake.
                </p>
              )}
              {role === "seller" && sellerStatus === "suspended" && (
                <p>
                  Your seller account is suspended. Buyers cannot see your listings, but you can still ship paid orders in My Sales. Contact support if you believe this is a mistake.
                </p>
              )}
              <Button
                variant="outline"
                size="sm"
                render={<Link href="/" />}
                nativeButton={false}
              >
                Back to Home
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}
