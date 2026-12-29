# Security

InvoiceIt is a static site. There is no server, no database and no third-party script.

## What is protected, and how

- **Data stays local.** Accounts, profiles, clients and invoices live in the browser's localStorage, per account. Nothing is sent anywhere.
- **Passwords** are never stored. The app keeps a PBKDF2-SHA-256 hash (150,000 iterations) with a random salt from `crypto.getRandomValues`. This protects the password itself; it does not encrypt the invoices, which anyone with access to the same browser profile can read. The privacy page says so.
- **Content Security Policy** on every page: scripts only from this origin, no inline scripts, no `eval`, no plugins, `base-uri` and `form-action` limited to the site.
- **Escaping.** Every value a person types (names, addresses, item descriptions, notes) passes through `esc()` before it reaches markup. A unit test renders an invoice with an HTML payload in the supplier name and checks it comes out as text.
- **Imports** are checked for the InvoiceIt export shape before they replace any data. Colours are validated against a hex pattern before they reach a style attribute; template and backdrop ids are looked up in fixed lists.
- **Uploads** (logo, signature) are images up to 1 MB, read locally as data URLs and shown in `<img>` only.
- **Dependencies:** two vendored MIT libraries (Lenis, qrcode-generator), pinned by copy in `assets/js/vendor/`. No build step and no npm packages at runtime.

## Reporting

Open an issue at https://github.com/denysovski/InvoiceIt/issues, or see `/.well-known/security.txt`.
