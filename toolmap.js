/* The tool map: every tool on one page, grouped. It opens right after sign-in (see app.js). */
(function () {
  'use strict';
  const { h, views, L, t, navIcon } = UI;

  /* [colour, icon, name, tools: [page, short description]] */
  const GROUPS = [
    ['#2563eb', 'explore', ['Anatomy', 'កាយវិភាគ', 'Anatomie'], [
      ['explore', 'Turn, take apart and quiz the chest in 3D'], ['atlas', 'Route, view and relations'], ['airmap', 'Route to a nodule: 3D tree, CT and scope together'],
      ['nodes', 'IASLC stations and EBUS reach'], ['variants', 'Variants and abnormal airways']]],
    ['#7c3aed', 'chestct', ['CT, X-ray and ultrasound', 'CT, X-ray និងអ៊ុលត្រាសោន', 'Scanner, radio et échographie'], [
      ['lessons', 'Read chest X-ray and CT step by step'], ['chestct', 'Turn a chest, slide a CT slice'], ['chestx', 'Turn a chest, see its X-ray'],
      ['lungus', 'Tap a probe spot, read the ultrasound'], ['ct', 'Follow the bronchus to the lesion'], ['scan3d', 'Your own CT, X-ray or ultrasound in 3D']]],
    ['#0d9488', 'sim', ['Bronchoscopy', 'ការឆ្លុះទងសួត', 'Bronchoscopie'], [
      ['sim', 'Drive from the mouth to every segment'], ['orient', 'Compass, D-shape and what to do when lost'], ['inspect', 'Never miss a segment'],
      ['scope3d', 'Turn the video, EBUS and rigid bronchoscopes'], ['live', 'Show a real scope picture beside the map'], ['report', 'Structured airway report']]],
    ['#d97706', 'games', ['Practise', 'អនុវត្ត', 'S\'entraîner'], [
      ['quiz', 'Test and review weak spots'], ['patho', 'Pictures, quizzes and cases'], ['games', 'Rescue, speed naming, clock reflex'], ['library', 'Books, videos and games']]],
    ['#db2777', 'patient', ['Patients', 'អ្នកជំងឺ', 'Patients'], [['patient', 'Words and audio in three languages']]],
    ['#475569', 'account', ['My account', 'គណនីរបស់ខ្ញុំ', 'Mon compte'], [
      ['account', ['Your sign-in and subscription', 'ការចូល និងការជាវរបស់អ្នក', 'Connexion et abonnement']], ['buy', ['Monthly or yearly premium', 'Premium ប្រចាំខែ ឬប្រចាំឆ្នាំ', 'Premium mensuel ou annuel']],
      ['install', 'On phone, tablet and computer'], ['about', ['About this app', 'អំពីកម្មវិធីនេះ', 'À propos de l\'application']], ['admin', ['Members, prices and publishing', 'សមាជិក តម្លៃ និងការបោះផ្សាយ', 'Membres, prix et publication']]]]
  ];

  views.map = main => {
    const u = window.Auth && Auth.user(), admin = !!(window.Auth && Auth.isAdmin());
    const total = [];
    const branches = GROUPS.map(([colour, mark, title, tools]) => {
      const list = tools.filter(([page]) => views[page] && (page !== 'admin' || admin));
      total.push(...list);
      return h('section', { class: 'map-branch', style: '--branch:' + colour },
        h('h2', {}, h('span', { class: 'map-mark' }, navIcon(mark)), h('span', {}, L(title)), h('small', { 'data-notr': true }, String(list.length))),
        h('ul', {}, list.map(([page, about]) => h('li', {}, h('a', { class: 'map-tool', href: '#/' + page },
          navIcon(page), h('span', { class: 'map-words' }, h('b', {}, page === 'buy' && u && !admin ? L(['My subscription', 'ការជាវរបស់ខ្ញុំ', 'Mon abonnement']) : t(page)), h('span', {}, Array.isArray(about) ? L(about) : about)))))));
    });
    const status = !u ? null : admin ? h('p', { class: 'map-status' }, h('span', { class: 'tag premium' }, 'Administrator'))
      : h('p', { class: 'map-status' }, h('span', { class: 'tag premium' }, 'Premium'), ' ', h('span', { 'data-notr': true }, window.Subscription ? Subscription.planLine(u) : ''),
        u.until ? h('a', { class: 'btn accent', href: '#/buy' }, L(['Renew', 'បន្ត', 'Renouveler'])) : null);
    main.append(
      h('header', { class: 'page-head' }, h('h1', {}, t('map')),
        h('p', {}, u ? [L(['Welcome, ', 'សូមស្វាគមន៍ ', 'Bienvenue, ']), h('b', { 'data-notr': true }, u.name), '. '] : null,
          L(['Tap a tool to open it.', 'ចុចលើឧបករណ៍ដើម្បីបើក។', 'Touchez un outil pour l\'ouvrir.'])),
        status),
      h('div', { class: 'map' },
        h('div', { class: 'map-hub' }, h('img', { src: 'logo.png', alt: '' }), h('span', { 'data-notr': true }, h('b', {}, 'Dr.Share Chest Atlas'), h('small', {}, total.length + L([' tools', ' ឧបករណ៍', ' outils'])))),
        h('div', { class: 'map-branches' }, branches)));
  };
})();
