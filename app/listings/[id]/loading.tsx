import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="h-5 w-32" />
      <div className="mt-5 grid gap-8 lg:grid-cols-5 lg:gap-10">
        <Skeleton className="aspect-[4/3] rounded-2xl lg:col-span-3" />
        <Skeleton className="h-96 rounded-xl lg:col-span-2" />
      </div>
    </main>
  )
}
