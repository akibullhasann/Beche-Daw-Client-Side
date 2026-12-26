import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { Tag } from "lucide-react"

import { HomeSection } from "@/components/home/home-section"
import { StatusNotice } from "@/components/status-notice"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { loadPublic } from "@/lib/load-public"

export type Category = {
  _id: string
  name: string
  image?: string
  listingCount: number
}

const GRID = "grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4"

export function CategoriesSection() {
  return (
    <HomeSection
      title="Popular categories"
      description="See what people are buying and selling."
      className="bg-muted/50"
    >
      <React.Suspense
        fallback={
          <div className={GRID}>
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-48 rounded-xl" />
            ))}
          </div>
        }
      >
        <CategoryGrid limit={8} />
      </React.Suspense>
    </HomeSection>
  )
}

// Used here and on the /categories page. No limit shows every category.
export async function CategoryGrid({ limit }: { limit?: number }) {
  const categories = await loadPublic<Category[]>("/categories")
  if (!categories) {
    return (
      <StatusNotice tone="error">
        Could not load categories. Please try again.
      </StatusNotice>
    )
  }
  if (categories.length === 0) {
    return <StatusNotice>No categories yet.</StatusNotice>
  }

  return (
    <div className={GRID}>
      {categories.slice(0, limit).map((category) => (
        <Link
          key={category._id}
          href={`/categories/${category._id}`}
          className="rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Card className="h-full pt-0 transition duration-200 hover:-translate-y-1 hover:shadow-md motion-reduce:transform-none">
            <div className="relative flex aspect-[4/3] items-center justify-center bg-brand-soft text-primary">
              {category.image ? (
                <Image
                  src={category.image}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <Tag className="size-8" aria-hidden="true" />
              )}
            </div>
            <CardContent>
              <h3 className="font-semibold text-foreground">{category.name}</h3>
              {category.listingCount > 0 && (
                <p className="text-muted-foreground">
                  {category.listingCount}{" "}
                  {category.listingCount === 1 ? "item" : "items"}
                </p>
              )}
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}
