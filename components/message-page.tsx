import { Card, CardContent } from "@/components/ui/card"

// One message in the middle of the page. Buttons go in as children.
export function MessagePage({
  icon,
  title,
  text,
  children,
}: {
  icon: React.ReactNode
  title: string
  text: string
  children: React.ReactNode
}) {
  return (
    <main className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <Card>
        <CardContent className="flex flex-col items-center py-8 text-center">
          {icon}
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{text}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {children}
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
