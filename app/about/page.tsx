import { Search, Tag } from "lucide-react"

import { CtaSection } from "@/components/home/cta-section"
import { HomeSection } from "@/components/home/home-section"
import { InfoCard } from "@/components/home/info-card"
import { WhyChoose } from "@/components/home/why-choose"

export default function AboutPage() {
  return (
    <main>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          About Us
        </h1>
        <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
          Bechedaw is an online marketplace for pre-owned goods. Many good
          things sit unused at home while someone else is looking for them. We
          bring those people together, so good things get a second life.
        </p>
      </div>

      <HomeSection
        title="What we do"
        description="One place to buy and sell pre-owned items."
      >
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
          <InfoCard
            icon={Search}
            title="For buyers"
            text="Search by category, price and condition, pay by card, and follow your order from your dashboard."
          />
          <InfoCard
            icon={Tag}
            title="For sellers"
            text="Apply to become a seller, list the items you no longer need, and manage your sales from your dashboard."
          />
        </div>
      </HomeSection>
      <WhyChoose />
      <CtaSection />
    </main>
  )
}
