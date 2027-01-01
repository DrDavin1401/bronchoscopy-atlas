/* Sign-in page, library (books, videos, games) and the admin editor. */
(function () {
  const { h, store, sound, views, shuffle, toast, L, route } = UI;

  const head = (title, sub) => h('header', { class: 'page-head' }, h('h1', {}, title), sub ? h('p', {}, sub) : null);
  const field = (label, input) => h('label', {}, h('span', {}, label), input);
  const text = (attrs) => h('input', Object.assign({ type: 'text', autocomplete: 'off' }, attrs));
  const safeUrl = u => { u = (u || '').trim(); return /^https?:\/\//i.test(u) || (u && !u.includes(':') && !u.startsWith('//')) ? u : ''; };
  function download(name, content, type) {
    const a = h('a', { href: URL.createObjectURL(new Blob([content], { type: type || 'text/javascript' })), download: name });
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function picture(file, done) {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 800 / Math.max(img.width, img.height));
      const c = h('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) });
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      done(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast('That file is not a picture.'); };
    img.src = url;
  }

  /* ---------- subscription words ---------- */
  const PLAN_NAME = { month: ['Monthly', 'ប្រចាំខែ', 'Mensuel'], year: ['Yearly', 'ប្រចាំឆ្នាំ', 'Annuel'] };
  const dayText = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(L(['en-GB', 'km-KH', 'fr-FR']), { day: 'numeric', month: 'short', year: 'numeric' }); };
  const daysLeft = iso => Math.round((new Date(iso + 'T00:00:00') - new Date(Auth.today() + 'T00:00:00')) / 86400000);
  /* "Monthly · active until 2 Feb 2027 (32 days left)" */
  function planLine(u) {
    if (!u.until) return L(['No end date', 'គ្មានថ្ងៃផុតកំណត់', 'Sans date de fin']);
    const left = daysLeft(u.until);
    return (u.plan ? L(PLAN_NAME[u.plan]) + ' · ' : '') + L(['active until ', 'ប្រើបានដល់ ', 'actif jusqu\'au ']) + dayText(u.until) + (left <= 7 ? ' (' + left + L([' days left)', ' ថ្ងៃទៀត)', ' jours restants)']) : '');
  }
  window.Subscription = { planLine, dayText, daysLeft };
  const SUBSCRIBE = ['Subscribe to learn premium', 'ជាវដើម្បីរៀន Premium', 'Abonnez-vous pour apprendre en Premium'];

  /* ---------- sign in ---------- */
  views.account = main => {
    const host = h('div', { class: 'narrow' });
    main.append(head(L(['Account', 'គណនី', 'Compte'])), host);
    function show() {
      host.textContent = '';
      const u = Auth.user();
      if (u) {
        host.append(h('div', { class: 'card' }, h('h2', {}, u.name), h('p', {}, h('span', { class: 'tag premium' }, u.role === 'admin' ? 'Administrator' : 'Premium member')),
          u.role === 'admin' ? null : h('p', { class: 'plan-line', 'data-notr': true }, planLine(u)),
          h('p', {}, 'Premium pictures, clinical cases and the practice exam are open.'),
          h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/map' }, 'Tool map'), h('a', { class: 'btn', href: '#/patho/quiz' }, 'Premium quizzes'), u.until && u.role !== 'admin' ? h('a', { class: 'btn accent', href: '#/buy' }, 'Renew') : null, Auth.isAdmin() ? h('a', { class: 'btn accent', href: '#/admin' }, 'Open admin') : null, h('button', { class: 'btn', onclick: () => { Auth.signOut(); show(); } }, 'Sign out'))));
        return;
      }
      const gated = Auth.gateOn();
      if (gated) host.append(h('div', { class: 'card' }, h('h2', {}, 'Sign in to open the app'), h('p', {}, 'Use the username and password you were given. Then every item, the scope, the games and the quizzes are open.')));
      const name = text({ autocomplete: 'username', required: true }), pass = h('input', { type: 'password', autocomplete: 'current-password', required: true });
      const msg = h('p', { class: 'answer', role: 'alert' });
      const renew = h('div', { class: 'row' });
      const form = h('form', { class: 'card form', onsubmit: async e => {
        e.preventDefault();
        msg.textContent = 'Checking…';
        renew.textContent = '';
        const ok = await Auth.signIn(name.value, pass.value);
        if (ok) { sound.play('good'); show(); return; }
        sound.play('bad');
        if (Auth.endedOn()) {
          msg.textContent = L(['Your subscription ended on ', 'ការជាវរបស់អ្នកបានផុតកំណត់នៅ ', 'Votre abonnement a pris fin le ']) + dayText(Auth.endedOn()) + '.';
          renew.append(h('a', { class: 'btn accent', href: '#/buy' }, L(['Renew subscription', 'បន្តការជាវ', 'Renouveler l\'abonnement'])));
        } else msg.textContent = 'Wrong username or password.';
      } }, h('h2', {}, 'Sign in'), field('Username', name), field('Password', pass), h('button', { class: 'btn primary', type: 'submit' }, 'Sign in'), msg, renew);
      host.append(form);
      if (Auth.isLocal() && !Auth.hasDeviceAdmin() && !gated) {
        const n = text({ autocomplete: 'username' }), p1 = h('input', { type: 'password', autocomplete: 'new-password' }), p2 = h('input', { type: 'password', autocomplete: 'new-password' });
        const m2 = h('p', { class: 'answer', role: 'alert' });
        host.append(h('form', { class: 'card form', onsubmit: async e => {
          e.preventDefault();
          if (p1.value !== p2.value) { m2.textContent = 'The two passwords are not the same.'; return; }
          try { await Auth.setupAdmin(n.value, p1.value); toast('Admin account created on this computer.'); show(); } catch (err) { m2.textContent = err.message; }
        } }, h('h2', {}, 'First time: create your admin account'), h('p', { class: 'muted' }, 'Choose your own username and password. They are saved on this computer only. Write the password down.'),
          field('Admin username', n), field('Password (8 characters or more)', p1), field('Repeat password', p2), h('button', { class: 'btn accent', type: 'submit' }, 'Create admin account'), m2));
      }
      host.append(h('div', { class: 'card subscribe' }, h('h2', {}, L(SUBSCRIBE)),
        h('p', {}, L(['Monthly or yearly plan. Make your account and pay; the administrator then opens it for you.', 'គម្រោងប្រចាំខែ ឬប្រចាំឆ្នាំ។ បង្កើតគណនី ហើយបង់ប្រាក់ បន្ទាប់មកអ្នកគ្រប់គ្រងបើកវាឱ្យអ្នក។', 'Formule mensuelle ou annuelle. Créez votre compte et payez ; l\'administrateur l\'ouvre ensuite pour vous.'])),
        h('a', { class: 'btn accent', href: '#/buy' }, 'Subscribe')));
      if (!gated) host.append(h('p', { class: 'muted small' }, 'No account is needed for the free lessons, games and quizzes.'));
    }
    show();
  };

  /* ---------- buy premium: the buyer makes a request code, pays, and the administrator adds the account ---------- */
  const contactUrl = u => { u = (u || '').trim(); return /^(https?:\/\/|mailto:)/i.test(u) ? u : ''; };

  /* ---------- audience passwords: random, made and shown only on the administrator's own computer ----------
     The list lives in memory only (never saved), so it is gone when the page is closed or the admin signs out. */
  let audienceBatch = null;
  const PASS_LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789'; /* 31 characters, no i l o 0 1: easy to read and to type */
  function randomPassword() {
    const pick = [];
    while (pick.length < 12) {
      for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 248 && pick.length < 12) pick.push(PASS_LETTERS[b % 31]); /* 248 = 31 x 8, so no bias */
    }
    return pick.slice(0, 4).join('') + '-' + pick.slice(4, 8).join('') + '-' + pick.slice(8).join('');
  }
  const loginMessage = (x, address) => ['Dr.Share Chest Atlas (premium)',
    address ? 'Open: ' + address : 'Open the app',
    'Tap Account, then sign in.',
    'Username: ' + x.name,
    'Password: ' + x.pass,
    'Please keep this password private. It is for you only.'].join('\n');
  async function copyText(textValue, okMessage) {
    try { await navigator.clipboard.writeText(textValue); toast(okMessage); } catch (e) { toast('Copy did not work. Use "Download list" instead.'); }
  }
  if (window.Auth) Auth.onChange(() => { if (!Auth.isAdmin()) audienceBatch = null; });
  async function copyText(value, box) {
    try { await navigator.clipboard.writeText(value); return true; } catch (e) { /* fall back below */ }
    try { box.focus(); box.select(); return document.execCommand('copy'); } catch (e) { return false; }
  }
  views.buy = main => {
    const shop = Content.shop(), u = Auth.user();
    const host = h('div', { class: 'narrow' });
    main.append(head(L(SUBSCRIBE), 'More pictures (tumours, infections, rare airway diseases, after-treatment views), clinical cases and a timed practice exam.'), host);
    const member = u && u.role !== 'admin' ? u : null;
    if (u && !member) host.append(h('div', { class: 'card warn' }, h('p', {}, 'You are signed in as the administrator. This is the page your buyers see.')));

    /* the two plans; the buyer picks one and it goes into the request code */
    let plan = member && member.plan ? member.plan : 'year';
    const price = p => (p === 'month' ? shop.priceMonth : shop.priceYear) || '';
    const cards = ['month', 'year'].map(p => h('button', { type: 'button', class: 'plan-card', 'aria-pressed': 'false', onclick: () => pick(p) },
      window.ToolIcons ? window.ToolIcons.icon('star') : null,
      h('b', {}, L(PLAN_NAME[p])),
      price(p) ? h('span', { class: 'plan-price', 'data-notr': true }, price(p)) : h('span', { class: 'plan-ask' }, L(['Ask the administrator for the price', 'សួរអ្នកគ្រប់គ្រងអំពីតម្លៃ', 'Demandez le prix à l\'administrateur'])),
      h('small', {}, p === 'month' ? L(['Premium for 1 month', 'Premium រយៈពេល ១ ខែ', 'Premium pendant 1 mois']) : L(['Premium for 12 months', 'Premium រយៈពេល ១២ ខែ', 'Premium pendant 12 mois']))));
    function pick(p) { plan = p; cards.forEach((c, i) => { const on = ['month', 'year'][i] === p; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    pick(plan);
    const plans = h('div', { class: 'card' }, h('h2', {}, member ? L(['Renew your subscription', 'បន្តការជាវរបស់អ្នក', 'Renouvelez votre abonnement']) : L(['1. Choose a plan', '១. ជ្រើសរើសគម្រោង', '1. Choisissez une formule'])),
      h('div', { class: 'plans' }, cards), shop.price ? h('p', { class: 'price-note', 'data-notr': true }, shop.price) : null);
    if (member) {
      host.append(h('div', { class: 'card' }, h('h2', { 'data-notr': true }, member.name), h('p', { class: 'plan-line', 'data-notr': true }, planLine(member)),
        h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/map' }, 'Tool map'), h('a', { class: 'btn', href: '#/account' }, 'Account'))));
    }
    host.append(plans);

    const name = text({ autocomplete: 'username', required: true, maxlength: 40 });
    const p1 = h('input', { type: 'password', autocomplete: 'new-password', required: true }), p2 = h('input', { type: 'password', autocomplete: 'new-password', required: true });
    const msg = h('p', { class: 'answer', role: 'alert' }), out = h('div');
    function showCode(code) {
      const box = h('textarea', { class: 'code', readonly: true, rows: 4, 'aria-label': 'Request code', 'data-notr': true, onclick: e => e.target.select() });
      box.value = code;
      const link = contactUrl(shop.contact);
      out.textContent = '';
      out.append(h('h3', {}, 'Your request code'), box,
        h('div', { class: 'row' },
          h('button', { class: 'btn primary', type: 'button', onclick: async () => { toast(await copyText(code, box) ? 'Code copied.' : 'Press and hold the code to copy it.'); } }, 'Copy code'),
          navigator.share ? h('button', { class: 'btn', type: 'button', onclick: () => navigator.share({ text: code }).catch(() => {}) }, 'Share code') : null,
          link ? h('a', { class: 'btn accent', href: link, target: '_blank', rel: 'noopener', 'data-notr': true }, shop.contactLabel || 'Open chat') : null),
        h('p', {}, 'Send this code to the administrator, together with your payment. Then wait for the message that your account is ready.'),
        h('p', { class: 'muted small' }, 'Write your username and password on paper now. The administrator cannot see or recover your password.'));
    }
    if (!member) host.append(h('form', { class: 'card form', onsubmit: async e => {
      e.preventDefault();
      if (p1.value !== p2.value) { msg.textContent = 'The two passwords are not the same.'; return; }
      msg.textContent = 'Working…';
      try { showCode(await Auth.makeRequest(name.value, p1.value, plan)); msg.textContent = ''; p1.value = ''; p2.value = ''; sound.play('good'); } catch (err) { msg.textContent = err.message; }
    } }, h('h2', {}, L(['2. Make your account', '២. បង្កើតគណនីរបស់អ្នក', '2. Créez votre compte'])), h('p', { class: 'muted' }, 'Choose your own username and password. They are not sent anywhere: this only makes a code to give to the administrator.'),
      field('Username', name), field('Password (8 characters or more)', p1), field('Repeat password', p2), h('button', { class: 'btn primary', type: 'submit' }, 'Make my request code'), msg, out));

    const abroadLink = contactUrl(shop.payAbroadLink);
    const qrFile = /^[\w-]+\.(png|jpe?g|webp)$/i.test(shop.qr || '') ? shop.qr : '';
    host.append(h('div', { class: 'card' }, h('h2', {}, member ? L(['Pay', 'បង់ប្រាក់', 'Payer']) : L(['3. Pay', '៣. បង់ប្រាក់', '3. Payez'])),
      h('h3', {}, 'In Cambodia'),
      shop.pay ? h('p', { class: 'pre', 'data-notr': true }, shop.pay) : h('p', {}, 'The administrator will tell you how to pay.'),
      qrFile ? h('img', { class: 'pay-qr', src: qrFile, alt: 'Payment QR code. Scan it with your banking app.', title: 'Tap to make it bigger', onclick: () => zoom(qrFile, 'Payment QR code') }) : null,
      qrFile ? h('p', { class: 'muted small' }, 'Scan the QR code with your banking app. Tap it to make it bigger.') : null,
      h('h3', {}, 'From another country'),
      shop.payAbroad ? h('p', { class: 'pre', 'data-notr': true }, shop.payAbroad) : h('p', {}, 'Living outside Cambodia? Send your request code first. The administrator will tell you how to pay from your country.'),
      abroadLink ? h('div', { class: 'row' }, h('a', { class: 'btn accent', href: abroadLink, target: '_blank', rel: 'noopener', 'data-notr': true }, shop.payAbroadLabel || 'Pay from abroad')) : null),
      member
        ? h('div', { class: 'card' }, h('h2', {}, L(['After you pay', 'បន្ទាប់ពីបង់ប្រាក់', 'Après le paiement'])), h('p', {}, L(['Send the administrator your username, the plan you chose and a screenshot of the payment. You keep the same password. When they tell you it is ready, close the app and open it again.', 'ផ្ញើឈ្មោះអ្នកប្រើ គម្រោងដែលអ្នកជ្រើស និងរូបអេក្រង់នៃការបង់ប្រាក់ទៅអ្នកគ្រប់គ្រង។ អ្នកប្រើពាក្យសម្ងាត់ដដែល។ ពេលគេប្រាប់ថារួចរាល់ សូមបិទកម្មវិធី ហើយបើកឡើងវិញ។', 'Envoyez à l\'administrateur votre nom d\'utilisateur, la formule choisie et une capture d\'écran du paiement. Vous gardez le même mot de passe. Quand il vous dit que c\'est prêt, fermez l\'application et rouvrez-la.'])),
          contactUrl(shop.contact) ? h('a', { class: 'btn accent', href: contactUrl(shop.contact), target: '_blank', rel: 'noopener', 'data-notr': true }, shop.contactLabel || 'Open chat') : null)
        : h('div', { class: 'card' }, h('h2', {}, L(['4. Open premium', '៤. បើក Premium', '4. Ouvrez le Premium'])), h('p', {}, 'After you pay, the administrator adds your account. When they tell you it is ready, close the app, open it again, and sign in with your username and password.'),
          h('a', { class: 'btn', href: '#/account' }, 'Sign in')),
      member ? null : h('p', { class: 'muted small' }, 'The request code does not contain your password, but treat it like one: send it only to the administrator in a private message, and choose a password you do not use anywhere else. For medical education only.'));
  };

  /* ---------- library: what the admin added ---------- */
  /* What can be shown for an item: the file kept on this device (the admin's own copy) and/or the shared link. */
  async function sources(item) {
    const link = safeUrl(item.url);
    let local = '';
    if (item.file) { try { const blob = await Content.getFile(item.file); if (blob) local = URL.createObjectURL(blob); } catch (e) { /* no file on this device */ } }
    return { link, local, main: local && (item.shareName || !link) ? local : link || local };
  }
  /* a picture at its original size: tap the picture to switch between "fit the screen" and "all the pixels" */
  function zoom(src, title) {
    const close = () => { box.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    const img = h('img', { src, alt: title || '', onclick: e => { e.stopPropagation(); img.classList.toggle('full'); } });
    const box = h('div', { class: 'lightbox', role: 'dialog', 'aria-label': title || 'Picture', onclick: close }, img, h('p', { class: 'muted small' }, 'Tap the picture to see it at full size.'), h('button', { class: 'btn', type: 'button', onclick: close }, 'Close'));
    document.addEventListener('keydown', onKey);
    document.body.append(box);
  }
  window.zoomPicture = zoom; /* the Home page photos use the same viewer */
  function pictureBox(item) {
    const holder = h('div', { class: 'pic-box' });
    sources(item).then(s => {
      if (!s.main) { holder.append(h('p', { class: 'muted' }, 'This picture is not on this device.')); return; }
      const img = h('img', { class: 'lib-pic', src: s.main, alt: item.title, loading: 'lazy', onclick: () => zoom(s.main, item.title) });
      img.addEventListener('error', () => { holder.textContent = ''; holder.append(h('p', { class: 'muted' }, 'This browser cannot show this picture. Use a JPG or PNG file.')); });
      holder.append(img, h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => zoom(s.main, item.title) }, 'Full size'), h('a', { class: 'btn', href: s.main, download: item.fileName || 'picture' }, 'Save original')));
    });
    return holder;
  }
  /* PDF and other documents: real links, so a phone opens them in its own viewer */
  function documentButtons(item) {
    const row = h('div', { class: 'row' });
    sources(item).then(s => {
      if (!s.main) { row.append(h('span', { class: 'muted' }, 'This file is not on this device.')); return; }
      row.append(h('a', { class: 'btn primary', href: s.main, target: '_blank', rel: 'noopener' }, 'Open'), h('a', { class: 'btn', href: s.main, download: item.fileName || item.title }, 'Save a copy'));
      if (s.local && s.local !== s.main) row.append(h('a', { class: 'btn', href: s.local, target: '_blank', rel: 'noopener' }, 'Open file on this device'));
    });
    return row;
  }
  function videoBox(item) {
    const url = safeUrl(item.url);
    const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
    if (yt) return h('iframe', { class: 'video', src: 'https://www.youtube-nocookie.com/embed/' + yt[1], title: item.title, allow: 'fullscreen; picture-in-picture', allowfullscreen: true, loading: 'lazy', referrerpolicy: 'strict-origin-when-cross-origin' });
    const holder = h('div', {});
    sources(item).then(s => {
      if (!s.main) { holder.append(h('p', { class: 'muted' }, 'This video is not on this device.')); return; }
      if (s.main === s.local || /\.(mp4|webm|m4v|mov)(\?|$)/i.test(s.main)) holder.append(h('video', { class: 'video', src: s.main, controls: true, preload: 'metadata', playsinline: true }));
      else holder.append(h('a', { class: 'btn', href: s.main, target: '_blank', rel: 'noopener' }, 'Open video'));
    });
    return holder;
  }
  function matchGame(host, item) {
    host.textContent = '';
    const pairs = shuffle(item.pairs).slice(0, 6);
    let chosen = null, left = pairs.length, errors = 0;
    const msg = h('p', { class: 'answer' }, 'Tap a word, then its meaning.');
    const col = (list, side) => h('div', { class: 'match-col' }, list.map(i => h('button', { class: 'choice', onclick: e => {
      const b = e.currentTarget;
      if (b.disabled) return;
      if (side === 0) { host.querySelectorAll('.choice.on').forEach(x => x.classList.remove('on')); chosen = { i, b }; b.classList.add('on'); return; }
      if (!chosen) return;
      if (pairs[chosen.i][1] === pairs[i][1]) {
        b.classList.add('good'); chosen.b.classList.add('good'); b.disabled = chosen.b.disabled = true; chosen.b.classList.remove('on'); chosen = null; left--; sound.play('good');
        if (!left) { msg.textContent = 'All matched, with ' + errors + ' mistake(s).'; sound.play('win'); }
      } else { errors++; sound.play('bad'); }
    } }, pairs[i][side])));
    host.append(h('h3', {}, item.title), msg, h('div', { class: 'match' }, col(shuffle(pairs.map((p, i) => i)), 0), col(shuffle(pairs.map((p, i) => i)), 1)));
  }
  function contentCard(item) {
    const extra = h('div', {});
    const url = safeUrl(item.url);
    const buttons = [];
    if (item.type === 'game') {
      if (item.pairs && item.pairs.length > 1) buttons.push(h('button', { class: 'btn primary', onclick: () => matchGame(extra, item) }, 'Play'));
      else if (url) buttons.push(h('a', { class: 'btn primary', href: url, target: '_blank', rel: 'noopener' }, 'Play'));
    }
    return h('div', { class: 'card' }, h('div', { class: 'row between' }, h('h2', {}, item.title), item.premium ? h('span', { class: 'tag premium' }, 'Premium') : null),
      item.desc ? h('p', {}, item.desc) : null, item.type === 'video' ? videoBox(item) : null, item.type === 'picture' ? pictureBox(item) : null, item.type === 'book' ? documentButtons(item) : null, h('div', { class: 'row' }, buttons), extra);
  }

  views.library = main => {
    main.append(head(L(['Library', 'បណ្ណាល័យ', 'Bibliothèque']), 'Pictures, PDFs, videos and games chosen by your course administrator.'));
    const section = (type, title) => {
      const list = Content.items(type);
      main.append(h('h2', { class: 'section' }, title));
      if (!list.length) { main.append(h('p', { class: 'muted' }, 'Nothing added yet.')); return; }
      main.append(h('div', { class: 'lib-grid' }, list.map(contentCard)));
    };
    section('picture', 'Pictures');
    section('book', 'PDFs and documents');
    main.append(h('div', { class: 'card' }, h('h3', {}, 'Suggested reading'),
      h('p', { 'data-notr': true }, 'Trosini-Désert V, Buemi A. Bronchoscopie descriptive: thésaurus et atlas. Rev Mal Respir Actual 2011;3(1S1):1-169. GELF / SPLF, Elsevier Masson.'),
      h('p', { class: 'muted small' }, 'The publisher lists it as a free article (a free EM-consulte account may be needed). The book is protected by copyright and is not included here.'),
      h('div', { class: 'row' }, h('a', { class: 'btn accent', href: 'https://www.em-consulte.com/article/687973/actualites-bronchoscopie-descriptive-thesaurus-et-', target: '_blank', rel: 'noopener' }, 'Open on EM-consulte'))));
    section('video', 'Videos');
    section('game', 'Games');
    main.append(h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/games' }, 'Built-in anatomy games'), Auth.isAdmin() ? h('a', { class: 'btn accent', href: '#/admin' }, 'Add content') : null));
  };

  /* ---------- admin ---------- */
  const TYPES = [['quiz', 'Quiz question'], ['picture', 'Picture'], ['book', 'PDF or document'], ['video', 'Video'], ['game', 'Game']];
  const ACCEPT = { picture: 'image/*', book: '.pdf,application/pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx', video: 'video/*,.mp4,.webm,.mov,.m4v', game: '' };
  const FILE_LABEL = { picture: 'Picture file (the original is kept, nothing is shrunk)', book: 'PDF or document file', video: 'Video file', game: 'File' };
  /* name for the copy that goes in the website's "library" folder: letters and digits only, plus the original ending */
  const shareNameFor = (title, fileName, type) => {
    const slug = (title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || type;
    const ext = (/\.([a-z0-9]{1,5})$/i.exec(fileName || '') || [])[1];
    return slug + '-' + String(Date.now()).slice(-5) + (ext ? '.' + ext.toLowerCase() : '');
  };

  views.admin = main => {
    if (!Auth.isAdmin()) { main.append(head('Admin'), h('div', { class: 'card' }, h('p', {}, 'Sign in as administrator to edit the app.'), h('a', { class: 'btn primary', href: '#/account' }, 'Sign in'))); return; }
    let tab = 'add', editing = null;
    const tabs = h('div', { class: 'tabs' }), host = h('div', {});
    main.append(head('Admin', 'Changes show on this device at once. To give them to everyone, use "Members & publish".'), tabs, host);
    const TABS = [['add', 'Add content'], ['list', 'My content'], ['built', 'Edit built-in items'], ['publish', 'Members & publish']];
    function show(next) {
      tab = next;
      tabs.textContent = '';
      tabs.append(...TABS.map(([k, n]) => h('button', { class: 'tab' + (k === tab ? ' on' : ''), onclick: () => { editing = null; show(k); } }, n)));
      host.textContent = '';
      ({ add, list, built, publish })[tab]();
    }

    function add() {
      const old = editing || {};
      const type = h('select', {}, TYPES.map(([v, n]) => h('option', { value: v }, n)));
      type.value = old.type || 'quiz';
      const title = text({ value: old.title || '' }), desc = h('textarea', {}, old.desc || ''), url = text({ value: old.url || '', placeholder: 'https://…  or  library/my-book.pdf' });
      const file = h('input', { type: 'file' }), premium = h('input', { type: 'checkbox' }), share = h('input', { type: 'checkbox' });
      premium.checked = !!old.premium;
      share.checked = !!old.shareName;
      const fileLabel = h('span', {});
      let image = old.image || '';
      const preview = h('img', { class: 'q-image', alt: '' });
      const setImage = d => { image = d; preview.src = d || ''; preview.hidden = !d; };
      const imageFile = h('input', { type: 'file', accept: 'image/*', onchange: e => { if (e.target.files[0]) picture(e.target.files[0], setImage); } });
      const options = [0, 1, 2, 3].map(i => text({ value: (old.options || [])[i] || '', placeholder: i === 0 ? 'Answer 1' : 'Answer ' + (i + 1) }));
      const right = h('select', {}, [0, 1, 2, 3].map(i => h('option', { value: i }, 'Answer ' + (i + 1) + ' is correct')));
      right.value = old.answer || 0;
      const pairs = h('textarea', { placeholder: 'One pair per line:\ncarina = where the trachea divides\nRB6 = superior segment of the right lower lobe' }, (old.pairs || []).map(p => p.join(' = ')).join('\n'));
      const quizPart = h('div', { class: 'form' }, field('Picture (optional). Remove names, numbers and dates first.', imageFile), preview, options.map((o, i) => field('Answer ' + (i + 1) + (i > 1 ? ' (optional)' : ''), o)), field('Correct answer', right));
      const gamePart = h('div', { class: 'form' }, field('Matching game: word = meaning (leave empty if you give a link)', pairs));
      const shareRow = h('label', { class: 'check' }, share, h('span', {}, 'Share this file with everyone (it becomes public on the website once you upload it)'));
      const shareNote = h('p', { class: 'muted small' }, 'A file you choose here stays on this device. To give it to everyone: tick the box above, press Save, then open Members & publish and press "Download shared files". For a long video, paste a YouTube link instead (set the video to Unlisted).');
      const premiumNote = h('p', { class: 'muted small' }, 'Premium items cannot share a file, because files on the website are public. Use a link instead.');
      const picNote = h('p', { class: 'muted small' }, 'Only pictures you made yourself or have permission to use. Remove patient names, numbers and dates first. Do not copy pictures from books or the internet.');
      const linkPart = h('div', { class: 'form' }, field('Link (optional)', url), h('label', {}, fileLabel, file), picNote, shareRow, shareNote, premiumNote);
      const descLabel = h('span', {});
      const sync = () => {
        const t = type.value;
        quizPart.hidden = t !== 'quiz';
        gamePart.hidden = t !== 'game';
        linkPart.hidden = t === 'quiz';
        file.accept = ACCEPT[t] || '';
        fileLabel.textContent = FILE_LABEL[t] || 'File';
        picNote.hidden = t !== 'picture';
        shareRow.hidden = shareNote.hidden = premium.checked;
        premiumNote.hidden = !premium.checked;
        descLabel.textContent = t === 'quiz' ? 'Explanation shown after answering' : 'Short description';
      };
      type.addEventListener('change', sync);
      premium.addEventListener('change', sync);
      const msg = h('p', { class: 'answer', role: 'alert' });
      const form = h('form', { class: 'card form', onsubmit: async e => {
        e.preventDefault();
        const t = type.value;
        const item = { id: old.id || 'a' + Date.now(), type: t, title: title.value.trim(), desc: desc.value.trim(), premium: premium.checked };
        if (!item.title) { msg.textContent = 'Write a title (for a quiz: the question).'; return; }
        if (t === 'quiz') {
          const filled = options.map((o, i) => [o.value.trim(), i]).filter(x => x[0]);
          item.options = filled.map(x => x[0]);
          item.answer = filled.findIndex(x => x[1] === Number(right.value));
          item.image = image;
          if (item.options.length < 2 || item.answer < 0) { msg.textContent = 'Give at least two answers and mark the correct one.'; return; }
        } else {
          item.url = safeUrl(url.value);
          if (url.value.trim() && !item.url) { msg.textContent = 'The link must start with https:// or be a file name in the library folder.'; return; }
          item.file = old.file; item.fileName = old.fileName; item.shareName = old.shareName;
          const chosen = file.files[0];
          if (chosen) {
            if (t === 'picture' && !/^image\//.test(chosen.type) && !/\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i.test(chosen.name)) { msg.textContent = 'That file is not a picture.'; return; }
            try { const key = await Content.putFile(chosen); if (old.file) Content.removeFile(old.file); item.file = key; item.fileName = chosen.name; } catch (err) { msg.textContent = 'This browser could not keep that file (is there room on the device?).'; return; }
          }
          /* the picture or file is kept exactly as chosen. Sharing only gives it a name in the "library" folder. */
          if (item.file && share.checked && !premium.checked) {
            if (!item.shareName || chosen) item.shareName = shareNameFor(item.title, item.fileName, t);
            item.url = 'library/' + item.shareName;
          } else {
            if (old.shareName && item.url === 'library/' + old.shareName) item.url = '';
            item.shareName = '';
          }
          if (t === 'game') item.pairs = pairs.value.split('\n').map(l => l.split('=').map(x => x.trim())).filter(p => p.length === 2 && p[0] && p[1]);
          if (!item.url && !item.file && !(item.pairs && item.pairs.length > 1)) { msg.textContent = t === 'game' ? 'Give a link or at least two pairs.' : 'Give a link or choose a file.'; return; }
        }
        if (!Content.put(item)) { msg.textContent = 'No room left in this browser. Use a smaller picture.'; return; }
        toast('Saved.');
        editing = null;
        show('list');
      } }, h('h2', {}, old.id ? 'Edit item' : 'Add new item'), field('Type', type), field('Title (for a quiz: the question)', title), linkPart, quizPart, gamePart,
        h('label', {}, descLabel, desc), h('label', { class: 'check' }, premium, h('span', {}, 'Premium only')), h('button', { class: 'btn primary', type: 'submit' }, 'Save'), msg);
      host.append(form);
      setImage(image);
      sync();
    }

    function list() {
      const items = Content.items();
      if (!items.length) { host.append(h('div', { class: 'card' }, h('p', {}, 'Nothing added yet. Use "Add content".'))); return; }
      host.append(h('div', { class: 'card' }, items.map(x => h('div', { class: 'entry' },
        h('span', {}, h('b', {}, (TYPES.find(t => t[0] === x.type) || [0, x.type])[1] + ': '), x.title, x.premium ? h('em', { class: 'tag premium' }, 'Premium') : null, x.shareName ? h('em', { class: 'tag ok' }, 'To share') : x.file ? h('em', { class: 'tag' }, 'This device only') : null),
        h('span', { class: 'row' }, h('button', { class: 'chip', onclick: () => { editing = x; show('add'); } }, 'Edit'),
          h('button', { class: 'chip', onclick: () => { if (confirm('Delete "' + x.title + '"?')) { if (x.file) Content.removeFile(x.file); Content.remove(x.id); show('list'); } } }, 'Delete'))))));
    }

    function built() {
      const groups = { patho: ['Pathology pictures', () => PATHO.concat((Auth.premiumData() || { patho: [] }).patho).map(x => [x.id, x.name[0], x])], guide: ['Patient guide', () => GUIDE.steps.concat(GUIDE.phrases).map(x => [x.id, (x.title || x.text)[0], x])] };
      const kind = h('select', {}, Object.keys(groups).map(k => h('option', { value: k }, groups[k][0])));
      const which = h('select', {});
      const editor = h('div', {});
      const fillList = () => {
        which.textContent = '';
        which.append(...groups[kind.value][1]().map(([id, name]) => h('option', { value: id }, name)));
        fill();
      };
      function fill() {
        editor.textContent = '';
        const found = groups[kind.value][1]().find(x => x[0] === which.value);
        if (!found) return;
        const [id, , base] = found, key = kind.value + ':' + id;
        const now = Object.assign({}, base, Content.text(key));
        const names = kind.value === 'patho' ? [['name', 'Name'], ['clue', 'Explanation']] : base.title ? [['title', 'Title'], ['text', 'Text']] : [['text', 'Sentence']];
        const inputs = {};
        const hidden = h('input', { type: 'checkbox' });
        hidden.checked = Content.hidden().includes(id);
        editor.append(h('div', { class: 'form' },
          names.map(([f, label]) => { inputs[f] = ['English', 'ខ្មែរ', 'Français'].map((lang, i) => h('textarea', {}, now[f][i])); return inputs[f].map((el, i) => field(label + ' · ' + ['English', 'ខ្មែរ', 'Français'][i], el)); }),
          kind.value === 'patho' ? h('label', { class: 'check' }, hidden, h('span', {}, 'Hide this item')) : h('p', { class: 'muted small' }, 'Changing a sentence does not change its recorded audio.'),
          h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => {
            const value = {};
            names.forEach(([f]) => { value[f] = inputs[f].map(el => el.value.trim()); });
            Content.setText(key, value);
            if (kind.value === 'patho') Content.hide(id, hidden.checked);
            toast('Saved.');
          } }, 'Save'), h('button', { class: 'btn', onclick: () => { Content.setText(key, null); if (kind.value === 'patho') Content.hide(id, false); fill(); toast('Original text restored.'); } }, 'Restore original'))));
      }
      kind.addEventListener('change', fillList);
      which.addEventListener('change', fill);
      host.append(h('div', { class: 'card form' }, h('h2', {}, 'Edit built-in items'), field('Group', kind), field('Item', which), editor),
        h('div', { class: 'card' }, h('p', {}, 'Airway cards (atlas text), your own clinical questions and the reviewed mark are edited in "Review & edit".'), h('a', { class: 'btn', href: '#/edit' }, 'Open Review & edit')));
      fillList();
    }

    function publish() {
      const name = text(), pass = h('input', { type: 'password', autocomplete: 'new-password' });
      const role = h('select', {}, h('option', { value: 'premium' }, 'Premium member'), h('option', { value: 'admin' }, 'Administrator'));
      const msg = h('p', { class: 'answer', role: 'alert' });
      const team = Auth.team();
      const premiumSource = window.PREMIUM_SOURCE || (Auth.user() && Auth.user().data);
      const shared = Content.local().items.filter(x => x.shareName && x.file && !x.premium);
      const code = h('textarea', { rows: 3, placeholder: 'Paste the request code here (it starts with DSB1.)', 'data-notr': true }), codeMsg = h('p', { class: 'answer', role: 'alert' });
      const shop = Content.shop();
      const buyPlan = h('select', {}, h('option', { value: '' }, 'As the buyer chose'), h('option', { value: 'month' }, '1 month'), h('option', { value: 'year' }, '1 year'), h('option', { value: 'none' }, 'No end date'));
      const priceMonth = text({ value: shop.priceMonth || '', placeholder: 'e.g. the amount and currency for 1 month' });
      const priceYear = text({ value: shop.priceYear || '', placeholder: 'e.g. the amount and currency for 1 year' });
      const price = text({ value: shop.price || '', placeholder: 'A note under the plans (optional)' });
      const pay = h('textarea', { rows: 4, placeholder: 'How to pay: bank, Wing or KHQR number, account name, what to write in the note…' }, shop.pay || '');
      const contact = text({ value: shop.contact || '', placeholder: 'https://t.me/yourname   (or a Facebook, WhatsApp or mailto: link)' });
      const contactLabel = text({ value: shop.contactLabel || '', placeholder: 'Button words, e.g. Send on Telegram' });
      const abroadExample = 'Paying from another country:\n1. [Way to pay, e.g. PayPal, Wise or bank transfer] - [your link, email or account name]\n2. [A second way, if you have one]\nPay in [currency] and write your username in the note.\nThen send a screenshot of the payment together with your request code.';
      const payAbroad = h('textarea', { rows: 6, placeholder: 'For buyers in other countries: the ways you accept (for example a PayPal link, Wise, an international bank transfer), the account name, the currency and what to write in the note…' }, shop.payAbroad || '');
      const payAbroadLink = text({ value: shop.payAbroadLink || '', placeholder: 'https://…   payment link (optional)' });
      const payAbroadLabel = text({ value: shop.payAbroadLabel || '', placeholder: 'Button words, e.g. Pay by PayPal' });

      /* audience passwords: the app makes a random password for each person, you hand them out */
      const batchCards = [];
      if (audienceBatch) {
        const made = audienceBatch.made, address = audienceBatch.address;
        const everything = made.map(x => loginMessage(x, address)).join('\n\n----------\n\n');
        batchCards.push(h('div', { class: 'card warn' }, h('h2', {}, 'Your new audience passwords (' + made.length + ')'),
          h('p', {}, 'Copy them now. This list is shown only on this page and is not saved: it disappears when you close the page or sign out. Send each person only their own username and password.'),
          made.map(x => h('div', { class: 'entry' }, h('code', { 'data-notr': true }, x.name + '   ', h('span', { style: 'white-space:nowrap' }, x.pass)),
            h('button', { class: 'chip', type: 'button', onclick: () => copyText(loginMessage(x, address), 'Message for ' + x.name + ' copied.') }, 'Copy message'))),
          h('div', { class: 'row' },
            h('button', { class: 'btn primary', type: 'button', onclick: () => copyText(everything, 'All ' + made.length + ' messages copied.') }, 'Copy all'),
            h('button', { class: 'btn', type: 'button', onclick: () => { download('audience-passwords-KEEP-PRIVATE.txt', 'KEEP PRIVATE. Never upload this file to the website.\n\n' + everything + '\n', 'text/plain'); toast('Saved in your Downloads folder. Never upload it.'); } }, 'Download list'),
            h('button', { class: 'btn', type: 'button', onclick: () => { audienceBatch = null; show('publish'); } }, 'Hide the list')),
          h('p', { class: 'muted small' }, 'Next: press "Download members.js" in step 2 and upload it (step 3). The passwords work only after members.js is online. Do not upload the passwords file itself.')));
      }
      const prefix = text({ value: 'audience', maxlength: 24, 'aria-label': 'Start of the username' });
      const count = text({ value: '10', inputmode: 'numeric', maxlength: 3 });
      const address = text({ value: 'https://drdavin1401.github.io/bronchoscopy-atlas/', 'data-notr': true });
      const makeMsg = h('p', { class: 'answer', role: 'alert' });
      const makeBtn = h('button', { class: 'btn primary', type: 'button' }, 'Make passwords');
      makeBtn.addEventListener('click', async () => {
        makeMsg.textContent = '';
        const base = prefix.value.trim(), n = Math.round(Number(count.value));
        if (!/^[A-Za-z0-9_-]{2,24}$/.test(base)) { makeMsg.textContent = 'The start of the username needs 2 to 24 letters or digits, with no spaces.'; return; }
        if (!(n >= 1 && n <= 100)) { makeMsg.textContent = 'Choose a number from 1 to 100.'; return; }
        makeBtn.disabled = true;
        try {
          const taken = new Set(Auth.team().map(u => u.name.toLowerCase()));
          const width = Math.max(2, String(n + taken.size).length);
          const made = [];
          for (let i = 1; made.length < n; i++) {
            const name = base + String(i).padStart(width, '0');
            if (taken.has(name.toLowerCase())) continue;
            makeMsg.textContent = 'Making ' + (made.length + 1) + ' of ' + n + '…';
            const pass = randomPassword();
            await Auth.addMember(name, pass, 'premium');
            taken.add(name.toLowerCase());
            made.push({ name, pass });
          }
          audienceBatch = { made: (audienceBatch ? audienceBatch.made : []).concat(made), address: address.value.trim() };
          sound.play('good');
          show('publish');
        } catch (err) { makeMsg.textContent = err.message; makeBtn.disabled = false; }
      });
      batchCards.push(h('div', { class: 'card form' }, h('h2', {}, 'Audience passwords'),
        h('p', { class: 'muted' }, 'Make a random password for each person in your audience. Each one is a Premium member: premium pictures, clinical cases and the practice exam. You can remove one person later without changing the others.'),
        field('How many people (1 to 100)', count), field('Start of the username (a number is added: audience01, audience02…)', prefix), field('Website address for the message', address),
        makeBtn, makeMsg));

      /* one member: name and role, with Edit (name, password, role) and Remove */
      const memberRow = u => {
        const isMember = u.role !== 'admin';
        const ends = !isMember ? '' : ' · ' + (!u.until ? 'no end date' : (u.until < Auth.today() ? 'ENDED ' : 'until ') + u.until + (u.plan ? ' (' + PLAN_NAME[u.plan][0] + ')' : ''));
        const extend = months => () => { try { const until = Auth.renew(u.name, months); show('publish'); toast(u.name + ' is paid until ' + until + '. Download members.js and upload it.'); } catch (err) { toast(err.message); } };
        const row = h('div', { class: 'entry member' }, h('span', { 'data-notr': true }, u.name + ' · ' + (isMember ? 'Premium member' : 'Administrator') + ends),
          h('span', { class: 'row' },
          isMember && u.until ? h('button', { class: 'chip', type: 'button', onclick: extend(1) }, '+1 month') : null,
          isMember && u.until ? h('button', { class: 'chip', type: 'button', onclick: extend(12) }, '+1 year') : null,
          h('button', { class: 'chip', type: 'button', onclick: () => {
            const newName = text({ value: u.name, maxlength: 40 }), newPass = h('input', { type: 'password', autocomplete: 'new-password' });
            const newUntil = h('input', { type: 'date', value: u.until || '' });
            const newRole = h('select', {}, h('option', { value: 'premium' }, 'Premium member'), h('option', { value: 'admin' }, 'Administrator'));
            newRole.value = u.role === 'admin' ? 'admin' : 'premium';
            const note = h('p', { class: 'answer', role: 'alert' });
            const form = h('form', { class: 'form member-edit', onsubmit: async e => {
              e.preventDefault();
              try {
                await Auth.editMember(u.name, { name: newName.value, pass: newPass.value, role: newRole.value, until: newUntil.value });
                show('publish');
                toast('Saved on this computer. Download members.js and upload it to change the website.');
              } catch (err) { note.textContent = err.message; }
            } }, field('Username', newName), field('New password (leave empty to keep the old one)', newPass), field('Role', newRole), field('Paid until (leave empty for no end date)', newUntil),
              h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'submit' }, 'Save'), h('button', { class: 'btn', type: 'button', onclick: () => show('publish') }, 'Cancel')), note);
            row.replaceWith(form);
            newName.focus();
          } }, 'Edit'), h('button', { class: 'chip', type: 'button', onclick: () => { if (confirm('Remove ' + u.name + ' from the member list?')) { Auth.removeMember(u.name); show('publish'); } } }, 'Remove')));
        return row;
      };
      /* members.js is rebuilt from this browser's list only, so warn before anyone online is dropped */
      const online = window.MEMBERS ? window.MEMBERS.users.length : 0;
      const listNote = online > team.length ? h('p', { class: 'answer' }, 'The website has ' + online + ' members but this list has ' + team.length + '. Load your saved member list first, or the others will be locked out when you upload a new members.js.') : null;
      const loadList = h('input', { type: 'file', accept: '.json,application/json', onchange: e => {
        const f = e.target.files[0];
        if (!f) return;
        f.text().then(t => { const n = Auth.loadTeam(t); show('publish'); toast(n + ' members in the list.'); }).catch(err => toast(err.message));
      } });

      host.append(...batchCards,
        h('div', { class: 'card form' }, h('h2', {}, 'New buyer'), h('p', { class: 'muted' }, 'When a buyer has paid, paste their request code here. They become a Premium member. The code never holds their password. For a renewal, use "+1 month" or "+1 year" beside their name instead.'),
          code, field('Plan they paid for', buyPlan), h('button', { class: 'btn primary', type: 'button', onclick: () => {
            try { const added = Auth.addFromRequest(code.value, buyPlan.value); toast('Added ' + added.name + (added.until ? ', paid until ' + added.until : ', no end date') + '. Now make members.js (step 2) and upload it.'); show('publish'); } catch (err) { codeMsg.textContent = err.message; }
          } }, 'Add buyer'), codeMsg),
        h('div', { class: 'card' }, h('h2', {}, '1. Members'), h('p', { class: 'muted' }, 'Give each student their own username and password. Include yourself as Administrator so you can sign in on your phone.'),
          listNote,
          team.length ? team.map(memberRow) : h('p', { class: 'muted' }, 'No members yet.'),
          h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', disabled: !team.length, onclick: () => { download('audience-member-list-BACKUP-KEEP-PRIVATE.json', JSON.stringify(Auth.team()), 'application/json'); toast('Saved in your Downloads folder. Never upload it.'); } }, 'Save member list'),
            field('Load a saved member list', loadList)),
          h('p', { class: 'muted small' }, 'The member list is kept in this browser only. Keep the saved file private and never upload it to the website.'),
          h('form', { class: 'form', onsubmit: async e => {
            e.preventDefault();
            try { await Auth.addMember(name.value, pass.value, role.value); show('publish'); } catch (err) { msg.textContent = err.message; }
          } }, field('Username', name), field('Password (8 characters or more)', pass), field('Role', role), h('button', { class: 'btn', type: 'submit' }, 'Add member'), msg)),
        h('div', { class: 'card' }, h('h2', {}, '2. Make the two files'),
          h('div', { class: 'row' },
            h('button', { class: 'btn primary', onclick: async () => {
              if (!premiumSource) { toast('Premium content is not on this device. Open the app on your own computer.'); return; }
              try {
                const items = new Map(((Auth.user().data || {}).items || []).concat(Content.premiumItems()).map(x => [x.id, Object.assign({}, x, { file: undefined })]));
                const gone = new Set(Content.hidden());
                const data = { patho: premiumSource.patho.filter(x => !gone.has(x.id)), cases: premiumSource.cases, items: [...items.values()].filter(x => !gone.has(x.id)) };
                download('members.js', await Auth.buildMembersFile(data));
                toast('members.js saved in your Downloads folder.');
              } catch (err) { toast(err.message); }
            } }, 'Download members.js'),
            h('button', { class: 'btn primary', onclick: () => { download('published.js', Content.publishedFile({ cards: store.db.edits, reviewed: store.db.reviewed })); toast('published.js saved in your Downloads folder.'); } }, 'Download published.js'),
            h('button', { class: 'btn primary', disabled: !shared.length, onclick: async () => {
              /* the pictures, PDFs and videos you chose to share, each with the name its link uses */
              let n = 0;
              for (const x of shared) {
                const blob = await Content.getFile(x.file);
                if (blob) { download(x.shareName, blob, blob.type || 'application/octet-stream'); n++; await new Promise(r => setTimeout(r, 700)); }
              }
              toast(n + ' file(s) saved in your Downloads folder.');
            } }, 'Download shared files (' + shared.length + ')')),
          shared.length ? h('p', { class: 'muted small' }, 'Shared files: ' + shared.map(x => x.shareName).join(', ')) : null),
        h('div', { class: 'card' }, h('h2', {}, '3. Put them online'), h('ol', {},
          h('li', {}, 'Open the page of your website project (on GitHub: your project > Add file > Upload files).'),
          h('li', {}, 'Drag members.js onto the page (after adding a buyer). If you changed the Buy page or the shared files, drag published.js too. They replace the old ones.'),
          h('li', {}, 'Shared files: make a folder named library on your computer, move the downloaded files into it, and drag that whole folder onto the same page. GitHub takes files up to 25 MB; for a longer video use a YouTube link.'),
          h('li', {}, 'Press "Commit changes", wait a few minutes, then on your phone open the app, close it, and open it again.'),
          h('li', {}, 'Tell the buyer their account is ready. They close and reopen the app, then sign in.')),
          h('p', { class: 'muted small' }, 'Use long passwords. Anyone who knows a member password can open the premium content. To remove a member, delete them here, make members.js again and upload it.')),
        h('div', { class: 'card form' }, h('h2', {}, 'Buy page (what buyers see)'), h('p', { class: 'muted' }, 'You write the price and how to pay. Nothing here is filled in for you. Press Save, then Download published.js and upload it.'),
          field('Price for 1 month', priceMonth), field('Price for 1 year', priceYear), field('Price note (optional)', price), field('How to pay (in Cambodia)', pay),field('Where buyers send the code (link)', contact), field('Words on that button', contactLabel),
          h('h3', {}, 'How buyers from other countries pay'),
          field('How to pay from another country', payAbroad),
          h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { if (!payAbroad.value.trim()) payAbroad.value = abroadExample; else toast('The box already has text. Clear it first to use the example.'); } }, 'Fill in an example layout')),
          field('Payment link for buyers abroad (optional)', payAbroadLink), field('Words on that button', payAbroadLabel),
          h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: () => {
            if (/\[[^\]\n]*\]/.test(payAbroad.value)) { toast('Replace or remove the [square brackets] in "How to pay from another country" first.'); return; }
            Content.setShop({ priceMonth: priceMonth.value.trim(), priceYear: priceYear.value.trim(), price: price.value.trim(), pay: pay.value.trim(),contact: contactUrl(contact.value), contactLabel: contactLabel.value.trim(), payAbroad: payAbroad.value.trim(), payAbroadLink: contactUrl(payAbroadLink.value), payAbroadLabel: payAbroadLabel.value.trim() });
            if ((contact.value.trim() && !contactUrl(contact.value)) || (payAbroadLink.value.trim() && !contactUrl(payAbroadLink.value))) toast('Saved, but a link must start with https:// or mailto: so it was left out.'); else toast('Saved on this device. Download published.js to put it online.');
          } }, 'Save'), h('a', { class: 'btn', href: '#/buy' }, 'See the Buy page'))),
        h('div', { class: 'card' }, h('h2', {}, 'Backup of your added content'), h('div', { class: 'row' },
          h('button', { class: 'btn', onclick: () => download('bronch-content-backup.json', JSON.stringify({ app: 'drshare-bronch-content', content: Content.local() }), 'application/json') }, 'Save backup'),
          field('Restore a backup', h('input', { type: 'file', accept: '.json,application/json', onchange: e => {
            const f = e.target.files[0];
            if (!f) return;
            f.text().then(t => {
              const data = JSON.parse(t);
              if (data.app !== 'drshare-bronch-content') throw new Error('wrong file');
              Content.replace(data.content);
              toast('Content restored.');
            }).catch(() => toast('That file is not a content backup.'));
          } })))),
        Auth.isLocal() ? h('div', { class: 'card' }, h('h3', {}, 'Forgot the admin password of this computer?'), h('button', { class: 'btn', onclick: () => { if (confirm('Remove the admin account on this computer? Your content stays.')) { localStorage.removeItem('drshare-bronch-admin'); Auth.signOut(); location.hash = '#/account'; } } }, 'Remove admin account')) : null);
    }

    show(tab);
  };
})();
