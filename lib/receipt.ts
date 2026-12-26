import {
  formatOrderDate,
  formatPrice,
  toOrderView,
  type ApiOrderDetails,
} from "@/lib/orders"

// Turns text into safe HTML, so a title like "<b>" is shown as plain text.
function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
}

// Saves the receipt as a small web page file. It opens in any browser and can be printed.
export function downloadReceipt(details: ApiOrderDetails) {
  const order = toOrderView(details)
  const rows = [
    ["Order", order.orderNumber],
    ["Order ID", order.id],
    ["Date", formatOrderDate(details.createdAt)],
    ["Item", order.listingTitle],
    ["Seller", order.sellerName],
    ["Buyer", details.shippingAddress?.fullName || "—"],
    ["Paid with", details.payment?.method ?? "—"],
    ["Transaction ID", details.payment?.transactionId ?? "—"],
    ["Total paid", formatPrice(order.amount)],
  ]

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Receipt ${order.orderNumber}</title>
<style>
body { font-family: Arial, sans-serif; max-width: 600px; margin: 40px auto; padding: 0 16px; }
h1 { color: #18634A; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 10px 0; border-bottom: 1px solid #ddd; text-align: left; word-break: break-word; }
th { width: 35%; color: #666; font-weight: normal; }
tr:last-child td { font-size: 20px; font-weight: bold; }
</style>
</head>
<body>
<h1>Bechedaw.com</h1>
<h2>Payment receipt</h2>
<table>
${rows.map(([label, value]) => `<tr><th>${label}</th><td>${escapeHtml(value)}</td></tr>`).join("\n")}
</table>
</body>
</html>`

  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }))
  const link = document.createElement("a")
  link.href = url
  link.download = `receipt-${order.orderNumber.slice(1)}.html`
  link.click()
  URL.revokeObjectURL(url)
}
