import { headers } from "next/headers"
import { ObjectId } from "mongodb"

import "@/lib/env"
import { auth } from "@/lib/auth"
import { db } from "@/lib/mongo"

export const ASSIGNABLE_ROLES = ["user", "seller", "admin"] as const
export type AssignableRole = (typeof ASSIGNABLE_ROLES)[number]

export const SELLER_STATUSES = ["pending", "approved", "rejected"] as const
export type SellerStatus = (typeof SELLER_STATUSES)[number]

export type AdminUserSummary = {
  id: string
  name: string
  email: string
  role: AssignableRole
  sellerStatus: SellerStatus | "suspended" | null
  isBanned: boolean
  image?: string | null
  createdAt?: string | null
  businessName?: string
  businessDescription?: string
  nidOrDocument?: string | null
}

type UserDoc = {
  _id: ObjectId
  name?: string
  email?: string
  role?: string
  sellerStatus?: string | null
  isBanned?: boolean
  profileImage?: string | null
  createdAt?: Date | string
  businessName?: string
  businessDescription?: string
  nidOrDocument?: string | null
}

const USER_PROJECTION = {
  name: 1,
  email: 1,
  role: 1,
  sellerStatus: 1,
  isBanned: 1,
  profileImage: 1,
  createdAt: 1,
  businessName: 1,
  businessDescription: 1,
  nidOrDocument: 1,
} as const

export async function getSessionUser() {
  const session = await auth.api.getSession({ headers: await headers() })
  return session?.user ?? null
}

function toSummary(doc: UserDoc): AdminUserSummary {
  const status = doc.sellerStatus
  return {
    id: String(doc._id),
    name: doc.name ?? "",
    email: doc.email ?? "",
    role: ASSIGNABLE_ROLES.includes(doc.role as AssignableRole)
      ? (doc.role as AssignableRole)
      : "user",
    sellerStatus:
      status === "pending" ||
      status === "approved" ||
      status === "rejected" ||
      status === "suspended"
        ? status
        : null,
    isBanned: doc.isBanned === true,
    image: doc.profileImage ?? null,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    businessName: doc.businessName,
    businessDescription: doc.businessDescription,
    nidOrDocument: doc.nidOrDocument,
  }
}

export async function listUsers(): Promise<AdminUserSummary[]> {
  const docs = await db
    .collection<UserDoc>("users")
    .find({}, { projection: USER_PROJECTION })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray()

  return docs.map(toSummary)
}

export async function updateUserRole(
  id: string,
  role: AssignableRole
): Promise<AdminUserSummary | null> {
  if (!ObjectId.isValid(id)) return null

  const updated = await db.collection<UserDoc>("users").findOneAndUpdate(
    { _id: new ObjectId(id) },
    {
      $set: {
        role,
        // New sellers start pending; admin can approve/reject from the users page.
        sellerStatus: role === "seller" ? "pending" : null,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after", projection: USER_PROJECTION }
  )

  return updated ? toSummary(updated) : null
}

export async function updateSellerStatus(
  id: string,
  sellerStatus: SellerStatus,
  adminId: string
): Promise<AdminUserSummary | null> {
  if (!ObjectId.isValid(id)) return null

  const now = new Date()

  // Seller accounts, or buyers who applied. Approval turns a buyer into a seller.
  const changes = {
    sellerStatus,
    updatedAt: now,
    // The date is used by the "Seller approvals" chart.
    ...(sellerStatus === "approved" && { role: "seller", sellerApprovedAt: now }),
  }
  const before = await db.collection<UserDoc>("users").findOneAndUpdate(
    {
      _id: new ObjectId(id),
      $or: [{ role: "seller" }, { role: "user", sellerStatus: { $ne: null } }],
    },
    { $set: changes },
    { returnDocument: "before", projection: USER_PROJECTION }
  )

  if (!before) return null

  // Record the decision on the newest application, if the user sent one.
  await db.collection("sellerApplications").findOneAndUpdate(
    { userId: before._id },
    {
      $set: {
        status: sellerStatus,
        reviewedBy: new ObjectId(adminId),
        reviewedAt: now,
      },
    },
    { sort: { createdAt: -1 } }
  )

  // Tell the user once. The dashboard shows it under Notifications.
  if (sellerStatus !== "pending" && before.sellerStatus !== sellerStatus) {
    try {
      await db.collection("notifications").insertOne({
        userId: before._id,
        type: "seller_reviewed",
        title: `Seller application ${sellerStatus}`,
        message:
          sellerStatus === "approved"
            ? "You can now create listings."
            : "An admin did not approve your seller application.",
        createdAt: now,
        read: false,
      })
    } catch (error) {
      // The decision is already saved, so this must not fail the request.
      console.error("Could not save notification", error)
    }
  }

  return toSummary({ ...before, ...changes })
}

export async function setUserBanned(
  id: string,
  isBanned: boolean
): Promise<AdminUserSummary | null> {
  if (!ObjectId.isValid(id)) return null

  // An admin can never be banned, so admins cannot lock out themselves or each other.
  const updated = await db.collection<UserDoc>("users").findOneAndUpdate(
    { _id: new ObjectId(id), ...(isBanned && { role: { $ne: "admin" } }) },
    { $set: { isBanned, updatedAt: new Date() } },
    { returnDocument: "after", projection: USER_PROJECTION }
  )

  // Delete the login sessions, so a banned user is logged out everywhere.
  if (updated && isBanned) {
    await db.collection("session").deleteMany({ userId: updated._id })
  }

  return updated ? toSummary(updated) : null
}

// Only an approved seller can be suspended. Unsuspend makes them approved again.
export async function setSellerSuspended(
  id: string,
  isSuspended: boolean
): Promise<AdminUserSummary | null> {
  if (!ObjectId.isValid(id)) return null

  const updated = await db.collection<UserDoc>("users").findOneAndUpdate(
    {
      _id: new ObjectId(id),
      role: "seller",
      sellerStatus: isSuspended ? "approved" : "suspended",
    },
    {
      $set: {
        sellerStatus: isSuspended ? "suspended" : "approved",
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after", projection: USER_PROJECTION }
  )

  return updated ? toSummary(updated) : null
}
