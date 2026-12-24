import { DashboardPageHeader } from "@/components/dashboard-page-header"
import { ReviewsView } from "@/components/reviews/reviews-view"

export default async function MyReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>
}) {
  const { order } = await searchParams

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <DashboardPageHeader
        title="My Reviews"
        description="Reviews you wrote for orders that were delivered to you."
      />
      <ReviewsView orderId={order} />
    </main>
  )
}
