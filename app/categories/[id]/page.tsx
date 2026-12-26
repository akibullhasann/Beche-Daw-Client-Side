import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import type { Category } from "@/components/home/categories-section"
import {
  ListingBrowser,
  type SearchParams,
} from "@/components/listings/listing-browser"
import { StatusNotice } from "@/components/status-notice"
import { loadPublic } from "@/lib/load-public"

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<SearchParams>
}) {
  const { id } = await params
  const categories = await loadPublic<Category[]>("/categories")
  const category = categories?.find((item) => item._id === id)

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/categories"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All categories
      </Link>

      {!categories ? (
        <StatusNotice tone="error" className="mt-6">
          Could not load this category. Please try again.
        </StatusNotice>
      ) : !category ? (
        <StatusNotice tone="error" className="mt-6">
          We could not find this category.
        </StatusNotice>
      ) : (
        <>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {category.name}
          </h1>
          <ListingBrowser
            path={`/categories/${id}`}
            searchParams={await searchParams}
            categories={categories}
            categoryId={id}
          />
        </>
      )}
    </main>
  )
}
