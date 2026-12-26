import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Forwards a chat message to Express, which asks the AI. The AI key never reaches the browser.
export async function POST(request: Request) {
  try {
    return await forwardToExpress("/ai/chat", {
      method: "POST",
      body: await request.text(),
    })
  } catch (error) {
    console.error("Could not reach assistant API", error)
    return Response.json(
      { error: "Assistant is unavailable right now. Please try again." },
      { status: 502 }
    )
  }
}
