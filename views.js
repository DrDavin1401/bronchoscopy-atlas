/* Home, scope, atlas, inspection, CT, lymph nodes, variants, help. */
(function () {
  const { h, s, store, t, L, sound, tree, views, card, branch, label, short, segments, shuffle, pick, toast, navIcon } = UI;
  const { Model, Scope, pointOn, RAD } = Airway;
  const { sub, dot, len, norm, add, mul } = Airway.V;

  /* ---------- facts calculated from the 3D geometry ---------- */
  let model = null, clockList = null;
  const normal = () => model || (model = new Model('normal'));
  const hourOf = ang => { const x = Math.round(ang / (Math.PI / 6)); return ((x % 12) + 12) % 12 || 12; };
  function clockFacts() {
    if (clockList) return clockList;
    const m = normal(), sc = new Scope(m);
    clockList = [];
    ['trachea', 'rmb', 'rul', 'bi', 'rml', 'rll', 'rbasal', 'lmb', 'lul', 'lud', 'ling', 'lll', 'lbasal'].forEach(from => {
      sc.goTo(from, 1);
      const cam = sc.camera(sc.total() - sc.D);
      (m.kids[from] || []).forEach(to => {
        const b = m.byId[to], d = norm(sub(pointOn(b, Math.min(0.9, b.length)), cam.pos));
        const x = dot(d, cam.right), y = dot(d, cam.up);
        clockList.push({ from, to, off: Math.hypot(x, y), angle: Math.atan2(x, y), hour: hourOf(Math.atan2(x, y)) });
      });
    });
    return clockList;
  }
  function routeText(id) {
    const m = normal(), b = m.byId[id];
    if (!b) return null;
    const sc = new Scope(m);
    const path = sc.chain(id).filter(x => x !== 'mouth').map(short);
    if (!b.parent) return { path, step: 'The starting point of the ' + (id === 'nose' ? 'nasal' : 'oral') + ' route.' };
    if ((m.kids[b.parent] || []).length < 2) return { path, step: 'Keep the lumen in the centre and advance from the ' + short(b.parent).toLowerCase() + '.' };
    sc.goTo(b.parent, 1);
    const st = sc.steer(id);
    const roll = Math.round(st.roll / RAD / 15) * 15, flex = Math.round(st.flex / RAD / 10) * 10;
    const fact = clockFacts().find(c => c.to === id);
    const where = !fact || fact.off < 0.3 ? 'The opening is almost straight ahead.' : 'The opening is at about ' + fact.hour + ' o\'clock (behind the head, scope not rotated).';
    const turn = Math.abs(roll) < 15 ? 'No rotation needed' : 'Rotate the scope about ' + Math.abs(roll) + '° ' + (roll > 0 ? 'clockwise' : 'anticlockwise');
    const bend = Math.abs(flex) < 15 ? 'keep the tip nearly straight' : 'flex ' + (flex > 0 ? 'up (lever down)' : 'down (lever up)') + ' about ' + Math.abs(flex) + '°';
    return { path, step: where + ' From the ' + card(b.parent).name.toLowerCase() + ': ' + turn.charAt(0).toLowerCase() + turn.slice(1) + ', ' + bend + ', then advance.' };
  }
  window.Facts = { normal, clockFacts, routeText, hourOf };

  const mastered = () => segments().filter(b => (store.db.items['seg:' + b.id] || {}).box >= 3).length;
  const head = (title, sub2) => h('header', { class: 'page-head' }, h('h1', {}, title), sub2 ? h('p', {}, sub2) : null);
  /* rotate and flex the scope toward a point; part < 1 keeps some of the lumen in view */
  function lookAt(scope, point, part) {
    scope.roll = 0; scope.flex = 0;
    const cam = scope.camera(), d = norm(sub(point, cam.pos));
    scope.roll = Math.atan2(dot(d, cam.right), dot(d, cam.up));
    scope.flex = Math.min(1.25, Math.acos(Math.max(-1, Math.min(1, dot(d, cam.f))))) * part;
  }

  function clockDial(onPick) {
    const dial = h('div', { class: 'dial' }, h('span', { class: 'dial-mid' }));
    for (let i = 1; i <= 12; i++) {
      const a = i * Math.PI / 6;
      const b = h('button', { style: `left:${50 + 40 * Math.sin(a)}%;top:${50 - 40 * Math.cos(a)}%`, 'data-hour': i, 'aria-label': i + ' o\'clock', onclick: () => onPick(i, b, dial) }, i);
      dial.appendChild(b);
    }
    return dial;
  }
  const hourGap = (a, b) => Math.min((a - b + 12) % 12, (b - a + 12) % 12);
  function clockQuestion(seed, facing) {
    const list = clockFacts().filter(c => c.off >= 0.45);
    const c = seed === undefined ? pick(list) : list[seed % list.length];
    const hour = facing ? ((c.hour + 6) % 12 || 12) : c.hour;
    const text = `You are in the ${card(c.from).name.toLowerCase()}, ${facing ? 'FACING the patient' : 'behind the head'}, scope not rotated. Where is ${short(c.to)}?`;
    return { text, hour, from: c.from, to: c.to };
  }
  Object.assign(window.Facts, { clockDial, clockQuestion, hourGap });

  /* ---------- home ---------- */
  views.home = main => {
    const done = mastered(), C = 2 * Math.PI * 42, NSEG = segments().length;
    const ring = s('svg', { viewBox: '0 0 100 100', class: 'ring' },
      s('circle', { cx: 50, cy: 50, r: 42, class: 'bg' }),
      s('circle', { cx: 50, cy: 50, r: 42, class: 'fg', 'stroke-dasharray': `${C * Math.min(1, done / NSEG)} ${C}`, transform: 'rotate(-90 50 50)' }),
      s('text', { x: 50, y: 56, 'text-anchor': 'middle' }, done + '/' + NSEG));
    const today = new Date().toISOString().slice(0, 10);
    const q = clockQuestion(Math.floor(Date.now() / 86400000) * 7);
    const answer = h('p', { class: 'answer' });
    const dial = clockDial((hr, btn, d) => {
      if (d.dataset.done) return;
      d.dataset.done = 1;
      const ok = hourGap(hr, q.hour) <= 1;
      btn.classList.add(ok ? 'good' : 'bad');
      d.querySelector(`[data-hour="${q.hour}"]`).classList.add('good');
      answer.textContent = (ok ? t('correct') : t('wrong')) + '. ' + short(q.to) + ' is at about ' + q.hour + ' o\'clock.';
      sound.play(ok ? 'good' : 'bad');
      if (branch(q.to) && branch(q.to).seg) store.mark('seg:' + q.to, ok);
      store.db.daily = today; store.save();
    });
    const link = (name, text) => h('a', { class: 'tile', href: '#/' + name }, navIcon(name), h('b', {}, t(name)), h('span', {}, text));
    /* the host's photo on Home: tap it to see it big (same viewer as the picture library) */
    const hostPhoto = (src, alt) => h('button', { type: 'button', 'aria-label': alt, onclick: () => (window.zoomPicture ? window.zoomPicture(src, alt) : window.open(src, '_blank', 'noopener')) }, h('img', { src, alt, width: 720, height: 720, onerror: e => { const b = e.target.closest('button'); if (b) b.remove(); } }));
    const scene = PatientScene.stage('insert');
    let turn = 0;
    const scenes = ['insert', 'consent', 'monitor', 'spray', 'cough', 'recover'];
    const rotate = setInterval(() => { turn = (turn + 1) % scenes.length; scene.set(scenes[turn]); }, 6000);
    main.append(
      h('section', { class: 'hero' },
        h('div', {}, h('p', { class: 'kicker' }, 'Dr.Share'), h('h1', {}, 'Chest Atlas'), h('p', {}, 'Know the airway before you enter it.'),
          h('div', { class: 'host-line' }, h('p', { class: 'muted' }, 'Host: Dr. KHOEURN Davin, Pulmonologist')),
          h('div', { class: 'host-photos' }, hostPhoto('host-davin.webp', 'Photo of Dr. KHOEURN Davin')),
          h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/map' }, t('map')), h('a', { class: 'btn accent', href: '#/sim' }, t('openScope')), h('a', { class: 'btn accent', href: '#/games' }, t('games')))),
        h('div', { class: 'ring-box' }, ring, h('span', {}, t('mastered')))),
      h('section', { class: 'card promo' }, h('div', { class: 'promo-stage' }, scene.el),
        h('div', {}, h('h2', {}, 'Explain it to your patient'), h('p', {}, 'Words and audio in three languages'), h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/patient' }, 'Open the patient guide'), h('a', { class: 'btn', href: '#/patho/quiz' }, 'Pathology quizzes')))),
      store.db.last ? h('a', { class: 'strip', href: '#/atlas/' + store.db.last }, h('b', {}, t('continue')), h('span', {}, label(store.db.last))) : null,
      h('section', { class: 'card daily' }, h('div', {}, h('h2', {}, t('daily')), h('p', {}, q.text), answer), dial),
      h('div', { class: 'tiles' },
        link('explore', 'Turn, take apart and quiz the chest in 3D'), link('patho', 'Pictures, quizzes and cases'),link('patient', 'Words and audio in three languages'), link('live', 'Show a real scope picture beside the map'), link('library', 'Books, videos and games'), link('install', 'On phone, tablet and computer'),
        link('orient', 'Compass, D-shape and what to do when lost'), link('sim', 'Drive from the mouth to every segment'), link('airmap', 'Route to a nodule: 3D tree, CT and scope together'),link('games', 'Rescue, speed naming, clock reflex'), link('atlas', 'Route, view and relations'),
        link('inspect', 'Never miss a segment'), link('nodes', 'IASLC stations and EBUS reach'), link('ct', 'Follow the bronchus to the lesion'),
        link('chestct', 'Turn a chest, slide a CT slice'), link('chestx', 'Turn a chest, see its X-ray'), link('lungus', 'Tap a probe spot, read the ultrasound'), link('scope3d', 'Turn the video, EBUS and rigid bronchoscopes'),
        link('scan3d', 'Your own CT, X-ray or ultrasound in 3D'), link('lessons', 'Read chest X-ray and CT step by step'), link('variants', 'Variants and abnormal airways'), link('quiz', 'Test and review weak spots'), link('report', 'Structured airway report')));
    return () => { clearInterval(rotate); scene.stop(); };
  };

  /* ---------- scope ---------- */
  const PLACES = [['mouth', 0.05, 'Mouth'], ['nose', 0.05, 'Nose'], ['pharynx', 0.45, 'Above the larynx'], ['trachea', 0.05, 'Below the cords'], ['trachea', 0.86, 'Main carina'], ['rmb', 0.35, 'Right main bronchus'], ['bi', 0.4, 'Bronchus intermedius'], ['rll', 0.3, 'Right lower lobe'], ['lmb', 0.3, 'Left main bronchus'], ['lmb', 0.82, 'Second left carina'], ['lll', 0.3, 'Left lower lobe']];
  const TOUR = ['pharynx', 'larynx', 'trachea', 'rmb', 'rul', 'rb1', 'rb2', 'rb3', 'bi', 'rml', 'rb4', 'rb5', 'rb6', 'rll', 'rb7', 'rb8', 'rb9', 'rb10', 'lmb', 'lul', 'lb12', 'lb3', 'lb4', 'lb5', 'lb6', 'lb7', 'lb8', 'lb9', 'lb10'];
  const segSelect = (value, onchange) => {
    const el = h('select', { 'aria-label': 'Segment', onchange }, h('option', { value: '' }, 'Choose…'), segments().map(b => h('option', { value: b.id }, b.code + ' · ' + card(b.id).name)));
    el.value = value || '';
    return el;
  };

  views.sim = (main, arg) => {
    let sim = null, mode = 'free', goal = null;
    if (arg && arg.startsWith('target-') && branch(arg.slice(7))) { mode = 'target'; goal = arg.slice(7); }
    else if (arg === 'tour' || arg === 'lost' || arg === 'target' || arg === 'perform') mode = arg;
    const startId = arg && branch(arg) ? arg : null;
    const tabs = h('div', { class: 'tabs sim-tabs' });
    const host = h('div', {});
    main.append(tabs, host);
    const MODES = ['free', 'tour', 'target', 'lost', 'perform'];

    function run(next, keepGoal) {
      mode = next;
      if (!keepGoal) goal = null;
      tabs.textContent = '';
      tabs.append(...MODES.map(m => h('button', { class: 'tab' + (m === mode ? ' on' : ''), onclick: () => run(m) }, t(m))));
      if (sim) sim.close();
      host.textContent = '';
      ({ free, tour, target, lost, perform })[mode]();
    }

    /* a guided case from the checks before the procedure to a score (perform.js) */
    function perform() { sim = Perform.open(host); }

    function free() {
      sim = Sim.open(host, { start: startId ? { b: startId, f: 0.3 } : { b: 'trachea', f: 0.1 } });
      const start = h('select', { 'aria-label': t('startAt') }, h('option', { value: '' }, t('startAt') + '…'), PLACES.map((p, i) => h('option', { value: i }, p[2])));
      start.addEventListener('change', () => { const p = PLACES[start.value]; if (p) sim.setStart(p[0], p[1]); start.value = ''; start.blur(); });
      const way = segSelect('', () => { if (way.value) { sim.autoTo(way.value, () => sim.flash(label(way.value), 2500)); way.blur(); } });
      way.options[0].textContent = t('goTo') + '…';
      sim.panel.append(h('div', { class: 'row' }, start, way),
        h('p', { class: 'muted small' }, 'Keys: ↑ ↓ advance and withdraw, ← → rotate, A tip up, Z tip down. Or drag the picture.'));
    }

    function tour() {
      let i = 0;
      sim = Sim.open(host, { start: { b: 'pharynx', f: 0.2 }, info: false });
      const title = h('h2'), text = h('p'), more = h('p', { class: 'muted' }), count = h('span', { class: 'muted' });
      const show = () => {
        const id = TOUR[i], c = card(id), r = routeText(id);
        count.textContent = (i + 1) + ' / ' + TOUR.length;
        title.textContent = (branch(id).code ? branch(id).code + ' · ' : '') + c.name;
        text.textContent = c.look;
        more.textContent = (r ? r.step + ' ' : '') + (c.outside ? t('outside') + ': ' + c.outside : '');
        sim.autoTo(id);
      };
      sim.panel.append(h('div', { class: 'card' }, count, title, text, more,
        h('div', { class: 'row' },
          h('button', { class: 'btn', onclick: () => { i = Math.max(0, i - 1); show(); } }, '‹'),
          h('button', { class: 'btn primary', onclick: () => { i = (i + 1) % TOUR.length; show(); } }, t('next') + ' ›'))));
      sim.ready.then(show);
    }

    function target() {
      const id = goal || pick(segments()).id;
      let started = null, over = false;
      sim = Sim.open(host, { start: { b: 'trachea', f: 0.45 }, info: false, onTick: api => {
        if (over) return;
        if (started === null) started = api.state.time;
        const secs = api.state.time - started;
        stat.textContent = `${t('time')} ${secs.toFixed(0)} s · ${t('contacts')} ${api.state.contacts}`;
        if (api.scope.current() === id) {
          over = true; sound.play('win'); store.mark('seg:' + id, api.state.contacts < 3);
          result.textContent = `Reached ${short(id)} in ${secs.toFixed(0)} seconds with ${api.state.contacts} wall contact(s).`;
          api.flash('Reached ' + short(id) + '!', 3000);
        }
      } });
      const stat = h('p', { class: 'muted' }), result = h('p', { class: 'answer' });
      sim.panel.append(h('div', { class: 'card' }, h('h2', {}, 'Go to ' + label(id)), stat, result,
        h('div', { class: 'row' },
          h('button', { class: 'btn', onclick: () => { over = true; sim.autoTo(id, null, 1); result.textContent = 'Watch the route. This round is not scored.'; } }, t('goTo')),
          h('button', { class: 'btn primary', onclick: () => run('target') }, t('next') + ' ›'))));
    }

    function lost() {
      const spots = ['trachea', 'rmb', 'rul', 'bi', 'rml', 'rll', 'rbasal', 'lmb', 'lul', 'lud', 'ling', 'lll', 'lbasal', 'larynx'];
      const id = pick(spots);
      sim = Sim.open(host, { start: { b: id, f: 0.55 }, hideNames: true, labels: false, compass: false, lockAids: true, info: false, mapLabels: false });
      sim.ready.then(api => { api.scope.roll = pick([-90, -45, 0, 45, 90, 180]) * RAD; api.map.el.style.visibility = 'hidden'; });
      const options = shuffle([id].concat(shuffle(spots.filter(x => x !== id)).slice(0, 3)));
      const result = h('p', { class: 'answer' });
      let answered = false;
      sim.panel.append(h('div', { class: 'card' }, h('h2', {}, t('lost')), h('p', {}, 'You may move and rotate the scope before answering.'),
        h('div', { class: 'choices' }, options.map(o => h('button', { class: 'choice', onclick: e => {
          if (answered) return;
          answered = true;
          const ok = o === id;
          e.currentTarget.classList.add(ok ? 'good' : 'bad');
          result.textContent = (ok ? t('correct') : t('wrong')) + '. This was the ' + card(id).name.toLowerCase() + '.';
          sound.play(ok ? 'good' : 'bad');
          sim.map.el.style.visibility = '';
        } }, label(o)))), result,
        h('button', { class: 'btn primary', onclick: () => run('lost') }, t('next') + ' ›')));
    }

    run(mode, true);
    return () => { if (sim) sim.close(); };
  };

  /* ---------- atlas ---------- */
  const GROUPS = [['upper', ['nose', 'naso', 'mouth', 'pharynx', 'larynx']], ['central', ['trachea', 'rmb', 'bi', 'lmb']], ['RUL', ['rul', 'rb1', 'rb2', 'rb3']], ['RML', ['rml', 'rb4', 'rb5']], ['RLL', ['rll', 'rb6', 'rb7', 'rbasal', 'rb8', 'rb9', 'rb10']], ['LUL', ['lul', 'lud', 'lb12', 'lb3']], ['LING', ['ling', 'lb4', 'lb5']], ['LLL', ['lll', 'lb6', 'lbasal', 'lb7', 'lb8', 'lb9', 'lb10']]];
  window.Facts.GROUPS = GROUPS;

  /* a picture card with a title and a caption; a tap opens the full-size viewer. Also used by the Pathology page. */
  window.figureCard = (src, alt, title, text) => h('article', { class: 'card figure-card' },
    h('div', { class: 'row between' }, h('h3', {}, title), h('span', { class: 'tag draft' }, t('draft'))),
    h('button', { type: 'button', class: 'figure-pic', 'aria-label': alt, onclick: () => (window.zoomPicture ? window.zoomPicture(src, alt) : window.open(src, '_blank', 'noopener')) },
      h('img', { src, alt, loading: 'lazy', onerror: e => { const c = e.target.closest('.figure-card'); if (c) c.remove(); } })),
    h('p', { class: 'muted small' }, text),
    h('p', { class: 'muted small' }, 'Tap the picture to see it at full size.'));

  views.atlas = (main, arg) => {
    const m = normal();
    const id = arg && branch(arg) ? arg : null;
    const diagram = tree(m, { onPick: x => { location.hash = '#/atlas/' + x; } });
    if (id) diagram.flag(id, 'sel');
    const list = h('div', { class: 'seg-list' }, GROUPS.map(([lobe, ids]) => h('div', {},
      h('h3', {}, h('i', { style: 'background:' + AIRWAY.LOBES[lobe].color }), AIRWAY.LOBES[lobe].name),
      h('div', { class: 'wrap' }, ids.map(x => h('a', { class: 'chip' + (x === id ? ' on' : ''), href: '#/atlas/' + x }, short(x)))))));
    let detail;
    if (id) {
      store.db.last = id; store.save();
      const c = card(id), r = routeText(id), rv = store.db.reviewed[id] || (window.PUBLISHED && PUBLISHED.reviewed && PUBLISHED.reviewed[id]);
      const field = (name, text) => text ? [h('h3', {}, name), h('p', {}, text)] : null;
      detail = h('article', { class: 'card detail' },
        h('div', { class: 'row between' }, h('h2', {}, label(id)), h('span', { class: 'tag ' + (rv ? 'ok' : 'draft') }, rv ? `${t('reviewed')}: ${rv.by}, ${rv.date}` : t('draft'))),
        c.km ? h('p', { class: 'km', lang: 'km' }, c.km) : null,
        h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/sim/' + id }, t('openScope')), branch(id).seg ? h('a', { class: 'btn accent', href: '#/sim/target-' + id }, 'Drive there yourself') : null),
        h('h3', {}, t('route')), h('p', { class: 'path' }, r.path.join(' › ')), h('p', {}, r.step),
        field(t('look'), c.look), field(t('outside'), c.outside), field(t('ctpos'), c.ct), field(t('problems'), c.problems), field(t('variants'), c.variants),
        c.nodes ? [h('h3', {}, t('nodes')), h('p', {}, h('a', { href: '#/nodes' }, c.nodes))] : null,
        h('p', { class: 'source' }, c.source, ' ', Auth.isAdmin() ? h('a', { href: '#/edit/' + id }, t('edit')) : null));
    } else {
      detail = h('article', { class: 'card detail' }, h('h2', {}, 'Pick a branch'), h('p', {}, 'Tap the tree or a code. Dashed lines point backward (posterior). The diagram is a front view, so the patient\'s right is on your left.'));
    }
    const segmentMap = window.figureCard('segment-map.png', 'Colour-coded drawing of the segmental bronchi of both lungs, labelled RB1 to RB10 on the right and LB1+2 to LB10 on the left', 'Segment map', 'Colour-coded segmental bronchi, right (RB1 to RB10) and left (LB1+2 to LB10). This hand-painted picture shows the left LB7+8 as one (it is labelled LB8); the diagram above and the 3D tree split it into LB7 and LB8 like Gray\'s Basic Anatomy.');
    main.append(head(t('atlas')), h('div', { class: 'split' }, h('div', {}, h('div', { class: 'card' }, diagram.el), window.Tree3D ? window.Tree3D.card(m) : null, segmentMap, list), detail));
    /* a real 3D virtual bronchoscopy, a scope photo and links to real videos, all with a free licence (realpics.js) */
    if (window.RealPics) main.append(window.RealPics.section('at'));
    if (id && window.innerWidth < 900) setTimeout(() => detail.scrollIntoView({ block: 'start' }), 0);
  };

  /* ---------- systematic inspection ---------- */
  views.inspect = main => {
    let sim = null, side = 'none';
    const body = h('div', {});
    main.append(head(t('inspect'), 'Same order every time. Look at the side without the suspected lesion first.'), body);
    const RIGHT = ['rb1', 'rb2', 'rb3', 'rb4', 'rb5', 'rb6', 'rb7', 'rb8', 'rb9', 'rb10'];
    const LEFT = ['lb12', 'lb3', 'lb4', 'lb5', 'lb6', 'lb7', 'lb8', 'lb9', 'lb10'];
    const order = () => side === 'right' ? [['Left side', LEFT], ['Right side (suspected)', RIGHT]] : side === 'left' ? [['Right side', RIGHT], ['Left side (suspected)', LEFT]] : [['Right side', RIGHT], ['Left side', LEFT]];

    function list() {
      if (sim) { sim.close(); sim = null; }
      body.textContent = '';
      const select = h('select', { onchange: e => { side = e.target.value; list(); } }, h('option', { value: 'none' }, 'No known lesion'), h('option', { value: 'right' }, 'Suspected on the right'), h('option', { value: 'left' }, 'Suspected on the left'));
      select.value = side;
      const item = text => h('li', {}, h('label', {}, h('input', { type: 'checkbox' }), h('span', {}, text)));
      body.append(
        h('div', { class: 'row noprint' }, select,
          h('button', { class: 'btn primary', onclick: drive }, 'Start inspection drive'),
          h('button', { class: 'btn', onclick: () => window.print() }, 'Print checklist')),
        h('div', { class: 'card checklist' },
          h('h2', {}, 'Bronchoscopy inspection checklist'),
          h('ol', {}, LEARN.inspection.map(x => item(x.text))),
          order().map(([title, ids]) => [h('h3', {}, title), h('ul', {}, ids.map(x => item(label(x))))]),
          h('p', { class: 'source' }, t('disclaimer'))));
    }

    function drive() {
      body.textContent = '';
      const seen = new Set();
      let finished = false;
      const NSEG = segments().length;
      const count = h('h2', {}, '0 / ' + NSEG + ' segments seen'), clock = h('p', { class: 'muted' });
      const chips = {};
      const board = h('div', {}, order().map(([title, ids]) => [h('h3', {}, title), h('div', { class: 'wrap' }, ids.map(x => (chips[x] = h('span', { class: 'chip' }, short(x)))))]));
      const marks = {};
      const steps = h('div', { class: 'wrap' }, [['larynx', 'Cords'], ['trachea', 'Trachea'], ['carina', 'Carina']].map(([k, n]) => (marks[k] = h('span', { class: 'chip' }, n))));
      const note = key => { if (marks[key] && !seen.has(key)) { seen.add(key); marks[key].classList.add('on'); } };
      sim = Sim.open(body, { start: { b: 'pharynx', f: 0.25 }, info: false,
        onSeen: (id, api) => {
          if (finished) return;
          if (id === 'larynx' || id === 'trachea') note(id);
          if (id === 'trachea' && api.scope.here().f > 0.72) note('carina');
          if (chips[id] && !seen.has(id)) {
            seen.add(id); chips[id].classList.add('on'); api.map.flag(id, 'seen'); sound.play('tick');
            count.textContent = Object.keys(chips).filter(x => seen.has(x)).length + ' / ' + NSEG + ' segments seen';
          }
        },
        onTick: api => { if (!finished) clock.textContent = `${t('time')} ${Math.floor(api.state.time / 60)}:${String(Math.floor(api.state.time % 60)).padStart(2, '0')} · ${t('contacts')} ${api.state.contacts}`; } });
      const result = h('div', {});
      sim.panel.append(h('div', { class: 'card' }, count, clock, steps, board,
        h('div', { class: 'row' }, h('button', { class: 'btn accent', onclick: () => {
          finished = true;
          const missed = Object.keys(chips).filter(x => !seen.has(x));
          const stepsMissed = Object.keys(marks).filter(x => !seen.has(x)).map(x => marks[x].textContent);
          Object.keys(chips).forEach(x => { if (!seen.has(x)) chips[x].classList.add('miss'); });
          store.addScore('Inspection', 18 - missed.length, 18);
          result.textContent = '';
          result.append(h('p', { class: 'answer' }, missed.length || stepsMissed.length ? 'Missed: ' + stepsMissed.concat(missed.map(short)).join(', ') : 'Complete inspection. Every segment was seen.'));
          sound.play(missed.length ? 'bad' : 'win');
        } }, 'Finish'), h('button', { class: 'btn', onclick: list }, 'Back to checklist')), result));
    }
    list();
    return () => { if (sim) sim.close(); };
  };

  /* ---------- CT to bronchoscope ---------- */
  function ctView(m, plane, lesion) {
    const svg = s('svg', { viewBox: '0 0 124 126', class: 'ctsvg' });
    const X = p => 60 + p[0] * 8.4;
    const Y = plane === 'coronal' ? p => 40 - p[1] * 8.4 : p => 66 - p[2] * 10;
    if (plane === 'coronal') svg.append(s('path', { class: 'lung', d: 'M50 4 C20 8 2 60 6 118 C24 124 40 118 52 108 C56 80 56 30 50 4 Z M70 4 C100 8 122 60 118 118 C100 124 84 120 72 112 C66 90 70 30 70 4 Z' }));
    else svg.append(s('ellipse', { class: 'body', cx: 62, cy: 66, rx: 60, ry: 46 }), s('ellipse', { class: 'lung', cx: 30, cy: 66, rx: 24, ry: 35 }), s('ellipse', { class: 'lung', cx: 94, cy: 66, rx: 24, ry: 35 }), s('circle', { class: 'spine', cx: 62, cy: 101, r: 8 }), s('ellipse', { class: 'heart', cx: 68, cy: 42, rx: 15, ry: 11 }));
    m.branches.filter(b => b.map && b.lobe !== 'upper').forEach(b => {
      const a = b.pts[0], z = b.pts[b.pts.length - 1];
      const near = plane === 'coronal' || Math.abs((a[1] + z[1]) / 2 - lesion[1]) < 1.4;
      const pts = b.pts.filter(p => p[1] < 5).concat();
      if (pts.length < 2) pts.unshift([a[0], 5, a[2]]);
      svg.append(s('polyline', { class: 'air', points: pts.map(p => X(p) + ',' + Y(p)).join(' '), 'stroke-width': Math.max(1.2, b.r[0] * 6), opacity: near ? 1 : 0.18 }));
    });
    svg.append(s('circle', { class: 'lesion', cx: X(lesion), cy: Y(lesion), r: 7 }));
    svg.append(s('text', { x: 3, y: 10, class: 'side' }, 'R'), s('text', { x: 116, y: 10, class: 'side' }, 'L'), s('text', { x: 62, y: 124, class: 'side', 'text-anchor': 'middle' }, plane === 'coronal' ? 'Coronal (front)' : 'Axial (seen from the feet)'));
    return svg;
  }

  views.ct = main => {
    const m = normal();
    const body = h('div', {});
    main.append(head(t('ct'), 'Find the bronchus that leads to the lesion, then drive there.'), body);

    function round() {
      body.textContent = '';
      const mine = store.db.ct.length && Math.random() < 0.4 ? pick(store.db.ct) : null;
      const id = mine ? mine.seg : pick(segments()).id;
      const b = m.byId[id], end = b.pts[b.pts.length - 1];
      const lesion = add(end, mul(norm(sub(end, b.pts[0])), 0.7));
      const result = h('div', {});
      let answered = false;
      body.append(
        mine ? h('div', { class: 'card ct-own' }, h('img', { src: mine.img, alt: 'Your CT image' })) : h('div', { class: 'ct-pair' }, h('div', { class: 'card' }, ctView(m, 'coronal', lesion)), h('div', { class: 'card' }, ctView(m, 'axial', lesion))),
        h('div', { class: 'card' }, h('h2', {}, 'Which segmental bronchus leads to the lesion?'),
          h('div', { class: 'wrap' }, segments().map(x => h('button', { class: 'chip', onclick: e => {
            if (answered) return;
            answered = true;
            const ok = x.id === id;
            e.currentTarget.classList.add(ok ? 'good' : 'miss');
            sound.play(ok ? 'good' : 'bad');
            store.mark('seg:' + id, ok);
            result.append(h('p', { class: 'answer' }, (ok ? t('correct') : t('wrong')) + ': ' + label(id) + '. ' + card(id).ct),
              h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/sim/target-' + id }, 'Drive there'), h('button', { class: 'btn', onclick: round }, t('next') + ' ›')));
          } }, x.code))), result));
      body.append(
        h('div', { class: 'card' }, h('h3', {}, 'The CT bronchus sign'), h('p', {}, 'A bronchus that leads into or runs through a lesion. When it is present, a bronchoscopic route to the lesion is more likely. These diagrams are simplified drawings, not real CT scans.'), h('p', { class: 'source' }, 'Standard teaching, needs your source.')),
        uploader());
    }

    function uploader() {
      const file = h('input', { type: 'file', accept: 'image/*' });
      const seg = segSelect('');
      const add2 = h('button', { class: 'btn', onclick: () => {
        const f = file.files[0];
        if (!f || !seg.value) { toast('Choose an image and its segment first.'); return; }
        const img = new Image(), url = URL.createObjectURL(f);
        img.onload = () => {
          const k = Math.min(1, 900 / Math.max(img.width, img.height));
          const c = h('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) });
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          store.db.ct.push({ img: c.toDataURL('image/jpeg', 0.82), seg: seg.value });
          if (!store.save()) { store.db.ct.pop(); toast('This browser has no room for more images.'); return; }
          toast('Image added on this device only.');
          round();
        };
        img.src = url;
      } }, 'Add');
      return h('div', { class: 'card' }, h('h3', {}, 'Use your own CT images (' + store.db.ct.length + ')'),
        h('p', {}, 'Remove names, numbers and dates from the picture BEFORE adding it. Use only images you have permission to use. They stay in this browser.'),
        h('div', { class: 'row' }, file, seg, add2, store.db.ct.length ? h('button', { class: 'btn', onclick: () => { if (confirm('Remove all your added images?')) { store.db.ct = []; store.save(); round(); } } }, 'Remove all') : null));
    }
    round();
  };

  /* ---------- lymph node stations ---------- */
  views.nodes = main => {
    let sim = null, quizOn = false, asked = null;
    const m = normal();
    const diagram = tree(m, { labels: false, upper: false });
    const detail = h('div', { class: 'card detail' });
    const viewer = h('div', {});
    const dots = {};
    const closeSim = () => { if (sim) { sim.close(); sim = null; } };
    LEARN.stations.forEach(st => {
      const g = s('g', { class: 'node ' + (st.ebus === 'Yes' ? 'yes' : st.ebus === 'No' ? 'no' : 'some'), tabindex: 0, role: 'button' },
        s('circle', { cx: st.map[0], cy: st.map[1], r: 3.6 }), s('text', { x: st.map[0], y: st.map[1] + 1.2, 'text-anchor': 'middle' }, st.id));
      g.addEventListener('click', () => { if (!quizOn) show(st); });
      g.addEventListener('keydown', e => { if (e.key === 'Enter' && !quizOn) show(st); });
      dots[st.id] = g;
      diagram.marks.appendChild(g);
    });
    const select = id => { for (const k in dots) dots[k].classList.toggle('sel', k === id); };

    function show(st) {
      closeSim();
      select(st.id);
      detail.textContent = '';
      const row = (a, b) => [h('h3', {}, a), h('p', {}, b)];
      detail.append(h('div', { class: 'row between' }, h('h2', {}, 'Station ' + st.id + ' · ' + st.name), h('span', { class: 'tag draft' }, t('draft'))),
        h('div', { class: 'row' }, h('span', { class: 'tag' }, 'EBUS: ' + st.ebus), h('span', { class: 'tag' }, 'EUS: ' + st.eus)),
        row('Upper border', st.upper), row('Lower border', st.lower), row('Side rule', st.side), row('Where to look with ultrasound', st.us),
        h('button', { class: 'btn primary', onclick: () => {
          closeSim();
          viewer.textContent = '';
          sim = Sim.open(viewer, { start: st.view, nodes: st.id, vessels: true, info: false });
          sim.ready.then(api => { if (api.scope) lookAt(api.scope, st.pos, 1); });
          viewer.scrollIntoView({ behavior: 'smooth' });
        } }, 'Show it through the wall'),
        h('p', { class: 'source' }, st.source));
    }

    function ask() {
      closeSim();
      viewer.textContent = '';
      quizOn = true;
      asked = pick(LEARN.stations.filter(x => !asked || x.id !== asked.id));
      select(asked.id);
      for (const k in dots) dots[k].classList.add('blank');
      const options = shuffle([asked].concat(shuffle(LEARN.stations.filter(x => x !== asked)).slice(0, 3)));
      const result = h('p', { class: 'answer' });
      let done = false;
      detail.textContent = '';
      detail.append(h('h2', {}, 'Which station is highlighted?'), h('div', { class: 'choices' }, options.map(o => h('button', { class: 'choice', onclick: e => {
        if (done) return;
        done = true;
        const ok = o === asked;
        e.currentTarget.classList.add(ok ? 'good' : 'bad');
        result.textContent = (ok ? t('correct') : t('wrong')) + ': station ' + asked.id + ', ' + asked.name + '. EBUS: ' + asked.ebus + '.';
        for (const k in dots) dots[k].classList.remove('blank');
        sound.play(ok ? 'good' : 'bad');
        store.mark('node:' + asked.id, ok);
      } }, o.id + ' · ' + o.name))), result,
        h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: ask }, t('next') + ' ›'), h('button', { class: 'btn', onclick: () => { quizOn = false; for (const k in dots) dots[k].classList.remove('blank'); show(asked); } }, t('done'))));
    }

    main.append(head(t('nodes'), 'Green: usually reached by EBUS. Amber: sometimes. Grey: not by EBUS.'),
      h('div', { class: 'row' }, h('button', { class: 'btn accent', onclick: ask }, 'Which station is this?')),
      h('div', { class: 'split' }, h('div', { class: 'card' }, diagram.el), detail), viewer);
    show(LEARN.stations.find(x => x.id === '7'));
    return closeSim;
  };

  /* ---------- variants and abnormal airways ---------- */
  views.variants = (main, arg) => {
    let sim = null;
    const info = h('div', { class: 'card' });
    const host = h('div', {});
    const chips = {};
    function show(v) {
      if (sim) sim.close();
      for (const k in chips) chips[k].classList.toggle('on', k === v.id);
      info.textContent = '';
      info.append(h('div', { class: 'row between' }, h('h2', {}, v.name), h('span', { class: 'tag draft' }, 'Simulation · ' + t('draft'))), h('p', {}, v.text));
      host.textContent = '';
      sim = Sim.open(host, { variant: v.id, info: false });
      if (v.look) sim.ready.then(api => { if (api.scope) lookAt(api.scope, v.look, 0.7); });
    }
    const group = (g, title) => [h('h3', {}, title), h('div', { class: 'wrap' }, LEARN.variants.filter(v => v.group === g).map(v => (chips[v.id] = h('button', { class: 'chip', onclick: () => show(v) }, v.name))))];
    main.append(head(t('variants'), 'Computer-generated views for learning. These are not patient images.'),
      group('variant', 'Anatomical variants'), group('abnormal', 'Abnormal appearances'), group('normal', 'Compare'), info, host);
    show(LEARN.variants.find(v => v.id === arg) || LEARN.variants[1]);
    return () => { if (sim) sim.close(); };
  };

  /* ---------- lungs on the chest wall: own drawing; anatomy checked against Gray's Basic Anatomy, 2nd ed. (Thorax, surface anatomy) ---------- */
  function lungPictures() {
    const f = n => Math.round(n * 10) / 10;
    /* ribs in the front view run from the sternum (x 120) out to the side (x 38); rib(k, x) is the height of rib k at x */
    const rib = (k, x) => { const a = 92 + 16 * (k - 4); for (let i = 0; i <= 80; i++) { const t = i / 80, u = 1 - t; if (u * u * 120 + 2 * u * t * 80 + t * t * 38 <= x) return u * u * a + 2 * u * t * (a + 4) + t * t * (a + 30); } return a + 30; };
    const quad = (p0, c, p1, n) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]); } return o; };
    const line = pts => 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join(' L');
    const poly = (pts, cls) => s('polygon', { points: pts.map(p => f(p[0]) + ',' + f(p[1])).join(' '), class: cls });
    const mir = pts => pts.map(p => [240 - p[0], p[1]]);
    const word = (x, y, txt, cls) => s('text', { x, y, class: cls || 'sm', 'text-anchor': 'middle' }, txt);
    const BODY = 'M78 16 Q120 4 162 16 L196 36 Q214 52 212 100 L208 246 L32 246 L28 100 Q26 52 44 36 Z';
    /* one lung: a clipped colour fill (lower lobe underneath, upper and middle lobes on top), the fissures and the outline */
    const lung = (id, d, upper, middle, fissures) => s('g', {},
      s('clipPath', { id }, s('path', { d })),
      s('g', { 'clip-path': 'url(#' + id + ')' }, s('rect', { x: 0, y: 0, width: 240, height: 250, class: 'low' }), poly(upper, 'up'), middle ? poly(middle, 'mid') : null,
        ...fissures.map(p => s('path', { d: line(p), class: 'fis' }))),
      s('path', { d, class: 'lung' }));

    /* front view: patient's right lung on the viewer's left */
    const H = quad([118, rib(4, 118)], [84, rib(4, 84) + 2], [50, rib(5, 50)], 8), jy = rib(5, 50);
    const OB = quad([50, jy], [66, rib(6, 66) + 2], [84, rib(6, 84) + 2], 4);
    const RF = 'M118 52 Q112 36 96 34 Q74 38 62 66 Q50 104 46 146 Q44 166 46 184 Q60 142 82 134 Q100 128 118 124 Z';
    const LF = 'M122 52 Q128 36 144 34 Q166 38 178 66 Q190 104 194 146 Q196 166 194 184 Q180 142 158 134 Q142 130 128 126 Q154 122 152 106 Q150 92 122 90 Z';
    const rUp = [[20, 0], [130, 0], [130, H[0][1]], ...H, [20, jy]];
    const rMid = [...H, ...OB.slice(1), [130, 126], [130, H[0][1]]];
    const lOB = mir(OB);
    const lUp = [[110, 0], [220, 0], [220, jy], ...lOB, [110, 140]];
    const ribsF = [4, 6, 8, 10].map(k => { const a = 92 + 16 * (k - 4); return [s('path', { d: 'M120 ' + a + ' Q80 ' + (a + 4) + ' 38 ' + (a + 30), class: 'rib' }), s('path', { d: 'M120 ' + a + ' Q160 ' + (a + 4) + ' 202 ' + (a + 30), class: 'rib' }), word(26, a + 33, ['', '', '', 'IV', '', 'VI', '', 'VIII', '', 'X'][k - 1])]; });
    /* the pleural cavity: hugs the lung at the top and side and reaches lower at the bottom (rib VIII, rib X) */
    const plR = 'M118 52 Q112 33 96 31 Q71 35 59 66 Q47 104 43 146 Q41 176 46 213 Q62 188 82 165 Q100 146 118 125 Z';
    const plL = 'M122 52 Q128 33 144 31 Q169 35 181 66 Q193 104 197 146 Q199 176 194 213 Q178 188 158 165 Q140 146 122 125 Q150 112 152 106 Q150 92 122 90 Z';
    const front = s('svg', { viewBox: '0 0 240 250', class: 'lw-svg', role: 'img', 'aria-label': 'Front view of the chest with the lobes, fissures and pleural edge of both lungs' },
      s('path', { d: BODY, class: 'body' }), ...ribsF.flat(),
      lung('lwA', RF, rUp, rMid, [H, OB]), lung('lwB', LF, lUp, null, [lOB]),
      s('path', { d: plR, class: 'pl' }), s('path', { d: plL, class: 'pl' }), word(34, 26, 'R', 'big'), word(206, 26, 'L', 'big'));

    /* back view: patient's left lung on the viewer's left; the right lung is the same drawing turned over */
    const LB = 'M114 52 Q110 30 92 32 Q70 40 60 70 Q48 110 50 150 Q52 176 74 184 Q96 190 114 190 Z';
    const BP = 'M114 48 Q108 26 90 28 Q64 36 54 66 Q41 110 43 150 Q41 190 46 208 Q74 228 114 230 Z';
    const OBK = quad([114, 70], [84, 80], [52, 138], 8);
    const bUp = [[30, 0], [130, 0], [130, 70], ...OBK, [30, 138]];
    const ribsB = [[5, 90], [6, 108], [8, 144], [10, 180]].map(([k, y]) => [s('path', { d: 'M114 ' + y + ' Q76 ' + (y + 6) + ' 42 ' + (y + 38), class: 'rib' }), s('path', { d: 'M126 ' + y + ' Q164 ' + (y + 6) + ' 198 ' + (y + 38), class: 'rib' }), word(28, y + 41, ['', '', '', '', 'V', 'VI', '', 'VIII', '', 'X'][k - 1])]);
    const levels = [['T4', 70], ['T10', 190], ['T12', 230]].map(([n, y]) => [s('path', { d: 'M34 ' + y + ' L206 ' + y, class: 'lev' }), word(224, y + 3, n)]);
    const back = s('svg', { viewBox: '0 0 240 250', class: 'lw-svg', role: 'img', 'aria-label': 'Back view of the chest with the lobes, the oblique fissures and the pleural edge of both lungs' },
      s('path', { d: BODY, class: 'body' }), ...levels.flat(), ...ribsB.flat(),
      lung('lwC', LB, bUp, null, [OBK]),
      s('g', { transform: 'translate(240 0) scale(-1 1)' }, lung('lwD', LB, bUp, null, [OBK]), s('path', { d: BP, class: 'pl' })),
      s('path', { d: BP, class: 'pl' }), word(34, 26, 'L', 'big'), word(206, 26, 'R', 'big'));
    return h('div', { class: 'lw-pair' },
      h('figure', { class: 'lw-fig' }, front, h('figcaption', { class: 'muted small' }, 'Front view')),
      h('figure', { class: 'lw-fig' }, back, h('figcaption', { class: 'muted small' }, 'Back view')));
  }
  const grayCredit = () => h('p', { class: 'source' }, 'Own drawing and wording. Anatomy checked against Gray\'s Basic Anatomy, 2nd edition (Elsevier, 2018). No pictures or text were copied.');

  /* ---------- orientation rules (own summary; credit to LITFL at the bottom) ---------- */
  views.orient = main => {
    const list = (tag, items) => h(tag, {}, items.map(x => h('li', {}, x)));
    const facts = rows => h('ul', {}, rows.map(([a, b]) => h('li', {}, h('b', {}, a), h('br'), b)));
    main.append(head(t('orient'), 'Five rules that stop you getting lost in the airway.'),
      h('div', { class: 'row' }, h('span', { class: 'tag draft' }, t('draft'))),
      h('div', { class: 'card' }, h('h2', {}, 'Five rules'), list('ol', [
        'The carina is your compass. When in doubt, go back to it.',
        'The trachea is D-shaped: cartilage rings at the front, a flat muscular wall at the back with long stripes.',
        'Upper lobe bronchi leave upward. Lower lobe bronchi leave downward.',
        'The right main bronchus is shorter, wider and more vertical. The left is longer, narrower and more horizontal.',
        'Normal variation is common. Many odd-looking branches are normal.'])),
      h('div', { class: 'card' }, h('h2', {}, 'Usual order of the examination'), h('p', { class: 'muted small' }, 'Most examinations follow this order. Local practice may differ.'), list('ol', [
        'Vocal cords (if not intubated)', 'Trachea', 'Carina', 'Right main bronchus', 'Right upper lobe', 'Bronchus intermedius', 'Right middle lobe', 'Right lower lobe',
        'Left main bronchus', 'Left upper lobe', 'Lingula', 'Left lower lobe'])),
      h('div', { class: 'card' }, h('h2', {}, 'Upper airway and larynx'),
        h('p', {}, 'When secretions, blood or odd anatomy hide the landmarks, follow this route: uvula, epiglottis, larynx.'),
        h('h3', {}, 'The laryngeal inlet is framed by'), list('ul', [
          'The epiglottis in front.',
          'The arytenoids, with the notch between them, at the back.',
          'The aryepiglottic folds at the sides.']),
        h('h3', {}, 'Landmarks on the way down'), list('ul', [
          'The vallecula is the pocket in front of the epiglottis. In laryngoscopy the blade tip sits there and lifts the epiglottis to show the cords.',
          'The vocal cords form the glottis and divide the upper airway from the lower airway. Unless they are paralysed, they open and close, and the scope has to pass through them.',
          'The cricoid cartilage lies just below the cords and above the first tracheal ring. It is the only complete cartilage ring in the airway.',
          'The cricothyroid membrane lies in front, between the cricoid and thyroid cartilages.']),
        h('h3', {}, 'Common normal variants'), list('ul', [
          'An omega-shaped epiglottis.',
          'Prominent arytenoids.',
          'Differences in the size of the glottis.']),
        h('h3', {}, 'If the patient is intubated'),
        h('p', {}, 'These landmarks are hidden. You see the inside of the tube instead: a clear plastic lumen, sometimes depth markings, and the Murphy eye near the tip.'),
        h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/atlas/larynx' }, 'Open the larynx in the atlas'))),
      h('div', { class: 'card' }, h('h2', {}, 'The trachea at a glance'), list('ul', [
        'It runs from the cricoid cartilage to the carina.',
        'In adults it is about 10 to 12 cm long and has about 16 to 20 cartilage rings.',
        'For the bronchoscopist four things matter: cartilage in front, membrane behind, a slight lean to the right near the carina, and movement with breathing and cough.',
        'The back wall moves in a little when the patient breathes out. Too much collapse is abnormal and can mean tracheobronchomalacia or excessive dynamic airway collapse.',
        'A tracheal bronchus (“pig bronchus”) leaves the trachea above the carina and usually supplies part of the right upper lobe. It is found in about 0.1 to 2% of people, usually by chance. It matters for tube position, one-lung ventilation and navigation.']),
        h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/atlas/trachea' }, 'Open the trachea in the atlas'))),
      h('div', { class: 'card' }, h('h2', {}, 'What lies next to the trachea'), facts([
        ['In front of the upper chest trachea', 'The brachiocephalic artery crosses in front of it. The brachiocephalic vein passes in front of it in the upper mediastinum.'],
        ['Around the lower trachea', 'The aortic arch lies in front and to the left. The superior vena cava lies in front of and beside the right side. The pulmonary trunk lies in front of the lower trachea and the carina.'],
        ['Along the sides', 'The recurrent laryngeal nerves run along both sides. The thyroid lobes lie either side of the upper trachea.'],
        ['In the neck, in front', 'The thyroid isthmus crosses the 2nd to 4th tracheal rings. The inferior thyroid veins run down in front of the upper trachea. A thyroid ima artery, when present, runs up the front.'],
        ['Behind the trachea', 'The oesophagus.']]),
        h('p', {}, 'Goitre, tumours, enlarged nodes, scarring, past surgery and enlarged vessels (such as an aneurysm or SVC obstruction) can squeeze or distort the airway.')),
      h('div', { class: 'card' }, h('h2', {}, 'Landmarks that help'), list('ul', [
        'Bronchus intermedius: the front wall leads to the middle lobe and the back wall to the lower lobe.',
        'The superior segment of each lower lobe opens at the back.',
        'The lingula is the left-sided partner of the middle lobe. Its two segments are superior and inferior, not lateral and medial.',
        'In the left upper lobe the apical and posterior openings are often joined into one.'])),
      h('div', { class: 'card' }, h('h2', {}, 'Secondary carinae'),
        h('p', {}, 'Each time an airway divides, a ridge (a carina) sits between the two new openings. Four of these ridges are used as signposts.'),
        h('p', { class: 'muted small' }, 'The labels RC1, RC2, LC1 and LC2 are teaching shorthand. In your report, name the two airways in words.'),
        facts([
          ['RC1: right upper lobe carina', 'Between the right upper lobe bronchus and the bronchus intermedius.'],
          ['RC2: right middle and lower lobe carina', 'Between the right middle lobe bronchus and the right lower lobe bronchus, at the end of the bronchus intermedius. The middle lobe opens at the front and the lower lobe carries on behind.'],
          ['LC1: left upper and lower lobe carina', 'Between the left upper lobe bronchus and the left lower lobe bronchus.'],
          ['LC2: upper division and lingula carina', 'Within the left upper lobe: between the upper division and the lingula.']]),
        h('h3', {}, 'How to use them'), list('ul', [
          'They are one of four landmarks to use all the time, with the posterior membrane, the main carina and the main airway branches.',
          'Before you pick a branch, name the carina you are looking at. It tells you which two airways you are between.',
          'If you lose your place, go back to the main carina and work down again.']),
        h('div', { class: 'row' },
          h('a', { class: 'btn', href: '#/atlas/bi' }, 'Open the bronchus intermedius in the atlas'),
          h('a', { class: 'btn', href: '#/atlas/ling' }, 'Open the lingula in the atlas'))),
      h('div', { class: 'card warn' }, h('h2', {}, 'Carina red flags'),
        h('p', {}, 'A normal main carina is a sharp edge between the two main bronchi.'),
        h('p', { class: 'muted small' }, 'These are clues, not diagnoses.'),
        h('ul', {}, [
          ['Widened carinal angle', 'Enlarged subcarinal nodes, or other disease outside the airway.'],
          ['Blunted carina', 'Possible malignancy.'],
          ['Distorted anatomy', 'A mediastinal mass.'],
          ['Fixed carina', 'Infiltrative disease.'],
          ['Shifted carina', 'Loss of lung volume, or the mediastinum displaced to one side.']].map(([a, b]) => h('li', {}, h('b', {}, a), h('br'), b))),
        h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/variants/wide' }, 'See a widened carina (simulation)'))),
      h('div', { class: 'card' }, h('h2', {}, 'What lies around the carina'), facts([
        ['In front of the carina', 'The pulmonary trunk and the origins of the right and left pulmonary arteries.'],
        ['Behind the carina', 'The oesophagus and the descending thoracic aorta.'],
        ['Below the carina', 'The subcarinal space (station 7), one of the most often sampled node stations. The left atrium lies below it.'],
        ['To the right of the carina', 'The arch of the azygos vein and the right paratracheal nodes.'],
        ['To the left of the carina', 'The aortic arch, the aortopulmonary window and the left paratracheal nodes.']]),
        h('h3', {}, 'Vessel landmarks'), list('ul', [
          'The azygos vein arches over the right main bronchus before it joins the superior vena cava. It is a landmark for station 4R.',
          'The aortopulmonary window lies between the aortic arch and the left pulmonary artery. It holds stations 5 and 6.',
          'The left pulmonary artery passes above the left main bronchus. The right pulmonary artery lies in front of the right main bronchus.']),
        h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/nodes' }, t('nodes')))),
      h('div', { class: 'card' }, h('h2', {}, 'Lungs on the chest wall'),
        h('p', {}, 'Where the lobes, fissures and pleura lie under the skin. It tells you which lobe is under your stethoscope and where a fissure runs on a chest film.'),
        lungPictures(),
        h('ul', { class: 'lw-key' }, [['up', 'Upper lobe'], ['mid', 'Middle lobe (right lung only)'], ['low', 'Lower lobe'], ['fis', 'Fissure'], ['pl', 'Edge of the pleural cavity']].map(([c, n]) => h('li', {}, h('span', { class: 'lw-dot ' + c }), n))),
        h('p', { class: 'muted small' }, 'Simplified drawing, not to scale.'),
        list('ul', [
          'The horizontal fissure (right lung only) follows rib IV and its cartilage to the sternum.',
          'The oblique fissures follow rib VI in front. Behind, they start level with the spine of T4 and reach rib VI at the side.',
          'In quiet breathing the lower edge of the lung crosses rib VI at the mid-clavicular line and rib VIII at the mid-axillary line, and reaches T10 at the back.',
          'The pleural cavity reaches lower: rib VIII, rib X and T12. The gap between the lung edge and the pleural edge is the costodiaphragmatic recess.',
          'The left lung has no middle lobe and no horizontal fissure. The notch for the heart and the lingula lie in front.',
          'The middle lobe lies against the front and side of the lower right chest and cannot be seen from behind.']),
        grayCredit()),
      h('div', { class: 'card' }, h('h2', {}, 'Lung root and hilum'),
        h('p', {}, 'The root is the short stalk that ties each lung to the mediastinum. The hilum is the part of the lung surface where the root enters.'),
        facts([
          ['What the root holds', 'One pulmonary artery, two pulmonary veins, the main bronchus, bronchial vessels, nerves and lymph channels.'],
          ['Top to bottom at the hilum', 'The artery is highest, the veins are lowest and the bronchus lies a little behind.'],
          ['Nerves', 'The vagus nerve passes behind the root and the phrenic nerve in front of it.'],
          ['Upper lobe bronchus', 'On the right it leaves the main bronchus inside the root, above the pulmonary artery. On the left it divides inside the lung.'],
          ['Pulmonary ligament', 'A thin fold of pleura that hangs down from the root, between the hilum and the mediastinum.']]),
        grayCredit()),
      h('div', { class: 'card' }, h('h2', {}, 'Segment numbers (S I to S X)'),
        h('p', {}, 'A bronchopulmonary segment is the part of lung supplied by one segmental bronchus and its pulmonary artery branch. It is the smallest part of lung that can be removed without disturbing the rest. Each lung has ten, and some fuse on the left.'),
        facts([
          ['Right upper lobe', 'Apical S I (RB1), posterior S II (RB2), anterior S III (RB3).'],
          ['Right middle lobe', 'Lateral S IV (RB4), medial S V (RB5).'],
          ['Right lower lobe', 'Superior S VI (RB6), medial basal S VII (RB7), anterior basal S VIII (RB8), lateral basal S IX (RB9), posterior basal S X (RB10).'],
          ['Left upper lobe', 'Apicoposterior S I + II (LB1+2), anterior S III (LB3), superior lingular S IV (LB4), inferior lingular S V (LB5).'],
          ['Left lower lobe', 'Superior S VI (LB6), medial basal S VII (LB7), anterior basal S VIII (LB8), lateral basal S IX (LB9), posterior basal S X (LB10).']]),
        h('p', { class: 'muted small' }, 'The atlas now follows Gray\'s Basic Anatomy for every segment. Many bronchoscopy sources join the left S VII and S VIII as one anteromedial basal opening, LB7+8, because the two often share a short stem. If you see one opening there, that is why.'),
        grayCredit()),
      h('div', { class: 'card warn' }, h('h2', {}, 'If you are lost'), list('ol', [
        'Stop. Do not push the scope further.',
        'Go back to the main carina if you need to.',
        'Check the picture again: cartilage in front, flat muscle wall behind.',
        'Move forward slowly and name each landmark as you pass it.'])),
      h('div', { class: 'card' }, h('h2', {}, 'Common ICU bronchoscopy targets'),
        h('p', {}, 'Most ICU bronchoscopies look for secretions, aspiration, bleeding or an airway problem. Knowing the usual sites helps you search efficiently.'),
        h('ul', {}, [
          ['Aspiration', 'Right lower lobe, bronchus intermedius and the dependent segments.', 'Find and clear the aspirated material, and see how far it has spread.'],
          ['Mucus and secretions', 'Bronchus intermedius, right middle lobe and the lower lobes.', 'Find and remove the plugs, and check for collapse beyond them.'],
          ['Haemoptysis (coughing up blood)', 'It can come from any lung, lobe or segment.', 'Pin down the bleeding lung, lobe and segment before any further intervention.'],
          ['Difficult airway assessment', 'Vocal cords, subglottic region, trachea and main bronchi.', 'Look for obstruction, narrowing, injury or distorted anatomy.']
        ].map(([a, b, c]) => h('li', {}, h('b', {}, a), h('br'), b, h('br'), h('span', { class: 'muted' }, c))))),
      h('div', { class: 'card' }, h('h2', {}, 'Which anatomy matters for each procedure'),
        h('ul', {}, [
          ['Intubation', 'Epiglottis, cords and cricoid.'],
          ['Tracheostomy placement', 'Cricoid and tracheal rings.'],
          ['Foreign body removal', 'Right main bronchus and bronchus intermedius.'],
          ['EBUS-guided needle sampling (EBUS-TBNA)', 'Carina and nodes at stations 4R, 4L, 7, 10 and 11.'],
          ['Transbronchial lung biopsy', 'Segmental bronchi.'],
          ['Endobronchial biopsy (airway wall)', 'Carinae and visible lesions.'],
          ['Bronchial blocker placement', 'Main bronchi and lobar openings.']
        ].map(([a, b]) => h('li', {}, h('b', {}, a), h('br'), b))),
        h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/nodes' }, t('nodes')))),
      h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/sim' }, 'Practise in the scope'), h('a', { class: 'btn', href: '#/inspect' }, t('inspect')), h('a', { class: 'btn', href: '#/variants' }, t('variants'))),
      h('div', { class: 'card' }, h('h3', {}, 'Further reading'),
        h('p', { 'data-notr': true }, 'Nickson C. Anatomy for bronchoscopy. LITFL (Life in the Fast Lane), Critical Care Compendium, 10 July 2026.'),
        h('p', { class: 'muted small' }, 'These notes are short summaries written for this app. They do not include the article\'s text or pictures. The article is published by LITFL under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 licence.'),
        h('div', { class: 'row' }, h('a', { class: 'btn accent', href: 'https://litfl.com/bronchoscopic-anatomy/', target: '_blank', rel: 'noopener' }, 'Open the article on LITFL')),
        h('p', { 'data-notr': true }, 'Gray\'s Basic Anatomy, 2nd edition. Elsevier, 2018.'),
        h('p', { class: 'muted small' }, 'Used as a reference to check the lung, pleura, root, trachea and segment facts and drawings above. The book is under copyright, so none of its pictures or text are used here.')));
  };

  /* ---------- help ---------- */
  views.about = main => {
    const li = x => h('li', {}, x);
    main.append(head(t('about')),
      h('div', { class: 'card' }, h('h2', {}, 'Driving the scope'), h('ul', {},
        li('Advance and withdraw: buttons, ↑ ↓ keys, or the mouse wheel.'),
        li('Rotate the whole scope: buttons, ← → keys, or drag the picture sideways.'),
        li('Flex the tip: the lever (down = tip up), keys A and Z, or drag the picture up and down.'),
        li('At a carina: rotate until the opening is at 12 o\'clock, flex toward it, then advance. There is no sideways flexion.'))),
      h('div', { class: 'card' }, h('h2', {}, 'What this app is'), h('p', {}, t('disclaimer')), h('p', {}, 'The airway is a schematic computer model. Sizes and angles are teaching approximations. Games and scores do not certify procedural skill. Cards marked "draft" have not been checked by a pulmonologist.'), h('p', {}, 'Progress, edits and images stay in this browser. No patient names or identifiers are asked for.'), h('p', {}, 'Pathology pictures are computer simulations. Books and photographs protected by copyright are not included.')),
      h('div', { class: 'card' }, h('h2', {}, 'Install on a phone'), h('p', {}, h('a', { href: '#/install' }, 'Steps for Android, iPhone and computers'))),
      h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/selftest' }, 'Run self-test'), h('button', { class: 'btn', onclick: () => { if (confirm('Delete all progress, edits and added images in this browser?')) { store.reset(); UI.chrome(); toast('Cleared.'); } } }, 'Reset my data')));
  };
})();
