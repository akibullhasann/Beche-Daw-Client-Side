"use client"

import Image from "next/image"
import Link from "next/link"
import * as React from "react"
import {
  ArrowLeft,
  ArrowUpDown,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Eye,
  Grid2X2,
  ImagePlus,
  LayoutList,
  MapPin,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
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
import { authClient } from "@/lib/auth-client"
import { categoryLabel } from "@/lib/categories"
import { cn } from "@/lib/utils"

type Role = "user" | "seller" | "admin"
type ListingStatus = "pending" | "approved" | "rejected" | "sold"

type ApiListing = {
  _id: string
  title: string
  description?: string
  images?: string[]
  price: number
  categoryId?: string
  condition?: string
  location: string
  status?: string
  views?: number
  createdAt?: string
}

type Listing = {
  id: string
  title: string
  image?: string
  category: string
  condition: string
  price: number
  location: string
  status: ListingStatus
  views: number
  createdAt: string
  createdOrder: number
}

const STATUS_FILTERS: { value: "all" | ListingStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Live" },
  { value: "sold", label: "Sold" },
  { value: "rejected", label: "Rejected" },
]

const STATUS_STYLES: Record<ListingStatus, string> = {
  approved: "border-[#1E8E5A]/30 bg-[#E7F3EE] text-[#18634A]",
  pending: "border-[#D89A1E]/35 bg-[#FDF5E3] text-[#9A6B08]",
  sold: "border-border bg-muted text-muted-foreground",
  rejected: "border-[#D9534F]/30 bg-[#FCECEB] text-[#B43B37]",
}

const STATUS_LABELS: Record<ListingStatus, string> = {
  approved: "Live",
  pending: "Pending review",
  sold: "Sold",
  rejected: "Rejected",
}

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
}

function formatPrice(value: number) {
  return `£${value.toLocaleString("en-GB", { maximumFractionDigits: 2 })}`
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

// Maps a MongoDB listing document from Express into the shape used by this page.
function toListing(item: ApiListing): Listing {
  const rawStatus = item.status ?? "pending"
  // "approved" vs "active" is an open decision; display both public-visible states as Live.
  const status: ListingStatus =
    rawStatus === "approved" || rawStatus === "active"
      ? "approved"
      : rawStatus === "pending" ||
          rawStatus === "rejected" ||
          rawStatus === "sold"
        ? rawStatus
        : "pending"

  return {
    id: String(item._id),
    title: item.title,
    image: item.images?.[0],
    category: categoryLabel(item.categoryId),
    condition: CONDITION_LABELS[item.condition ?? ""] ?? "Pre-owned",
    price: Number(item.price) || 0,
    location: item.location || "Location not set",
    status,
    views: Number(item.views) || 0,
    createdAt: formatDate(item.createdAt ?? ""),
    createdOrder: Date.parse(item.createdAt ?? "") || 0,
  }
}

function ListingArtwork({ image, title }: { image?: string; title: string }) {
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#E7F3EE] to-[#D5E9E0]">
      {image ? (
        <Image
          src={image}
          alt={title}
          fill
          unoptimized
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <>
          <div className="absolute -top-10 -right-10 size-32 rounded-full bg-white/35 blur-xl" />
          <div className="absolute -bottom-12 -left-8 size-36 rounded-full bg-white/25 blur-xl" />
          <span className="relative flex size-16 items-center justify-center rounded-2xl border border-white/60 bg-white/50 text-primary/70 shadow-sm backdrop-blur-xs">
            <ImagePlus className="size-7" aria-hidden="true" />
          </span>
        </>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: ListingStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5 border px-2 py-0.5 text-xs font-medium", STATUS_STYLES[status])}
    >
      {status === "approved" && <CheckCircle2 className="size-3" aria-hidden="true" />}
      {status === "pending" && <Clock3 className="size-3" aria-hidden="true" />}
      {status === "rejected" && <CircleAlert className="size-3" aria-hidden="true" />}
      {STATUS_LABELS[status]}
    </Badge>
  )
}

export default function MyListingsPage() {
  const { data: session, isPending } = authClient.useSession()
  const role = (session?.user?.role ?? "user") as Role
  const sellerStatus = (session?.user as { sellerStatus?: string | null } | null)
    ?.sellerStatus

  const [listings, setListings] = React.useState<Listing[]>([])
  const [loading, setLoading] = React.useState(false)
  const [loaded, setLoaded] = React.useState(false)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [statusFilter, setStatusFilter] = React.useState<"all" | ListingStatus>("all")
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState<"newest" | "price_asc" | "price_desc" | "popular">("newest")
  const [view, setView] = React.useState<"grid" | "table">("grid")
  const [notice, setNotice] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (role !== "seller") return
    let cancelled = false

    fetch("/api/listings")
      .then(async (response) => ({
        ok: response.ok,
        payload: (await response.json()) as {
          data?: ApiListing[]
          error?: string
        },
      }))
      .then(({ ok, payload }) => {
        if (cancelled) return
        if (!ok || !payload.data) {
          throw new Error(payload.error ?? "Could not load your listings.")
        }
        setListings(payload.data.map(toListing))
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "Could not load your listings."
          )
        }
      })
      .finally(() => {
        if (!cancelled) setLoaded(true)
      })

    return () => {
      cancelled = true
    }
  }, [role])

  async function handleRefresh() {
    setLoading(true)
    try {
      const response = await fetch("/api/listings")
      const payload: { data?: ApiListing[]; error?: string } = await response.json()
      if (!response.ok || !payload.data) {
        throw new Error(payload.error ?? "Could not load your listings.")
      }
      setListings(payload.data.map(toListing))
      setLoadError(null)
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not load your listings."
      )
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }

  const counts = React.useMemo(
    () => ({
      all: listings.length,
      pending: listings.filter((l) => l.status === "pending").length,
      approved: listings.filter((l) => l.status === "approved").length,
      sold: listings.filter((l) => l.status === "sold").length,
      rejected: listings.filter((l) => l.status === "rejected").length,
    }),
    [listings]
  )

  const visibleListings = React.useMemo(() => {
    const search = query.trim().toLowerCase()
    const filtered = listings.filter((listing) => {
      const matchesStatus = statusFilter === "all" || listing.status === statusFilter
      const matchesQuery =
        !search ||
        listing.title.toLowerCase().includes(search) ||
        listing.category.toLowerCase().includes(search) ||
        listing.location.toLowerCase().includes(search)
      return matchesStatus && matchesQuery
    })

    return [...filtered].sort((a, b) => {
      if (sort === "price_asc") return a.price - b.price
      if (sort === "price_desc") return b.price - a.price
      if (sort === "popular") return b.views - a.views
      return b.createdOrder - a.createdOrder
    })
  }, [listings, statusFilter, query, sort])

  function clearFilters() {
    setStatusFilter("all")
    setQuery("")
    setSort("newest")
  }

  if (isPending || (role === "seller" && (!loaded || loading))) {
    return (
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-9 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-80 rounded-xl" />
          ))}
        </div>
      </main>
    )
  }

  if (role !== "seller") {
    return (
      <main className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-soft text-primary">
              <ShieldCheck className="size-6" aria-hidden="true" />
            </span>
            <CardTitle className="mt-3">Seller access required</CardTitle>
            <CardDescription>
              My Listings is available to seller accounts. Sign in with a seller account to continue.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center gap-2.5">
            <Button render={<Link href="/dashboard" />} nativeButton={false}>
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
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
          <div className="mt-2 flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-primary">
              <Package className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                My Listings
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Manage your items, track review status, and see how buyers find them.
              </p>
            </div>
          </div>
        </div>
        <Button
          render={<Link href="/dashboard/seller/create-listing" />}
          nativeButton={false}
          className="shadow-sm"
        >
          <Plus className="size-4" aria-hidden="true" />
          Create listing
        </Button>
      </div>

      {sellerStatus === "pending" && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#D89A1E]/30 bg-[#FDF5E3] px-4 py-3 text-sm text-[#9A6B08]">
          <Clock3 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            Your seller account is pending admin approval. Listing creation is available after approval.
          </p>
        </div>
      )}

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-start gap-3 rounded-xl border border-primary/20 bg-brand-soft px-4 py-3 text-sm text-primary"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {loadError ? (
        <Card className="mt-6">
          <CardContent className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <CircleAlert className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Could not load your listings
            </h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">{loadError}</p>
            <Button variant="outline" className="mt-5" onClick={handleRefresh}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Summary tiles */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Total listings",
                value: counts.all,
                hint: "Across all statuses",
                icon: Package,
                tone: "bg-brand-soft text-primary",
              },
              {
                label: "Pending review",
                value: counts.pending,
                hint: "Awaiting admin approval",
                icon: Clock3,
                tone: "bg-[#FDF5E3] text-[#9A6B08]",
              },
              {
                label: "Live on marketplace",
                value: counts.approved,
                hint: "Visible to buyers",
                icon: CheckCircle2,
                tone: "bg-[#E7F3EE] text-[#18634A]",
              },
              {
                label: "Sold",
                value: counts.sold,
                hint: "Completed sales",
                icon: ShieldCheck,
                tone: "bg-[#EEF5FB] text-[#215C8C]",
              },
            ].map((stat) => {
              const Icon = stat.icon
              return (
                <Card key={stat.label} className="transition-shadow hover:shadow-sm">
                  <CardContent className="flex items-center gap-3.5 pt-5">
                    <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", stat.tone)}>
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                      <p className="mt-0.5 text-2xl font-semibold tracking-tight text-foreground">
                        {stat.value}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">{stat.hint}</p>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Toolbar */}
          <Card className="mt-6">
            <CardContent className="space-y-4 pt-5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
                  {STATUS_FILTERS.map((filter) => {
                    const active = statusFilter === filter.value
                    return (
                      <button
                        key={filter.value}
                        type="button"
                        onClick={() => setStatusFilter(filter.value)}
                        aria-pressed={active}
                        className={cn(
                          "inline-flex min-h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors",
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                        )}
                      >
                        {filter.label}
                        <span
                          className={cn(
                            "rounded-full px-1.5 py-0.5 text-[11px] tabular-nums",
                            active ? "bg-white/20" : "bg-muted text-muted-foreground"
                          )}
                        >
                          {counts[filter.value]}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative min-w-0 flex-1 sm:w-60 sm:flex-none">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search your listings"
                      aria-label="Search your listings"
                      className="pl-9"
                    />
                  </div>
                  <div className="relative">
                    <ArrowUpDown
                      className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <select
                      aria-label="Sort listings"
                      value={sort}
                      onChange={(e) =>
                        setSort(e.target.value as "newest" | "price_asc" | "price_desc" | "popular")
                      }
                      className="h-9 rounded-lg border border-input bg-background py-1 pr-3 pl-8 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
                    >
                      <option value="newest">Newest first</option>
                      <option value="price_asc">Price: low to high</option>
                      <option value="price_desc">Price: high to low</option>
                      <option value="popular">Most viewed</option>
                    </select>
                  </div>
                  <div className="flex rounded-lg border border-border bg-background p-0.5" role="group" aria-label="View mode">
                    <button
                      type="button"
                      onClick={() => setView("grid")}
                      aria-label="Grid view"
                      aria-pressed={view === "grid"}
                      className={cn(
                        "flex size-8 items-center justify-center rounded-md transition-colors",
                        view === "grid" ? "bg-brand-soft text-primary" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Grid2X2 className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setView("table")}
                      aria-label="Table view"
                      aria-pressed={view === "table"}
                      className={cn(
                        "flex size-8 items-center justify-center rounded-md transition-colors",
                        view === "table" ? "bg-brand-soft text-primary" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <LayoutList className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-9"
                    aria-label="Refresh listings"
                    onClick={handleRefresh}
                  >
                    <RefreshCw className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {visibleListings.length === 0 ? (
            <Card className="mt-6">
              <CardContent className="flex flex-col items-center px-6 py-16 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-brand-soft text-primary">
                  <Package className="size-6" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-lg font-semibold text-foreground">
                  {query || statusFilter !== "all"
                    ? "No listings match your filters"
                    : "You haven't created any listings yet"}
                </h2>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  {query || statusFilter !== "all"
                    ? "Try another search or clear your filters to see all your items."
                    : "Add your first pre-owned item with clear photos and an honest description."}
                </p>
                <div className="mt-5 flex gap-2.5">
                  {(query || statusFilter !== "all") && (
                    <Button variant="outline" onClick={clearFilters}>
                      Clear filters
                    </Button>
                  )}
                  <Button render={<Link href="/dashboard/seller/create-listing" />} nativeButton={false}>
                    <Plus className="size-4" aria-hidden="true" />
                    Create listing
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : view === "grid" ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleListings.map((listing) => (
                <Card
                  key={listing.id}
                  className="group overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative">
                    <ListingArtwork image={listing.image} title={listing.title} />
                    <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
                      <Badge
                        variant="secondary"
                        className="border border-white/70 bg-white/90 text-foreground shadow-sm backdrop-blur-xs"
                      >
                        {listing.condition}
                      </Badge>
                      <StatusBadge status={listing.status} />
                    </div>
                  </div>

                  <CardContent className="space-y-3 pt-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium tracking-wide text-primary uppercase">
                          {listing.category}
                        </p>
                        <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-6 text-foreground">
                          {listing.title}
                        </h3>
                      </div>
                      <p className="shrink-0 text-lg font-bold tracking-tight text-[#D96A32]">
                        {formatPrice(listing.price)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5" aria-hidden="true" />
                        {listing.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="size-3.5" aria-hidden="true" />
                        {listing.views} views
                      </span>
                    </div>

                    {listing.status === "pending" && (
                      <p className="rounded-lg bg-[#FDF5E3] px-3 py-2 text-xs text-[#9A6B08]">
                        Pending admin approval — not visible to buyers yet.
                      </p>
                    )}
                    {listing.status === "rejected" && (
                      <p className="rounded-lg bg-[#FCECEB] px-3 py-2 text-xs text-[#B43B37]">
                        Rejected by moderation — edit and resubmit when ready.
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                      <span className="text-[11px] text-muted-foreground">Added {listing.createdAt}</span>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2.5 text-xs"
                          onClick={() =>
                            setNotice(`Edit for "${listing.title}" is not connected yet.`)
                          }
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          aria-label={`Delete ${listing.title}`}
                          onClick={() =>
                            setNotice(`Delete for "${listing.title}" is not connected yet.`)
                          }
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="mt-6 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30 text-left text-xs font-medium text-muted-foreground">
                      <th className="py-3 pr-4 pl-5">Listing</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Views</th>
                      <th className="px-4 py-3">Added</th>
                      <th className="py-3 pr-5 pl-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleListings.map((listing) => (
                      <tr key={listing.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                        <td className="py-3 pr-4 pl-5">
                          <div className="flex items-center gap-3">
                            <div className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-border bg-brand-soft">
                              {listing.image ? (
                                <Image
                                  src={listing.image}
                                  alt={listing.title}
                                  fill
                                  unoptimized
                                  sizes="44px"
                                  className="object-cover"
                                />
                              ) : (
                                <span className="flex size-full items-center justify-center text-primary/70">
                                  <ImagePlus className="size-4" aria-hidden="true" />
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-foreground">{listing.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {listing.category} · {listing.condition} · {listing.location}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#D96A32]">
                          {formatPrice(listing.price)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={listing.status} />
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{listing.views}</td>
                        <td className="px-4 py-3 text-muted-foreground">{listing.createdAt}</td>
                        <td className="py-3 pr-5 pl-4">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2.5 text-xs"
                              onClick={() =>
                                setNotice(`Edit for "${listing.title}" is not connected yet.`)
                              }
                            >
                              <Pencil className="size-3.5" aria-hidden="true" />
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              aria-label={`Delete ${listing.title}`}
                              onClick={() =>
                                setNotice(`Delete for "${listing.title}" is not connected yet.`)
                              }
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </main>
  )
}
