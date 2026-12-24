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
  sellerStatus: SellerStatus | null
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
      status === "pending" || status === "approved" || status === "rejected"
        ? status
        : null,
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
  const updated = await db.collection<UserDoc>("users").findOneAndUpdate(
    {
      _id: new ObjectId(id),
      $or: [{ role: "seller" }, { role: "user", sellerStatus: { $ne: null } }],
    },
    {
      $set: {
        sellerStatus,
        updatedAt: now,
        ...(sellerStatus === "approved" && { role: "seller" }),
      },
    },
    { returnDocument: "after", projection: USER_PROJECTION }
  )

  // Record the decision on the newest application, if the user sent one.
  if (updated) {
    await db.collection("sellerApplications").findOneAndUpdate(
      { userId: updated._id },
      {
        $set: {
          status: sellerStatus,
          reviewedBy: new ObjectId(adminId),
          reviewedAt: now,
        },
      },
      { sort: { createdAt: -1 } }
    )
  }

  return updated ? toSummary(updated) : null
}
