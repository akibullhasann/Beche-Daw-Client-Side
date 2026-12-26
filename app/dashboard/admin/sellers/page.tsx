"use client"

import Link from "next/link"
import * as React from "react"
import {
  ArrowLeft,
  CircleAlert,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Store,
} from "lucide-react"
import { toast } from "sonner"

import { AccountDetails } from "@/components/account-details"
import { BanButton } from "@/components/ban-button"
import { Pagination } from "@/components/pagination"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { UserAvatar } from "@/components/user-avatar"
import { usePagination } from "@/hooks/use-pagination"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type Role = "user" | "seller" | "admin"
type SellerStatus = "pending" | "approved" | "rejected" | "suspended"
type UserRow = {
  id: string
  name: string
  email: string
  role: Role
  sellerStatus: SellerStatus | null
  isBanned: boolean
  image?: string | null
  createdAt?: string | null
  businessName?: string
  businessDescription?: string
  nidOrDocument?: string | null
}

type Filter = "all" | SellerStatus

const FILTERS: { value: Filter; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "suspended", label: "Suspended" },
  { value: "all", label: "All sellers" },
]

export default function AdminSellersPage() {
  const { data: session, isPending } = authClient.useSession()
  const role = (session?.user?.role ?? "user") as Role
  const isAdmin = !isPending && session?.user != null && role === "admin"

  const [users, setUsers] = React.useState<UserRow[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [savingId, setSavingId] = React.useState<string | null>(null)
  const [search, setSearch] = React.useState("")
  const [filter, setFilter] = React.useState<Filter>("pending")
  const paginate = usePagination(`${search}|${filter}`)

  const loadUsers = React.useCallback(async () => {
    try {
      const response = await fetch("/api/admin/users")
      const payload: { data?: UserRow[]; error?: string } = await response.json()
      if (!response.ok || !payload.data) {
        throw new Error(payload.error ?? "Could not load sellers.")
      }
      setUsers(payload.data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load sellers.")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    if (!isAdmin) return
    let cancelled = false
    fetch("/api/admin/users")
      .then(async (response) => ({
        ok: response.ok,
        payload: (await response.json()) as { data?: UserRow[]; error?: string },
      }))
      .then(({ ok, payload }) => {
        if (cancelled) return
        if (!ok || !payload.data) {
          throw new Error(payload.error ?? "Could not load sellers.")
        }
        setUsers(payload.data)
        setError(null)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load sellers.")
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [isAdmin])

  // Saves one change (review, suspend or ban) and shows the message.
  async function updateSeller(
    user: UserRow,
    body: { sellerStatus: SellerStatus } | { isSuspended: boolean } | { isBanned: boolean },
    message: string
  ) {
    setSavingId(user.id)
    setError(null)
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const payload: { data?: UserRow; error?: string } = await response.json()
      if (!response.ok || !payload.data) {
        throw new Error(payload.error ?? "Could not update seller status.")
      }
      setUsers((prev) => prev.map((u) => (u.id === user.id ? payload.data! : u)))
      toast.success(`${user.name}: ${message}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update seller status.")
    } finally {
      setSavingId(null)
    }
  }

  if (isPending) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="mt-6 h-96 w-full rounded-xl" />
      </main>
    )
  }

  if (!isAdmin) {
    return (
      <main className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-soft text-primary">
              <ShieldCheck className="size-6" aria-hidden="true" />
            </span>
            <CardTitle className="mt-3">Admin access required</CardTitle>
            <CardDescription>
              Only admins can manage seller applications.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center gap-2.5">
            <Button render={<Link href="/dashboard" />} nativeButton={false}>
              Back to Dashboard
            </Button>
            {!session?.user && (
              <Button variant="outline" render={<Link href="/login" />} nativeButton={false}>
                Login
              </Button>
            )}
          </CardContent>
        </Card>
      </main>
    )
  }

  const sellers = users.filter(
    (u) => u.role === "seller" || (u.role === "user" && u.sellerStatus)
  )
  const counts = {
    all: sellers.length,
    pending: sellers.filter((s) => (s.sellerStatus ?? "pending") === "pending").length,
    approved: sellers.filter((s) => s.sellerStatus === "approved").length,
    rejected: sellers.filter((s) => s.sellerStatus === "rejected").length,
    suspended: sellers.filter((s) => s.sellerStatus === "suspended").length,
  }

  const query = search.trim().toLowerCase()
  const visible = sellers.filter((seller) => {
    const status = (seller.sellerStatus ?? "pending") as SellerStatus
    if (filter !== "all" && status !== filter) return false
    if (!query) return true
    return seller.name.toLowerCase().includes(query) || seller.email.toLowerCase().includes(query)
  })
  const { pageItems, paging } = paginate(visible)

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Button
            variant="ghost"
            size="sm"
            render={<Link href="/dashboard" />}
            nativeButton={false}
            className="-ml-2"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Dashboard
          </Button>
          <div className="mt-2 flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-primary">
              <Store className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">Manage Sellers</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Approve, reject, suspend or ban seller accounts.
              </p>
            </div>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setLoading(true)
            void loadUsers()
          }}
          disabled={loading}
        >
          <RefreshCw className={cn("size-4", loading && "animate-spin")} aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {error && (
        <div role="alert" className="mt-4 flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <Card className="mt-6">
        <CardHeader className="gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Seller applications</CardTitle>
              <CardDescription>Approve sellers to let them create listings. Reject to block selling.</CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or email"
                aria-label="Search sellers"
                className="pl-9"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors",
                  filter === item.value
                    ? "border-primary bg-brand-soft text-primary"
                    : "border-border bg-background text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                )}
              >
                <span>{item.label}</span>
                <span className={cn("rounded-full px-1.5 py-0.5 text-[11px]", filter === item.value ? "bg-primary/10" : "bg-muted text-muted-foreground")}>
                  {counts[item.value]}
                </span>
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-14 w-full" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {search || filter !== "all" ? "No sellers match this view." : "No seller accounts yet."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                    <th className="py-3 pr-4">Seller</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Signed up</th>
                    <th className="py-3 pl-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((seller) => {
                    const status = (seller.sellerStatus ?? "pending") as SellerStatus
                    const saving = savingId === seller.id
                    return (
                      <tr key={seller.id} className="border-b border-border last:border-0">
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-2.5">
                            <UserAvatar name={seller.name} image={seller.image} className="size-9 text-xs" />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-foreground">{seller.name}</p>
                              <p className="truncate text-xs text-muted-foreground">{seller.email}</p>
                              {seller.businessName && (
                                <p className="mt-1 max-w-md text-xs break-words whitespace-pre-line text-muted-foreground">
                                  <span className="font-medium text-foreground">{seller.businessName}</span>: {seller.businessDescription}
                                </p>
                              )}
                              {seller.nidOrDocument && (
                                <a href={seller.nidOrDocument} target="_blank" rel="noreferrer" className="text-xs font-medium text-primary underline">
                                  View NID or document
                                </a>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant="outline"
                            className={cn(
                              "capitalize",
                              status === "approved" && "border-primary text-primary",
                              (status === "rejected" || status === "suspended") && "border-destructive text-destructive",
                              status === "pending" && "border-chart-4 text-chart-4"
                            )}
                          >
                            {status}
                          </Badge>
                          {seller.isBanned && (
                            <Badge variant="destructive" className="ml-1.5">Banned</Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {seller.createdAt ? new Date(seller.createdAt).toLocaleDateString("en-GB") : "—"}
                        </td>
                        <td className="py-3 pl-4">
                          <div className="flex items-center justify-end gap-2">
                            <AccountDetails account={seller} show="sales" />
                            {(status === "pending" || status === "rejected") && (
                              <Button size="sm" disabled={saving} onClick={() => void updateSeller(seller, { sellerStatus: "approved" }, "seller approved.")}>
                                {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : "Approve"}
                              </Button>
                            )}
                            {(status === "pending" || status === "approved") && (
                              <Button
                                size="sm"
                                variant={status === "approved" ? "outline" : "ghost"}
                                disabled={saving}
                                onClick={() => void updateSeller(seller, { sellerStatus: "rejected" }, "seller rejected.")}
                              >
                                Reject
                              </Button>
                            )}
                            {(status === "approved" || status === "suspended") && (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={saving}
                                onClick={() =>
                                  void updateSeller(
                                    seller,
                                    { isSuspended: status === "approved" },
                                    status === "approved" ? "seller suspended." : "seller approved again."
                                  )
                                }
                              >
                                {status === "approved" ? "Suspend" : "Unsuspend"}
                              </Button>
                            )}
                            <BanButton
                              isBanned={seller.isBanned}
                              disabled={saving}
                              onClick={() =>
                                void updateSeller(
                                  seller,
                                  { isBanned: !seller.isBanned },
                                  seller.isBanned ? "unbanned." : "banned and logged out."
                                )
                              }
                            />
                            {status === "approved" && <span className="text-xs text-muted-foreground">Can create listings</span>}
                            {(status === "rejected" || status === "suspended") && <span className="text-xs text-muted-foreground">Blocked from selling</span>}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          <Pagination {...paging} />
        </CardContent>
      </Card>
    </main>
  )
}
