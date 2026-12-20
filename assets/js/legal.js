// Privacy and terms: both languages are in the page; show the chosen one.
import { applyI18n, getLang, setLang } from './i18n.js';
import { smoothScroll } from './ui.js';
const show = (l) => {
  applyI18n(document, l);
  document.querySelectorAll('[data-doc]').forEach((a) => { a.hidden = a.dataset.doc !== l; });
};
show(getLang());
smoothScroll();
document.querySelectorAll('[data-lang-btn]').forEach((b) => b.addEventListener('click', () => { setLang(b.dataset.langBtn); show(b.dataset.langBtn); }));
