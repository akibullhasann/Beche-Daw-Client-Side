import * as React from "react"
import {
  CheckCircle2,
  CircleAlert,
  Clock3,
  Info,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

export type NoticeTone = "info" | "success" | "warning" | "error"

const TONES: Record<NoticeTone, { className: string; icon: LucideIcon }> = {
  info: {
    className: "border-[#2F7DBA]/20 bg-[#EEF5FB] text-[#215C8C]",
    icon: Info,
  },
  success: {
    className: "border-primary/20 bg-brand-soft text-primary",
    icon: CheckCircle2,
  },
  warning: {
    className: "border-[#D89A1E]/30 bg-[#FDF5E3] text-[#9A6B08]",
    icon: Clock3,
  },
  error: {
    className: "border-[#D9534F]/30 bg-[#FCECEB] text-[#B43B37]",
    icon: CircleAlert,
  },
}

export function StatusNotice({
  tone = "info",
  children,
  className,
  icon: Icon,
  role,
}: {
  tone?: NoticeTone
  children: React.ReactNode
  className?: string
  icon?: LucideIcon
  role?: React.AriaRole
}) {
  const preset = TONES[tone]
  const NoticeIcon = Icon ?? preset.icon

  return (
    <div
      role={role}
      aria-live={role === "status" ? "polite" : undefined}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm",
        preset.className,
        className
      )}
    >
      <NoticeIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}
