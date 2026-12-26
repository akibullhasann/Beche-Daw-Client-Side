import Link from "next/link"
import { ShieldAlert } from "lucide-react"

import { MessagePage } from "@/components/message-page"
import { Button } from "@/components/ui/button"

// The admin and seller layouts send people here when they have the wrong role.
export default function UnauthorizedPage() {
  return (
    <MessagePage
      icon={
        <ShieldAlert className="size-12 text-destructive" aria-hidden="true" />
      }
      title="Access denied"
      text="Your account does not have permission to open this page."
    >
      <Button render={<Link href="/" />} nativeButton={false}>
        Back to Home
      </Button>
      <Button
        variant="outline"
        render={<Link href="/dashboard" />}
        nativeButton={false}
      >
        My Dashboard
      </Button>
    </MessagePage>
  )
}
