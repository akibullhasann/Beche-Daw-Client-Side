const TERMS = [
  {
    title: "1. Your account",
    text: "Give correct details when you register and keep your password private. We can ban an account that breaks these terms.",
  },
  {
    title: "2. Selling",
    text: "Only sellers approved by an admin can list items. Describe each item honestly and use real photos. An admin checks every listing before buyers can see it, and can reject it.",
  },
  {
    title: "3. Items you cannot sell",
    text: "Do not list stolen, fake, dangerous or illegal items.",
  },
  {
    title: "4. Buying and payment",
    text: "You pay by card on Stripe's secure page. We never see your card number. If someone else paid for the same item first, your payment for that item is refunded. You can also ask for a refund on the order page, and an admin will decide.",
  },
  {
    title: "5. Delivery",
    text: "The seller ships the item after the payment. Confirm the delivery in your dashboard when it arrives.",
  },
  {
    title: "6. Reviews",
    text: "Only buyers who received their order can leave a review. Admins can remove abusive or fake reviews.",
  },
  {
    title: "7. Changes and questions",
    text: "We may update these terms. If you have a question, use the details on our Contact page.",
  },
]

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Terms
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        The rules for buying and selling on Bechedaw.
      </p>
      <div className="mt-8 space-y-6">
        {TERMS.map(({ title, text }) => (
          <section key={title}>
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            <p className="mt-1 leading-7 text-muted-foreground">{text}</p>
          </section>
        ))}
      </div>
    </main>
  )
}
