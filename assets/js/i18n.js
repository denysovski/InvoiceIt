// English and Czech. English is the default; the Czech is written to read as natural Czech, with the terms
// Czech invoicing uses (IČO, DIČ, plátce DPH, variabilní symbol, datum uskutečnění zdanitelného plnění).
export const STR = {
  en: {
    'meta.title': 'InvoiceIt: invoices for designers and developers',
    'meta.desc': 'Pick an invoice design, fill it in and export a PDF with QR payment that meets Czech invoicing rules. Built for designers, studios and developers.',
    'skip': 'Skip to content',
    'lang.label': 'Language',
    'nav.how': 'How it works', 'nav.templates': 'Templates', 'nav.legal': 'Legal', 'nav.faq': 'FAQ', 'nav.signin': 'Sign in', 'nav.start': 'Start invoicing', 'nav.menu': 'Menu', 'nav.close': 'Close menu',
    'hero.a': 'Invoices that look', 'hero.b': 'like your work.',
    'hero.sub': 'For designers, studios and frontend developers. Pick a design, fill it in, export a PDF with QR payment that meets Czech invoicing rules.',
    'hero.cta': 'Start invoicing', 'hero.cta2': 'See the designs', 'hero.card': 'QR Platba on every invoice', 'hero.card2': 'Your bank reads the amount, account and symbol.',
    'hero.meta1': 'Prague', 'hero.meta2': 'Invoices, 2026', 'hero.meta3': 'Data stays in your browser',
    'st.a': 'One profile, every client.', 'st.b': 'Each company keeps its own design, its own history and the bank details you used last time.',
    'how.title': 'How it works',
    'how.1t': 'Pick a design', 'how.1d': 'Every design is shown filled with sample content, so you see how it holds real numbers.',
    'how.2t': 'Fill in what matters', 'how.2d': 'The editor opens empty. You type your details, your client and the work, and the totals count themselves.',
    'how.3t': 'Export and send', 'how.3d': 'Save a PDF in A4, with the QR code your client scans to pay. The invoice stays in that client’s history.',
    'tpl.title': 'Five designs to start with', 'tpl.sub': 'Dark sheets, warm paper, a card with a light arc. Each one prints on A4.', 'tpl.open': 'Open the library',
    'cl.title': 'Clients that remember',
    'cl.body': 'Save the companies you work for once. Next month, open the client, copy last invoice’s design and bank details, and change only what changed.',
    'cl.l1': 'Invoice history per client', 'cl.l2': 'Copy a past invoice in one click', 'cl.l3': 'A default design for each company',
    'lg.title': 'The paperwork, handled',
    'lg.sub': 'InvoiceIt checks the details Czech law asks for before you export, and tells you plainly what is missing.',
    'lg.1t': 'Who issues it', 'lg.1d': 'Name, registered address, IČO and the register you are in (§ 435 Civil Code).',
    'lg.2t': 'VAT, if you pay it', 'lg.2d': 'DIČ, date of taxable supply, base, rate and tax per rate (§ 29 VAT Act).',
    'lg.3t': 'Not a VAT payer', 'lg.3d': 'No VAT on the invoice, and a clear line saying so.',
    'lg.4t': 'Clients abroad', 'lg.4d': 'Reverse charge with both VAT IDs and the wording “daň odvede zákazník”.',
    'lg.5t': 'Paid in seconds', 'lg.5d': 'A QR Platba code in the Czech banking standard, with the amount, due date and variable symbol.',
    'lg.note': 'InvoiceIt helps you get the details right. It is not tax advice: for your own situation, ask a tax adviser.',
    'bd.title': 'Work in your own light', 'bd.sub': 'Fifteen backdrops for the editor, from coal to deep blue. Labels switch to the readable colour on each one.',
    'faq.title': 'Questions',
    'faq.q1': 'Where is my data stored?', 'faq.a1': 'In your browser, on your device. Nothing is sent to a server. Export your data from your profile whenever you like.',
    'faq.q2': 'Is an invoice from InvoiceIt valid in the Czech Republic?', 'faq.a2': 'Yes, when it carries the required details. The editor checks them for VAT payers and non-payers and lists anything missing before you export.',
    'faq.q3': 'Can I invoice clients abroad?', 'faq.a3': 'Yes. Choose the currency, write the invoice in English or Czech and switch on reverse charge for business clients in the EU.',
    'faq.q4': 'How do I send the PDF?', 'faq.a4': 'Export saves an A4 PDF through your browser’s print dialog. Attach it to your email as usual.',
    'faq.q5': 'What does it cost?', 'faq.a5': 'Nothing. InvoiceIt is a free tool by Daniel Svoboda.',
    'end.a': 'Send the invoice.', 'end.b': 'Get back to the work.', 'end.cta': 'Create your account',
    'ft.tag': 'Invoices for designers and developers.', 'ft.privacy': 'Privacy', 'ft.terms': 'Terms', 'ft.data': 'Your data stays in your browser.', 'ft.source': 'Source on GitHub', 'ft.made': 'Made by Daniel Svoboda',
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
    'hero.a': 'Faktury, které vypadají', 'hero.b': 'jako vaše práce.',
    'hero.sub': 'Pro designéry, studia a frontend vývojáře. Vyberte design, vyplňte ho a stáhněte PDF s QR platbou, které splňuje české náležitosti.',
    'hero.cta': 'Začít fakturovat', 'hero.cta2': 'Prohlédnout designy', 'hero.card': 'QR platba na každé faktuře', 'hero.card2': 'Banka sama načte částku, účet i symbol.',
    'hero.meta1': 'Praha', 'hero.meta2': 'Faktury, 2026', 'hero.meta3': 'Data zůstávají ve vašem prohlížeči',
    'st.a': 'Jeden profil, všichni klienti.', 'st.b': 'Každá firma má svůj design, svou historii a bankovní údaje, které jste použili naposledy.',
    'how.title': 'Jak to funguje',
    'how.1t': 'Vyberte design', 'how.1d': 'Každý design vidíte vyplněný ukázkovými daty, takže víte, jak unese skutečná čísla.',
    'how.2t': 'Vyplňte, co je potřeba', 'how.2d': 'Editor se otevře prázdný. Napíšete své údaje, klienta a práci, součty se spočítají samy.',
    'how.3t': 'Stáhněte a pošlete', 'how.3d': 'Uložíte PDF ve formátu A4 s QR kódem, kterým klient zaplatí. Faktura zůstane v historii klienta.',
    'tpl.title': 'Pět designů na začátek', 'tpl.sub': 'Tmavé listy, teplý papír i karta se světelným obloukem. Každý se vytiskne na A4.', 'tpl.open': 'Otevřít knihovnu',
    'cl.title': 'Klienti, kteří si pamatují',
    'cl.body': 'Firmy, pro které pracujete, uložíte jednou. Příští měsíc otevřete klienta, zkopírujete design i bankovní údaje z minulé faktury a změníte jen to, co se změnilo.',
    'cl.l1': 'Historie faktur u každého klienta', 'cl.l2': 'Kopie starší faktury jedním kliknutím', 'cl.l3': 'Výchozí design pro každou firmu',
    'lg.title': 'Náležitosti pohlídáme',
    'lg.sub': 'InvoiceIt před stažením zkontroluje údaje, které vyžaduje český zákon, a srozumitelně řekne, co chybí.',
    'lg.1t': 'Kdo fakturu vystavuje', 'lg.1d': 'Jméno, sídlo, IČO a rejstřík, ve kterém jste zapsáni (§ 435 občanského zákoníku).',
    'lg.2t': 'DPH, pokud jste plátce', 'lg.2d': 'DIČ, datum uskutečnění zdanitelného plnění, základ, sazba a daň pro každou sazbu (§ 29 zákona o DPH).',
    'lg.3t': 'Neplátce DPH', 'lg.3d': 'Na faktuře žádná DPH a jasná věta, že nejste plátce.',
    'lg.4t': 'Klienti v zahraničí', 'lg.4d': 'Přenesení daňové povinnosti s oběma DIČ a větou „daň odvede zákazník“.',
    'lg.5t': 'Zaplaceno za pár vteřin', 'lg.5d': 'QR platba podle českého bankovního standardu s částkou, splatností a variabilním symbolem.',
    'lg.note': 'InvoiceIt vám pomáhá mít údaje v pořádku. Nejde o daňové poradenství: ve vlastní situaci se obraťte na daňového poradce.',
    'bd.title': 'Pracujte ve vlastním světle', 'bd.sub': 'Patnáct pozadí editoru od uhlové černé po hlubokou modrou. Popisky se na každém přepnou na čitelnou barvu.',
    'faq.title': 'Otázky',
    'faq.q1': 'Kde jsou moje data uložená?', 'faq.a1': 'Ve vašem prohlížeči, ve vašem zařízení. Nic se neodesílá na server. Data si můžete kdykoli stáhnout ve svém profilu.',
    'faq.q2': 'Je faktura z InvoiceIt v Česku platná?', 'faq.a2': 'Ano, pokud obsahuje povinné náležitosti. Editor je kontroluje pro plátce i neplátce DPH a před stažením vypíše, co chybí.',
    'faq.q3': 'Můžu fakturovat do zahraničí?', 'faq.a3': 'Ano. Zvolte měnu, napište fakturu anglicky nebo česky a u firemních klientů v EU zapněte přenesení daňové povinnosti.',
    'faq.q4': 'Jak pošlu PDF?', 'faq.a4': 'Tlačítko pro stažení uloží PDF ve formátu A4 přes tiskový dialog prohlížeče. Pak ho jen přiložíte k e-mailu.',
    'faq.q5': 'Kolik to stojí?', 'faq.a5': 'Nic. InvoiceIt je bezplatný nástroj od Daniela Svobody.',
    'end.a': 'Pošlete fakturu.', 'end.b': 'Vraťte se k práci.', 'end.cta': 'Založit účet',
    'ft.tag': 'Faktury pro designéry a vývojáře.', 'ft.privacy': 'Ochrana soukromí', 'ft.terms': 'Podmínky', 'ft.data': 'Vaše data zůstávají ve vašem prohlížeči.', 'ft.source': 'Zdrojový kód na GitHubu', 'ft.made': 'Vytvořil Daniel Svoboda',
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
