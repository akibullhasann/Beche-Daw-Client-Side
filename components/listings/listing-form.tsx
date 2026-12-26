"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"
import {
  ArrowLeft,
  CheckCircle2,
  ImagePlus,
  Images,
  Info,
  MapPin,
  PoundSterling,
  Store,
  Tag,
  Trash2,
  Upload,
  X,
} from "lucide-react"
import { toast } from "sonner"

import type { Category } from "@/components/home/categories-section"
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
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { UserAvatar } from "@/components/user-avatar"
import { authClient } from "@/lib/auth-client"
import type { SellerListing } from "@/lib/listings"
import { uploadImage } from "@/lib/upload-image"
import { cn } from "@/lib/utils"

type Role = "user" | "seller" | "admin"
type Condition = "new" | "like-new" | "used" | "refurbished"

type ListingForm = {
  title: string
  description: string
  category: string // the category id
  condition: Condition | ""
  price: string
  location: string
  negotiable: boolean
}

type PreviewImage = {
  id: string
  url: string
  name: string
  file?: File // not set for photos that are already uploaded
}

// The same values the API and the search filters use.
const CONDITIONS: { value: Condition; label: string; hint: string }[] = [
  { value: "new", label: "New", hint: "Never used" },
  { value: "like-new", label: "Like new", hint: "Barely used, no visible marks" },
  { value: "used", label: "Used", hint: "Signs of use, fully working" },
  { value: "refurbished", label: "Refurbished", hint: "Repaired and working like new" },
]

const INITIAL_FORM: ListingForm = {
  title: "",
  description: "",
  category: "",
  condition: "",
  price: "",
  location: "",
  negotiable: false,
}

function conditionLabel(value: Condition | "") {
  return CONDITIONS.find((c) => c.value === value)?.label ?? "Condition"
}

function formatPrice(value: string) {
  const num = Number(value)
  if (!value || !Number.isFinite(num) || num <= 0) return "£0"
  return `£${num.toLocaleString("en-GB", { maximumFractionDigits: 2 })}`
}

function FieldLabel({
  htmlFor,
  children,
  required,
  hint,
}: {
  htmlFor: string
  children: React.ReactNode
  required?: boolean
  hint?: string
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {children}
        {required && <span className="ml-1 text-destructive">*</span>}
      </label>
      {hint && <p className="text-xs leading-5 text-muted-foreground">{hint}</p>}
    </div>
  )
}

// The form values of a saved listing, for the edit page.
function toForm(listing: SellerListing): ListingForm {
  return {
    title: listing.title,
    description: listing.description,
    category: listing.categoryId,
    condition: listing.condition as Condition,
    price: String(listing.price),
    location: listing.location,
    negotiable: false,
  }
}

// One form for both jobs: no `listing` means create, a `listing` means edit.
export function ListingForm({
  categories,
  listing,
}: {
  categories: Category[]
  listing?: SellerListing
}) {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user ?? null
  const role = (user?.role ?? "user") as Role
  const sellerStatus = (user as { sellerStatus?: string | null } | null)?.sellerStatus

  const [form, setForm] = React.useState<ListingForm>(
    listing ? toForm(listing) : INITIAL_FORM
  )
  const [images, setImages] = React.useState<PreviewImage[]>(
    (listing?.images ?? []).map((url) => ({ id: url, url, name: "photo" }))
  )
  const [dragActive, setDragActive] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [savedListing, setSavedListing] = React.useState(false)
  const [submitError, setSubmitError] = React.useState<string | null>(null)
  const fileRef = React.useRef<HTMLInputElement>(null)

  function update<K extends keyof ListingForm>(key: K, value: ListingForm[K]) {
    setSavedListing(false)
    setSubmitError(null)
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function addFiles(files: FileList | null) {
    if (!files?.length) return
    const next = Array.from(files)
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, Math.max(0, 5 - images.length))
      .map((file) => ({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`,
        url: URL.createObjectURL(file),
        name: file.name,
        file,
      }))
    if (next.length) {
      setSavedListing(false)
      setSubmitError(null)
      setImages((prev) => [...prev, ...next].slice(0, 5))
    }
  }

  function removeImage(id: string) {
    setImages((prev) => {
      const found = prev.find((img) => img.id === id)
      if (found) URL.revokeObjectURL(found.url)
      return prev.filter((img) => img.id !== id)
    })
  }

  const selectedCategory = categories.find((c) => c._id === form.category)

  // Sends the form to our API, which saves the listing in MongoDB.
  async function postListing() {
    setSubmitError(null)
    setSavedListing(false)

    // An old category that is no longer in the list does not count.
    const categoryId = selectedCategory?._id
    const condition = form.condition
    const price = Number(form.price)

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !categoryId ||
      !condition ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !form.location.trim() ||
      images.length === 0
    ) {
      setSubmitError("Please complete all required fields and add at least one photo.")
      return
    }

    setSubmitting(true)
    try {
      // 1) Upload each new photo (ImgBB via our server route) to get real image URLs.
      const imageUrls: string[] = []
      for (const image of images) {
        imageUrls.push(
          image.file ? (await uploadImage(image.file)).url : image.url
        )
      }

      // 2) Send to /api/listings -> Express -> MongoDB (sellerId from auth, status: pending).
      const res = await fetch(`/api/listings${listing ? `/${listing._id}` : ""}`, {
        method: listing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          price,
          categoryId,
          condition,
          location: form.location.trim(),
          images: imageUrls,
        }),
      })
      const payload: { error?: string } = await res.json()
      if (!res.ok) {
        throw new Error(payload.error ?? "Could not save listing.")
      }

      toast.success("Listing saved. An admin will review it.")
      if (listing) {
        router.push("/dashboard/seller/my-listings")
        return
      }
      setSavedListing(true)
      setForm(INITIAL_FORM)
      images.forEach((img) => URL.revokeObjectURL(img.url))
      setImages([])
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Could not save the listing."
      )
    } finally {
      setSubmitting(false)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    void postListing()
  }

  const coverImage = images[0]?.url ?? null
  const canCreate = role === "seller" && sellerStatus === "approved"

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Button
            variant="ghost"
            size="sm"
            render={
              <Link
                href={listing ? "/dashboard/seller/my-listings" : "/dashboard"}
              />
            }
            nativeButton={false}
            className="-ml-2"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {listing ? "My Listings" : "Dashboard"}
          </Button>
          <div className="mt-2 flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-primary">
              <Store className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {listing ? "Edit listing" : "Create a listing"}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {listing
                  ? "An admin checks your changes before buyers see the listing again."
                  : "Add the details buyers need to trust and choose your item."}
              </p>
            </div>
          </div>
        </div>
        <Badge variant="secondary" className="mt-1">
          Saves as pending approval
        </Badge>
      </div>

      {!isPending && user && !canCreate && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-chart-4/30 bg-chart-4/10 px-4 py-3.5 text-sm text-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-chart-4" aria-hidden="true" />
          <div>
            <p className="font-medium">Listing creation is for approved sellers</p>
            <p className="mt-1 text-muted-foreground">
              {role !== "seller"
                ? "This page shows the create-listing design. Switch to an approved seller account to use it for real."
                : sellerStatus === "pending"
                  ? "Your seller account is pending admin approval. You can review this form now, but publishing will be available after approval."
                  : "Your seller account is not approved yet. Please contact support if you need help."}
            </p>
          </div>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive"
        >
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      {savedListing && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 flex items-start gap-3 rounded-xl border border-primary/20 bg-brand-soft px-4 py-3.5 text-sm text-primary"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">Listing saved to MongoDB</p>
            <p className="mt-1 text-primary/80">
              It is pending admin approval and will appear on the marketplace once approved.
            </p>
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_440px]">
        <form className="space-y-6" onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Listing details</CardTitle>
              <CardDescription>
                A clear title and honest description help buyers decide faster.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <FieldLabel htmlFor="title" required hint="Keep it short and specific.">
                  Title
                </FieldLabel>
                <Input
                  id="title"
                  placeholder="e.g. Solid wood study desk, good condition"
                  value={form.title}
                  onChange={(e) => update("title", e.target.value)}
                  maxLength={80}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>What are you selling?</span>
                  <span>{form.title.length}/80</span>
                </div>
              </div>

              <div className="space-y-2">
                <FieldLabel
                  htmlFor="description"
                  required
                  hint="Mention condition, age, what’s included, and any flaws."
                >
                  Description
                </FieldLabel>
                <Textarea
                  id="description"
                  placeholder="Describe your item honestly. Buyers trust clear details."
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  maxLength={1200}
                  className="min-h-36"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Honest details build trust.</span>
                  <span>{form.description.length}/1200</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Price &amp; category</CardTitle>
              <CardDescription>
                Help buyers find your listing in the right place.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <FieldLabel htmlFor="price" required hint="Set a fair price in GBP.">
                    Price
                  </FieldLabel>
                  <div className="relative">
                    <PoundSterling
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Input
                      id="price"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0"
                      value={form.price}
                      onChange={(e) => update("price", e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <FieldLabel htmlFor="category" required>
                    Category
                  </FieldLabel>
                  <div className="relative">
                    <Tag
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <select
                      id="category"
                      value={selectedCategory?._id ?? ""}
                      onChange={(e) => update("category", e.target.value)}
                      className="h-9 w-full rounded-lg border border-input bg-transparent py-1 pr-3 pl-9 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <option value="">Select a category</option>
                      {categories.map((category) => (
                        <option key={category._id} value={category._id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <FieldLabel htmlFor="condition-new" required hint="Be honest — it builds buyer trust.">
                  Condition
                </FieldLabel>
                <div className="grid gap-3 sm:grid-cols-2">
                  {CONDITIONS.map((condition) => {
                    const active = form.condition === condition.value
                    return (
                      <label
                        key={condition.value}
                        htmlFor={`condition-${condition.value}`}
                        className={cn(
                          "flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition-colors",
                          active
                            ? "border-primary bg-brand-soft"
                            : "border-border bg-background hover:bg-muted/40"
                        )}
                      >
                        <input
                          id={`condition-${condition.value}`}
                          type="radio"
                          name="condition"
                          value={condition.value}
                          checked={active}
                          onChange={() => update("condition", condition.value)}
                          className="mt-1 size-4 accent-[var(--primary)]"
                        />
                        <span>
                          <span className="block text-sm font-medium text-foreground">
                            {condition.label}
                          </span>
                          <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                            {condition.hint}
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>

              {!listing && (
                <label className="flex items-center gap-3 rounded-xl border border-border bg-muted/20 px-4 py-3 text-sm">
                  <input
                    type="checkbox"
                    checked={form.negotiable}
                    onChange={(e) => update("negotiable", e.target.checked)}
                    className="size-4 rounded accent-[var(--primary)]"
                  />
                  <span>
                    <span className="font-medium text-foreground">Price is negotiable</span>
                    <span className="block text-xs text-muted-foreground">
                      Buyers may message you with an offer.
                    </span>
                  </span>
                </label>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Location &amp; photos</CardTitle>
              <CardDescription>
                Local details and real photos help buyers feel confident.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <FieldLabel htmlFor="location" required hint="Town or area, e.g. Manchester, UK.">
                  Location
                </FieldLabel>
                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    id="location"
                    placeholder="e.g. Manchester, UK"
                    value={form.location}
                    onChange={(e) => update("location", e.target.value)}
                    maxLength={100}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-end justify-between gap-3">
                  <FieldLabel
                    htmlFor="listing-photos"
                    required
                    hint="Add up to 5 photos. The first photo will be the cover image."
                  >
                    Photos
                  </FieldLabel>
                  <span className="text-xs text-muted-foreground">{images.length}/5</span>
                </div>

                <div
                  className={cn(
                    "rounded-xl border border-dashed px-5 py-8 text-center transition-colors",
                    dragActive ? "border-primary bg-brand-soft" : "border-border bg-muted/20",
                    images.length >= 5 && "opacity-70"
                  )}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setDragActive(true)
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setDragActive(false)
                    addFiles(e.dataTransfer.files)
                  }}
                >
                  <input
                    ref={fileRef}
                    id="listing-photos"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="sr-only"
                    onChange={(e) => {
                      addFiles(e.target.files)
                      e.target.value = ""
                    }}
                  />
                  <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-background text-primary shadow-sm">
                    <ImagePlus className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-sm font-medium text-foreground">
                    Drag photos here, or click to choose
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    JPG, PNG or WebP. Clear, well-lit photos work best.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    disabled={images.length >= 5}
                    onClick={() => fileRef.current?.click()}
                  >
                    <Upload className="size-4" aria-hidden="true" />
                    Choose photos
                  </Button>
                </div>

                {images.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {images.map((image, index) => (
                      <div
                        key={image.id}
                        className="group relative overflow-hidden rounded-xl border border-border bg-muted"
                      >
                        <img
                          src={image.url}
                          alt={image.name}
                          className="aspect-[4/3] w-full object-cover"
                        />
                        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-2">
                          <span className="rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-medium text-foreground shadow-sm">
                            {index === 0 ? "Cover" : `Photo ${index + 1}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeImage(image.id)}
                            className="inline-flex size-7 items-center justify-center rounded-full bg-background/90 text-muted-foreground shadow-sm transition-colors hover:text-destructive"
                            aria-label={`Remove ${image.name}`}
                          >
                            <X className="size-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm text-muted-foreground">
                    <Images className="size-4 shrink-0" aria-hidden="true" />
                    <span>No photos added yet. Your cover photo will appear in the preview.</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-muted-foreground">
              By publishing, you confirm this item follows Bechedaw&apos;s marketplace rules.
            </p>
            <div className="flex gap-3">
              {listing ? (
                <Button
                  variant="outline"
                  render={<Link href="/dashboard/seller/my-listings" />}
                  nativeButton={false}
                >
                  Cancel
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setForm(INITIAL_FORM)
                    images.forEach((img) => URL.revokeObjectURL(img.url))
                    setImages([])
                    setSavedListing(false)
                    setSubmitError(null)
                  }}
                >
                  Clear
                </Button>
              )}
              <Button type="submit" disabled={submitting || !canCreate}>
                {listing
                  ? submitting ? "Saving..." : "Save changes"
                  : submitting ? "Publishing..." : "Publish listing"}
              </Button>
            </div>
          </div>
        </form>
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Live preview</CardTitle>
                  <CardDescription>How buyers will see your listing.</CardDescription>
                </div>
                <Badge variant="outline">Buyer view</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="overflow-hidden rounded-xl border border-border bg-muted">
                {coverImage ? (
                  <img
                    src={coverImage}
                    alt="Listing cover preview"
                    className="aspect-[4/3] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 px-6 text-center text-muted-foreground">
                    <ImagePlus className="size-8" aria-hidden="true" />
                    <p className="text-sm font-medium text-foreground">Your cover photo will appear here</p>
                    <p className="text-xs">Add a clear photo to make your listing stand out.</p>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">{conditionLabel(form.condition)}</Badge>
                  {form.negotiable && <Badge variant="outline">Negotiable</Badge>}
                  {selectedCategory && <Badge variant="outline">{selectedCategory.name}</Badge>}
                </div>

                <div>
                  <p className="text-xl font-semibold tracking-tight text-foreground">
                    {form.title.trim() || "Your listing title"}
                  </p>
                  <p className="mt-1 text-lg font-semibold text-primary">
                    {formatPrice(form.price)}
                  </p>
                </div>

                <p className="text-sm leading-6 text-muted-foreground">
                  {form.description.trim() ||
                    "Your description will appear here. Share the condition, what’s included, and anything a buyer should know."}
                </p>

                <Separator />

                <div className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="size-4" aria-hidden="true" />
                    <span>{form.location.trim() || "Location"}</span>
                  </div>
                  <span className="text-muted-foreground">Just now</span>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-muted/40 p-3">
                  <UserAvatar
                    name={user?.name ?? "Seller name"}
                    image={user?.image}
                    className="size-9"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {user?.name ?? "Your seller name"}
                    </p>
                    <p className="text-xs text-muted-foreground">Seller on Bechedaw</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Tips for a good listing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="flex gap-3">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <p>Use real photos in good light. Show any marks or wear clearly.</p>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <p>Set a fair price by checking similar pre-owned items.</p>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <p>Write an honest description — it helps buyers trust you.</p>
              </div>
              <div className="flex gap-3">
                <Trash2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <p>Remove personal info from photos before uploading.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
