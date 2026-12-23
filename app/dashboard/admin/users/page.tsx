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
} from "lucide-react"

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
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type Role = "user" | "seller" | "admin"
type UserRow = {
  id: string
  name: string
  email: string
  role: Role
  sellerStatus: "pending" | "approved" | "rejected" | null
  image?: string | null
  createdAt?: string | null
}

const ROLES: Role[] = ["user", "seller", "admin"]

export default function AdminUsersPage() {
  const { data: session, isPending } = authClient.useSession()
  const role = (session?.user?.role ?? "user") as Role
  const isAdmin = !isPending && session?.user != null && role === "admin"

  const [users, setUsers] = React.useState<UserRow[]>([])
  const [selectedRoles, setSelectedRoles] = React.useState<Record<string, Role>>({})
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)
  const [savingId, setSavingId] = React.useState<string | null>(null)
  const [search, setSearch] = React.useState("")

  const loadUsers = React.useCallback(async () => {
    try {
      const response = await fetch("/api/admin/users")
      const payload: { data?: UserRow[]; error?: string } = await response.json()
      if (!response.ok || !payload.data) {
        throw new Error(payload.error ?? "Could not load users.")
      }
      setUsers(payload.data)
      setError(null)
      setSelectedRoles(
        Object.fromEntries(payload.data.map((u) => [u.id, u.role]))
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load users.")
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
          throw new Error(payload.error ?? "Could not load users.")
        }
        setUsers(payload.data)
        setError(null)
        setSelectedRoles(
          Object.fromEntries(payload.data.map((u) => [u.id, u.role]))
        )
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load users.")
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [isAdmin])

  async function handleSaveRole(user: UserRow) {
    const nextRole = selectedRoles[user.id] ?? user.role
    if (nextRole === user.role) return

    setSavingId(user.id)
    setNotice(null)
    setError(null)
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      })
      const payload: { data?: UserRow; error?: string } = await response.json()
      if (!response.ok || !payload.data) {
        throw new Error(payload.error ?? "Could not update role.")
      }
      setUsers((prev) => prev.map((u) => (u.id === user.id ? payload.data! : u)))
      setNotice(
        `${user.name}: role changed to ${nextRole}` +
          (nextRole === "seller" ? " (seller status: pending approval)" : "")
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update role.")
    } finally {
      setSavingId(null)
    }
  }

  async function handleSellerStatus(user: UserRow, sellerStatus: "approved" | "rejected") {
    setSavingId(user.id)
    setNotice(null)
    setError(null)
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sellerStatus }),
      })
      const payload: { data?: UserRow; error?: string } = await response.json()
      if (!response.ok || !payload.data) {
        throw new Error(payload.error ?? "Could not update seller status.")
      }
      setUsers((prev) => prev.map((u) => (u.id === user.id ? payload.data! : u)))
      setNotice(
        `${user.name}: seller ${sellerStatus === "approved" ? "approved" : "rejected"}.`
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update seller status.")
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
              Only admins can manage user roles. Sign in with an admin account to continue.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center gap-2.5">
            <Button render={<Link href="/dashboard" />} nativeButton={false}>
              Back to Dashboard
            </Button>
            {!session?.user && (
              <Button
                variant="outline"
                render={<Link href="/login" />}
                nativeButton={false}
              >
                Login
              </Button>
            )}
          </CardContent>
        </Card>
      </main>
    )
  }

  const query = search.trim().toLowerCase()
  const visibleUsers = query
    ? users.filter(
        (u) =>
          u.name.toLowerCase().includes(query) ||
          u.email.toLowerCase().includes(query)
      )
    : users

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
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            Manage Users
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Change a user&apos;s role. New sellers stay pending until you approve them.
          </p>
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

      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="mt-4 rounded-lg border border-primary/20 bg-brand-soft px-3.5 py-2.5 text-sm text-primary"
        >
          {notice}
        </p>
      )}
      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <Card className="mt-6">
        <CardHeader className="gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Users</CardTitle>
            <CardDescription>
              Showing up to 100 accounts from MongoDB
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email"
              aria-label="Search users"
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : visibleUsers.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {search ? "No users match your search." : "No users found yet."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                    <th className="py-3 pr-4">User</th>
                    <th className="px-4 py-3">Current role</th>
                    <th className="px-4 py-3">Seller status</th>
                    <th className="py-3 pl-4 text-right">Change role</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleUsers.map((user) => {
                    const selected = selectedRoles[user.id] ?? user.role
                    const dirty = selected !== user.role
                    const saving = savingId === user.id
                    return (
                      <tr key={user.id} className="border-b border-border last:border-0">
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-2.5">
                            <UserAvatar
                              name={user.name}
                              image={user.image}
                              className="size-8 text-xs"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-foreground">
                                {user.name}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="secondary" className="capitalize">
                            {user.role}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          {user.role === "seller" ? (
                            <div className="flex items-center gap-2">
                              <Badge
                                variant="outline"
                                className={cn(
                                  user.sellerStatus === "approved" && "border-primary text-primary",
                                  user.sellerStatus === "rejected" && "border-destructive text-destructive"
                                )}
                              >
                                {user.sellerStatus ?? "pending"}
                              </Badge>
                              {user.sellerStatus !== "approved" && (
                                <Button
                                  size="xs"
                                  variant="outline"
                                  disabled={saving}
                                  onClick={() => void handleSellerStatus(user, "approved")}
                                >
                                  Approve
                                </Button>
                              )}
                              {user.sellerStatus !== "rejected" && (
                                <Button
                                  size="xs"
                                  variant="ghost"
                                  disabled={saving}
                                  onClick={() => void handleSellerStatus(user, "rejected")}
                                >
                                  Reject
                                </Button>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="py-3 pl-4">
                          <div className="flex items-center justify-end gap-2">
                            <select
                              aria-label={`Role for ${user.name}`}
                              value={selected}
                              disabled={saving}
                              onChange={(e) =>
                                setSelectedRoles((prev) => ({
                                  ...prev,
                                  [user.id]: e.target.value as Role,
                                }))
                              }
                              className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm capitalize text-foreground outline-none focus:border-ring focus:ring-3 focus:ring-ring/15 disabled:opacity-60"
                            >
                              {ROLES.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                            <Button
                              size="sm"
                              disabled={!dirty || saving}
                              onClick={() => void handleSaveRole(user)}
                            >
                              {saving ? (
                                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                              ) : (
                                "Save"
                              )}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
