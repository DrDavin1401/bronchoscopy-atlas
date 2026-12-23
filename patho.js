/* Pathology atlas and picture quizzes. Free set for everyone; premium set, cases and exam after sign-in. */
(function () {
  const { h, store, sound, views, shuffle, toast, L, tx } = UI;

  const GROUPS = {
    normal: ['Normal', 'ធម្មតា', 'Normal'], tumour: ['Tumours', 'ដុំសាច់', 'Tumeurs'], infection: ['Infection', 'ការឆ្លងមេរោគ', 'Infections'],
    airway: ['Airway shape', 'រូបរាងផ្លូវដង្ហើម', 'Calibre et forme'], bleeding: ['Bleeding', 'ការហូរឈាម', 'Saignements'], foreign: ['Foreign bodies', 'វត្ថុចម្លែក', 'Corps étrangers'],
    larynx: ['Voice box', 'ប្រអប់សំឡេង', 'Larynx'], inflammatory: ['Inflammation', 'ការរលាក', 'Inflammations'], injury: ['Injury', 'របួស', 'Traumatismes'], postop: ['After treatment', 'ក្រោយការព្យាបាល', 'Après traitement'], other: ['Other', 'ផ្សេងៗ', 'Autres']
  };

  /* the admin's wording changes and hidden items are applied here */
  function prepare(list, premium) {
    const gone = new Set(Content.hidden());
    return list.filter(x => !gone.has(x.id)).map(x => Object.assign({ premium }, x, Content.text('patho:' + x.id)));
  }
  const free = () => prepare(PATHO, false);
  const paid = () => { const d = Auth.premiumData(); return d ? prepare(d.patho, true) : []; };
  const all = () => free().concat(paid());
  const cases = () => { const d = Auth.premiumData(), gone = new Set(Content.hidden()); return d ? d.cases.filter(x => !gone.has(x.id)) : []; };
  window.Patho = { free, paid, all, cases, GROUPS };

  const picture = (item, size, cls) => PathoPaint.element(item.spec, size, cls);
  const draft = () => h('span', { class: 'tag draft' }, 'Simulation · draft for review');
  const reading = item => item.src === 'book' ? 'Further reading: Trosini-Désert & Buemi, Bronchoscopie descriptive: thésaurus et atlas (GELF/SPLF, Elsevier Masson).' : 'General teaching point, awaiting review.';

  function lockCard(text) {
    return h('div', { class: 'card lock' }, h('div', { class: 'lock-mark', 'aria-hidden': 'true' }, '🔒'), h('div', {}, h('h2', {}, 'Premium'), h('p', {}, text),
      h('div', { class: 'row' }, h('a', { class: 'btn accent', href: '#/account' }, 'Sign in'), h('a', { class: 'btn', href: '#/buy' }, 'Get premium'))));
  }

  /* ---------- question runner ---------- */
  /* question: {pic?, image?, prompt, options[], answer, why, source, key} */
  function runner(host, title, questions, opt, leave) {
    opt = opt || {};
    let i = 0, score = 0, timer = null;
    const wrong = [];
    const stop = () => { clearInterval(timer); timer = null; };
    function finish() {
      stop();
      store.addScore(title, score, questions.length);
      const pct = Math.round(score / questions.length * 100);
      sound.play(pct >= 70 ? 'win' : 'lose');
      host.textContent = '';
      const card = h('div', { class: 'card play pop' + (opt.exam ? ' certificate' : '') },
        opt.exam ? h('p', { class: 'kicker' }, 'Dr.Share Chest Atlas') : null,
        h('h2', {}, opt.exam ? 'Practice exam result' : title),
        opt.exam && Auth.user() ? h('p', {}, Auth.user().name) : null,
        h('p', { class: 'answer big' }, `${score} / ${questions.length} (${pct}%)`),
        opt.exam ? h('p', {}, pct >= 70 ? 'Passed the practice mark of 70%.' : 'Below the practice mark of 70%. Review the answers and try again.') : null,
        opt.exam ? h('p', { class: 'muted small' }, new Date().toLocaleDateString() + ' · Practice result only. It is not a qualification and does not certify procedural skill.') : null,
        h('div', { class: 'row noprint' }, h('button', { class: 'btn primary', onclick: () => { host.textContent = ''; leave(); } }, 'Done'),
          opt.exam ? h('button', { class: 'btn', onclick: () => window.print() }, 'Print result') : null));
      host.append(card);
      if (wrong.length) host.append(h('div', { class: 'card play noprint' }, h('h3', {}, 'Review your mistakes'), wrong.map(q => h('div', { class: 'review' }, q.pic ? picture(q.pic, 200, 'pic thumb') : null, h('div', {}, h('b', {}, q.options[q.answer]), h('p', {}, q.why))))));
    }
    function show() {
      stop();
      if (i >= questions.length) { finish(); return; }
      const q = questions[i];
      let done = false;
      const out = h('div', {});
      const bar = h('i', { style: 'width:100%' });
      const next = () => h('button', { class: 'btn primary', onclick: () => { i++; show(); } }, 'Next ›');
      const answer = k => {
        if (done) return;
        done = true; stop();
        const ok = k === q.answer;
        if (ok) score++; else wrong.push(q);
        if (q.key) store.mark(q.key, ok);
        if (opt.exam) { i++; sound.play('tick'); show(); return; }
        choices[q.answer].classList.add('good');
        if (!ok && k >= 0) choices[k].classList.add('bad');
        sound.play(ok ? 'good' : 'bad');
        out.append(h('p', { class: 'answer' }, ok ? 'Correct' : 'Not quite'), h('p', {}, q.why), q.source ? h('p', { class: 'source' }, q.source) : null, next());
      };
      const choices = q.options.map((o, k) => h('button', { class: 'choice', onclick: () => answer(k) }, o));
      host.textContent = '';
      host.append(h('div', { class: 'card play' },
        h('div', { class: 'stats' }, h('span', {}, (i + 1) + ' / ' + questions.length), h('span', { class: 'tag' }, title)),
        opt.seconds ? h('div', { class: 'timebar' }, bar) : null,
        q.pic ? picture(q.pic, 400, 'pic big') : q.image ? h('img', { class: 'q-image', src: q.image, alt: 'Question picture' }) : null,
        h('h2', {}, q.prompt), h('div', { class: 'choices' }, choices), out,
        h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => { stop(); leave(); } }, 'Quit'))));
      window.scrollTo(0, 0);
      if (opt.seconds) {
        const end = Date.now() + opt.seconds * 1000;
        timer = setInterval(() => {
          const left = Math.max(0, end - Date.now()) / (opt.seconds * 1000);
          bar.style.width = left * 100 + '%';
          if (!left) answer(-1);
        }, 200);
      }
    }
    show();
    return stop;
  }

  /* picture question: name what you see */
  function pictureQuestion(item, pool) {
    const others = shuffle(pool.filter(x => x.id !== item.id));
    const near = others.filter(x => x.spec.view === item.spec.view || x.group === item.group).slice(0, 2);
    const rest = others.filter(x => !near.includes(x)).slice(0, 3 - near.length);
    const options = shuffle([item].concat(near, rest));
    return { pic: item, prompt: L(['What do you see?', 'តើអ្នកឃើញអ្វី?', 'Que voyez-vous ?']), options: options.map(x => L(x.name)), answer: options.indexOf(item), why: L(item.clue), source: reading(item), key: 'path:' + item.id };
  }
  function caseQuestion(c) {
    const k = store.db.lang === 'fr' ? 1 : 0;
    const order = shuffle(c.o.map((x, i) => i));
    return { prompt: c.q[k], options: order.map(i => c.o[i][k]), answer: order.indexOf(0), why: c.why[k], source: 'Draft for review.', key: 'case:' + c.id };
  }
  function adminQuestion(x) {
    const order = shuffle(x.options.map((o, i) => i));
    return { image: x.image || null, prompt: x.title, options: order.map(i => x.options[i]), answer: order.indexOf(x.answer || 0), why: x.desc || '', source: 'Added by the course administrator.', key: 'own:' + x.id };
  }
  const box = key => (store.db.items[key] || { box: 0 }).box;
  const seen = key => store.db.items[key];

  views.patho = (main, arg) => {
    const host = h('div', {});
    const tabs = h('div', { class: 'tabs' });
    let stop = null, tab = arg === 'quiz' ? 'quiz' : 'atlas', group = 'all';
    main.append(h('header', { class: 'page-head' }, h('h1', {}, L(['Pathology', 'រោគសញ្ញាក្នុងកែវឆ្លុះ', 'Pathologies'])), h('p', {}, 'Computer-made pictures for learning. They are not patient images. Real bronchoscopy views with a free licence are at the bottom of the picture atlas.')), tabs, host);

    const clear = () => { if (stop) { stop(); stop = null; } host.textContent = ''; };
    const draw = () => {
      tabs.textContent = '';
      tabs.append(...[['atlas', ['Picture atlas', 'រូបភាព', 'Atlas d\'images']], ['quiz', ['Quizzes', 'សំណួរតេស្ត', 'Quiz']]].map(([k, n]) => h('button', { class: 'tab' + (tab === k ? ' on' : ''), onclick: () => { tab = k; draw(); } }, L(n))));
      clear();
      (tab === 'atlas' ? atlas : quizzes)();
    };

    function detail(item) {
      clear();
      host.append(h('article', { class: 'card play' },
        h('div', { class: 'row between' }, h('h2', {}, L(item.name)), item.premium ? h('span', { class: 'tag premium' }, 'Premium') : h('span', { class: 'tag ok' }, 'Free')),
        picture(item, 480, 'pic big'), h('p', {}, L(item.clue)),
        h('p', { class: 'muted small' }, item.name.filter((n, i) => n !== L(item.name)).join(' · ')),
        draft(), h('p', { class: 'source' }, reading(item)),
        h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: draw }, 'Back'))));
      window.scrollTo(0, 0);
    }

    function atlas() {
      const list = all();
      const groups = Object.keys(GROUPS).filter(g => list.some(x => x.group === g));
      const grid = h('div', { class: 'pic-grid' });
      const chips = h('div', { class: 'wrap' });
      const fill = () => {
        grid.textContent = '';
        chips.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.g === group));
        list.filter(x => group === 'all' || x.group === group).forEach(x => grid.append(h('button', { class: 'pic-tile', onclick: () => detail(x) }, picture(x, 220, 'pic'), h('span', {}, L(x.name)), x.premium ? h('em', {}, 'Premium') : null)));
      };
      chips.append(h('button', { class: 'chip', 'data-g': 'all', onclick: () => { group = 'all'; fill(); } }, L(['All', 'ទាំងអស់', 'Tout'])), groups.map(g => h('button', { class: 'chip', 'data-g': g, onclick: () => { group = g; fill(); } }, L(GROUPS[g]))));
      const narrowing = window.figureCard ? window.figureCard('narrowing-types.png', 'Sheet of eight patterns of airway narrowing, each with a line drawing and a picture', 'Airway narrowing patterns', 'Eight patterns of airway narrowing, each with a line drawing and a picture. Unlike the computer-made pictures below, this sheet has real images. No patient name or details are shown.') : null;
      /* real bronchoscopy views with a free licence (realpics.js); the button opens the matching computer-made picture */
      const real = window.RealPics ? window.RealPics.section('sc', p => { const it = free().find(x => x.id === p.sim.patho); if (it) detail(it); }) : null;
      host.append(narrowing, chips, grid, real, Auth.premium() ? null : lockCard('More pictures (tumours, infections, rare airway diseases, after-treatment views), clinical cases and a timed practice exam.'));
      fill();
    }

    function quizzes() {
      const back = () => draw();
      const start = (title, qs, opt) => {
        if (!qs.length) { toast('No questions here yet.'); return; }
        clear();
        stop = runner(host, title, qs, opt, back);
      };
      const tile = (title, text, go, premium) => h('button', { class: 'tile' + (premium && !Auth.premium() ? ' locked' : ''), onclick: premium && !Auth.premium() ? () => { location.hash = '#/account'; } : go },
        h('em', { class: premium ? 'badge premium' : 'badge' }, premium ? (Auth.premium() ? 'Premium' : '🔒 Premium') : 'Free'), h('b', {}, title), h('span', {}, text));
      const pictures = (list, n) => shuffle(list).sort((a, b) => box('path:' + a.id) - box('path:' + b.id)).slice(0, n).map(x => pictureQuestion(x, list));
      const own = Content.items('quiz').filter(x => x.options && x.options.length > 1);
      host.append(h('div', { class: 'tiles' },
        tile('What do you see?', '10 pictures from the free set', () => start('What do you see?', shuffle(pictures(free(), 10)))),
        tile('All free pictures', free().length + ' questions', () => start('All free pictures', shuffle(pictures(free(), 99)))),
        tile('Anatomy questions', 'Clinical anatomy, clock face and labels', () => { location.hash = '#/quiz'; }),
        own.length ? tile('Course questions', own.length + ' added by the administrator', () => start('Course questions', shuffle(own).map(adminQuestion))) : null,
        tile('All pathologies', 'Free and premium pictures, weakest first', () => start('All pathologies', shuffle(pictures(all(), 20))), true),
        tile('Clinical cases', 'What would you do next?', () => start('Clinical cases', shuffle(cases()).slice(0, 10).map(caseQuestion)), true),
        tile('Timed practice exam', '20 questions, 45 seconds each, result at the end', () => start('Practice exam', shuffle(pictures(all(), 12).concat(shuffle(cases()).slice(0, 8).map(caseQuestion))), { exam: true, seconds: 45 }), true),
        tile('My mistakes', 'Repeat what you got wrong', () => {
          const miss = all().filter(x => seen('path:' + x.id) && box('path:' + x.id) < 2).map(x => pictureQuestion(x, all())).concat(cases().filter(c => seen('case:' + c.id) && box('case:' + c.id) < 2).map(caseQuestion));
          start('My mistakes', shuffle(miss));
        }, true)));
      if (!Auth.premium()) host.append(lockCard('Sign in with the username and password from your teacher.'));
      else if (!paid().length) host.append(h('div', { class: 'card' }, h('p', {}, 'No premium pictures are available in this copy of the app yet.')));
    }

    draw();
    return () => { if (stop) stop(); };
  };
})();
