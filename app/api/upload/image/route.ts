import "@/lib/env"

export const runtime = "nodejs"

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
])
const MAX_BYTES = 2 * 1024 * 1024 // 2 MB for profile photos
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX = 10

// Best-effort per-IP limit (resets on restart; use a real store in production)
const attempts = new Map<string, number[]>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const recent = (attempts.get(ip) ?? []).filter(
    (time) => now - time < RATE_LIMIT_WINDOW_MS
  )
  if (recent.length >= RATE_LIMIT_MAX) {
    attempts.set(ip, recent)
    return true
  }
  recent.push(now)
  attempts.set(ip, recent)
  return false
}

export async function POST(request: Request) {
  const apiKey = process.env.IMGBB_API_KEY
  if (!apiKey) {
    return Response.json(
      { error: "Image upload is not configured yet." },
      { status: 500 }
    )
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local"
  if (isRateLimited(ip)) {
    return Response.json(
      { error: "Too many uploads. Please try again in a few minutes." },
      { status: 429 }
    )
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return Response.json({ error: "Invalid upload request." }, { status: 400 })
  }

  const file = form.get("file")
  if (!(file instanceof File)) {
    return Response.json({ error: "Please choose an image file." }, { status: 400 })
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return Response.json(
      { error: "Use a JPG, PNG, WEBP, or GIF image." },
      { status: 400 }
    )
  }
  if (file.size === 0 || file.size > MAX_BYTES) {
    return Response.json(
      { error: "Image must be smaller than 2 MB." },
      { status: 400 }
    )
  }

  try {
    const imgbbForm = new FormData()
    imgbbForm.append("key", apiKey)
    imgbbForm.append("image", file, file.name || "profile")

    const response = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      body: imgbbForm,
    })

    if (!response.ok) {
      console.error("ImgBB upload failed with status", response.status)
      return Response.json(
        { error: "Upload failed. Please try again." },
        { status: 502 }
      )
    }

    const payload: {
      success?: boolean
      data?: { url?: string; display_url?: string }
    } = await response.json()

    if (!payload.success || !payload.data?.url) {
      return Response.json(
        { error: "Upload failed. Please try again." },
        { status: 502 }
      )
    }

    return Response.json({
      url: payload.data.url,
      displayUrl: payload.data.display_url ?? payload.data.url,
    })
  } catch (error) {
    console.error("ImgBB upload error", error)
    return Response.json(
      { error: "Upload failed. Please try again." },
      { status: 502 }
    )
  }
}
