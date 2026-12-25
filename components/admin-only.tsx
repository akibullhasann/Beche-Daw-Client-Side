"use client"

import * as React from "react"
import Link from "next/link"
import { ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"

// Shows its children only to a logged-in admin. The API checks the role again.
export function AdminOnly({
  message,
  children,
}: {
  message: string
  children: React.ReactNode
}) {
  const { data: session, isPending } = authClient.useSession()

  if (isPending) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="mt-6 h-96 w-full rounded-xl" />
      </main>
    )
  }

  // Sign-up only allows "user" and "seller", so the type leaves out "admin".
  if ((session?.user?.role as string | null | undefined) !== "admin") {
    return (
      <main className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-soft text-primary">
              <ShieldCheck className="size-6" aria-hidden="true" />
            </span>
            <CardTitle className="mt-3">Admin access required</CardTitle>
            <CardDescription>{message}</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button render={<Link href="/dashboard" />} nativeButton={false}>
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  return children
}
