// Every app route is served from app/index.html (404.html sends deep links here as ?r=route), so the
// base is always the folder that ends in /app/. Setting it keeps relative links right after pushState.
(function () {
  var p = location.pathname, i = p.indexOf('/app/');
  var b = document.createElement('base');
  b.href = i >= 0 ? p.slice(0, i + 5) : p.replace(/[^/]*$/, '');
  document.head.appendChild(b);
})();
