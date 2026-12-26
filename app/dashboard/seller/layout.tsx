import { redirect } from "next/navigation"

import { getSessionUser } from "@/lib/admin-users"

// Only sellers can open the pages in this folder. The API checks the role again.
export default async function SellerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getSessionUser()
  if (!user) redirect("/login")
  if ((user.role as string) !== "seller") redirect("/unauthorized")

  return children
}
