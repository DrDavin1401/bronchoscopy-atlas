/* Start the app. */
(async function () {
  UI.chrome();
  window.addEventListener('hashchange', UI.route);
  /* read the saved sign-in first, so a reload keeps you signed in before the password gate is checked */
  await Auth.restore();
  UI.chrome();
  UI.route();
  let wasGated = Auth.gateOn();
  Auth.onChange(() => {
    const gated = Auth.gateOn();
    UI.chrome();
    if (wasGated && !gated && location.hash.startsWith('#/account')) {
      /* just signed in through the password gate: open the page they wanted, or Home */
      wasGated = gated;
      let next = '';
      try { next = sessionStorage.getItem('drshare-bronch-next') || ''; sessionStorage.removeItem('drshare-bronch-next'); } catch (e) { /* private mode */ }
      location.hash = /^#\/[a-z]/.test(next) && !next.startsWith('#/account') ? next : '#/home';
      return;
    }
    wasGated = gated;
    if (!location.hash.startsWith('#/account')) UI.route(); else document.querySelectorAll('[data-nav="account"]').forEach(a => a.classList.add('on'));
  });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* offline support unavailable */ }));
  }
})();
