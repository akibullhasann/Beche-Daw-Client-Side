import { getSessionUser, listUsers } from "@/lib/admin-users"

export const runtime = "nodejs"

export async function GET() {
  const user = await getSessionUser()
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 })
  if ((user as { role?: string }).role !== "admin") {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }

  try {
    return Response.json({ data: await listUsers() })
  } catch (error) {
    console.error("Could not list users", error)
    return Response.json(
      { error: "Could not load users. Please try again." },
      { status: 500 }
    )
  }
}
