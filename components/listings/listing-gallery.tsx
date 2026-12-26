"use client"

import * as React from "react"
import Image from "next/image"
import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Main photo with small photos below it. Clicking the main photo opens it large.
export function ListingGallery({
  images,
  title,
}: {
  images: string[]
  title: string
}) {
  const [selected, setSelected] = React.useState(0)
  const dialogRef = React.useRef<HTMLDialogElement>(null)

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-muted text-sm text-muted-foreground">
        No photo
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-label="Open large photo"
        className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-2xl bg-muted ring-1 ring-foreground/10 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Image
          src={images[selected]}
          alt={title}
          fill
          unoptimized
          loading="eager"
          className="object-cover transition-transform duration-200 group-hover:scale-[1.02] motion-reduce:transform-none"
        />
      </button>

      {images.length > 1 && (
        <div className="flex flex-wrap gap-3">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Show photo ${index + 1}`}
              aria-pressed={index === selected}
              className={cn(
                "relative h-16 w-20 overflow-hidden rounded-lg border-2 bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                index === selected ? "border-primary" : "border-transparent"
              )}
            >
              <Image
                src={image}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* The browser closes this with Escape too. */}
      <dialog
        ref={dialogRef}
        aria-label={title}
        onClick={() => dialogRef.current?.close()}
        className="m-auto h-[90svh] w-[92vw] max-w-6xl bg-transparent backdrop:bg-black/80"
      >
        <Image
          src={images[selected]}
          alt={title}
          fill
          unoptimized
          className="object-contain"
        />
        <Button
          variant="secondary"
          size="icon"
          aria-label="Close large photo"
          className="absolute top-2 right-2 size-11 rounded-full"
        >
          <X className="size-5" aria-hidden="true" />
        </Button>
      </dialog>
    </div>
  )
}
