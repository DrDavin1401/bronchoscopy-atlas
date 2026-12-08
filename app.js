/* Start the app. */
(function () {
  UI.chrome();
  window.addEventListener('hashchange', UI.route);
  UI.route();
  Auth.onChange(() => { UI.chrome(); if (!location.hash.startsWith('#/account')) UI.route(); else document.querySelectorAll('[data-nav="account"]').forEach(a => a.classList.add('on')); });
  Auth.restore();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* offline support unavailable */ }));
  }
})();
