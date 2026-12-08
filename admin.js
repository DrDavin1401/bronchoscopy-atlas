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

  /* ---------- sign in ---------- */
  views.account = main => {
    const host = h('div', { class: 'narrow' });
    main.append(head(L(['Account', 'គណនី', 'Compte'])), host);
    function show() {
      host.textContent = '';
      const u = Auth.user();
      if (u) {
        host.append(h('div', { class: 'card' }, h('h2', {}, u.name), h('p', {}, h('span', { class: 'tag premium' }, u.role === 'admin' ? 'Administrator' : 'Premium member')),
          h('p', {}, 'Premium pictures, clinical cases and the practice exam are open.'),
          h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/patho/quiz' }, 'Premium quizzes'), Auth.isAdmin() ? h('a', { class: 'btn accent', href: '#/admin' }, 'Open admin') : null, h('button', { class: 'btn', onclick: () => { Auth.signOut(); show(); } }, 'Sign out'))));
        return;
      }
      const name = text({ autocomplete: 'username', required: true }), pass = h('input', { type: 'password', autocomplete: 'current-password', required: true });
      const msg = h('p', { class: 'answer', role: 'alert' });
      const form = h('form', { class: 'card form', onsubmit: async e => {
        e.preventDefault();
        msg.textContent = 'Checking…';
        const ok = await Auth.signIn(name.value, pass.value);
        if (ok) { sound.play('good'); show(); } else { msg.textContent = 'Wrong username or password.'; sound.play('bad'); }
      } }, h('h2', {}, 'Sign in'), field('Username', name), field('Password', pass), h('button', { class: 'btn primary', type: 'submit' }, 'Sign in'), msg);
      host.append(form);
      if (Auth.isLocal() && !Auth.hasDeviceAdmin()) {
        const n = text({ autocomplete: 'username' }), p1 = h('input', { type: 'password', autocomplete: 'new-password' }), p2 = h('input', { type: 'password', autocomplete: 'new-password' });
        const m2 = h('p', { class: 'answer', role: 'alert' });
        host.append(h('form', { class: 'card form', onsubmit: async e => {
          e.preventDefault();
          if (p1.value !== p2.value) { m2.textContent = 'The two passwords are not the same.'; return; }
          try { await Auth.setupAdmin(n.value, p1.value); toast('Admin account created on this computer.'); show(); } catch (err) { m2.textContent = err.message; }
        } }, h('h2', {}, 'First time: create your admin account'), h('p', { class: 'muted' }, 'Choose your own username and password. They are saved on this computer only. Write the password down.'),
          field('Admin username', n), field('Password (8 characters or more)', p1), field('Repeat password', p2), h('button', { class: 'btn accent', type: 'submit' }, 'Create admin account'), m2));
      }
      if (!Auth.hasMembers() && !Auth.isLocal()) host.append(h('div', { class: 'card' }, h('p', {}, 'Premium accounts have not been set up on this website yet.')));
      host.append(h('p', { class: 'muted small' }, 'No account is needed for the free lessons, games and quizzes.'));
    }
    show();
  };

  /* ---------- library: what the admin added ---------- */
  function openFile(item) {
    Content.getFile(item.file).then(blob => {
      if (!blob) { toast('This file is not on this device.'); return; }
      window.open(URL.createObjectURL(blob), '_blank');
    });
  }
  function videoBox(item) {
    const url = safeUrl(item.url);
    const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
    if (yt) return h('iframe', { class: 'video', src: 'https://www.youtube-nocookie.com/embed/' + yt[1], title: item.title, allow: 'fullscreen; picture-in-picture', allowfullscreen: true, loading: 'lazy', referrerpolicy: 'strict-origin-when-cross-origin' });
    if (url && /\.(mp4|webm|m4v|mov)(\?|$)/i.test(url)) return h('video', { class: 'video', src: url, controls: true, preload: 'metadata', playsinline: true });
    if (item.file) {
      const v = h('video', { class: 'video', controls: true, playsinline: true });
      Content.getFile(item.file).then(blob => { if (blob) v.src = URL.createObjectURL(blob); });
      return v;
    }
    return url ? h('a', { class: 'btn', href: url, target: '_blank', rel: 'noopener' }, 'Open video') : null;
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
    if (item.type === 'book') {
      if (url) buttons.push(h('a', { class: 'btn primary', href: url, target: '_blank', rel: 'noopener' }, 'Open'));
      if (item.file) buttons.push(h('button', { class: 'btn', onclick: () => openFile(item) }, 'Open file on this device'));
    }
    if (item.type === 'game') {
      if (item.pairs && item.pairs.length > 1) buttons.push(h('button', { class: 'btn primary', onclick: () => matchGame(extra, item) }, 'Play'));
      else if (url) buttons.push(h('a', { class: 'btn primary', href: url, target: '_blank', rel: 'noopener' }, 'Play'));
    }
    return h('div', { class: 'card' }, h('div', { class: 'row between' }, h('h2', {}, item.title), item.premium ? h('span', { class: 'tag premium' }, 'Premium') : null),
      item.desc ? h('p', {}, item.desc) : null, item.type === 'video' ? videoBox(item) : null, h('div', { class: 'row' }, buttons), extra);
  }

  views.library = main => {
    main.append(head(L(['Library', 'បណ្ណាល័យ', 'Bibliothèque']), 'Books, videos and games chosen by your course administrator.'));
    const section = (type, title) => {
      const list = Content.items(type);
      main.append(h('h2', { class: 'section' }, title));
      if (!list.length) { main.append(h('p', { class: 'muted' }, 'Nothing added yet.')); return; }
      main.append(h('div', { class: 'lib-grid' }, list.map(contentCard)));
    };
    section('book', 'Books and documents');
    main.append(h('div', { class: 'card' }, h('h3', {}, 'Suggested reading'), h('p', {}, 'Trosini-Désert V, Buemi A. Bronchoscopie descriptive: thésaurus et atlas. GELF / SPLF, Elsevier Masson. Get it from the publisher or your library; the book is protected by copyright and is not included here.')));
    section('video', 'Videos');
    section('game', 'Games');
    main.append(h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/games' }, 'Built-in anatomy games'), Auth.isAdmin() ? h('a', { class: 'btn accent', href: '#/admin' }, 'Add content') : null));
  };

  /* ---------- admin ---------- */
  const TYPES = [['quiz', 'Quiz question'], ['video', 'Video'], ['book', 'Book or document'], ['game', 'Game']];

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
      const file = h('input', { type: 'file' }), premium = h('input', { type: 'checkbox' });
      premium.checked = !!old.premium;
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
      const linkPart = h('div', { class: 'form' }, field('Link', url), field('Or a file kept on this device only', file), h('p', { class: 'muted small' }, 'To share a file with everyone: put it in a folder named "library" inside the upload folder, and type library/file-name as the link.'));
      const descLabel = h('span', {});
      const sync = () => {
        quizPart.hidden = type.value !== 'quiz';
        gamePart.hidden = type.value !== 'game';
        linkPart.hidden = type.value === 'quiz';
        descLabel.textContent = type.value === 'quiz' ? 'Explanation shown after answering' : 'Short description';
      };
      type.addEventListener('change', sync);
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
          item.file = old.file;
          if (file.files[0]) { try { item.file = await Content.putFile(file.files[0]); item.fileName = file.files[0].name; } catch (err) { msg.textContent = 'This browser could not keep that file.'; return; } }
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
        h('span', {}, h('b', {}, (TYPES.find(t => t[0] === x.type) || [0, x.type])[1] + ': '), x.title, x.premium ? h('em', { class: 'tag premium' }, 'Premium') : null),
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
      host.append(
        h('div', { class: 'card' }, h('h2', {}, '1. Members'), h('p', { class: 'muted' }, 'Give each student their own username and password. Include yourself as Administrator so you can sign in on your phone.'),
          team.length ? team.map(u => h('div', { class: 'entry' }, h('span', {}, u.name + ' · ' + (u.role === 'admin' ? 'Administrator' : 'Premium member')), h('button', { class: 'chip', onclick: () => { Auth.removeMember(u.name); show('publish'); } }, 'Remove'))) : h('p', { class: 'muted' }, 'No members yet.'),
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
            h('button', { class: 'btn primary', onclick: () => { download('published.js', Content.publishedFile({ cards: store.db.edits, reviewed: store.db.reviewed })); toast('published.js saved in your Downloads folder.'); } }, 'Download published.js'))),
        h('div', { class: 'card' }, h('h2', {}, '3. Put them online'), h('ol', {},
          h('li', {}, 'Move both files into the folder "Bronchoscopy Upload" and replace the old ones.'),
          h('li', {}, 'Open your project on Netlify and drag that folder onto "Production deploys".'),
          h('li', {}, 'On your phone, open the app, close it, and open it again.')),
          h('p', { class: 'muted small' }, 'Use long passwords. Anyone who knows a member password can open the premium content. To remove a member, delete them here, make members.js again and upload it.')),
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
