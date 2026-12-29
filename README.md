# InvoiceIt

Invoices that look like your work.

A browser app for designers, studios and frontend developers: pick an invoice design, fill it in, and export an A4 PDF with a QR Platba code that meets Czech invoicing rules. English and Czech. Everything stays in your browser.

Live: https://denysovski.github.io/InvoiceIt/

![InvoiceIt home page](docs/screens/home.jpg)

---

## Inside

- **Home page.** Black, white and orange, with a glowing background, a 3D dashboard that straightens as you scroll, a phone on an orange to black gradient and a Design, Fill, Send tour.
- **Your own account.** Sign up in the browser. Your data stays on your device and the password is kept only as a hash.
- **Overview.** First how much clients owe you and how much of it is late, then who to remind, with the button in the row. Below it what came in, what you invoiced, how fast clients pay, the months and the year.
- **Quick view and reminders.** A press on an invoice shows it at the side. A reminder is written for you in the language of the invoice: formal reminder, warning or last chance, each a step firmer. You send it from your own email. Paid is one press, with Undo.
- **Payment score.** Every client has a score out of 100, worked out from the invoices: paid on time, paid late, overdue, cancelled and how many reminders it took. The rules are at the top of `assets/js/score.js`.
- **Notifications.** The bell keeps the history of reminders, late invoices and payments.
- **Table or cards.** The list of invoices turns from one into the other, each row travels to its card.
- **Several at once.** Choose invoices with the box in front of them and a bar comes up with what can be done: remind, mark as paid, duplicate, cancel, delete. Each action says for how many of the chosen ones it is, and one Undo takes all of it back.
- **Storage and plans.** The free plan has 10 GB; the sidebar shows how much is used. The page [memberships](https://denysovski.github.io/InvoiceIt/memberships/) with paid plans is a preview, no payment gate is connected and nothing is charged. Data lives in the browser: in localStorage, and in IndexedDB once it is larger than about 5 MB.
- **Five invoice designs.** Studio, Paper, Mid sheet, Services and Wave, all on A4 with your logo and signature.
- **An editor that starts empty.** Fill in from your profile or a saved client in one click. The invoice number is generated for you, or you type your own.
- **Checks as you type.** Email, name, phone with the right country code, IČO, DIČ, account number and IBAN. Type a street and postcode and the town, region and country fill in, in any country.
- **Czech rules covered.** The legal check lists what § 435 of the Civil Code and § 29 of the VAT Act ask for, and what is still missing.
- **QR Platba.** Every invoice gets a payment code your client can scan in their banking app.
- **Clients.** Each company keeps its invoice history. Copy last month's invoice whole.
- **Settings.** Six colour themes, English or Czech, totals in any of 17 currencies at today's rate, every time zone, and your date and time format.

![Overview: what clients owe you and what to do now](docs/screens/overview.jpg)

![Template library](docs/screens/lib.jpg)

![Editor with the Deep Tide backdrop](docs/screens/ed.jpg)

---

## What it intentionally avoids

- No server, no analytics, no cookies, no third-party scripts or fonts. The only outside requests are for exchange rates and, when you type a postcode, for its town.
- Postcodes come from GeoNames (CC BY 4.0) and OpenStreetMap contributors (ODbL).
- No sample text inside the editor: the previews show sample content, the editor starts empty.
- No tax advice. The legal check covers the common cases and says so.
