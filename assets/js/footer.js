// Footer: newsletter form and the back-to-top link, shared by every public page.
import { t } from './i18n.js';
import { getLenis } from './ui.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function footer(getLang) {
  const form = document.querySelector('[data-news]');
  if (form) {
    const msg = form.querySelector('[data-news-msg]');
    const input = form.querySelector('input');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = EMAIL.test(input.value.trim());
      input.setAttribute('aria-invalid', String(!ok));
      msg.classList.toggle('bad', !ok);
      // No mailing service is connected yet, so nothing is stored or sent: say so plainly.
      msg.innerHTML = ok
        ? `${t('ft.news.soon', {}, getLang())} <a href="https://github.com/denysovski/InvoiceIt/releases">GitHub Releases</a>`
        : t('ft.news.bad', {}, getLang());
      if (!ok) input.focus();
    });
  }
  document.querySelectorAll('[data-top]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const l = getLenis();
    if (l) l.scrollTo(0, { duration: 1.2 }); else scrollTo({ top: 0, behavior: 'smooth' });
    document.querySelector('.skip')?.focus({ preventScroll: true });
  }));
}
