"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import * as React from "react"
import {
  ChevronDown,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingBag,
  Store,
  UserRound,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { mockSession, type AppSession } from "@/lib/mock-session"

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
]

function getDashboardHref(role: "user" | "seller" | "admin") {
  if (role === "admin") return "/dashboard/admin"
  if (role === "seller") return "/dashboard/seller"
  return "/dashboard/user"
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const menuRef = React.useRef<HTMLDivElement>(null)

  const session = mockSession
  const user = session?.user ?? null

  React.useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener("mousedown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("mousedown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [])

  function closeMenus() {
    setMobileOpen(false)
    setMenuOpen(false)
  }

  function submitSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const q = search.trim()
    router.push(q ? `/listings?search=${encodeURIComponent(q)}` : "/listings")
    setMobileOpen(false)
  }

  const showMyListings = user?.role === "seller" && user.sellerStatus === "approved"
  const showMyOrders = user?.role === "user" || user?.role === "seller"

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/92 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" onClick={closeMenus} className="group inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform duration-200 group-hover:-translate-y-0.5">
            <Store className="size-5" aria-hidden="true" />
          </span>
          <span className="leading-none">
            <span className="block text-[1.05rem] font-semibold tracking-tight text-foreground">Bechedaw</span>
            <span className="mt-0.5 block text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">Pre-owned marketplace</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => {
            const active = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenus}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active ? "bg-brand-soft text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto hidden items-center gap-3 md:flex">
          <form role="search" onSubmit={submitSearch} className="relative">
            <label htmlFor="desktop-search" className="sr-only">Search pre-owned products</label>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="desktop-search"
              name="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="h-9 w-48 rounded-lg border border-input bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground transition-[width,box-shadow] outline-none focus:w-64 focus:border-ring focus:ring-3 focus:ring-ring/15 lg:w-56"
            />
          </form>

          {!user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Login
              </Link>
              <Button render={<Link href="/register" />} nativeButton={false}>
                Register
              </Button>
            </div>
          ) : (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-background py-1.5 pr-2.5 pl-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-primary" aria-hidden="true">
                  {getInitials(user.name)}
                </span>
                <span className="max-w-28 truncate">{user.name.split(" ")[0]}</span>
                <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", menuOpen && "rotate-180")} aria-hidden="true" />
              </button>

              {menuOpen && (
                <div role="menu" aria-label="Account menu" className="absolute right-0 mt-2 w-60 rounded-xl border border-border bg-popover p-1.5 shadow-lg">
                  <div className="border-b border-border px-3 py-2.5">
                    <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    <p className="mt-1 inline-flex rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-primary capitalize">{user.role}</p>
                  </div>
                  <div className="py-1">
                    <MenuLink href={getDashboardHref(user.role)} icon={<LayoutDashboard className="size-4" />}>Dashboard</MenuLink>
                    {showMyListings && <MenuLink href="/dashboard/seller/listings" icon={<Package className="size-4" />}>My Listings</MenuLink>}
                    {showMyOrders && <MenuLink href={user.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"} icon={<ListOrdered className="size-4" />}>My Orders</MenuLink>}
                    <MenuLink href={user.role === "admin" ? "/dashboard/admin/profile" : user.role === "seller" ? "/dashboard/seller/profile" : "/dashboard/user/profile"} icon={<Settings className="size-4" />}>Profile Settings</MenuLink>
                  </div>
                  <div className="border-t border-border pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => { setMenuOpen(false); router.push("/login") }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <LogOut className="size-4 text-muted-foreground" aria-hidden="true" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          className="ml-auto inline-flex size-9 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div id="mobile-nav" className="border-t border-border bg-background md:hidden">
          <div className="space-y-4 px-4 py-4 sm:px-6">
            <form role="search" onSubmit={submitSearch} className="relative">
              <label htmlFor="mobile-search" className="sr-only">Search pre-owned products</label>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                id="mobile-search"
                name="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search pre-owned products..."
                className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/15"
              />
            </form>

            <nav aria-label="Mobile primary" className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const active = pathname === link.href
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      active ? "bg-brand-soft text-primary" : "text-foreground hover:bg-muted"
                    )}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </nav>

            <div className="border-t border-border pt-4">
              {!user ? (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login" className="inline-flex h-10 items-center justify-center rounded-lg border border-border px-3 text-sm font-medium text-foreground hover:bg-muted">Login</Link>
                  <Link href="/register" className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90">Register</Link>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="mb-3 flex items-center gap-3 px-1">
                    <span className="flex size-9 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-primary">{getInitials(user.name)}</span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground capitalize">{user.role}</p>
                    </div>
                  </div>
                  <MobileMenuLink href={getDashboardHref(user.role)} icon={<LayoutDashboard className="size-4" />}>Dashboard</MobileMenuLink>
                  {showMyListings && <MobileMenuLink href="/dashboard/seller/listings" icon={<Package className="size-4" />}>My Listings</MobileMenuLink>}
                  {showMyOrders && <MobileMenuLink href={user.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"} icon={<ShoppingBag className="size-4" />}>My Orders</MobileMenuLink>}
                  <MobileMenuLink href={user.role === "admin" ? "/dashboard/admin/profile" : user.role === "seller" ? "/dashboard/seller/profile" : "/dashboard/user/profile"} icon={<UserRound className="size-4" />}>Profile Settings</MobileMenuLink>
                  <button type="button" onClick={() => router.push("/login")} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
                    <LogOut className="size-4 text-muted-foreground" aria-hidden="true" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

function MenuLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      role="menuitem"
      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="text-muted-foreground" aria-hidden="true">{icon}</span>
      {children}
    </Link>
  )
}

function MobileMenuLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
      <span className="text-muted-foreground" aria-hidden="true">{icon}</span>
      {children}
    </Link>
  )
}
