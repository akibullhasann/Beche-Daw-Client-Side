import { BadgeCheck, Lock, ShieldCheck, Sparkles, Star } from "lucide-react"

import { HomeSection } from "@/components/home/home-section"
import { InfoCard } from "@/components/home/info-card"

const REASONS = [
  {
    icon: ShieldCheck,
    title: "Checked listings",
    text: "An admin checks every listing before buyers can see it.",
  },
  {
    icon: BadgeCheck,
    title: "Approved sellers",
    text: "Only sellers approved by an admin can list items.",
  },
  {
    icon: Lock,
    title: "Secure payment",
    text: "You pay on Stripe. We never see your card number.",
  },
  {
    icon: Star,
    title: "Real reviews",
    text: "Only buyers who received their order can review it.",
  },
  {
    icon: Sparkles,
    title: "AI Shopping Assistant",
    text: "Log in and ask our assistant to help you find an item.",
  },
]

export function WhyChoose() {
  return (
    <HomeSection
      title="Why choose Bechedaw"
      description="Buying pre-owned should feel safe and simple."
      className="bg-muted/50"
    >
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-5">
        {REASONS.map((reason) => (
          <InfoCard key={reason.title} {...reason} />
        ))}
      </div>
    </HomeSection>
  )
}
