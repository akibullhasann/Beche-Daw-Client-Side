import Link from "next/link"
import { SearchX } from "lucide-react"

import { MessagePage } from "@/components/message-page"
import { Button } from "@/components/ui/button"

// Next.js shows this for every address that does not exist.
export default function NotFound() {
  return (
    <MessagePage
      icon={<SearchX className="size-12 text-primary" aria-hidden="true" />}
      title="Page not found"
      text="This page does not exist, or it was moved."
    >
      <Button render={<Link href="/" />} nativeButton={false}>
        Back to Home
      </Button>
      <Button
        variant="outline"
        render={<Link href="/listings" />}
        nativeButton={false}
      >
        Browse Listings
      </Button>
    </MessagePage>
  )
}
