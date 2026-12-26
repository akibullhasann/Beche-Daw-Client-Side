import { DashboardPageHeader } from "@/components/dashboard-page-header"
import type { Category } from "@/components/home/categories-section"
import { WishlistView } from "@/components/wishlist/wishlist-view"
import { loadPublic } from "@/lib/load-public"

export default async function WishlistPage() {
  const categories = await loadPublic<Category[]>("/categories")

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <DashboardPageHeader
        title="My Wishlist"
        description="Items you saved to buy later."
      />
      <WishlistView categories={categories ?? []} />
    </main>
  )
}
