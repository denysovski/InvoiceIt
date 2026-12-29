// Privacy and terms: both languages are in the page; show the chosen one.
import { applyI18n, getLang, setLang } from './i18n.js';
import { smoothScroll, withLoader, appDoor } from './ui.js';
import { footer } from './footer.js';
let cur = getLang();
const show = (l) => {
  cur = l;
  applyI18n(document, l);
  document.querySelectorAll('[data-doc]').forEach((a) => { a.hidden = a.dataset.doc !== l; });
};
show(getLang());
smoothScroll();
document.querySelectorAll('[data-lang-btn]').forEach((b) => b.addEventListener('click', () => { const l = b.dataset.langBtn; if (l === cur) return; withLoader(l, () => { setLang(l); show(l); }); }));

footer(() => cur);
appDoor(() => cur);
