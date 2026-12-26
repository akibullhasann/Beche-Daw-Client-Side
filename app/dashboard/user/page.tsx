import { redirect } from "next/navigation"

import { DashboardHome } from "@/components/dashboard/dashboard-home"
import { getSessionUser } from "@/lib/admin-users"

export default async function UserDashboardPage() {
  const user = await getSessionUser()
  if (!user) redirect("/login")
  if ((user.role ?? "user") !== "user") redirect("/unauthorized")

  return <DashboardHome />
}
