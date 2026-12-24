import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Forwards a seller application to Express; the API decides if the user can apply.
export async function POST(request: Request) {
  try {
    return await forwardToExpress("/seller-applications", {
      method: "POST",
      body: await request.text(),
    })
  } catch (error) {
    console.error("Could not reach seller applications API", error)
    return Response.json(
      { error: "Could not submit your application. Please try again." },
      { status: 502 }
    )
  }
}
