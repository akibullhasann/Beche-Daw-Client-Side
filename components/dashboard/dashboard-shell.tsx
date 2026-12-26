"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  CreditCard,
  Heart,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Package,
  PlusCircle,
  ShoppingBag,
  Star,
  Store,
  Tag,
  UserRound,
  Users,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { UserAvatar } from "@/components/user-avatar"
import { authClient } from "@/lib/auth-client"

type Role = "user" | "seller" | "admin"

const NAV_BY_ROLE = {
  user: [
    { label: "Overview", icon: LayoutDashboard, href: "/dashboard/user" },
    { label: "My Orders", icon: ListOrdered, href: "/dashboard/user/orders" },
    { label: "Wishlist", icon: Heart, href: "/dashboard/user/wishlist" },
    { label: "My Reviews", icon: Star, href: "/dashboard/user/reviews" },
    { label: "Become a Seller", icon: Store, href: "/dashboard/user/become-seller" },
    { label: "Profile", icon: UserRound, href: "/dashboard/user/profile" },
  ],
  seller: [
    { label: "Overview", icon: LayoutDashboard, href: "/dashboard/seller" },
    { label: "My Listings", icon: Package, href: "/dashboard/seller/my-listings" },
    { label: "Create Listing", icon: PlusCircle, href: "/dashboard/seller/create-listing" },
    { label: "My Sales", icon: ShoppingBag, href: "/dashboard/seller/sales" },
    { label: "My Purchases", icon: ListOrdered, href: "/dashboard/seller/purchases" },
    { label: "Wishlist", icon: Heart, href: "/dashboard/user/wishlist" },
    { label: "Profile", icon: UserRound, href: "/dashboard/seller/profile" },
  ],
  admin: [
    { label: "Overview", icon: LayoutDashboard, href: "/dashboard/admin" },
    { label: "Manage Users", icon: Users, href: "/dashboard/admin/users" },
    { label: "Manage Sellers", icon: Store, href: "/dashboard/admin/sellers" },
    { label: "Manage Listings", icon: Package, href: "/dashboard/admin/listings" },
    { label: "Manage Categories", icon: Tag, href: "/dashboard/admin/categories" },
    { label: "Manage Orders", icon: ListOrdered, href: "/dashboard/admin/orders" },
    { label: "Manage Transactions", icon: CreditCard, href: "/dashboard/admin/transactions" },
    { label: "Manage Reviews", icon: Star, href: "/dashboard/admin/reviews" },
    { label: "Profile", icon: UserRound, href: "/dashboard/admin/profile" },
  ],
}

// The sidebar and top bar around every dashboard page.
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { data: session } = authClient.useSession()
  const user = session?.user
  const role = (user?.role ?? "user") as Role
  const navItems = NAV_BY_ROLE[role]
  // Also matches pages inside a section, such as editing a listing.
  const active =
    navItems.slice(1).find((item) => pathname.startsWith(item.href)) ??
    navItems[0]

  return (
    <SidebarProvider className="min-h-[calc(100svh-4rem)]">
      {user && (
        // The navbar is 4rem high, so the sidebar starts below it.
        <Sidebar collapsible="icon" className="top-16 h-[calc(100svh-4rem)]">
          <SidebarHeader className="border-b border-sidebar-border">
            <div className="flex items-center gap-2.5 px-2 py-1.5 group-data-[collapsible=icon]:px-0">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Store className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 group-data-[collapsible=icon]:hidden">
                <p className="truncate text-sm font-semibold text-foreground">Bechedaw</p>
                <p className="truncate text-[11px] text-muted-foreground capitalize">{role} dashboard</p>
              </div>
            </div>
          </SidebarHeader>
          <DashboardNav items={navItems} activeHref={active.href} />
          <SidebarRail />
        </Sidebar>
      )}

      <div className="min-w-0 flex-1">
        {user && (
          <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card px-4 sm:px-6">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="h-5 data-vertical:self-center" />
            <p className="truncate text-sm font-medium text-muted-foreground">
              Dashboard <span className="mx-1.5">/</span>
              <span className="text-foreground">{active.label}</span>
            </p>
            <div className="ml-auto flex items-center gap-2.5">
              <UserAvatar name={user.name} image={user.image} className="size-8" />
              <span className="hidden max-w-32 truncate text-sm font-medium text-foreground sm:inline">
                {user.name}
              </span>
              <Badge variant="secondary" className="capitalize">
                {role}
              </Badge>
            </div>
          </header>
        )}
        {children}
      </div>
    </SidebarProvider>
  )
}

function DashboardNav({
  items,
  activeHref,
}: {
  items: (typeof NAV_BY_ROLE)[Role]
  activeHref: string
}) {
  const router = useRouter()
  const { setOpenMobile } = useSidebar()

  async function handleLogout() {
    await authClient.signOut()
    router.replace("/")
    router.refresh()
  }

  return (
    <>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarMenu>
            {items.map(({ label, icon: Icon, href }) => (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  isActive={href === activeHref}
                  tooltip={label}
                  // On phones the menu covers the page, so close it after a click.
                  onClick={() => setOpenMobile(false)}
                  render={<Link href={href} />}
                >
                  <Icon aria-hidden="true" />
                  <span>{label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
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
    </>
  )
}
