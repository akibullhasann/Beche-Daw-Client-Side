import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export type ChartPoint = { label: string; value: number }

// A simple bar chart. The biggest value gets the tallest bar.
export function BarChart({
  title,
  description,
  data,
  format = String,
}: {
  title: string
  description: string
  data: ChartPoint[]
  format?: (value: number) => string
}) {
  const max = Math.max(0, ...data.map((item) => item.value))

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {max === 0 ? (
          <p className="py-16 text-center text-muted-foreground">
            Nothing to show yet.
          </p>
        ) : (
          <ul className="flex gap-2">
            {data.map((item) => (
              <li
                key={item.label}
                className="flex min-w-0 flex-1 flex-col-reverse text-center text-xs"
              >
                <span className="h-8 pt-2 break-words text-muted-foreground">
                  {item.label}
                </span>
                <div className="flex h-40 flex-col items-center justify-end border-b border-border">
                  <span className="mb-1 font-medium">{format(item.value)}</span>
                  <div
                    className="w-6 rounded-t bg-chart-1"
                    style={{ height: `${(item.value / max) * 80}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
