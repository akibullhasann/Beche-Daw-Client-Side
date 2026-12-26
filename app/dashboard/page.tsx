"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import * as React from "react"
import {
  CreditCard,
  LayoutDashboard,
  ListOrdered,
  LockKeyhole,
  LogOut,
  Package,
  PlusCircle,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Tag,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react"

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
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { UserAvatar } from "@/components/user-avatar"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type Role = "user" | "seller" | "admin"

type NavItem = {
  label: string
  icon: LucideIcon
  ready: boolean
  href?: string
}

const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  user: [
    { label: "Overview", icon: LayoutDashboard, ready: true },
    { label: "My Orders", icon: ListOrdered, ready: true, href: "/dashboard/user/orders" },
    { label: "My Reviews", icon: Star, ready: true, href: "/dashboard/user/reviews" },
    { label: "Become a Seller", icon: Store, ready: true, href: "/dashboard/user/become-seller" },
    { label: "Profile", icon: UserRound, ready: true, href: "/dashboard/user/profile" },
  ],
  seller: [
    { label: "Overview", icon: LayoutDashboard, ready: true },
    { label: "My Listings", icon: Package, ready: true, href: "/dashboard/seller/my-listings" },
    { label: "Create Listing", icon: PlusCircle, ready: true, href: "/dashboard/seller/create-listing" },
    { label: "My Sales", icon: ShoppingBag, ready: true, href: "/dashboard/seller/sales" },
    { label: "My Purchases", icon: ListOrdered, ready: true, href: "/dashboard/seller/purchases" },
    { label: "Profile", icon: UserRound, ready: true, href: "/dashboard/seller/profile" },
  ],
  admin: [
    { label: "Overview", icon: LayoutDashboard, ready: true },
    { label: "Manage Users", icon: Users, ready: true, href: "/dashboard/admin/users" },
    { label: "Manage Sellers", icon: Store, ready: true, href: "/dashboard/admin/sellers" },
    { label: "Manage Listings", icon: Package, ready: true, href: "/dashboard/admin/listings" },
    { label: "Manage Categories", icon: Tag, ready: true, href: "/dashboard/admin/categories" },
    { label: "Manage Orders", icon: ListOrdered, ready: true, href: "/dashboard/admin/orders" },
    { label: "Manage Transactions", icon: CreditCard, ready: true, href: "/dashboard/admin/transactions" },
    { label: "Manage Reviews", icon: Star, ready: true, href: "/dashboard/admin/reviews" },
  ],
}

function sellerStatusLabel(status?: string | null) {
  if (status === "approved") return "Approved"
  if (status === "rejected") return "Rejected"
  return "Pending approval"
}

export default function DashboardPage() {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user ?? null
  const role = (user?.role ?? "user") as Role
  const sellerStatus = (user as { sellerStatus?: string | null } | null)
    ?.sellerStatus

  async function handleLogout() {
    await authClient.signOut()
    router.replace("/")
    router.refresh()
  }

  if (isPending) {
    return (
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarHeader>
            <Skeleton className="h-8 w-full" />
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {Array.from({ length: 5 }).map((_, index) => (
                <SidebarMenuItem key={index}>
                  <Skeleton className="h-9 w-full" />
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <div className="space-y-4 p-6">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-36 w-full rounded-xl" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-32 rounded-xl" />
              <Skeleton className="h-32 rounded-xl" />
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  if (!user) {
    return (
      <main className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-soft text-primary">
              <LockKeyhole className="size-6" aria-hidden="true" />
            </span>
            <CardTitle className="mt-3">Sign in to view your dashboard</CardTitle>
            <CardDescription>
              Your dashboard is private to your account. Log in or create an account to continue.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2.5 sm:grid-cols-2">
            <Button render={<Link href="/login" />} nativeButton={false}>
              Login
            </Button>
            <Button
              variant="outline"
              render={<Link href="/register" />}
              nativeButton={false}
            >
              Register
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  const navItems = NAV_BY_ROLE[role]
  const firstName = user.name.trim().split(" ")[0] || "there"

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader className="border-b border-sidebar-border">
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Store className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-sm font-semibold text-foreground">Bechedaw</p>
              <p className="truncate text-[11px] text-muted-foreground capitalize">{role} dashboard</p>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Menu</SidebarGroupLabel>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton
                      isActive={item.href ? pathname === item.href : item.ready && pathname === "/dashboard"}
                      disabled={!item.ready}
                      tooltip={item.label}
                      render={item.href ? <Link href={item.href} /> : undefined}
                    >
                      <Icon aria-hidden="true" />
                      <span>{item.label}</span>
                      {!item.ready && (
                        <Badge
                          variant="secondary"
                          className="ml-auto text-[10px] group-data-[collapsible=icon]:hidden"
                        >
                          Soon
                        </Badge>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => void handleLogout()} tooltip="Logout">
                <LogOut aria-hidden="true" />
                <span>Logout</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card px-4 sm:px-6">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="h-5" />
          <p className="text-sm font-medium text-muted-foreground">
            Dashboard <span className="mx-1.5">/</span>
            <span className="text-foreground">Overview</span>
          </p>
          <div className="ml-auto flex items-center gap-2.5">
            <UserAvatar
              name={user.name}
              image={user.image}
              className="size-8"
            />
            <span className="hidden max-w-32 truncate text-sm font-medium text-foreground sm:inline">
              {user.name}
            </span>
            <Badge variant="secondary" className="capitalize">
              {role}
            </Badge>
          </div>
        </header>

        <div className="space-y-6 p-4 sm:p-6 lg:p-8">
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
                        sellerStatus === "rejected" && "border-destructive text-destructive"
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
                {role === "user" && (
                  <p>
                    Browse pre-owned goods and place orders once shopping features are connected. You can also apply to become a seller from your dashboard.
                  </p>
                )}
                {role === "seller" && sellerStatus === "pending" && (
                  <p className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-1 size-4 shrink-0 text-chart-4" aria-hidden="true" />
                    <span>
                      An admin needs to approve your seller account before you can create listings. You can still sign in and browse.
                    </span>
                  </p>
                )}
                {role === "seller" && sellerStatus === "approved" && (
                  <p>
                    Your seller account is approved. Listing creation and sales tools will appear here as they are connected.
                  </p>
                )}
                {role === "seller" && sellerStatus === "rejected" && (
                  <p>
                    Your seller application was rejected. Contact support if you believe this is a mistake.
                  </p>
                )}
                {role === "admin" && (
                  <p>
                    Admin tools, including changing user roles and reviewing seller applications, will be added to this dashboard next.
                  </p>
                )}
                <p className="text-xs text-muted-foreground/80">
                  Orders, listings, and analytics will appear here as those features are connected. No sample numbers are shown.
                </p>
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
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
