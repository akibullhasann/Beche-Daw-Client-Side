"use client"

import * as React from "react"
import Link from "next/link"
import { Send } from "lucide-react"

import { StatusNotice } from "@/components/status-notice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatPrice } from "@/lib/orders"
import { cn } from "@/lib/utils"

type ChatListing = {
  id: string
  title: string
  price: number
  condition: string
  location: string
  image: string | null
}

type ChatMessage = {
  role: "user" | "assistant"
  text: string
  listings?: ChatListing[]
}

export function AssistantChat() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([])
  const [text, setText] = React.useState("")
  const [sending, setSending] = React.useState(false)
  const [error, setError] = React.useState("")
  const endRef = React.useRef<HTMLDivElement>(null)

  // Keep the newest message in view.
  React.useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" })
  }, [messages, sending, error])

  async function handleSend(event: React.FormEvent) {
    event.preventDefault()
    const message = text.trim()
    if (!message || sending) return

    setMessages([...messages, { role: "user", text: message }])
    setText("")
    setError("")
    setSending(true)
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history: messages.map(({ role, text }) => ({ role, text })),
        }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error)

      const { reply, listings } = payload.data
      setMessages([
        ...messages,
        { role: "user", text: message },
        { role: "assistant", text: reply, listings },
      ])
    } catch (error) {
      // Put the message back in the box, so the user can send it again.
      setMessages(messages)
      setText(message)
      setError(
        (error instanceof Error && error.message) ||
          "Assistant is unavailable right now. Please try again."
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold text-foreground">
          Bechedaw Assistant
        </h2>
        <p className="text-xs text-muted-foreground">
          AI can make mistakes. Check the listing before you buy.
        </p>
      </div>

      <div aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Hi! Tell me what you are looking for, or ask about buying and
            selling.
          </p>
        )}
        {messages.map((message, index) => (
          <div key={index} className="space-y-2">
            <p
              className={cn(
                "w-fit max-w-[85%] rounded-lg px-3 py-2 text-sm break-words whitespace-pre-wrap",
                message.role === "user"
                  ? "ml-auto bg-primary text-primary-foreground"
                  : "bg-muted text-foreground"
              )}
            >
              {message.text}
            </p>
            {message.listings?.map((listing) => (
              <ListingLink key={listing.id} listing={listing} />
            ))}
          </div>
        ))}
        {sending && (
          <p className="animate-pulse text-sm text-muted-foreground">
            Bechedaw Assistant is thinking...
          </p>
        )}
        {error && (
          <StatusNotice tone="error" role="alert">
            {error}
          </StatusNotice>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="flex gap-2 border-t border-border p-3"
      >
        <Input
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={1000}
          placeholder="Ask about an item..."
          aria-label="Your message"
        />
        <Button
          type="submit"
          size="icon"
          disabled={sending || !text.trim()}
          aria-label="Send message"
        >
          <Send className="size-4" aria-hidden="true" />
        </Button>
      </form>
    </div>
  )
}

// A recommended listing. Opens its checkout page.
function ListingLink({ listing }: { listing: ChatListing }) {
  return (
    <Link
      href={`/checkout/${listing.id}`}
      className="flex items-center gap-3 rounded-lg border border-border p-2 transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {listing.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={listing.image}
          alt=""
          className="size-12 rounded-md object-cover"
        />
      )}
      <span className="min-w-0 text-sm">
        <span className="block truncate font-medium text-foreground">
          {listing.title}
        </span>
        <span className="block text-muted-foreground">
          {formatPrice(listing.price)} ·{" "}
          <span className="capitalize">{listing.condition}</span> ·{" "}
          {listing.location}
        </span>
      </span>
    </Link>
  )
}
