"use client"

import { usePathname } from "next/navigation"

// Hides its children on the dashboard pages, which have a sidebar instead.
export function HideOnDashboard({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith("/dashboard") ? null : children
}
