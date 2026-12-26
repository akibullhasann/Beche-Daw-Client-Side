import Image from "next/image"
import Link from "next/link"
import {
  BadgeCheck,
  PackageCheck,
  Search,
  ShieldCheck,
} from "lucide-react"

import { CategoriesSection } from "@/components/home/categories-section"
import { CtaSection } from "@/components/home/cta-section"
import { FeaturedListings } from "@/components/home/featured-listings"
import { Footer } from "@/components/footer"
import { HowItWorks } from "@/components/home/how-it-works"
import { StartSellingLink } from "@/components/home/start-selling-link"
import { Testimonials } from "@/components/home/testimonials"
import { WhyChoose } from "@/components/home/why-choose"

export default function Page() {
  return (
    <main className="overflow-x-clip bg-background">
      <section className="relative isolate">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(ellipse_70%_60%_at_15%_10%,color-mix(in_oklab,var(--primary)_14%,transparent),transparent_70%),radial-gradient(ellipse_45%_45%_at_85%_15%,color-mix(in_oklab,var(--chart-3)_14%,transparent),transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-1/2 bg-[linear-gradient(135deg,transparent_0%,color-mix(in_oklab,var(--brand-soft)_55%,transparent)_100%)] lg:block"
        />

        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 sm:py-18 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:px-8 lg:py-24">
          <div className="max-w-2xl motion-safe:animate-in fade-in slide-in-from-bottom-4 duration-300">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-brand-soft px-3 py-1 text-xs font-semibold tracking-wide text-primary">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              A trusted local marketplace
            </p>

            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
              Give good things
              <span className="text-primary"> a second life.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Buy quality pre-owned goods from real people in your community, or sell what you no longer need.
              Simple listings, clear details, and a safer way to pass things on.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <StartSellingLink className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background" />
              <Link
                href="/listings"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-6 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Search className="size-4 text-muted-foreground" aria-hidden="true" />
                Explore Listings
              </Link>
            </div>

            <ul className="mt-10 grid gap-4 text-sm text-muted-foreground sm:grid-cols-3 sm:gap-6" aria-label="Marketplace highlights">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-primary">
                  <ShieldCheck className="size-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-medium text-foreground">Admin-approved listings</span>
                  <span className="mt-0.5 block leading-5">Public listings are reviewed before they go live.</span>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-primary">
                  <BadgeCheck className="size-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-medium text-foreground">Verified sellers</span>
                  <span className="mt-0.5 block leading-5">Know who you’re buying from with seller status.</span>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-primary">
                  <PackageCheck className="size-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-medium text-foreground">Clear product details</span>
                  <span className="mt-0.5 block leading-5">Condition, price, and location shown up front.</span>
                </span>
              </li>
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-[36rem] lg:max-w-none">
            <div aria-hidden="true" className="absolute -top-4 -left-4 hidden h-24 w-24 rounded-3xl border border-primary/15 bg-brand-soft/70 sm:block" />
            <div aria-hidden="true" className="absolute -right-3 -bottom-5 hidden h-28 w-28 rounded-full bg-accent-soft sm:block" />

            <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-[0_20px_50px_-20px_rgba(24,33,29,0.25)] sm:p-3">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted sm:aspect-[5/4] lg:aspect-[4/5]">
                <Image
                  src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&h=1500&q=80"
                  alt="A bright room with a wooden chair, table, and pre-owned home items ready for a new owner"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-foreground/30 via-transparent to-transparent" />

                <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3">
                  <div className="rounded-xl border border-white/20 bg-white/92 px-4 py-3 shadow-sm backdrop-blur-sm">
                    <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">Featured find</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">Solid wood study chair</p>
                    <p className="mt-0.5 text-sm font-medium text-primary">Good condition · London</p>
                  </div>
                  <div className="hidden rounded-full bg-white/92 px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm backdrop-blur-sm sm:inline-flex">
                    <span className="mr-1.5 inline-block size-1.5 self-center rounded-full bg-primary" aria-hidden="true" />
                    Ready for a new home
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-3 text-center text-xs text-muted-foreground lg:text-left">
              Photo by{" "}
              <a
                href="https://unsplash.com/photos/green-2-seat-sofa-3wylDrjxH-E"
                target="_blank"
                rel="noreferrer noopener"
                className="underline decoration-border underline-offset-2 hover:text-foreground"
              >
                Spacejoy on Unsplash
              </a>
            </p>
          </div>
        </div>
      </section>

      <FeaturedListings />
      <CategoriesSection />
      <HowItWorks />
      <WhyChoose />
      <Testimonials />
      <CtaSection />
      <Footer />
    </main>
  )
}
