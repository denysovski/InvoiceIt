// English and Czech. English is the default; the Czech is written to read as natural Czech, with the terms
// Czech invoicing uses (IČO, DIČ, plátce DPH, variabilní symbol, datum uskutečnění zdanitelného plnění).
export const STR = {
  en: {
    'meta.title': 'InvoiceIt: invoices for designers and developers',
    'meta.desc': 'Pick an invoice design, fill it in and export a PDF with QR payment that meets Czech invoicing rules. Built for designers, studios and developers.',
    'skip': 'Skip to content',
    'lang.label': 'Language',
    'nav.how': 'How it works', 'nav.templates': 'Templates', 'nav.legal': 'Legal', 'nav.faq': 'FAQ', 'nav.signin': 'Sign in', 'nav.start': 'Start invoicing', 'nav.menu': 'Menu', 'nav.close': 'Close menu',
    'faq.title': 'Questions',
    'faq.q1': 'Where is my data stored?', 'faq.a1': 'In your browser, on your device. Nothing is sent to a server. Export your data from your profile whenever you like.',
    'faq.q2': 'Is an invoice from InvoiceIt valid in the Czech Republic?', 'faq.a2': 'Yes, when it carries the required details. The editor checks them for VAT payers and non-payers and lists anything missing before you export.',
    'faq.q3': 'Can I invoice clients abroad?', 'faq.a3': 'Yes. Choose the currency, write the invoice in English or Czech and switch on reverse charge for business clients in the EU.',
    'faq.q4': 'How do I send the PDF?', 'faq.a4': 'Export saves an A4 PDF through your browser’s print dialog. Attach it to your email as usual.',
    'faq.q5': 'What does it cost?', 'faq.a5': 'Nothing. InvoiceIt is a free tool by Daniel Svoboda.',
    'ft.tag': 'Invoices for designers and developers.', 'ft.privacy': 'Privacy', 'ft.terms': 'Terms', 'ft.data': 'Your data stays in your browser.', 'ft.source': 'Source on GitHub', 'ft.made': 'Made by Daniel Svoboda',
    'l.pill': 'New', 'l.pillText': 'Fifteen editor backdrops, with a contrast check',
    'l.kicker': 'Meet InvoiceIt', 'l.h1': 'Invoicing for the people who make things',
    'l.sub': 'Beautiful invoice designs for designers, studios and developers. Fill one in, check it against Czech rules and get paid by QR code.',
    'l.cta': 'Start invoicing', 'l.cta2': 'See the designs',
    'l.f.title': 'Fill in, check, get paid', 'l.f.sub': 'Three steps from an empty page to money on your account.',
    'l.f1t': 'Pick a design', 'l.f1d': 'Five invoice designs, each shown with sample content so you see how it holds real numbers.',
    'l.f2t': 'Let it check the law', 'l.f2d': 'IČO, DIČ, register entry and VAT, checked before you export. Missing details are listed plainly.',
    'l.f3t': 'Paid by QR code', 'l.f3d': 'Every invoice carries a QR Platba code with the amount, account and variable symbol.',
    'l.card.title': 'Money in, paperwork out', 'l.card.sub': 'Your client scans the code, the bank fills in everything, and the invoice moves to paid in your history.',
    'l.card.l1': 'QR Platba in the Czech banking standard', 'l.card.l2': 'IBAN worked out from your Czech account number', 'l.card.l3': 'Overdue invoices surface on your dashboard',
    'l.grid.title': 'Everything an invoice needs', 'l.grid.sub': 'And nothing you have to configure first.',
    'l.g1t': 'Five designs', 'l.g1d': 'Dark sheets, warm paper, a card with a light arc.',
    'l.g2t': 'Clients that remember', 'l.g2d': 'Details, default design and history per company.',
    'l.g3t': 'Copy last invoice', 'l.g3d': 'Same design, same bank details, new number.',
    'l.g4t': 'Legal check', 'l.g4d': '§ 435 Civil Code and § 29 VAT Act, before export.',
    'l.g5t': 'Reverse charge', 'l.g5d': 'For business clients in the EU, with both VAT IDs.',
    'l.g6t': 'English and Czech', 'l.g6d': 'The app and each invoice, independently.',
    'l.g7t': 'Editor backdrops', 'l.g7d': 'Fifteen colours behind your work, labels kept readable.',
    'l.g8t': 'A4 PDF', 'l.g8d': 'Print-ready sheets with your logo and signature.',
    'l.g9t': 'Stays on your device', 'l.g9d': 'No server, no tracking. Export your data any time.',
    'l.tabs.title': 'From draft to paid', 'l.t1': 'Design', 'l.t2': 'Fill', 'l.t3': 'Check', 'l.t4': 'Track',
    'l.t1d': 'Choose a design and an accent colour. Every design prints on A4.', 'l.t2d': 'The editor starts empty. Fill in from your profile and saved clients with one click.',
    'l.t3d': 'The legal check lists what Czech law asks for and what is still missing.', 'l.t4d': 'Your dashboard shows what is outstanding, what is overdue and who pays on time.',
    'l.price.title': 'Free, the whole thing', 'l.price.sub': 'No plans, no card, no limits on invoices or clients.', 'l.price.name': 'InvoiceIt', 'l.price.amount': '0 Kč', 'l.price.per': 'for every feature',
    'l.price.l1': 'Unlimited invoices and clients', 'l.price.l2': 'All five designs and backdrops', 'l.price.l3': 'QR Platba and legal check', 'l.price.l4': 'Data export and import',
    'l.end.title': 'Send your first invoice this afternoon', 'l.end.sub': 'Create an account in this browser and start from a design.',
    'l.foot.product': 'Product', 'l.foot.legal': 'Legal', 'l.foot.more': 'More',
    'l.card.alt': 'A matte black payment card on a pedestal, with invoices fanned behind it',
    'l.shots.alt': 'The InvoiceIt dashboard, editor and template library',
    'nf.title': 'This page does not exist', 'nf.body': 'The link may be old or mistyped.', 'nf.home': 'Back to the home page',

    // auth
    'auth.signin': 'Sign in', 'auth.signup': 'Create account', 'auth.name': 'Your name', 'auth.email': 'Email', 'auth.password': 'Password',
    'auth.passwordHint': 'At least 8 characters.', 'auth.go': 'Sign in', 'auth.create': 'Create account', 'auth.noAccount': 'New here?', 'auth.haveAccount': 'Have an account?',
    'auth.local': 'Accounts live in this browser only. Nothing is uploaded.', 'auth.back': 'Back to the home page',
    'auth.errEmail': 'Enter a valid email address.', 'auth.errShort': 'The password needs at least 8 characters.', 'auth.errName': 'Enter your name.',
    'auth.errExists': 'An account with this email already exists in this browser.', 'auth.errWrong': 'The email or password is not right.',
    'auth.title': 'Your invoices, in your style.', 'auth.lead': 'Sign in to open your library, your clients and every invoice you have issued.',

    // shell
    'app.overview': 'Overview', 'app.library': 'Templates', 'app.editor': 'Editor', 'app.invoices': 'Invoices', 'app.clients': 'Clients', 'app.mytemplates': 'My templates', 'app.profile': 'My profile',
    'app.newInvoice': 'New invoice', 'app.collapse': 'Collapse sidebar', 'app.expand': 'Expand sidebar', 'app.signout': 'Sign out', 'app.openMenu': 'Open navigation', 'app.account': 'Account',
    'app.home': 'InvoiceIt home',

    // overview
    'ov.hello': 'Hello, {name}.', 'ov.lead': 'Here is where your invoicing stands.',
    'ov.unpaid': 'Waiting for payment', 'ov.paid': 'Paid this year', 'ov.count': 'Invoices this year', 'ov.clients': 'Clients',
    'ov.recent': 'Recent invoices', 'ov.all': 'All invoices', 'ov.empty': 'No invoices yet. Pick a design and issue your first one.', 'ov.pick': 'Pick a design',
    'ov.profileHint': 'Add your details once in your profile, then fill them into any invoice with one click.', 'ov.profileGo': 'Complete your profile',

    // library
    'lib.title': 'Templates', 'lib.lead': 'Each design is shown with sample content. Open one and the editor starts empty.',
    'lib.all': 'All', 'lib.dark': 'Dark', 'lib.light': 'Light', 'lib.use': 'Use this design', 'lib.save': 'Save to My templates', 'lib.sample': 'Sample',
    'lib.saved': 'Saved to My templates.', 'lib.preview': 'Preview {name}',

    // editor
    'ed.title': 'Editor', 'ed.untitled': 'New invoice', 'ed.saved': 'Saved', 'ed.saving': 'Saving…', 'ed.export': 'Export PDF', 'ed.issue': 'Mark as issued', 'ed.issued': 'Issued', 'ed.paid': 'Mark as paid',
    'ed.design': 'Design', 'ed.backdrop': 'Backdrop', 'ed.zoom': 'Zoom', 'ed.fit': 'Fit', 'ed.contrast': 'Contrast {ratio}:1 ({level})',
    'ed.secDoc': 'Document', 'ed.secSupplier': 'Supplier (you)', 'ed.secClient': 'Client', 'ed.secDates': 'Dates', 'ed.secPayment': 'Payment', 'ed.secItems': 'Items', 'ed.secNotes': 'Notes and files', 'ed.secCheck': 'Legal check',
    'ed.type': 'Document type', 'ed.typeInvoice': 'Invoice', 'ed.typeProforma': 'Proforma invoice', 'ed.number': 'Invoice number', 'ed.docLang': 'Invoice language', 'ed.currency': 'Currency', 'ed.accent': 'Accent colour',
    'ed.fillProfile': 'Fill in my details', 'ed.pickClient': 'Choose a saved client', 'ed.saveClient': 'Save as a client', 'ed.clientSaved': 'Client saved.', 'ed.noClients': 'No saved clients yet.',
    'ed.name': 'Name or company', 'ed.street': 'Street and number', 'ed.city': 'City', 'ed.zip': 'Postcode', 'ed.country': 'Country', 'ed.ico': 'IČO', 'ed.dic': 'DIČ (VAT ID)', 'ed.email': 'Email', 'ed.phone': 'Phone', 'ed.web': 'Website',
    'ed.registry': 'Register entry', 'ed.registryHelp': 'For example: “Sole trader registered in the Trade Register.” A company writes its Commercial Register entry.',
    'ed.vat': 'VAT status', 'ed.vatNon': 'Not a VAT payer', 'ed.vatPayer': 'VAT payer', 'ed.vatIdentified': 'Identified person',
    'ed.reverse': 'Reverse charge (client pays the VAT)', 'ed.issuedOn': 'Issue date', 'ed.taxable': 'Date of taxable supply', 'ed.dueOn': 'Due date', 'ed.dueIn': 'Due in', 'ed.days': '{n} days',
    'ed.method': 'Payment method', 'ed.transfer': 'Bank transfer', 'ed.cash': 'Cash', 'ed.card': 'Card', 'ed.account': 'Account number', 'ed.accountHelp': 'Czech format: prefix-number/bank code.',
    'ed.iban': 'IBAN', 'ed.swift': 'SWIFT / BIC', 'ed.vs': 'Variable symbol', 'ed.ks': 'Constant symbol', 'ed.qr': 'Show a QR Platba code',
    'ed.desc': 'Description', 'ed.qty': 'Quantity', 'ed.unit': 'Unit', 'ed.price': 'Unit price', 'ed.vatRate': 'VAT', 'ed.addItem': 'Add an item', 'ed.removeItem': 'Remove this item', 'ed.lineTotal': 'Line total',
    'ed.subtotal': 'Subtotal', 'ed.vatTotal': 'VAT', 'ed.total': 'Total due',
    'ed.note': 'Note on the invoice', 'ed.logo': 'Logo', 'ed.signature': 'Signature or stamp', 'ed.upload': 'Choose an image', 'ed.remove': 'Remove', 'ed.fileHelp': 'PNG, JPG or SVG up to 1 MB.', 'ed.fileBig': 'The image is larger than 1 MB.',
    'ed.checkOk': 'All required details are there.', 'ed.checkMissing': '{n} required details are missing.', 'ed.checkMissing1': 'One required detail is missing.', 'ed.required': 'required', 'ed.recommended': 'recommended',
    'ed.exportAnyway': 'Some required details are missing. Export anyway?', 'ed.saveTpl': 'Save design to My templates', 'ed.tplName': 'Name for this design',
    'ed.form': 'Invoice details', 'ed.preview': 'Preview', 'ed.showForm': 'Edit', 'ed.showPreview': 'Preview',
    'chk.number': 'Invoice number', 'chk.issued': 'Issue date', 'chk.supplierName': 'Your name or company', 'chk.supplierAddress': 'Your registered address', 'chk.supplierIco': 'Your IČO (valid)',
    'chk.registry': 'Register entry (§ 435 Civil Code)', 'chk.clientName': 'Client name', 'chk.clientAddress': 'Client address', 'chk.clientIco': 'Client IČO (valid)', 'chk.items': 'At least one item with an amount',
    'chk.due': 'Due date', 'chk.account': 'Bank account for the transfer', 'chk.iban': 'IBAN (valid)', 'chk.accountValid': 'Account number passes the bank check', 'chk.supplierDic': 'Your DIČ (§ 29 VAT Act)',
    'chk.taxable': 'Date of taxable supply', 'chk.clientDic': 'Client DIČ (valid)', 'chk.clientDicReverse': 'Client DIČ for reverse charge',

    // invoices
    'inv.title': 'Invoices', 'inv.lead': 'Every invoice you have saved, newest first.', 'inv.search': 'Search by number or client',
    'inv.all': 'All', 'inv.draft': 'Draft', 'inv.issued': 'Issued', 'inv.paid': 'Paid', 'inv.overdue': 'Overdue',
    'inv.number': 'Number', 'inv.client': 'Client', 'inv.date': 'Issued', 'inv.due': 'Due', 'inv.total': 'Total', 'inv.status': 'Status', 'inv.actions': 'Actions',
    'inv.open': 'Open', 'inv.duplicate': 'Duplicate', 'inv.markPaid': 'Mark as paid', 'inv.delete': 'Delete', 'inv.deleteQ': 'Delete invoice {n}? This cannot be undone.',
    'inv.empty': 'No invoices match.', 'inv.none': 'No invoices yet.', 'inv.deleted': 'Invoice deleted.', 'inv.undo': 'Undo', 'inv.noNumber': 'No number',

    // clients
    'cl.title2': 'Clients', 'cl.lead': 'Companies you invoice, with their details, default design and history.', 'cl.add': 'Add a client', 'cl.edit': 'Edit client', 'cl.save': 'Save client',
    'cl.cancel': 'Cancel', 'cl.delete': 'Delete client', 'cl.deleteQ': 'Delete {n}? Their invoices stay in your history.', 'cl.empty': 'No clients yet. Add the companies you work for and InvoiceIt fills them in for you.',
    'cl.newFor': 'New invoice', 'cl.copyLast': 'Copy last invoice', 'cl.history': 'History', 'cl.noHistory': 'No invoices for this client yet.', 'cl.defaultTpl': 'Default design', 'cl.defaultDue': 'Default due (days)',
    'cl.notes': 'Private notes', 'cl.invoices': '{n} invoices', 'cl.invoices1': '1 invoice', 'cl.invoices0': 'No invoices', 'cl.billed': 'Billed', 'cl.back': 'All clients', 'cl.saved': 'Client saved.', 'cl.deleted': 'Client deleted.',

    // my templates
    'mt.title': 'My templates', 'mt.lead': 'Designs you saved with your colour and settings. Use one to start an invoice.', 'mt.empty': 'Nothing saved yet. Save a design from the library or the editor.',
    'mt.use': 'Use', 'mt.rename': 'Rename', 'mt.delete': 'Delete', 'mt.deleteQ': 'Delete the design “{n}”?', 'mt.renamed': 'Renamed.',

    // profile
    'pf.title': 'My profile', 'pf.lead': 'Your details as a supplier. Fill them into any invoice with one click.', 'pf.business': 'Business details', 'pf.bank': 'Bank details', 'pf.defaults': 'Invoice defaults',
    'pf.numbering': 'Numbering pattern', 'pf.numberingHelp': '{YYYY} is the year, NNN the sequence. Next number: {next}', 'pf.dueDays': 'Due in (days)', 'pf.docLang': 'Invoice language',
    'pf.account': 'Account', 'pf.save': 'Save profile', 'pf.saved': 'Profile saved.', 'pf.export': 'Download my data', 'pf.import': 'Import data', 'pf.imported': 'Data imported.', 'pf.importBad': 'This file is not an InvoiceIt export.',
    'pf.deleteAccount': 'Delete account', 'pf.deleteQ': 'Delete your account and every invoice in this browser? This cannot be undone.', 'pf.dataTitle': 'Your data',
    'pf.dataBody': 'Everything is stored in this browser only. Download a copy now and then, and before you clear your browser data.',

    // common
    'side.work': 'Work', 'side.design': 'Design', 'side.account': 'Account', 'tb.search': 'Search invoices and clients', 'tb.noResults': 'Nothing found.',
    'ov.outstanding': 'Outstanding', 'ov.outFoot': '{n} unpaid · {o} overdue', 'ov.paidMonth': 'Paid this month', 'ov.vsLast': 'vs last month', 'ov.noCompare': 'Nothing paid last month to compare',
    'ov.invYear': 'Invoiced this year', 'ov.invYearFoot': '{n} invoices issued', 'ov.avgPay': 'Average time to pay', 'ov.days': '{n} days', 'ov.avgFoot': 'from {n} paid invoices', 'ov.noPaid': 'Shown once an invoice is marked paid',
    'ov.paidShare': '{p} % of this year paid', 'ov.chart': 'Invoiced by month', 'ov.m6': '6 months', 'ov.m12': '12 months', 'ov.legPaid': 'Paid', 'ov.legOpen': 'Not paid yet',
    'ov.chartSummary': 'Bar chart of invoiced amounts for the last {n} months, paid part highlighted.', 'ov.status': 'By status', 'ov.attention': 'Needs attention',
    'ov.daysOver': '{n} days overdue', 'ov.dueIn': 'due in {n} days', 'ov.dueToday': 'due today', 'ov.high': 'Overdue', 'ov.soon': 'Due soon', 'ov.allClear': 'Nothing is overdue or due this week.',
    'ov.topClients': 'Top clients this year', 'ov.updated': 'Updated {t}', 'ov.mainCur': 'totals in {c}',
    'ed.back': 'Invoices', 'ed.autosave': 'Drafts save on their own while you type.', 'ed.sumEmpty': 'Not filled in yet', 'ed.itemsN': '{n} items · {t}',
    'cl.open': 'Unpaid', 'cl.lastInv': 'last invoice',
    'c.cancel': 'Cancel', 'c.confirm': 'Confirm', 'c.delete': 'Delete', 'c.save': 'Save', 'c.close': 'Close', 'c.ok': 'OK', 'c.optional': 'optional',
    'c.light': 'Light', 'c.dark': 'Dark', 'c.notFound': 'This page does not exist.', 'c.back': 'Go back',
    'lg.legalTitle': 'Legal',
  },
  cs: {
    'meta.title': 'InvoiceIt: faktury pro designéry a vývojáře',
    'meta.desc': 'Vyberte si design faktury, vyplňte ji a stáhněte PDF s QR platbou, které splňuje české náležitosti. Pro designéry, studia a vývojáře.',
    'skip': 'Přeskočit na obsah',
    'lang.label': 'Jazyk',
    'nav.how': 'Jak to funguje', 'nav.templates': 'Šablony', 'nav.legal': 'Náležitosti', 'nav.faq': 'Otázky', 'nav.signin': 'Přihlásit se', 'nav.start': 'Začít fakturovat', 'nav.menu': 'Menu', 'nav.close': 'Zavřít menu',
    'faq.title': 'Otázky',
    'faq.q1': 'Kde jsou moje data uložená?', 'faq.a1': 'Ve vašem prohlížeči, ve vašem zařízení. Nic se neodesílá na server. Data si můžete kdykoli stáhnout ve svém profilu.',
    'faq.q2': 'Je faktura z InvoiceIt v Česku platná?', 'faq.a2': 'Ano, pokud obsahuje povinné náležitosti. Editor je kontroluje pro plátce i neplátce DPH a před stažením vypíše, co chybí.',
    'faq.q3': 'Můžu fakturovat do zahraničí?', 'faq.a3': 'Ano. Zvolte měnu, napište fakturu anglicky nebo česky a u firemních klientů v EU zapněte přenesení daňové povinnosti.',
    'faq.q4': 'Jak pošlu PDF?', 'faq.a4': 'Tlačítko pro stažení uloží PDF ve formátu A4 přes tiskový dialog prohlížeče. Pak ho jen přiložíte k e-mailu.',
    'faq.q5': 'Kolik to stojí?', 'faq.a5': 'Nic. InvoiceIt je bezplatný nástroj od Daniela Svobody.',
    'ft.tag': 'Faktury pro designéry a vývojáře.', 'ft.privacy': 'Ochrana soukromí', 'ft.terms': 'Podmínky', 'ft.data': 'Vaše data zůstávají ve vašem prohlížeči.', 'ft.source': 'Zdrojový kód na GitHubu', 'ft.made': 'Vytvořil Daniel Svoboda',
    'l.pill': 'Novinka', 'l.pillText': 'Patnáct pozadí editoru s kontrolou kontrastu',
    'l.kicker': 'Seznamte se s InvoiceIt', 'l.h1': 'Fakturace pro lidi, kteří něco tvoří',
    'l.sub': 'Krásné designy faktur pro designéry, studia a vývojáře. Vyplňte, nechte zkontrolovat podle českých pravidel a nechte si zaplatit přes QR kód.',
    'l.cta': 'Začít fakturovat', 'l.cta2': 'Prohlédnout designy',
    'l.f.title': 'Vyplnit, zkontrolovat, dostat zaplaceno', 'l.f.sub': 'Tři kroky od prázdné stránky k penězům na účtu.',
    'l.f1t': 'Vyberte design', 'l.f1d': 'Pět designů faktur, každý s ukázkovými daty, abyste viděli, jak unese skutečná čísla.',
    'l.f2t': 'Zákon pohlídá za vás', 'l.f2d': 'IČO, DIČ, zápis v rejstříku i DPH zkontroluje před stažením. Co chybí, srozumitelně vypíše.',
    'l.f3t': 'Platba přes QR kód', 'l.f3d': 'Každá faktura má QR platbu s částkou, účtem a variabilním symbolem.',
    'l.card.title': 'Peníze dovnitř, papíry pryč', 'l.card.sub': 'Klient naskenuje kód, banka vše doplní a faktura se ve vaší historii přesune mezi zaplacené.',
    'l.card.l1': 'QR platba podle českého bankovního standardu', 'l.card.l2': 'IBAN dopočítaný z vašeho českého čísla účtu', 'l.card.l3': 'Faktury po splatnosti uvidíte na přehledu',
    'l.grid.title': 'Všechno, co faktura potřebuje', 'l.grid.sub': 'A nic, co byste museli nejdřív nastavovat.',
    'l.g1t': 'Pět designů', 'l.g1d': 'Tmavé listy, teplý papír, karta se světelným obloukem.',
    'l.g2t': 'Klienti, kteří si pamatují', 'l.g2d': 'Údaje, výchozí design a historie u každé firmy.',
    'l.g3t': 'Kopie minulé faktury', 'l.g3d': 'Stejný design, stejný účet, nové číslo.',
    'l.g4t': 'Kontrola náležitostí', 'l.g4d': '§ 435 občanského zákoníku a § 29 zákona o DPH před stažením.',
    'l.g5t': 'Přenesení daňové povinnosti', 'l.g5d': 'Pro firemní klienty v EU, s oběma DIČ.',
    'l.g6t': 'Angličtina a čeština', 'l.g6d': 'Aplikace i každá faktura, nezávisle na sobě.',
    'l.g7t': 'Pozadí editoru', 'l.g7d': 'Patnáct barev za vaší prací, popisky zůstanou čitelné.',
    'l.g8t': 'PDF ve formátu A4', 'l.g8d': 'Listy připravené k tisku s vaším logem a podpisem.',
    'l.g9t': 'Zůstává ve vašem zařízení', 'l.g9d': 'Žádný server, žádné sledování. Data si stáhnete kdykoli.',
    'l.tabs.title': 'Od konceptu k zaplacení', 'l.t1': 'Design', 'l.t2': 'Vyplnění', 'l.t3': 'Kontrola', 'l.t4': 'Přehled',
    'l.t1d': 'Vyberte design a barvu akcentu. Každý design se vytiskne na A4.', 'l.t2d': 'Editor začne prázdný. Údaje z profilu a uložených klientů doplníte jedním kliknutím.',
    'l.t3d': 'Kontrola náležitostí vypíše, co vyžaduje český zákon a co ještě chybí.', 'l.t4d': 'Přehled ukáže, co je neuhrazené, co je po splatnosti a kdo platí včas.',
    'l.price.title': 'Zdarma, celé', 'l.price.sub': 'Žádné tarify, žádná karta, žádné limity na faktury ani klienty.', 'l.price.name': 'InvoiceIt', 'l.price.amount': '0 Kč', 'l.price.per': 'za všechny funkce',
    'l.price.l1': 'Neomezeně faktur i klientů', 'l.price.l2': 'Všech pět designů a pozadí', 'l.price.l3': 'QR platba a kontrola náležitostí', 'l.price.l4': 'Export a import dat',
    'l.end.title': 'Pošlete první fakturu ještě dnes odpoledne', 'l.end.sub': 'Založte si účet v tomto prohlížeči a začněte od designu.',
    'l.foot.product': 'Produkt', 'l.foot.legal': 'Právní informace', 'l.foot.more': 'Další',
    'l.card.alt': 'Matně černá platební karta na podstavci a za ní vějíř faktur',
    'l.shots.alt': 'Přehled, editor a knihovna šablon v InvoiceIt',
    'nf.title': 'Tato stránka neexistuje', 'nf.body': 'Odkaz může být starý nebo chybně napsaný.', 'nf.home': 'Zpět na úvodní stránku',

    'auth.signin': 'Přihlášení', 'auth.signup': 'Registrace', 'auth.name': 'Vaše jméno', 'auth.email': 'E-mail', 'auth.password': 'Heslo',
    'auth.passwordHint': 'Alespoň 8 znaků.', 'auth.go': 'Přihlásit se', 'auth.create': 'Založit účet', 'auth.noAccount': 'Jste tu poprvé?', 'auth.haveAccount': 'Už máte účet?',
    'auth.local': 'Účty existují jen v tomto prohlížeči. Nic se nikam nenahrává.', 'auth.back': 'Zpět na úvodní stránku',
    'auth.errEmail': 'Zadejte platnou e-mailovou adresu.', 'auth.errShort': 'Heslo musí mít alespoň 8 znaků.', 'auth.errName': 'Zadejte své jméno.',
    'auth.errExists': 'Účet s tímto e-mailem už v tomto prohlížeči existuje.', 'auth.errWrong': 'E-mail nebo heslo nesouhlasí.',
    'auth.title': 'Vaše faktury, ve vašem stylu.', 'auth.lead': 'Přihlaste se a otevřete svou knihovnu, své klienty a všechny vystavené faktury.',

    'app.overview': 'Přehled', 'app.library': 'Šablony', 'app.editor': 'Editor', 'app.invoices': 'Faktury', 'app.clients': 'Klienti', 'app.mytemplates': 'Moje šablony', 'app.profile': 'Můj profil',
    'app.newInvoice': 'Nová faktura', 'app.collapse': 'Sbalit panel', 'app.expand': 'Rozbalit panel', 'app.signout': 'Odhlásit se', 'app.openMenu': 'Otevřít navigaci', 'app.account': 'Účet',
    'app.home': 'Úvodní stránka InvoiceIt',

    'ov.hello': 'Dobrý den, {name}.', 'ov.lead': 'Takhle teď vypadá vaše fakturace.',
    'ov.unpaid': 'Čeká na platbu', 'ov.paid': 'Zaplaceno letos', 'ov.count': 'Faktury letos', 'ov.clients': 'Klienti',
    'ov.recent': 'Poslední faktury', 'ov.all': 'Všechny faktury', 'ov.empty': 'Zatím žádné faktury. Vyberte design a vystavte první.', 'ov.pick': 'Vybrat design',
    'ov.profileHint': 'Vyplňte své údaje jednou v profilu a do každé faktury je pak doplníte jedním kliknutím.', 'ov.profileGo': 'Doplnit profil',

    'lib.title': 'Šablony', 'lib.lead': 'Každý design vidíte s ukázkovými daty. Když ho otevřete, editor začne prázdný.',
    'lib.all': 'Vše', 'lib.dark': 'Tmavé', 'lib.light': 'Světlé', 'lib.use': 'Použít design', 'lib.save': 'Uložit do Mých šablon', 'lib.sample': 'Ukázka',
    'lib.saved': 'Uloženo do Mých šablon.', 'lib.preview': 'Náhled šablony {name}',

    'ed.title': 'Editor', 'ed.untitled': 'Nová faktura', 'ed.saved': 'Uloženo', 'ed.saving': 'Ukládám…', 'ed.export': 'Stáhnout PDF', 'ed.issue': 'Označit jako vystavenou', 'ed.issued': 'Vystavená', 'ed.paid': 'Označit jako zaplacenou',
    'ed.design': 'Design', 'ed.backdrop': 'Pozadí', 'ed.zoom': 'Přiblížení', 'ed.fit': 'Na výšku', 'ed.contrast': 'Kontrast {ratio}:1 ({level})',
    'ed.secDoc': 'Doklad', 'ed.secSupplier': 'Dodavatel (vy)', 'ed.secClient': 'Odběratel', 'ed.secDates': 'Data', 'ed.secPayment': 'Platba', 'ed.secItems': 'Položky', 'ed.secNotes': 'Poznámka a soubory', 'ed.secCheck': 'Kontrola náležitostí',
    'ed.type': 'Typ dokladu', 'ed.typeInvoice': 'Faktura', 'ed.typeProforma': 'Proforma faktura', 'ed.number': 'Číslo faktury', 'ed.docLang': 'Jazyk faktury', 'ed.currency': 'Měna', 'ed.accent': 'Barva akcentu',
    'ed.fillProfile': 'Doplnit moje údaje', 'ed.pickClient': 'Vybrat uloženého klienta', 'ed.saveClient': 'Uložit jako klienta', 'ed.clientSaved': 'Klient uložen.', 'ed.noClients': 'Zatím žádní uložení klienti.',
    'ed.name': 'Jméno nebo firma', 'ed.street': 'Ulice a číslo', 'ed.city': 'Město', 'ed.zip': 'PSČ', 'ed.country': 'Stát', 'ed.ico': 'IČO', 'ed.dic': 'DIČ', 'ed.email': 'E-mail', 'ed.phone': 'Telefon', 'ed.web': 'Web',
    'ed.registry': 'Zápis v rejstříku', 'ed.registryHelp': 'Například: „Fyzická osoba zapsaná v živnostenském rejstříku.“ Firma uvede zápis v obchodním rejstříku.',
    'ed.vat': 'Plátce DPH', 'ed.vatNon': 'Neplátce DPH', 'ed.vatPayer': 'Plátce DPH', 'ed.vatIdentified': 'Identifikovaná osoba',
    'ed.reverse': 'Přenesení daňové povinnosti (daň odvede zákazník)', 'ed.issuedOn': 'Datum vystavení', 'ed.taxable': 'Datum uskutečnění plnění', 'ed.dueOn': 'Datum splatnosti', 'ed.dueIn': 'Splatnost', 'ed.days': '{n} dní',
    'ed.method': 'Způsob úhrady', 'ed.transfer': 'Převodem', 'ed.cash': 'Hotově', 'ed.card': 'Kartou', 'ed.account': 'Číslo účtu', 'ed.accountHelp': 'Český formát: předčíslí-číslo/kód banky.',
    'ed.iban': 'IBAN', 'ed.swift': 'SWIFT / BIC', 'ed.vs': 'Variabilní symbol', 'ed.ks': 'Konstantní symbol', 'ed.qr': 'Zobrazit QR platbu',
    'ed.desc': 'Popis', 'ed.qty': 'Množství', 'ed.unit': 'Jednotka', 'ed.price': 'Cena za jednotku', 'ed.vatRate': 'DPH', 'ed.addItem': 'Přidat položku', 'ed.removeItem': 'Odebrat položku', 'ed.lineTotal': 'Celkem za řádek',
    'ed.subtotal': 'Mezisoučet', 'ed.vatTotal': 'DPH', 'ed.total': 'K úhradě',
    'ed.note': 'Poznámka na faktuře', 'ed.logo': 'Logo', 'ed.signature': 'Podpis nebo razítko', 'ed.upload': 'Vybrat obrázek', 'ed.remove': 'Odebrat', 'ed.fileHelp': 'PNG, JPG nebo SVG do 1 MB.', 'ed.fileBig': 'Obrázek je větší než 1 MB.',
    'ed.checkOk': 'Všechny povinné údaje jsou vyplněné.', 'ed.checkMissing': 'Chybí povinné údaje: {n}.', 'ed.checkMissing1': 'Chybí jeden povinný údaj.', 'ed.required': 'povinné', 'ed.recommended': 'doporučené',
    'ed.exportAnyway': 'Některé povinné údaje chybí. Přesto stáhnout?', 'ed.saveTpl': 'Uložit design do Mých šablon', 'ed.tplName': 'Název designu',
    'ed.form': 'Údaje faktury', 'ed.preview': 'Náhled', 'ed.showForm': 'Upravit', 'ed.showPreview': 'Náhled',
    'chk.number': 'Číslo faktury', 'chk.issued': 'Datum vystavení', 'chk.supplierName': 'Vaše jméno nebo firma', 'chk.supplierAddress': 'Vaše sídlo', 'chk.supplierIco': 'Vaše IČO (platné)',
    'chk.registry': 'Zápis v rejstříku (§ 435 občanského zákoníku)', 'chk.clientName': 'Jméno odběratele', 'chk.clientAddress': 'Adresa odběratele', 'chk.clientIco': 'IČO odběratele (platné)', 'chk.items': 'Alespoň jedna položka s částkou',
    'chk.due': 'Datum splatnosti', 'chk.account': 'Bankovní účet pro převod', 'chk.iban': 'IBAN (platný)', 'chk.accountValid': 'Číslo účtu projde bankovní kontrolou', 'chk.supplierDic': 'Vaše DIČ (§ 29 zákona o DPH)',
    'chk.taxable': 'Datum uskutečnění plnění', 'chk.clientDic': 'DIČ odběratele (platné)', 'chk.clientDicReverse': 'DIČ odběratele pro přenesení daňové povinnosti',

    'inv.title': 'Faktury', 'inv.lead': 'Všechny uložené faktury, od nejnovější.', 'inv.search': 'Hledat podle čísla nebo klienta',
    'inv.all': 'Vše', 'inv.draft': 'Koncept', 'inv.issued': 'Vystavená', 'inv.paid': 'Zaplacená', 'inv.overdue': 'Po splatnosti',
    'inv.number': 'Číslo', 'inv.client': 'Klient', 'inv.date': 'Vystaveno', 'inv.due': 'Splatnost', 'inv.total': 'Celkem', 'inv.status': 'Stav', 'inv.actions': 'Akce',
    'inv.open': 'Otevřít', 'inv.duplicate': 'Duplikovat', 'inv.markPaid': 'Označit jako zaplacenou', 'inv.delete': 'Smazat', 'inv.deleteQ': 'Smazat fakturu {n}? Tento krok nejde vrátit.',
    'inv.empty': 'Žádná faktura neodpovídá.', 'inv.none': 'Zatím žádné faktury.', 'inv.deleted': 'Faktura smazána.', 'inv.undo': 'Vrátit', 'inv.noNumber': 'Bez čísla',

    'cl.title2': 'Klienti', 'cl.lead': 'Firmy, kterým fakturujete, s jejich údaji, výchozím designem a historií.', 'cl.add': 'Přidat klienta', 'cl.edit': 'Upravit klienta', 'cl.save': 'Uložit klienta',
    'cl.cancel': 'Zrušit', 'cl.delete': 'Smazat klienta', 'cl.deleteQ': 'Smazat klienta {n}? Jeho faktury zůstanou v historii.', 'cl.empty': 'Zatím žádní klienti. Přidejte firmy, pro které pracujete, a InvoiceIt je za vás doplní.',
    'cl.newFor': 'Nová faktura', 'cl.copyLast': 'Zkopírovat poslední fakturu', 'cl.history': 'Historie', 'cl.noHistory': 'Pro tohoto klienta zatím žádné faktury.', 'cl.defaultTpl': 'Výchozí design', 'cl.defaultDue': 'Výchozí splatnost (dny)',
    'cl.notes': 'Soukromé poznámky', 'cl.invoices': 'Faktury: {n}', 'cl.invoices1': '1 faktura', 'cl.invoices0': 'Žádné faktury', 'cl.billed': 'Vyfakturováno', 'cl.back': 'Všichni klienti', 'cl.saved': 'Klient uložen.', 'cl.deleted': 'Klient smazán.',

    'mt.title': 'Moje šablony', 'mt.lead': 'Designy uložené s vaší barvou a nastavením. Z každého začnete novou fakturu.', 'mt.empty': 'Zatím nic uloženého. Design uložíte z knihovny nebo z editoru.',
    'mt.use': 'Použít', 'mt.rename': 'Přejmenovat', 'mt.delete': 'Smazat', 'mt.deleteQ': 'Smazat design „{n}“?', 'mt.renamed': 'Přejmenováno.',

    'pf.title': 'Můj profil', 'pf.lead': 'Vaše údaje jako dodavatele. Do faktury je doplníte jedním kliknutím.', 'pf.business': 'Údaje o podnikání', 'pf.bank': 'Bankovní údaje', 'pf.defaults': 'Výchozí nastavení faktur',
    'pf.numbering': 'Formát čísla faktury', 'pf.numberingHelp': '{YYYY} je rok, NNN pořadí. Další číslo: {next}', 'pf.dueDays': 'Splatnost (dny)', 'pf.docLang': 'Jazyk faktury',
    'pf.account': 'Účet', 'pf.save': 'Uložit profil', 'pf.saved': 'Profil uložen.', 'pf.export': 'Stáhnout moje data', 'pf.import': 'Nahrát data', 'pf.imported': 'Data nahrána.', 'pf.importBad': 'Tento soubor není export z InvoiceIt.',
    'pf.deleteAccount': 'Smazat účet', 'pf.deleteQ': 'Smazat účet a všechny faktury v tomto prohlížeči? Tento krok nejde vrátit.', 'pf.dataTitle': 'Vaše data',
    'pf.dataBody': 'Vše je uložené jen v tomto prohlížeči. Občas si stáhněte zálohu, a vždy před vymazáním dat prohlížeče.',

    'side.work': 'Práce', 'side.design': 'Design', 'side.account': 'Účet', 'tb.search': 'Hledat faktury a klienty', 'tb.noResults': 'Nic nenalezeno.',
    'ov.outstanding': 'Neuhrazeno', 'ov.outFoot': 'Neuhrazené: {n} · po splatnosti: {o}', 'ov.paidMonth': 'Zaplaceno tento měsíc', 'ov.vsLast': 'oproti minulému měsíci', 'ov.noCompare': 'Minulý měsíc nebylo co porovnat',
    'ov.invYear': 'Vyfakturováno letos', 'ov.invYearFoot': 'Vystavené faktury: {n}', 'ov.avgPay': 'Průměrná doba úhrady', 'ov.days': '{n} dní', 'ov.avgFoot': 'ze zaplacených faktur: {n}', 'ov.noPaid': 'Zobrazí se po první zaplacené faktuře',
    'ov.paidShare': 'letos zaplaceno {p} %', 'ov.chart': 'Vyfakturováno po měsících', 'ov.m6': '6 měsíců', 'ov.m12': '12 měsíců', 'ov.legPaid': 'Zaplaceno', 'ov.legOpen': 'Zatím nezaplaceno',
    'ov.chartSummary': 'Sloupcový graf vyfakturovaných částek za posledních {n} měsíců, zaplacená část zvýrazněná.', 'ov.status': 'Podle stavu', 'ov.attention': 'Vyžaduje pozornost',
    'ov.daysOver': '{n} dní po splatnosti', 'ov.dueIn': 'splatnost za {n} dní', 'ov.dueToday': 'splatná dnes', 'ov.high': 'Po splatnosti', 'ov.soon': 'Brzy splatná', 'ov.allClear': 'Nic není po splatnosti ani splatné tento týden.',
    'ov.topClients': 'Nejvýznamnější klienti letos', 'ov.updated': 'Aktualizováno {t}', 'ov.mainCur': 'součty v {c}',
    'ed.back': 'Faktury', 'ed.autosave': 'Koncepty se ukládají samy během psaní.', 'ed.sumEmpty': 'Zatím nevyplněno', 'ed.itemsN': 'Položky: {n} · {t}',
    'cl.open': 'Neuhrazeno', 'cl.lastInv': 'poslední faktura',
    'c.cancel': 'Zrušit', 'c.confirm': 'Potvrdit', 'c.delete': 'Smazat', 'c.save': 'Uložit', 'c.close': 'Zavřít', 'c.ok': 'OK', 'c.optional': 'nepovinné',
    'c.light': 'Světlé', 'c.dark': 'Tmavé', 'c.notFound': 'Tato stránka neexistuje.', 'c.back': 'Zpět',
    'lg.legalTitle': 'Právní informace',
  },
};

const KEY = 'invoiceit:lang';
export function getLang() {
  try { const v = localStorage.getItem(KEY); if (v === 'en' || v === 'cs') return v; } catch {}
  return (navigator.language || '').toLowerCase().startsWith('cs') ? 'cs' : 'en';
}
export function setLang(l) { try { localStorage.setItem(KEY, l); } catch {} }

export function t(key, vars = {}, lang = getLang()) {
  let s = STR[lang]?.[key] ?? STR.en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}

// Fills every [data-i18n] element (text), [data-i18n-attr="attr:key;attr:key"] and the document language.
export function applyI18n(root = document, lang = getLang()) {
  document.documentElement.lang = lang;
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n, {}, lang); });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    for (const pair of el.dataset.i18nAttr.split(';')) {
      const [attr, key] = pair.split(':');
      if (attr && key) el.setAttribute(attr.trim(), t(key.trim(), {}, lang));
    }
  });
  root.querySelectorAll('[data-lang-btn]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.langBtn === lang)));
}
