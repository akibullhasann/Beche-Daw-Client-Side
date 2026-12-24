import { CheckCircle2, CircleAlert, Clock3, PackageCheck } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export type ListingStatus = "pending" | "approved" | "rejected" | "sold"

const STATUS_CONFIG = {
  pending: {
    label: "Pending review",
    icon: Clock3,
    className: "border-[#D89A1E]/35 bg-[#FDF5E3] text-[#9A6B08]",
  },
  approved: {
    label: "Live",
    icon: CheckCircle2,
    className: "border-[#1E8E5A]/30 bg-[#E7F3EE] text-[#18634A]",
  },
  rejected: {
    label: "Rejected",
    icon: CircleAlert,
    className: "border-[#D9534F]/30 bg-[#FCECEB] text-[#B43B37]",
  },
  sold: {
    label: "Sold",
    icon: PackageCheck,
    className: "border-border bg-muted text-muted-foreground",
  },
}

// "approved" vs "active" is an open decision, so both are shown as Live.
export function toListingStatus(status?: string): ListingStatus {
  if (status === "active") return "approved"
  if (status === "approved" || status === "rejected" || status === "sold") {
    return status
  }
  return "pending"
}

export function ListingStatusBadge({ status }: { status: ListingStatus }) {
  const { label, icon: Icon, className } = STATUS_CONFIG[status]
  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5 border px-2 py-0.5 text-xs font-medium", className)}
    >
      <Icon className="size-3" aria-hidden="true" />
      {label}
    </Badge>
  )
}
