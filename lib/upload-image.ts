export async function uploadImage(file: File): Promise<{ url: string }> {
  const form = new FormData()
  form.append("file", file)

  const response = await fetch("/api/upload/image", {
    method: "POST",
    body: form,
  })

  const payload: { url?: string; error?: string } = await response.json()
  if (!response.ok || !payload.url) {
    throw new Error(payload.error ?? "Upload failed. Please try again.")
  }

  return { url: payload.url }
}
