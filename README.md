# InvoiceIt

Invoices that look like your work.

A browser app for designers, studios and frontend developers: pick an invoice design, fill it in, and export an A4 PDF with a QR Platba code that meets Czech invoicing rules. English and Czech. Everything stays in your browser.

Live: https://denysovski.github.io/InvoiceIt/

![InvoiceIt home page](docs/screens/home.jpg)

---

## Inside

| Part | What it does |
| --- | --- |
| **Home page** | Black, white and orange. A WebGL background of glowing orange glass strips with film grain; a live HTML copy of the dashboard, turned in 3D, that straightens and pins as you scroll while callouts explain each part; a 3D phone that turns with the scroll; five ruled features; a Design, Fill, Send tour that moves on its own; pricing, questions and a full footer with newsletter form and back to top. GSAP (ScrollTrigger, SplitText) and Lenis. |
| **Account** | Sign up and sign in before the app opens. Accounts live in this browser; passwords are kept only as a salted PBKDF2 hash. |
| **Shell** | A top bar with quick search (press `/`) that never moves, and a grouped sidebar that is open by default and collapses to icons with tooltips. Your account sits at the bottom of the sidebar, with profile, settings, language and sign out. On phones it becomes a drawer with focus trap and Escape. |
| **Dashboard** | Grid cards: outstanding, paid this month with the change against last month, invoiced this year and average time to pay, with orange trend lines; invoiced by month, status split, recent invoices and what needs attention. Numbers count up once per page load. |
| **Templates** | Five invoice designs (Studio, Paper, Mid sheet, Services, Wave), each shown filled with sample content. Filter dark and light, preview large, save to My templates. |
| **Editor** | Opens empty: every field is yours to fill. The invoice number is generated from your pattern, or switched off and typed by hand (up to 10 digits). Collapsible cards for document, supplier, client, dates, payment, items, notes and the legal check, each with a one-line summary. Rounded fields, custom dropdowns with keyboard support, totals and VAT per rate that count themselves, a live preview and drafts that save on their own. |
| **Backdrops** | Fifteen editor backgrounds from the ProUI palettes (Coal, Black and white, Night Blue, Deep Tide, Clay Studio and more). A contrast check picks the readable ink for the labels on each one and shows the ratio. |
| **Legal check** | Lists what Czech law asks for and what is missing: § 435 Civil Code for every entrepreneur, § 29 VAT Act for VAT payers, reverse charge for EU business clients. IČO, DIČ, account number and IBAN are checked with their check digits. |
| **QR Platba** | A payment code in the Czech banking standard (SPAYD) with the IBAN, amount, currency, due date and variable symbol. Czech account numbers are turned into an IBAN. |
| **Clients** | Save the companies you invoice once, with a default design and due days. Each client keeps its invoice history; start a new invoice with the last design and bank details, or copy the last invoice whole. |
| **Invoices** | Every invoice with search, status filters (draft, issued, overdue, paid), duplicate, mark as paid and delete with undo. |
| **My templates** | Designs saved with your accent colour, backdrop, language and currency. |
| **Profile** | Your supplier and bank details, numbering pattern, defaults, logo and signature. Help texts sit behind small info icons. |
| **Settings** | Six accent themes for the app, language, and the currency totals are shown in: invoices in other currencies are converted at the latest ECB rate (frankfurter.dev, open.er-api.com as fallback), refreshed every ten minutes. Download your data, import it on another device, delete the account. |
| **Languages** | The app in English or Czech, and each invoice in English or Czech, independently. |

![Template library](docs/screens/lib.jpg)

![Editor with the Deep Tide backdrop](docs/screens/ed.jpg)

---

## What it intentionally avoids

- No server, no analytics, no cookies, no third-party scripts or fonts. The only outside request is for exchange rates.
- No sample text inside the editor: the previews show sample content, the editor starts empty.
- No tax advice. The legal check covers the common cases and says so.

## Run it

```bash
python3 tests/serve.py 8811
```

Open `http://127.0.0.1:8811/`. The server answers unknown paths with `404.html`, like GitHub Pages, so app links such as `/app/invoices` work on reload.

## Tests

```bash
node --test tests/unit.test.mjs          # totals, VAT, IČO, DIČ, IBAN, QR Platba, numbering, contrast, translations, templates
python3 tests/e2e.py http://127.0.0.1:8811/   # browser: sidebar, navigation, editor, clients, responsive widths, drawer, deep links
```

The browser tests check that the top bar and the sidebar icons do not move while the sidebar collapses, that its width animates without a jump, that every page fits at 360, 390, 768, 1024, 1440 and 1920 px, and that the console stays clean. GitHub Actions runs both before every deploy.

## Structure

| Path | Contents |
| --- | --- |
| `index.html`, `privacy/`, `terms/`, `404.html` | Home page, legal pages, not-found page and the app redirect |
| `app/` | The app (one page; routes are clean URLs) |
| `assets/js/invoice.js` | Pure logic: totals, identifiers, QR Platba, numbering, legal check, contrast |
| `assets/js/templates.js` | The five invoice designs |
| `assets/js/i18n.js` | English and Czech |
| `assets/js/app.js`, `store.js` | App views and local storage |
| `assets/css/` | Tokens, home page, app and invoice styles |
| `tools/prerender.mjs` | Writes the English text into the static HTML |

## Licence

InvoiceIt Personal Use License, see `LICENSE`. You may use it to issue invoices for your own business. Fonts under the SIL Open Font License; Lenis and qrcode-generator under MIT.
