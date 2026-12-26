"use client"

import * as React from "react"
import { MessageCircle, X } from "lucide-react"

import { AssistantChat } from "@/components/assistant/assistant-chat"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

// Floating chat button on every page. Only logged-in users see it.
export function AssistantWidget() {
  const { data: session } = authClient.useSession()
  const [open, setOpen] = React.useState(false)

  if (!session?.user) return null

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3">
      {/* Hidden, not removed, so the chat stays when the window is closed. */}
      <section
        id="assistant-chat"
        aria-label="Bechedaw Assistant"
        hidden={!open}
        className="h-[min(32rem,calc(100svh-10rem))] w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-xl border border-border bg-background shadow-lg"
      >
        {/* The key starts a new chat when another user logs in. */}
        <AssistantChat key={session.user.id} />
      </section>
      <Button
        size="icon"
        className="size-12 rounded-full shadow-lg"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="assistant-chat"
        aria-label={open ? "Close assistant" : "Open assistant"}
      >
        {open ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <MessageCircle className="size-5" aria-hidden="true" />
        )}
      </Button>
    </div>
  )
}
