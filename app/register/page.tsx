"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"
import {
  ArrowRight,
  Camera,
  CircleAlert,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
} from "lucide-react"

import { UserAvatar } from "@/components/user-avatar"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { uploadImage } from "@/lib/upload-image"

type RoleChoice = "buy" | "sell"
type FieldName = "name" | "email" | "password" | "role"
type FormErrors = Partial<Record<FieldName, string>>

const INITIAL_ERRORS: FormErrors = {}

function validateField(name: FieldName, value: string): string | undefined {
  switch (name) {
    case "name":
      if (!value.trim()) return "Name is required."
      if (value.trim().length < 2) return "Name must be at least 2 characters."
      return undefined
    case "email":
      if (!value.trim()) return "Email is required."
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
        return "Enter a valid email address."
      }
      return undefined
    case "password":
      if (!value) return "Password is required."
      if (value.length < 6) return "Password must be at least 6 characters."
      if (!/[A-Z]/.test(value) || !/[a-z]/.test(value)) {
        return "Use at least 1 uppercase and 1 lowercase letter."
      }
      return undefined
    case "role":
      return value ? undefined : "Choose whether you want to Buy or Sell."
  }
}

export default function RegisterPage() {
  const router = useRouter()
  const [role, setRole] = React.useState<RoleChoice | "">("")
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [errors, setErrors] = React.useState<FormErrors>(INITIAL_ERRORS)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)
  const [createdUser, setCreatedUser] = React.useState<{
    name: string
    image?: string | null
    role: RoleChoice
  } | null>(null)

  const [profileImageUrl, setProfileImageUrl] = React.useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
  const [pendingFile, setPendingFile] = React.useState<File | null>(null)
  const [uploading, setUploading] = React.useState(false)
  const [uploadError, setUploadError] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const previewUrlRef = React.useRef<string | null>(null)

  React.useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  async function performUpload(file: File) {
    setUploading(true)
    setUploadError(null)
    try {
      const { url } = await uploadImage(file)
      setProfileImageUrl(url)
      setPendingFile(null)
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "Upload failed. Please try again."
      )
    } finally {
      setUploading(false)
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setUploadError("Use a JPG, PNG, WEBP, or GIF image.")
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setUploadError("Image must be smaller than 2 MB.")
      return
    }

    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    const objectUrl = URL.createObjectURL(file)
    previewUrlRef.current = objectUrl
    setPreviewUrl(objectUrl)
    setProfileImageUrl(null)
    setPendingFile(file)
    void performUpload(file)
  }

  function removeImage() {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = null
    setPreviewUrl(null)
    setProfileImageUrl(null)
    setPendingFile(null)
    setUploadError(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  function setFieldError(field: FieldName, value: string) {
    setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }))
  }

  function validateAll(): FormErrors {
    return {
      name: validateField("name", name),
      email: validateField("email", email),
      password: validateField("password", password),
      role: validateField("role", role),
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const nextErrors = validateAll()
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    setSubmitting(true)
    try {
      const { data, error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: role === "sell" ? "seller" : "user",
        ...(profileImageUrl ? { image: profileImageUrl } : {}),
      })

      if (error) {
        setFormError(error.message ?? "Could not create your account. Please try again.")
        return
      }

      setCreatedUser({
        name: data?.user.name ?? name.trim(),
        image: data?.user.image,
        role: role as RoleChoice,
      })
      router.refresh()
    } catch {
      setFormError("Something went wrong. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if (createdUser) {
    return (
      <main className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <UserAvatar
            name={createdUser.name}
            image={createdUser.image}
            className="mx-auto size-16 text-xl"
          />
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-foreground">
            Account created
          </h1>
          <p className="mt-2 text-sm font-medium text-foreground">{createdUser.name}</p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {createdUser.role === "sell"
              ? "Your seller account is pending admin approval. You can sign in now, but you can only create listings once approved."
              : "Welcome to Bechedaw. You're signed in and ready to explore pre-owned finds."}
          </p>
          <div className="mt-6 grid gap-2.5">
            <Link
              href="/dashboard"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Go to Dashboard
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Go to Home
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
      <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="lg:pt-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-brand-soft px-3 py-1 text-xs font-semibold tracking-wide text-primary">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            Join Bechedaw
          </p>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">
            Buy smart. Sell easy. <span className="text-primary">Trust locally.</span>
          </h1>
          <p className="mt-4 max-w-md text-base leading-7 text-muted-foreground">
            Create one account to browse pre-owned goods, place orders, or start selling to your community.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-primary">
                <ShieldCheck className="size-4" aria-hidden="true" />
              </span>
              Admin-reviewed public listings
            </li>
            <li className="flex items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-primary">
                <ShoppingBag className="size-4" aria-hidden="true" />
              </span>
              Clear condition and price details
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">Create your account</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
              Login
            </Link>
          </p>

          {formError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <fieldset>
              <legend className="text-sm font-medium text-foreground">
                I want to <span className="text-destructive" aria-hidden="true">*</span>
              </legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <RoleOption
                  value="buy"
                  selected={role === "buy"}
                  onSelect={(value) => {
                    setRole(value)
                    setFieldError("role", value)
                  }}
                  icon={<ShoppingBag className="size-5" />}
                  title="Buy"
                  description="Browse and purchase pre-owned products."
                />
                <RoleOption
                  value="sell"
                  selected={role === "sell"}
                  onSelect={(value) => {
                    setRole(value)
                    setFieldError("role", value)
                  }}
                  icon={<Store className="size-5" />}
                  title="Sell"
                  description="List your products (admin approval required before selling)."
                />
              </div>
              {errors.role && <p className="mt-2 text-xs text-destructive">{errors.role}</p>}
              {role === "sell" && (
                <p className="mt-2 rounded-lg bg-accent px-3 py-2 text-xs text-accent-foreground">
                  Your seller account will be pending admin approval. You can sign in, but cannot create listings until approved.
                </p>
              )}
            </fieldset>

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-foreground">
                Name <span className="text-destructive" aria-hidden="true">*</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                disabled={submitting}
                onChange={(e) => setName(e.target.value)}
                onBlur={(e) => setFieldError("name", e.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
                placeholder="Your full name"
                className={cn(
                  "mt-1.5 h-11 w-full rounded-lg border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-ring focus:ring-3 focus:ring-ring/15 disabled:opacity-60",
                  errors.name ? "border-destructive" : "border-input"
                )}
              />
              {errors.name && <p id="name-error" className="mt-1.5 text-xs text-destructive">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground">
                Email <span className="text-destructive" aria-hidden="true">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                disabled={submitting}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={(e) => setFieldError("email", e.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                placeholder="you@example.com"
                className={cn(
                  "mt-1.5 h-11 w-full rounded-lg border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-ring focus:ring-3 focus:ring-ring/15 disabled:opacity-60",
                  errors.email ? "border-destructive" : "border-input"
                )}
              />
              {errors.email && <p id="email-error" className="mt-1.5 text-xs text-destructive">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground">
                Password <span className="text-destructive" aria-hidden="true">*</span>
              </label>
              <div className="relative mt-1.5">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  disabled={submitting}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={(e) => setFieldError("password", e.target.value)}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "password-error" : "password-hint"}
                  placeholder="Create a password"
                  className={cn(
                    "h-11 w-full rounded-lg border bg-background pr-11 pl-3.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-ring focus:ring-3 focus:ring-ring/15 disabled:opacity-60",
                    errors.password ? "border-destructive" : "border-input"
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.password ? (
                <p id="password-error" className="mt-1.5 text-xs text-destructive">{errors.password}</p>
              ) : (
                <p id="password-hint" className="mt-1.5 text-xs text-muted-foreground">
                  Minimum 6 characters, with 1 uppercase and 1 lowercase letter.
                </p>
              )}
            </div>

            <div>
              <span className="block text-sm font-medium text-foreground">
                Profile photo <span className="font-normal text-muted-foreground">(optional)</span>
              </span>
              <div className="mt-2 flex items-center gap-4 rounded-xl border border-border bg-background p-3.5">
                {previewUrl ? (
                  <div
                    role="img"
                    aria-label="Profile photo preview"
                    className="size-14 shrink-0 rounded-full border border-border bg-cover bg-center"
                    style={{ backgroundImage: `url("${previewUrl}")` }}
                  />
                ) : (
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-soft text-primary">
                    <Camera className="size-5" aria-hidden="true" />
                  </span>
                )}

                <div className="min-w-0 flex-1">
                  <input
                    ref={fileInputRef}
                    id="profileImage"
                    name="profileImage"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    disabled={submitting || uploading}
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  <label
                    htmlFor="profileImage"
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline",
                      (submitting || uploading) && "pointer-events-none opacity-60"
                    )}
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        Uploading...
                      </>
                    ) : previewUrl ? (
                      "Replace photo"
                    ) : (
                      "Choose a photo"
                    )}
                  </label>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {profileImageUrl ? "Uploaded and ready." : "JPG, PNG, WEBP or GIF · up to 2 MB"}
                  </p>
                </div>

                {(previewUrl || uploadError) && (
                  <button
                    type="button"
                    onClick={removeImage}
                    disabled={submitting || uploading}
                    aria-label="Remove profile photo"
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {uploadError && (
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="text-xs text-destructive" role="alert">{uploadError}</p>
                  {pendingFile && (
                    <button
                      type="button"
                      onClick={() => void performUpload(pendingFile)}
                      className="text-xs font-medium text-primary underline underline-offset-4"
                    >
                      Retry upload
                    </button>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || uploading || Boolean(uploadError)}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}

function RoleOption({
  value,
  selected,
  onSelect,
  icon,
  title,
  description,
}: {
  value: RoleChoice
  selected: boolean
  onSelect: (value: RoleChoice) => void
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <label
      className={cn(
        "flex min-h-28 cursor-pointer flex-col rounded-xl border p-4 transition-colors focus-within:ring-2 focus-within:ring-ring",
        selected ? "border-primary bg-brand-soft" : "border-border bg-background hover:bg-muted"
      )}
    >
      <input
        type="radio"
        name="role"
        value={value}
        checked={selected}
        onChange={() => onSelect(value)}
        className="sr-only"
      />
      <span className={cn("flex size-9 items-center justify-center rounded-lg", selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")} aria-hidden="true">
        {icon}
      </span>
      <span className="mt-2.5 text-sm font-semibold text-foreground">{title}</span>
      <span className="mt-0.5 text-xs leading-5 text-muted-foreground">{description}</span>
    </label>
  )
}
