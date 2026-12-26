import type { Metadata } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AssistantWidget } from "@/components/assistant/assistant-widget"
import { Navbar } from "@/components/navbar"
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
            <div className="min-h-[calc(100svh-4rem)]">{children}</div>
            <AssistantWidget />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
