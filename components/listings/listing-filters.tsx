import Form from "next/form"
import { Search } from "lucide-react"

import type { Category } from "@/components/home/categories-section"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const SELECT =
  "h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none focus:border-ring focus:ring-3 focus:ring-ring/15"

// Opens `path` with the chosen values in the address, like ?search=sofa&sort=popular.
// Leave out categories to hide the category choice.
export function ListingFilters({
  path,
  filters,
  categories,
}: {
  path: string
  filters: Record<string, string>
  categories?: Category[]
}) {
  return (
    <Form action={path} role="search" className="mt-6 space-y-3">
      <div className="flex gap-2">
        <Input
          name="search"
          defaultValue={filters.search}
          maxLength={100}
          placeholder="Search title or description"
          aria-label="Search title or description"
          className="h-9"
        />
        <Button type="submit" className="h-9">
          <Search className="size-4" aria-hidden="true" />
          Search
        </Button>
        {/* A normal link reloads the page, so it also empties text not searched yet. */}
        <Button
          variant="outline"
          className="h-9"
          render={<a href={path} />}
          nativeButton={false}
        >
          Clear
        </Button>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-2">
        {categories && (
          <select
            name="category"
            defaultValue={filters.category}
            aria-label="Category"
            className={SELECT}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        )}
        <select
          name="condition"
          defaultValue={filters.condition}
          aria-label="Condition"
          className={SELECT}
        >
          <option value="">Any condition</option>
          <option value="new">New</option>
          <option value="like-new">Like new</option>
          <option value="used">Used</option>
          <option value="refurbished">Refurbished</option>
        </select>
        <Input
          name="location"
          defaultValue={filters.location}
          maxLength={100}
          placeholder="Location"
          aria-label="Location"
          className="h-9"
        />
        <Input
          name="minPrice"
          type="number"
          min={0}
          step="any"
          defaultValue={filters.minPrice}
          placeholder="Min price (£)"
          aria-label="Minimum price"
          className="h-9"
        />
        <Input
          name="maxPrice"
          type="number"
          min={0}
          step="any"
          defaultValue={filters.maxPrice}
          placeholder="Max price (£)"
          aria-label="Maximum price"
          className="h-9"
        />
        <select
          name="sort"
          defaultValue={filters.sort}
          aria-label="Sort by"
          className={SELECT}
        >
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="popular">Most viewed</option>
        </select>
      </div>
    </Form>
  )
}
