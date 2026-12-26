import { CreditCard, PackageCheck, Search } from "lucide-react"

import { HomeSection } from "@/components/home/home-section"
import { InfoCard } from "@/components/home/info-card"

const STEPS = [
  {
    icon: Search,
    title: "1. Find an item",
    text: "Browse listings and compare the price, condition and location.",
  },
  {
    icon: CreditCard,
    title: "2. Pay by card",
    text: "Pay on Stripe's secure page. The seller then ships your order.",
  },
  {
    icon: PackageCheck,
    title: "3. Receive and review",
    text: "Confirm the delivery, then leave a review to help other buyers.",
  },
]

export function HowItWorks() {
  return (
    <HomeSection
      title="How it works"
      description="Buy a pre-owned item in three simple steps."
    >
      <div className="grid gap-4 sm:grid-cols-3 sm:gap-6">
        {STEPS.map((step) => (
          <InfoCard key={step.title} {...step} />
        ))}
      </div>
    </HomeSection>
  )
}
