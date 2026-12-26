# InvoiceIt

Invoices that look like your work.

A browser app for designers, studios and frontend developers: pick an invoice design, fill it in, and export an A4 PDF with a QR Platba code that meets Czech invoicing rules. English and Czech. Everything stays in your browser.

Live: https://denysovski.github.io/InvoiceIt/

![InvoiceIt home page](docs/screens/home.jpg)

---

## Inside

- **Home page.** Black, white and orange, with a glowing background, a 3D dashboard that straightens as you scroll, a phone on an orange to black gradient and a Design, Fill, Send tour.
- **Your own account.** Sign up in the browser. Your data stays on your device and the password is kept only as a hash.
- **Overview.** What your clients owe you, what came in, what you invoiced and how fast clients pay. Pick a period for each card: from this month up to all time.
- **Five invoice designs.** Studio, Paper, Mid sheet, Services and Wave, all on A4 with your logo and signature.
- **An editor that starts empty.** Fill in from your profile or a saved client in one click. The invoice number is generated for you, or you type your own.
- **Checks as you type.** Email, name, phone with the right country code, IČO, DIČ, account number and IBAN. Type a street and postcode and the town, region and country fill in, in any country.
- **Czech rules covered.** The legal check lists what § 435 of the Civil Code and § 29 of the VAT Act ask for, and what is still missing.
- **QR Platba.** Every invoice gets a payment code your client can scan in their banking app.
- **Clients.** Each company keeps its invoice history. Copy last month's invoice whole.
- **Settings.** Six colour themes, English or Czech, totals in any of 17 currencies at today's rate, every time zone, and your date and time format.

![Template library](docs/screens/lib.jpg)

![Editor with the Deep Tide backdrop](docs/screens/ed.jpg)

---

## What it intentionally avoids

- No server, no analytics, no cookies, no third-party scripts or fonts. The only outside requests are for exchange rates and, when you type a postcode, for its town.
- Postcodes come from GeoNames (CC BY 4.0) and OpenStreetMap contributors (ODbL).
- No sample text inside the editor: the previews show sample content, the editor starts empty.
- No tax advice. The legal check covers the common cases and says so.
