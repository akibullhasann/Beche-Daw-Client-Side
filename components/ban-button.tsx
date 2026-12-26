import * as React from "react"

import { Button } from "@/components/ui/button"

// Ban or Unban button, used in Manage Users and Manage Sellers.
export function BanButton({
  isBanned,
  ...props
}: { isBanned: boolean } & React.ComponentProps<typeof Button>) {
  return (
    <Button size="sm" variant={isBanned ? "outline" : "destructive"} {...props}>
      {isBanned ? "Unban" : "Ban"}
    </Button>
  )
}
