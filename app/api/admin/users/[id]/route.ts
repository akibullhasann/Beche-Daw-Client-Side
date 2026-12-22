import {
  ASSIGNABLE_ROLES,
  getSessionUser,
  updateUserRole,
  type AssignableRole,
} from "@/lib/admin-users"

export const runtime = "nodejs"

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/admin/users/[id]">
) {
  const user = await getSessionUser()
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 })
  if ((user as { role?: string }).role !== "admin") {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await ctx.params
  let body: { role?: unknown }
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 })
  }

  const role = body.role
  if (typeof role !== "string" || !ASSIGNABLE_ROLES.includes(role as AssignableRole)) {
    return Response.json({ error: "Invalid role." }, { status: 400 })
  }
  if (id === user.id && role !== "admin") {
    return Response.json(
      { error: "You cannot remove your own admin role." },
      { status: 400 }
    )
  }

  try {
    const updated = await updateUserRole(id, role as AssignableRole)
    if (!updated) {
      return Response.json({ error: "User not found." }, { status: 404 })
    }
    return Response.json({ data: updated })
  } catch (error) {
    console.error("Could not update user role", error)
    return Response.json(
      { error: "Could not update role. Please try again." },
      { status: 500 }
    )
  }
}
