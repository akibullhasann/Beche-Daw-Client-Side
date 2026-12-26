"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { authClient } from "@/lib/auth-client"

// Sends each user to the right selling page. Admins do not sell, so they see nothing.
export function StartSellingLink({ className }: { className?: string }) {
  const { data: session } = authClient.useSession()
  const user = session?.user
  const role = user?.role as "user" | "seller" | "admin" | undefined

  if (role === "admin") return null

  let href = "/register"
  if (role === "user") href = "/dashboard/user/become-seller"
  if (role === "seller") {
    href =
      user?.sellerStatus === "approved"
        ? "/dashboard/seller/create-listing"
        : "/dashboard"
  }

  return (
    <Link href={href} className={className}>
      Start Selling
      <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  )
}
