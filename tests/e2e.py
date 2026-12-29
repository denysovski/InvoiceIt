"""Component and flow tests in a real browser (Playwright, Chromium).

Run a static server with the 404 fallback first, for example
    python3 tests/serve.py 8811
then
    python3 tests/e2e.py http://127.0.0.1:8811/
"""
import sys, time
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8811/'
fails, passes = [], []

def check(name, cond, detail=''):
    (passes if cond else fails).append(name + (f' ({detail})' if detail and not cond else ''))

def rect(pg, sel):
    return pg.evaluate("s => { const r = document.querySelector(s).getBoundingClientRect(); return {x:r.x, y:r.y, w:r.width, h:r.height}; }", sel)

def open_sec(pg, key):
    sec = pg.locator(f'[data-sec="{key}"]')
    if 'is-closed' in (sec.get_attribute('class') or ''):
        sec.locator('[data-sec-btn]').click(); pg.wait_for_timeout(320)

def no_overflow(pg):
    return pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1")

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    pg = ctx.new_page()
    # the address service is never asked during tests
    pg.route('https://nominatim.openstreetmap.org/**', lambda r: r.fulfill(status=200, body='[]', headers={'content-type': 'application/json', 'access-control-allow-origin': '*'}))
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    # the deep-link and 404 checks load pages that answer 404 on purpose
    pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'status of 404' not in m.text else None)

    # landing
    pg.goto(BASE); pg.wait_for_timeout(1200)
    check('landing has one h1', pg.locator('h1').count() == 1)
    check('landing nav has four links and one call to action', pg.locator('.nav-links a').count() == 4 and pg.locator('.nav-end a.btn').count() == 1)
    check('landing draws the dashboard mock', pg.locator('[data-dash] .dm-card').count() >= 7)
    check('landing tour has three slides, one shown', pg.locator('[data-track] .slide').count() == 3 and pg.locator('.slide.is-on').count() == 1)
    check('landing lists five things', pg.locator('.list5-rows .l5').count() == 5)
    check('landing phone has a screen', pg.locator('.ph-screen img').count() == 1)
    check('closing card has no moving canvas', pg.locator('.end canvas').count() == 0)
    check('footer has newsletter and back to top', pg.locator('[data-news]').count() == 1 and pg.locator('[data-top]').count() == 1)
    pg.evaluate("document.querySelector('#tour').scrollIntoView()"); pg.wait_for_timeout(600)
    pg.click('[data-tab="2"]'); pg.wait_for_timeout(300)
    check('landing text cannot be selected, FAQ answers can', pg.evaluate("[getComputedStyle(document.querySelector('h1')).userSelect, getComputedStyle(document.querySelector('.faq summary span')).userSelect, getComputedStyle(document.querySelector('.faq-a p')).userSelect].join()") == 'none,none,text')
    check('landing tabs switch', pg.get_attribute('[data-tab="2"]', 'aria-selected') == 'true')
    pg.mouse.wheel(0, -30000); pg.wait_for_timeout(1500)
    pg.click('[data-lang-btn="cs"]'); pg.wait_for_timeout(700)
    check('landing switches to Czech', pg.evaluate("document.documentElement.lang") == 'cs' and 'Fakturace' in pg.inner_text('h1'))
    pg.click('[data-lang-btn="en"]'); pg.wait_for_timeout(700)
    # FAQ opens and closes
    pg.locator('[data-faq] summary').first.click(); pg.wait_for_timeout(700)
    check('faq opens', pg.locator('[data-faq] details').first.get_attribute('open') is not None)
    pg.locator('[data-faq] summary').first.click(); pg.wait_for_timeout(800)
    check('faq closes', pg.locator('[data-faq] details').first.get_attribute('open') is None)

    # sign up
    pg.goto(BASE + 'app/?r=signup'); pg.wait_for_timeout(800)
    pg.click('[data-auth-submit]'); pg.wait_for_timeout(200)
    check('sign-up validates the name', pg.inner_text('[data-auth-err]') != '')
    email = f't{int(time.time())}@example.cz'
    pg.fill('input[name=name]', 'Test User'); pg.fill('input[name=email]', email); pg.fill('input[name=password]', 'short')
    pg.click('[data-auth-submit]'); pg.wait_for_timeout(200)
    check('sign-up validates the password', 'least 8' in pg.inner_text('[data-auth-err]'))
    pg.fill('input[name=password]', 'longpassword'); pg.click('[data-auth-submit]'); pg.wait_for_timeout(1500)
    check('sign-up lands on the overview', pg.locator('.view h1').inner_text().startswith('Hello'))

    check('top bar shows no page title', pg.locator('[data-tb-title]').count() == 0)
    # sidebar: the top bar must not move and the icons must not jump when it collapses
    pg.wait_for_selector('.boot', state='detached'); pg.wait_for_timeout(1500)  # the way in is over and the light for the clients is built
    tb0 = rect(pg, '.topbar'); ic0 = rect(pg, '.side-nav a[data-nav="invoices"] .icon'); m0 = rect(pg, '.main')
    check('sidebar open by default', rect(pg, '.side')['w'] > 200)
    frames = []
    pg.click('[data-side-toggle]')
    for _ in range(14):
        frames.append((rect(pg, '.topbar'), rect(pg, '.side-nav a[data-nav="invoices"] .icon'), rect(pg, '.side')['w']))
        pg.wait_for_timeout(50)
    pg.wait_for_timeout(400)
    tb1 = rect(pg, '.topbar'); ic1 = rect(pg, '.side-nav a[data-nav="invoices"] .icon'); m1 = rect(pg, '.main')
    check('sidebar collapses to icons', rect(pg, '.side')['w'] <= 80, rect(pg, '.side')['w'])
    check('top bar does not move while collapsing', all(abs(f[0]['y'] - tb0['y']) < 0.5 and abs(f[0]['h'] - tb0['h']) < 0.5 and abs(f[0]['w'] - tb0['w']) < 0.5 for f in frames))
    check('icons keep their place while collapsing', all(abs(f[1]['x'] - ic0['x']) < 0.5 and abs(f[1]['y'] - ic0['y']) < 0.5 for f in frames))
    widths = [f[2] for f in frames]
    check('sidebar width animates smoothly (no jump)', len(set(round(w) for w in widths)) >= 3 and all(widths[i] >= widths[i + 1] - 0.5 for i in range(len(widths) - 1)), widths)
    check('content grows into the freed space', m1['x'] < m0['x'])
    check('labels hidden when collapsed', pg.evaluate("getComputedStyle(document.querySelector('.side-nav a span')).visibility") == 'hidden')
    pg.hover('.side-nav a[data-nav="clients"]'); pg.wait_for_timeout(350)
    check('collapsed icons show a tooltip', pg.locator('.side-tip.on').inner_text() == 'Clients')
    check('toggle reports its state', pg.get_attribute('[data-side-toggle]', 'aria-expanded') == 'false')
    pg.reload(); pg.wait_for_timeout(1000)
    check('collapsed state is remembered', rect(pg, '.side')['w'] <= 80)
    pg.click('[data-side-toggle]'); pg.wait_for_timeout(700)
    check('sidebar opens again', rect(pg, '.side')['w'] > 200)

    # navigation marks the current page
    for key in ['library', 'invoices', 'clients', 'templates', 'overview']:
        pg.click(f'.side-nav a[data-nav="{key}"]'); pg.wait_for_timeout(400)
        check(f'nav marks {key}', pg.get_attribute(f'.side-nav a[data-nav="{key}"]', 'aria-current') == 'page')
    # settings live only in the account menu
    pg.click('[data-acct]'); pg.click('[data-acct-menu] [data-nav=settings]'); pg.wait_for_timeout(500)
    check('settings open from the account menu only', 'settings' in pg.url and pg.locator('.side-nav a[href*=settings]').count() == 0)
    check('top bar stays at the top after navigation', abs(rect(pg, '.topbar')['y']) < 0.5)

    # profile
    check('profile is in the account menu only', pg.locator('.side-nav a[href*=profile]').count() == 0)
    pg.click('[data-acct]'); pg.click('[data-acct-menu] [data-nav=profile]'); pg.wait_for_timeout(500)
    pg.fill('[name="s.name"]', 'Test Studio'); pg.fill('[name="s.ico"]', '27082440'); pg.fill('[name="s.street"]', 'Dlouhá 1'); pg.fill('[name="s.city"]', 'Praha'); pg.fill('[name="s.zip"]', '110 00')
    pg.evaluate("(() => { const s = document.querySelector('[data-reg-kind]'); s.value = 'trade'; s.dispatchEvent(new Event('change', { bubbles: true })); })()"); pg.fill('[name="p.account"]', '19-2000145399/0800')
    # postcode: the main town, or the village the street line names; own number arrows instead of the browser's
    addr = [pg.input_value(f'[name="s.{k}"]') for k in ('street', 'zip', 'city', 'region', 'country')]
    def town(street):
        for k in ('street', 'zip', 'city', 'region', 'country'): pg.fill(f'[name="s.{k}"]', '')
        pg.fill('[name="s.street"]', street); pg.click('[name="s.zip"]'); pg.keyboard.type('58901'); pg.wait_for_timeout(400)
        return [pg.input_value(f'[name="s.{k}"]') for k in ('zip', 'city', 'region')]
    a, b_ = town(''), town('Panenská Rozsíčka 33')
    check('postcode gives the main town and region', a == ['589 01', 'Třešť', 'Kraj Vysočina'], str(a))
    check('street line decides between villages', b_[1] == 'Panenská Rozsíčka', str(b_))
    for k, v in zip(('street', 'zip', 'city', 'region', 'country'), addr): pg.fill(f'[name="s.{k}"]', v)
    d0 = int(pg.input_value('[name="dueDays"]')); pg.click('.numf [data-d="1"]')
    check('own number arrows change the value', int(pg.input_value('[name="dueDays"]')) == d0 + 1)
    pg.click('.numf [data-d="-1"]')
    pg.click('.pf-form [type=submit]'); pg.wait_for_timeout(300)

    # library to editor: the editor starts empty
    pg.click('.side-nav a[data-nav="library"]'); pg.wait_for_timeout(500)
    check('library shows five designs', pg.locator('.lib-card').count() == 5)
    pg.click('[data-tone="light"]'); pg.wait_for_timeout(600)
    check('library filters light designs', pg.locator('.lib-card').count() == 1)
    pg.click('[data-tone="all"]'); pg.wait_for_timeout(600)
    pg.locator('.lib-card').nth(4).hover(); pg.wait_for_timeout(400)
    pg.locator('.lib-card').nth(4).locator('text=Choose').click(); pg.wait_for_timeout(900)
    empty = pg.evaluate("[...document.querySelectorAll('.ed-form input[data-k]:not([type=checkbox]):not([type=hidden]), .ed-form [data-f]')].filter(i => i.tagName === 'INPUT' && i.value.trim() !== '').map(i => i.dataset.k || i.dataset.f)")
    check('editor opens with every field empty', empty == [], empty)
    for k in ['ed.secSupplier', 'ed.secClient', 'ed.secDates', 'ed.secItems', 'ed.secCheck']: open_sec(pg, k)
    pg.click('[data-fill-profile]'); pg.wait_for_timeout(300)
    check('fill from profile', pg.input_value('[data-k="supplier.name"]') == 'Test Studio')
    check('invoice number is generated automatically (field hidden)', pg.locator('[data-num-field]').is_hidden() and pg.is_checked('[data-auto-num]'))
    pg.click('[data-due="14"]')
    pg.fill('[data-k="client.name"]', 'Fernhill Digital s.r.o.'); pg.fill('[data-k="client.street"]', 'Údolní 8'); pg.fill('[data-k="client.city"]', 'Brno')
    pg.fill('[data-item="0"] [data-f="desc"]', 'Website design'); pg.fill('[data-item="0"] [data-f="qty"]', '2'); pg.fill('[data-item="0"] [data-f="price"]', '1500')
    pg.click('[data-add-item]'); pg.wait_for_timeout(200)
    pg.fill('[data-item="1"] [data-f="desc"]', 'Hosting'); pg.fill('[data-item="1"] [data-f="qty"]', '1'); pg.fill('[data-item="1"] [data-f="price"]', '500')
    pg.wait_for_timeout(800)
    check('totals count themselves', '3,500.00' in pg.inner_text('[data-sum] .grand'), pg.inner_text('[data-sum]'))
    check('preview shows the total', '3,500.00' in pg.inner_text('[data-sheet] .inv-grand'))
    check('preview draws a QR code', pg.locator('[data-sheet] .inv-qr').count() == 1)
    check('legal check passes', pg.locator('.ck-sum.bad').count() == 0, pg.inner_text('[data-check]'))
    check('autosave gives the invoice its own URL', '/editor/' in pg.url)
    # custom select: opens a listbox, picks with the keyboard, keeps the native value
    open_sec(pg, 'ed.secDoc')
    pg.click('[data-sec="ed.secDoc"] .sel-btn >> nth=0'); pg.wait_for_timeout(300)
    check('custom select opens a listbox', pg.locator('.sel-pop[role=listbox] .sel-opt').count() == 2)
    box = pg.evaluate("(() => { const r = document.querySelector('.sel-pop').getBoundingClientRect(); return r.bottom <= innerHeight && r.right <= innerWidth && r.left >= 0 && r.top >= 0; })()")
    check('custom select stays inside the window', box)
    pg.keyboard.press('ArrowDown'); pg.keyboard.press('Enter'); pg.wait_for_timeout(250)
    check('custom select sets the value', pg.evaluate("document.querySelector('[data-k=type]').value") == 'proforma' and 'Proforma' in pg.inner_text('[data-sec="ed.secDoc"] .sel-btn >> nth=0'))
    pg.click('[data-sec="ed.secDoc"] .sel-btn >> nth=0'); pg.wait_for_timeout(250); pg.keyboard.press('Escape'); pg.wait_for_timeout(250)
    check('custom select closes with Escape', pg.locator('.sel-pop').count() == 0)
    pg.click('[data-sec="ed.secDoc"] .sel-btn >> nth=0'); pg.wait_for_timeout(250); pg.click('.sel-opt >> nth=0'); pg.wait_for_timeout(250)
    # backdrop picker with contrast
    pg.click('[data-bd-btn]'); pg.wait_for_timeout(400)
    check('backdrop picker lists 15', pg.locator('.bd-opt').count() == 15)
    pg.click('[data-bd="mono"]'); pg.wait_for_timeout(300)
    ink = pg.evaluate("getComputedStyle(document.querySelector('[data-stage]')).getPropertyValue('--ink-b').trim()")
    check('light backdrop switches labels to dark ink', ink == '#141415', ink)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    check('backdrop picker closes with Escape', pg.locator('.bd-pop').count() == 0)
    pg.click('[data-save-client]'); pg.wait_for_timeout(400); pg.click('dialog [type=submit]'); pg.wait_for_timeout(500)
    pg.click('[data-status-btn="issued"]'); pg.wait_for_timeout(700)

    # dashboard numbers count up on the first visit only
    pg.click('.side-nav a[data-nav="overview"]'); pg.wait_for_timeout(1000)
    pg.click('.side-nav a[data-nav="invoices"]'); pg.wait_for_timeout(300)
    pg.click('.side-nav a[data-nav="overview"]'); pg.wait_for_timeout(60)
    v = pg.inner_text('.kpi.accent b')
    check('second visit shows numbers at once', '3,500' in v, v)
    # changing a period touches one card only
    pg.evaluate("document.querySelectorAll('.card').forEach((c) => { c.dataset.same = 1; })")
    pg.click('.kpi--pick .sel-btn >> nth=0'); pg.click('.sel-pop .sel-opt >> nth=3'); pg.wait_for_timeout(400)
    check('period filter keeps the page as it is', pg.evaluate("[...document.querySelectorAll('.card')].every((c) => c.dataset.same)"))
    # the pointer never scrolls an open list, the wheel and the keyboard do
    pg.set_viewport_size({'width': 1440, 'height': 480}); pg.evaluate("document.querySelector('.kpi--pick').scrollIntoView({block:'center'})"); pg.wait_for_timeout(500)
    pg.click('.kpi--pick .sel-btn >> nth=0'); pg.wait_for_timeout(350)
    top = "document.querySelector('.sel-pop').scrollTop"; pg.evaluate("document.querySelector('.sel-pop').scrollTop = 20"); r = rect(pg, '.sel-pop')
    for y in list(range(4, int(r['h']) - 3, 6)) + list(range(int(r['h']) - 4, 3, -6)): pg.mouse.move(r['x'] + 60, r['y'] + y)
    still = pg.evaluate(top); pg.mouse.wheel(0, 40); pg.wait_for_timeout(300); wheel = pg.evaluate(top); pg.keyboard.press('End'); pg.wait_for_timeout(100); end = pg.evaluate(top)
    check('an open list scrolls only by wheel and keyboard', still == 20 and wheel > 20 and end >= wheel, f'{still} {wheel} {end}')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(250); pg.set_viewport_size({'width': 1440, 'height': 900})
    # invoices list and client history
    pg.click('.side-nav a[data-nav="invoices"]'); pg.wait_for_timeout(500)
    check('invoice is in the list', pg.locator('.tbl tbody tr').count() == 1)
    check('no actions while nothing is chosen', pg.locator('.picks').count() == 0)
    pg.click('.tbl [data-pick] >> nth=0'); pg.wait_for_timeout(500)
    box = pg.evaluate("(() => { const r = document.querySelector('.picks').getBoundingClientRect(); return r.right <= innerWidth && r.bottom <= innerHeight && r.left >= 0; })()")
    check('the bar with actions stays inside the window', box)
    pg.click('.picks [data-act="copy"]'); pg.wait_for_timeout(700)
    check('duplicate opens a new invoice', '/editor/' in pg.url and pg.input_value('[data-k="client.name"]') == 'Fernhill Digital s.r.o.')
    pg.click('.side-nav a[data-nav="clients"]'); pg.wait_for_timeout(500)
    check('client was saved', pg.locator('.cl-card').count() == 1)
    pg.click('.cl-card'); pg.wait_for_timeout(500)
    check('client history lists both invoices', pg.locator('.tbl tbody tr').count() == 2)

    # invoices as a table or as cards, and the choice stays
    pg.click('.side-nav a[data-nav="invoices"]'); pg.wait_for_timeout(500); n = pg.locator('.tbl tbody tr').count()
    pg.click('[data-look="cards"]'); pg.wait_for_timeout(900)
    check('nothing of the change is left behind', pg.locator('.mf-layer, .mf-ghost, .is-morphing').count() == 0)
    check('invoices turn into cards', pg.locator('.inv-card').count() == n and pg.locator('.tbl').count() == 0)
    pg.click('.inv-card [data-pick] >> nth=0'); pg.wait_for_timeout(300); check('one card chosen can be edited', pg.locator('.picks [data-act="edit"]').count() == 1)
    pg.click('[data-pick-all]'); pg.wait_for_timeout(200); check('all chosen, the actions say for how many', pg.inner_text('.picks [data-act="copy"] i') == str(n) and pg.locator('.picks [data-act="edit"]').count() == 0)
    pg.click('.picks [data-act="copy"]'); pg.wait_for_timeout(600); check('several are duplicated at once and the bar leaves', pg.locator('.inv-card').count() == 2 * n and pg.locator('.picks').count() == 0, pg.locator('.inv-card').count())
    pg.click('.toast >> nth=-1 >> button'); pg.wait_for_timeout(400); check('one Undo takes all of them back', pg.locator('.inv-card').count() == n)
    pg.click('[data-pick-all]'); pg.wait_for_timeout(200); pg.click('.picks [data-act="delete"]'); pg.wait_for_timeout(400); pg.click('dialog [value="yes"]'); pg.wait_for_timeout(700); gone = pg.locator('.inv-card').count(); pg.click('.toast >> nth=-1 >> button'); pg.wait_for_timeout(400)
    check('several are deleted after one question, and come back', gone == 0 and pg.locator('.inv-card').count() == n, gone)
    pg.click('.side-nav a[data-nav="clients"]'); pg.wait_for_timeout(300); pg.click('.side-nav a[data-nav="invoices"]'); pg.wait_for_timeout(400)
    check('the chosen view stays', pg.locator('.inv-card').count() == n); pg.click('[data-look="table"]'); pg.wait_for_timeout(900); check('and back to the table', pg.locator('.tbl tbody tr').count() == n)

    # storage and plans
    check('storage shows the free 10 GB', '10 GB' in pg.inner_text('[data-store]'))
    pg.click('[data-store]'); pg.wait_for_timeout(900)
    check('storage leads to the memberships page', pg.url.endswith('/memberships/') and pg.locator('.pl-card').count() == 4)
    y = pg.inner_text('[data-plan="solo"] [data-price]'); pg.click('[data-year=""]'); pg.wait_for_timeout(700)
    check('monthly costs more than yearly', pg.inner_text('[data-plan="solo"] [data-price]') != y)
    check('by the month the sum for the year is gone', pg.get_attribute('[data-plan="solo"] [data-sum]', 'aria-hidden') == 'true' and float(pg.evaluate("getComputedStyle(document.querySelector('[data-plan=solo] [data-sum]')).opacity")) < 0.05)
    pg.hover('[data-info]'); pg.wait_for_timeout(400); check('the note about payments is behind the i', pg.evaluate("getComputedStyle(document.querySelector('.mb-tip')).visibility") == 'visible'); pg.keyboard.press('Escape'); pg.wait_for_timeout(400); check('and Escape hides it', pg.evaluate("getComputedStyle(document.querySelector('.mb-tip')).visibility") == 'hidden')
    pg.click('.pl-card [data-choose="solo"]'); pg.wait_for_timeout(400); check('the window says that nothing is charged', 'nothing is charged' in pg.inner_text('dialog').lower()); pg.click('dialog [value="yes"]'); pg.wait_for_timeout(500)
    check('the choice is kept', pg.locator('.pl-card.is-chosen').count() == 1 and pg.locator('dialog').count() == 0)
    pg.goto(BASE + 'membership/'); pg.wait_for_url('**/memberships/'); check('the old address leads to the new one', True)
    # the way in from the site: a ring that says what is loading, then the dashboard
    pg.goto(BASE); pg.wait_for_timeout(700); pg.evaluate("document.querySelector('.hero-cta a[href*=\"app/\"]').click()"); pg.wait_for_url('**/app/**'); pg.wait_for_selector('.boot-ring .boot', state='attached')
    check('the dashboard opens behind a loading ring', 'dashboard' in pg.inner_text('.boot').lower(), pg.inner_text('.boot')); pg.wait_for_selector('.boot', state='detached'); check('and the ring leaves', pg.locator('.bento .card').count() > 4)
    pg.click('.side-nav a[data-nav="clients"]'); wired = pg.locator('.wires i').count(); pg.wait_for_timeout(1500); check('a section opened for the first time shows its wireframe', wired > 3 and pg.locator('.wires').count() == 0, wired)
    pg.goto(BASE + 'app/?r=invoices'); pg.wait_for_timeout(800)
    # data that outgrows localStorage moves to IndexedDB and is there after a reload
    ok = pg.evaluate("async () => { const { store } = await import('/assets/js/store.js'); store.update((d) => { d.big = 'x'.repeat(7e6); }); await store.flushed(); return [store.used() > 7e6, localStorage.getItem(Object.keys(localStorage).find((k) => k.startsWith('invoiceit:data:'))).length]; }")
    pg.reload(); pg.wait_for_timeout(900)
    back = pg.evaluate("async () => { const { store } = await import('/assets/js/store.js'); const n = store.data().big?.length; store.update((d) => { delete d.big; }); await store.flushed(); return n; }")
    check('large data moves to IndexedDB and survives a reload', ok[0] and ok[1] < 20 and back == 7e6, f'{ok} {back}')

    # the overview: an overdue invoice can be looked at, reminded and paid without leaving the page
    pg.evaluate("async () => { const { store } = await import('/assets/js/store.js'); store.update((d) => { const i = d.invoices[0]; i.status = 'issued'; i.dates.due = '2020-01-15'; delete i.paidAt; }); }")
    pg.click('.side-nav a[data-nav="overview"]'); pg.wait_for_timeout(600)
    check('overview lists what is overdue', pg.locator('.todo li').count() >= 1)
    pg.click('.todo-open >> nth=0'); pg.wait_for_timeout(500)
    check('quick view opens at the side', pg.locator('.dlg-peek .pk-sheet .sheet-frame').count() == 1 and '/editor' not in pg.url)
    pg.click('[data-pk="remind"]'); pg.wait_for_timeout(500)
    first = pg.input_value('[data-msg]'); kinds = []
    for k in range(3):
        pg.click('.dlg-remind .sel-btn'); pg.wait_for_timeout(200); pg.click(f'.sel-pop .sel-opt >> nth={k}'); pg.wait_for_timeout(250); kinds.append(pg.input_value('[data-msg]'))
    check('reminder has three kinds, the formal one first', kinds[0] == first and len(set(kinds)) == 3, kinds)
    check('reminder opens in the own mail', (pg.get_attribute('[data-mail]', 'href') or '').startswith('mailto:'))
    pg.fill('[data-msg]', 'my own words'); pg.click('.dlg-remind .sel-btn'); pg.wait_for_timeout(200); pg.click('.sel-pop .sel-opt >> nth=0'); pg.click('.dlg-remind .sel-btn'); pg.wait_for_timeout(200); pg.click('.sel-pop .sel-opt >> nth=2'); pg.wait_for_timeout(200)
    check('typed words stay when the kind changes', pg.input_value('[data-msg]') == 'my own words')
    pg.click('[data-copy]'); pg.wait_for_timeout(500)
    check('a sent reminder is counted at the company', '1×' in pg.inner_text('.todo li >> nth=0'), pg.inner_text('.todo li >> nth=0'))
    a = rect(pg, '.todo-amt'); c = rect(pg, '.bell-btn'); check('amount and bell stand on one line', abs((a['y'] + a['h'] / 2) - (c['y'] + c['h'] / 2)) < 2)
    pg.click('[data-bell]'); pg.wait_for_timeout(600)
    check('the bell lists the reminder', pg.locator('.news .is-reminder').count() >= 1 and pg.locator('.news .is-overdue').count() >= 1)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(400); check('the bell window closes and gives the focus back', pg.is_hidden('.news') and pg.evaluate("document.activeElement.matches('[data-bell]')"))
    pg.click('.bell-btn >> nth=0'); pg.wait_for_timeout(500)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
    check('window closes with Escape', pg.locator('dialog').count() == 0)
    pg.click('.todo-open >> nth=0'); pg.wait_for_timeout(400); pg.click('[data-pk="paid"]'); pg.wait_for_timeout(500)
    st = "async () => (await import('/assets/js/store.js')).store.data().invoices[0].status"
    paid = pg.evaluate(st); pg.click('.toast button'); pg.wait_for_timeout(300)
    check('marking as paid can be undone', paid == 'paid' and pg.evaluate(st) == 'issued', paid)

    # responsive: no sideways scrolling and the mobile drawer
    for w in [360, 390, 768, 1024, 1440, 1920]:
        pg.set_viewport_size({'width': w, 'height': 860})
        for path in ['', 'library', 'invoices', 'clients', 'profile']:
            pg.goto(BASE + 'app/?r=' + path); pg.wait_for_timeout(500)
            check(f'app {path or "overview"} fits at {w}px', no_overflow(pg))
        pg.goto(BASE); pg.wait_for_timeout(600)
        check(f'landing fits at {w}px', no_overflow(pg))
    pg.set_viewport_size({'width': 390, 'height': 844})
    pg.goto(BASE + 'app/'); pg.wait_for_timeout(700)
    check('mobile hides the sidebar', rect(pg, '.side')['x'] + rect(pg, '.side')['w'] <= 1)
    pg.click('[data-side-toggle]'); pg.wait_for_timeout(600)
    check('mobile drawer opens', abs(rect(pg, '.side')['x']) < 1)
    check('focus moves into the drawer', pg.evaluate("document.activeElement.closest('.side') !== null"))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(600)
    check('Escape closes the drawer and returns focus', rect(pg, '.side')['x'] < -100 and pg.evaluate("document.activeElement.matches('[data-side-toggle]')"))
    pg.goto(BASE); pg.wait_for_timeout(600)
    pg.click('[data-burger]'); pg.wait_for_timeout(500)
    check('landing mobile menu opens', pg.locator('[data-mnav]:not([hidden])').count() == 1)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(500)
    check('landing mobile menu closes with Escape', pg.locator('[data-mnav][hidden]').count() == 1)

    # deep link through the 404 fallback
    pg.goto(BASE + 'app/invoices'); pg.wait_for_timeout(1200)
    check('deep link restores the route', pg.url.endswith('/app/invoices') and pg.get_attribute('.side-nav a[data-nav="invoices"]', 'aria-current') == 'page')
    pg.goto(BASE + 'nowhere'); pg.wait_for_timeout(600)
    check('unknown page shows 404', pg.locator('.nf-code').count() == 1)

    # saved clients open in a window, with a way out when there are none
    pg.set_viewport_size({'width': 1440, 'height': 900})
    pg.goto(BASE + 'app/?r=editor'); pg.wait_for_timeout(1200)
    if pg.locator('.ed').count():
        pg.locator('[data-sec="ed.secClient"] [data-sec-btn]').click(); pg.wait_for_timeout(500)
        pg.click('[data-pick-client]'); pg.wait_for_timeout(700)
        who = pg.locator('.pick li b').first.inner_text(); pg.locator('[data-pick]').first.click(); pg.wait_for_timeout(700)
        check('a saved client fills the invoice', pg.input_value('[data-k="client.name"]') == who and pg.locator('dialog').count() == 0, who)
    # test data replaces only test data; windows close on a click beside them
    pg.set_viewport_size({'width': 1440, 'height': 900})
    pg.goto(BASE + 'app/?r=settings'); pg.wait_for_timeout(800)
    if pg.locator('[data-set-tab=data]').count():
        pg.click('[data-set-tab=data]'); pg.click('[data-demo]'); pg.click('[data-demo]')
        pg.goto(BASE + 'app/?r=invoices'); pg.wait_for_timeout(900)
        first = pg.locator('.tbl tbody tr').count(); pg.click('[data-more]'); pg.wait_for_timeout(500)
        many = pg.locator('.tbl tbody tr').count(); check('random data fills the invoices, 20 at a time', first == 20 and many > 20, many)
        pg.goto(BASE + 'app/?r=clients'); pg.wait_for_timeout(900)
        pg.locator('.view-head .btn').first.click(); pg.wait_for_timeout(900)
        pg.mouse.click(20, 600); pg.wait_for_timeout(700)
        check('window closes on a click beside it', pg.locator('dialog').count() == 0)
        pg.goto(BASE + 'app/?r=settings'); pg.wait_for_timeout(900); pg.click('[data-set-tab=data]'); pg.click('[data-demo-off]')
        pg.goto(BASE + 'app/?r=invoices'); pg.wait_for_timeout(900)
        check('removing test data removes only test data', pg.locator('.tbl tbody tr').count() < 10)
    check('no console errors', not errors, errors[:5])
    b.close()

print(f'{len(passes)} passed, {len(fails)} failed')
for f in fails: print('FAIL', f)
sys.exit(1 if fails else 0)
