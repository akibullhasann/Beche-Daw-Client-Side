import { BecomeSellerView } from "@/components/become-seller/become-seller-view"
import { DashboardPageHeader } from "@/components/dashboard-page-header"

export default function BecomeSellerPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <DashboardPageHeader
        title="Become a Seller"
        description="Tell us about your business. An admin reviews every application."
      />
      <BecomeSellerView />
    </main>
  )
}
