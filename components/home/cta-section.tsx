import Link from "next/link"

import { FADE_IN } from "@/components/home/home-section"
import { StartSellingLink } from "@/components/home/start-selling-link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const BUTTON = "h-11 gap-2 px-6 font-semibold"

export function CtaSection() {
  return (
    <section className="py-12 sm:py-16">
      <div className={cn("mx-auto max-w-7xl px-4 sm:px-6 lg:px-8", FADE_IN)}>
        <div className="flex flex-col items-center gap-6 rounded-2xl bg-primary px-6 py-12 text-center text-primary-foreground sm:py-16">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              Have something you no longer need?
            </h2>
            <p className="mt-2">
              List it on Bechedaw and give it a second life.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <StartSellingLink
              className={cn(buttonVariants({ variant: "secondary" }), BUTTON)}
            />
            <Link
              href="/listings"
              className={cn(
                buttonVariants({ variant: "outline" }),
                BUTTON,
                "border-primary-foreground/40 bg-transparent hover:bg-primary-foreground/10 hover:text-primary-foreground dark:bg-transparent"
              )}
            >
              Explore Listings
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
