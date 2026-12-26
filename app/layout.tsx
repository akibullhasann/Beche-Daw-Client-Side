import type { Metadata } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AssistantWidget } from "@/components/assistant/assistant-widget"
import { Footer } from "@/components/footer"
import { HideOnDashboard } from "@/components/hide-on-dashboard"
import { Navbar } from "@/components/navbar"
import { WishlistProvider } from "@/components/wishlist/wishlist-provider"
import { cn } from "@/lib/utils"

const fontSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
})

export const metadata: Metadata = {
  title: "Bechedaw | Buy smart. Sell easy. Trust locally.",
  description:
    "Bechedaw.com is a trusted local marketplace for pre-owned goods. Buy quality used products or sell what you no longer need.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={cn("antialiased", "font-sans", fontSans.variable)}>
      <body className="min-h-svh bg-background text-foreground">
        <ThemeProvider>
          <TooltipProvider>
            <Navbar />
            <WishlistProvider>
              <div className="min-h-[calc(100svh-4rem)]">{children}</div>
            </WishlistProvider>
            <HideOnDashboard>
              <Footer />
            </HideOnDashboard>
            <AssistantWidget />
            {/* 80px keeps the messages below the navbar. */}
            <Toaster
              position="top-right"
              offset={{ top: 80 }}
              mobileOffset={{ top: 80 }}
              richColors
              closeButton
            />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
