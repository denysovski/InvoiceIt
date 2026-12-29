// Every app route is served from app/index.html (404.html sends deep links here as ?r=route), so the
// base is always the folder that ends in /app/. Setting it keeps relative links right after pushState.
(function () {
  var p = location.pathname, i = p.indexOf('/app/');
  var b = document.createElement('base');
  b.href = i >= 0 ? p.slice(0, i + 5) : p.replace(/[^/]*$/, '');
  document.head.appendChild(b);
})();
// How the app opens. From the site, and the first time in a tab, a ring says that the dashboard is loading; a reload inside the app
// only fades in. The words are chosen here, before the first paint, so nothing changes in front of the eyes.
(function () {
  var h = document.documentElement, full = true, known = false, cs = false;
  try {
    var door = sessionStorage.getItem('invoiceit:door'), been = sessionStorage.getItem('invoiceit:been');
    full = door === '1' || !been; sessionStorage.removeItem('invoiceit:door'); sessionStorage.setItem('invoiceit:been', '1');
    known = !!JSON.parse(localStorage.getItem('invoiceit:v1') || '{}').session; cs = localStorage.getItem('invoiceit:lang') === 'cs';
  } catch (e) { /* private window: English and the ring */ }
  h.className += ' is-booting' + (full ? ' boot-ring' : '') + (known ? ' boot-known' : '') + (cs ? ' boot-cs' : '');
})();
