import * as React from "react"

import { HomeSection } from "@/components/home/home-section"
import { StarRating } from "@/components/star-rating"
import { Card, CardContent } from "@/components/ui/card"
import { UserAvatar } from "@/components/user-avatar"
import { loadPublic } from "@/lib/load-public"

type Testimonial = {
  _id: string
  rating: number
  comment: string
  reviewerName: string | null
}

export function Testimonials() {
  return (
    <React.Suspense>
      <TestimonialList />
    </React.Suspense>
  )
}

// Real buyer reviews. The section stays hidden until there is one to show.
async function TestimonialList() {
  const testimonials = await loadPublic<Testimonial[]>("/reviews/testimonials")
  if (!testimonials?.length) return null

  return (
    <HomeSection
      title="What buyers say"
      description="Reviews from people who received their order."
    >
      <div className="grid gap-4 md:grid-cols-3 md:gap-6">
        {testimonials.map(({ _id, rating, comment, reviewerName }) => (
          <Card key={_id} className="h-full">
            <CardContent className="flex flex-1 flex-col gap-4">
              <StarRating rating={rating} />
              <p className="line-clamp-5 leading-6 break-words text-foreground">
                {comment}
              </p>
              <div className="mt-auto flex items-center gap-3">
                <UserAvatar name={reviewerName ?? "Buyer"} />
                <p className="font-medium text-foreground">
                  {reviewerName ?? "Buyer"}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </HomeSection>
  )
}
