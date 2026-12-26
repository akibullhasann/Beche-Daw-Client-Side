import {
  ASSIGNABLE_ROLES,
  SELLER_STATUSES,
  getSessionUser,
  setSellerSuspended,
  setUserBanned,
  updateSellerStatus,
  updateUserRole,
  type AssignableRole,
  type SellerStatus,
} from "@/lib/admin-users"
import { forwardToExpress } from "@/lib/forward-to-express"

export const runtime = "nodejs"

// Loads one account's orders, listings and sales; the API checks for an admin.
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/admin/users/[id]">
) {
  const { id } = await ctx.params
  try {
    return await forwardToExpress(`/admin/users/${encodeURIComponent(id)}`)
  } catch (error) {
    console.error("Could not reach admin users API", error)
    return Response.json(
      { error: "Could not load the details. Please try again." },
      { status: 502 }
    )
  }
}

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
  let body: {
    role?: unknown
    sellerStatus?: unknown
    isBanned?: unknown
    isSuspended?: unknown
  }
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 })
  }

  // Ban or unban a user, or suspend or unsuspend a seller.
  const { isBanned, isSuspended } = body
  if (typeof isBanned === "boolean" || typeof isSuspended === "boolean") {
    try {
      const updated =
        typeof isBanned === "boolean"
          ? await setUserBanned(id, isBanned)
          : await setSellerSuspended(id, isSuspended === true)
      if (!updated) {
        return Response.json(
          {
            error:
              "Not allowed. Admins cannot be banned, and only approved sellers can be suspended.",
          },
          { status: 409 }
        )
      }
      return Response.json({ data: updated })
    } catch (error) {
      console.error("Could not ban or suspend the account", error)
      return Response.json(
        { error: "Could not update the account. Please try again." },
        { status: 500 }
      )
    }
  }

  // Admin can either change role OR approve/reject a seller.
  const hasRole = typeof body.role === "string"
  const hasSellerStatus = typeof body.sellerStatus === "string"
  if (hasRole === hasSellerStatus) {
    return Response.json(
      { error: "Provide either role or sellerStatus." },
      { status: 400 }
    )
  }

  if (hasSellerStatus) {
    const sellerStatus = body.sellerStatus
    if (!SELLER_STATUSES.includes(sellerStatus as SellerStatus)) {
      return Response.json({ error: "Invalid seller status." }, { status: 400 })
    }
    try {
      const updated = await updateSellerStatus(
        id,
        sellerStatus as SellerStatus,
        user.id
      )
      if (!updated) {
        return Response.json({ error: "Seller not found." }, { status: 404 })
      }
      return Response.json({ data: updated })
    } catch (error) {
      console.error("Could not update seller status", error)
      return Response.json(
        { error: "Could not update seller status. Please try again." },
        { status: 500 }
      )
    }
  }

  const role = body.role as string
  if (!ASSIGNABLE_ROLES.includes(role as AssignableRole)) {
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
