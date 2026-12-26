import { CONTACTS } from "@/components/footer"
import { InfoCard } from "@/components/home/info-card"

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Contact
      </h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Have a question about buying or selling? Email or call us.
      </p>
      <div className="grid gap-4 sm:grid-cols-3 sm:gap-6">
        {CONTACTS.map(({ icon, title, text, href }) => (
          <InfoCard
            key={title}
            icon={icon}
            title={title}
            text={
              href ? (
                <a
                  href={href}
                  className="rounded-sm break-words text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {text}
                </a>
              ) : (
                text
              )
            }
          />
        ))}
      </div>
    </main>
  )
}
