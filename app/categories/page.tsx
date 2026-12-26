import { CategoryGrid } from "@/components/home/categories-section"

export default function CategoriesPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Categories
      </h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Pick a category to see its items.
      </p>
      <CategoryGrid />
    </main>
  )
}
