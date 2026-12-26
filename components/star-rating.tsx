import { Star } from "lucide-react"

import { cn } from "@/lib/utils"

// Shows a 1-5 rating as stars. Pass onChange to let the user pick a rating.
export function StarRating({
  rating,
  onChange,
}: {
  rating: number
  onChange?: (rating: number) => void
}) {
  const stars = [1, 2, 3, 4, 5].map((value) => {
    const icon = (
      <Star
        key={value}
        aria-hidden="true"
        className={cn(
          onChange ? "size-6" : "size-4",
          value <= Math.round(rating)
            ? "fill-[#D89A1E] text-[#D89A1E]"
            : "text-border"
        )}
      />
    )
    if (!onChange) return icon

    return (
      <button
        key={value}
        type="button"
        aria-label={`${value} out of 5 stars`}
        aria-pressed={value === rating}
        onClick={() => onChange(value)}
        className="flex size-11 items-center justify-center rounded-lg outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {icon}
      </button>
    )
  })

  return (
    <div
      role={onChange ? "group" : "img"}
      aria-label={onChange ? "Rating" : `${rating} out of 5 stars`}
      className="flex shrink-0 gap-0.5"
    >
      {stars}
    </div>
  )
}
