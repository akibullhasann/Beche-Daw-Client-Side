import { redirect } from "next/navigation"

import { getSessionUser } from "@/lib/admin-users"

// Sends each role to its own dashboard, such as /dashboard/seller.
export default async function DashboardPage() {
  const user = await getSessionUser()
  if (!user) redirect("/login")
  redirect(`/dashboard/${user.role ?? "user"}`)
}
