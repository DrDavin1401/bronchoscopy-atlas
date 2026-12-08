/* Three games: Foreign Body Rescue, Name That Opening, Clock Reflex. */
(function () {
  const { h, store, t, sound, views, card, branch, label, short, segments, shuffle, pick } = UI;
  const { pointOn, RAD } = Airway;
  const { sub, len } = Airway.V;

  const JUNCTIONS = ['trachea', 'rmb', 'rul', 'bi', 'rml', 'rll', 'rbasal', 'lmb', 'lul', 'lud', 'ling', 'lll', 'lbasal'];
  const LEVELS = {
    cadet: { name: 'Cadet', desc: 'Labels and compass on.', labels: true, compass: true, facing: false, drain: 0.16, hit: 2, mult: 1, clue: id => label(id) },
    fellow: { name: 'Fellow', desc: 'No labels. Clue is the segment name only.', labels: false, compass: true, facing: false, drain: 0.24, hit: 3, mult: 1.5, clue: id => card(id).name },
    consultant: { name: 'Consultant', desc: 'No labels, no compass, you face the patient. Clue is the code only.', labels: false, compass: false, facing: true, drain: 0.32, hit: 4, mult: 2, clue: id => short(id) }
  };
  const OBJECTS = [
    { name: 'peanut', color: [0.86, 0.64, 0.30], rad: [0.12, 0.17, 0.12], rough: 0.18 },
    { name: 'blue bead', color: [0.15, 0.45, 0.95], rad: [0.13, 0.13, 0.13], rough: 0 },
    { name: 'tooth', color: [0.95, 0.94, 0.86], rad: [0.1, 0.16, 0.1], rough: 0.22 },
    { name: 'pen cap', color: [0.1, 0.75, 0.35], rad: [0.09, 0.18, 0.09], rough: 0.02 },
    { name: 'melon seed', color: [0.2, 0.13, 0.08], rad: [0.13, 0.17, 0.07], rough: 0.05 }
  ];

  let current = null; /* stops the running game */
  const stop = () => { if (current) { current(); current = null; } };
  const stars = n => h('div', { class: 'stars pop', 'aria-label': n + ' stars' }, '★'.repeat(n) + '☆'.repeat(3 - n));

  function finish(host, game, title, score, rating, lines, again) {
    const record = store.high(game, score);
    store.addScore(title, score, null);
    sound.play(rating > 0 ? 'win' : 'lose');
    host.textContent = '';
    host.append(h('div', { class: 'card play pop' }, h('h2', {}, title), stars(rating),
      h('div', { class: 'stats' }, h('span', {}, t('score') + ' ' + score), h('span', {}, t('best') + ' ' + store.db.highs[game]), record ? h('span', { class: 'tag ok' }, 'New record!') : null),
      lines.map(x => h('p', {}, x)),
      h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: again }, t('again')), h('button', { class: 'btn', onclick: () => menu(host) }, 'All games'))));
  }

  const heading = (host, show) => { const el = host.parentNode && host.parentNode.querySelector('.page-head'); if (el) el.style.display = show ? '' : 'none'; };

  /* ---------- 1. Foreign Body Rescue ---------- */
  function rescue(host, levelKey) {
    stop();
    host.textContent = '';
    heading(host, false);
    const L = LEVELS[levelKey], ROUNDS = 5;
    const targets = shuffle(segments()).slice(0, ROUNDS).map(b => b.id);
    let round = 0, total = 0, saved = 0, spo2 = 98, secs = 0, phase = 'wait', target = null, thing = null, obj = null, hintFor = 0, beep = 0, hitsAtStart = 0, wrongAt = '';
    const log = [];
    const meter = h('i'), meterText = h('span', {}, 'SpO₂ 98%');
    const title = h('h2'), clue = h('p'), status = h('p', { class: 'answer' });
    const scoreText = h('span'), timeText = h('span');
    const nextBtn = h('button', { class: 'btn primary', style: 'display:none', onclick: () => { round++; if (round < ROUNDS) begin(); else end(); } }, t('next') + ' ›');
    const hintBtn = h('button', { class: 'btn', onclick: () => { if (phase !== 'play') return; hintFor = 3; spo2 -= 4; sound.play('tick'); } }, 'Hint (−4%)');

    const sim = Sim.open(host, {
      labels: L.labels, compass: L.compass, facing: L.facing, lockAids: true, hideNames: levelKey !== 'cadet', info: false, mapLabels: levelKey === 'cadet',
      onContact: () => { if (phase === 'play') spo2 -= L.hit; },
      overlay: (g, W, cam, api) => {
        if (hintFor <= 0 || phase !== 'play') return;
        const st = api.scope.steer(target);
        if (st.back) { g.font = `700 ${W / 20}px Bahnschrift, sans-serif`; g.fillStyle = '#fde047'; g.textAlign = 'center'; g.fillText('▼ Withdraw', W / 2, W * 0.8); return; }
        const b = api.model.byId[st.next || target];
        const q = Render.Renderer.project(cam, pointOn(b, Math.min(0.8, b.length * 0.8)));
        if (!q || q.r > 1) { g.font = `700 ${W / 22}px Bahnschrift, sans-serif`; g.fillStyle = '#fde047'; g.textAlign = 'center'; g.fillText('Look around: rotate and flex', W / 2, W * 0.8); return; }
        g.strokeStyle = '#fde047'; g.lineWidth = W / 120;
        g.beginPath(); g.arc(q.x * W, q.y * W, W * (0.06 + 0.012 * Math.sin(api.state.time * 10)), 0, 7); g.stroke();
      },
      onTick: (api, dt) => {
        if (phase !== 'play') return;
        secs += dt; hintFor -= dt;
        spo2 -= L.drain * dt;
        beep -= dt;
        if (beep <= 0) { sound.play('oximeter', spo2); beep = spo2 < 88 ? 0.7 : 1.5; }
        const pct = Math.max(0, Math.round(spo2));
        meter.style.width = Math.max(0, (spo2 - 80) / 18 * 100) + '%';
        meter.style.background = spo2 > 90 ? 'var(--good)' : spo2 > 85 ? 'var(--orange)' : 'var(--bad)';
        meterText.textContent = 'SpO₂ ' + pct + '%';
        timeText.textContent = t('time') + ' ' + secs.toFixed(0) + ' s';
        const here = api.scope.current();
        if (here !== target && branch(here) && branch(here).seg && here !== wrongAt) { wrongAt = here; api.flash('Nothing here. Think again.', 1600); sound.play('bad'); }
        if (here === target && len(sub(api.scope.camera().pos, obj.pos)) < 0.72) win(api);
        else if (spo2 <= 80) lose(api);
      }
    });
    /* the target and oxygen meter sit above the picture so they stay in view on a phone */
    sim.top.append(h('div', { class: 'game-bar' },
      h('div', { class: 'row between' }, title, h('div', { class: 'stats' }, scoreText, timeText)),
      clue,
      h('div', { class: 'o2' }, meterText, h('div', { class: 'meter' }, meter)),
      status,
      h('div', { class: 'row' }, hintBtn, nextBtn, h('button', { class: 'btn', onclick: () => menu(host) }, 'Quit'))));
    sim.panel.append(h('p', { class: 'muted small' }, 'The oxygen meter is part of the game, not a model of physiology.'));

    function begin() {
      sim.ready.then(api => {
        if (!api.scope) return;
        if (obj) api.removeObject(obj);
        target = targets[round]; thing = pick(OBJECTS);
        const b = api.model.byId[target];
        obj = api.addObject(pointOn(b, b.length - 0.28), thing.rad, thing.color, thing.rough);
        api.setStart('trachea', 0.35);
        api.state.contacts = 0; hitsAtStart = 0; wrongAt = '';
        spo2 = 98; secs = 0; hintFor = 0; beep = 0.8; phase = 'play';
        title.textContent = `Rescue ${round + 1}/${ROUNDS}: ${thing.name}`;
        clue.textContent = 'Find it in: ' + L.clue(target);
        status.textContent = '';
        scoreText.textContent = t('score') + ' ' + total;
        meter.style.width = '100%'; meterText.textContent = 'SpO₂ 98%';
        nextBtn.style.display = 'none';
        sound.play('go');
      });
    }
    function win(api) {
      phase = 'done';
      const hits = api.state.contacts - hitsAtStart;
      const points = Math.max(100, Math.round((500 + (spo2 - 80) * 25 + Math.max(0, 60 - secs) * 5 - hits * 20) * L.mult));
      total += points; saved++;
      store.mark('seg:' + target, hits < 3);
      log.push(`${short(target)}: saved in ${secs.toFixed(0)} s, SpO₂ ${Math.round(spo2)}%, +${points}`);
      sound.play('grab'); setTimeout(() => sound.play('good'), 260);
      status.textContent = `Got the ${thing.name}! ${short(target)} · +${points}`;
      api.removeObject(obj); obj = null;
      api.flash('Grabbed! +' + points, 2500);
      scoreText.textContent = t('score') + ' ' + total;
      nextBtn.style.display = '';
    }
    function lose(api) {
      phase = 'done';
      store.mark('seg:' + target, false);
      log.push(`${short(target)}: not reached in time`);
      sound.play('lose');
      status.textContent = 'Withdraw and oxygenate! It was ' + label(target) + '. Watch the route.';
      api.autoTo(target, null, 1.2);
      nextBtn.style.display = '';
    }
    function end() {
      const rating = saved === 0 ? 0 : saved === ROUNDS && total / ROUNDS >= 750 * L.mult ? 3 : saved >= 4 ? 2 : 1;
      current = null; sim.close();
      finish(host, 'rescue-' + levelKey, 'Foreign Body Rescue (' + L.name + ')', total, rating, [`Saved ${saved} of ${ROUNDS}.`].concat(log), () => rescue(host, levelKey));
    }
    current = () => { phase = 'wait'; sim.close(); };
    begin();
  }

  /* ---------- 2. Name That Opening ---------- */
  function namer(host, hard) {
    stop();
    host.textContent = '';
    const N = 10, SECONDS = hard ? 10 : 14;
    let n = 0, score = 0, streak = 0, right = 0, timer = null, alive = true, lastKey = '';
    const box = h('div', { class: 'card play' }, h('p', {}, 'Preparing the airway…'));
    host.append(box);
    current = () => { alive = false; clearInterval(timer); };

    async function question() {
      if (!alive) return;
      if (n >= N) {
        current = null;
        finish(host, hard ? 'namer-hard' : 'namer', 'Name That Opening' + (hard ? ' (rotated)' : ''), score, right >= 9 ? 3 : right >= 7 ? 2 : right >= 4 ? 1 : 0, [`${right} of ${N} correct.`], () => namer(host, hard));
        return;
      }
      let snap, kid, from, q, tries = 0;
      do {
        from = pick(JUNCTIONS);
        const roll = hard ? pick([-135, -90, -45, 45, 90, 135, 180]) * RAD : 0;
        snap = await Sim.snapshot(from, 1, { roll, back: 0.1 });
        if (!alive) return;
        kid = pick(snap.entry.model.kids[from]);
        const b = snap.entry.model.byId[kid];
        q = snap.project(pointOn(b, Math.min(b.seg ? 0.6 : 0.8, b.length * 0.7)));
        tries++;
      } while ((!q || q.r > 0.86 || from + kid === lastKey) && tries < 20);
      lastKey = from + kid;
      if (!q) { question(); return; }
      const g = snap.canvas.getContext('2d');
      g.strokeStyle = '#fde047'; g.lineWidth = 6;
      g.beginPath(); g.arc(q.x * 600, q.y * 600, 40, 0, 7); g.stroke();
      g.font = 'bold 44px Bahnschrift, sans-serif'; g.fillStyle = '#fde047'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('?', q.x * 600, q.y * 600);
      snap.canvas.className = 'shot';

      const model = snap.entry.model;
      const siblings = model.kids[from].filter(x => x !== kid);
      const others = shuffle(segments().map(b => b.id).filter(x => x !== kid && !siblings.includes(x)));
      const options = shuffle([kid].concat(shuffle(siblings), others).slice(0, 4));
      let left = SECONDS, answered = false;
      const bar = h('i', { style: 'width:100%' });
      const result = h('p', { class: 'answer' });
      const choices = options.map(o => h('button', { class: 'choice', 'data-id': o, onclick: () => answer(o) }, label(o)));
      function answer(o) {
        if (answered || !alive) return;
        answered = true;
        clearInterval(timer);
        const ok = o === kid;
        choices.forEach(c => { if (c.dataset.id === kid) c.classList.add('good'); else if (c.dataset.id === o) c.classList.add('bad'); });
        if (ok) { right++; streak++; score += Math.round((100 + left * 10) * (1 + Math.min(streak - 1, 5) * 0.2)); sound.play('good'); }
        else { streak = 0; sound.play('bad'); }
        if (branch(kid).seg) store.mark('seg:' + kid, ok);
        result.textContent = (ok ? t('correct') : o ? t('wrong') : 'Time up') + ': ' + label(kid) + ', seen from the ' + card(from).name.toLowerCase() + '.';
        n++;
        box.append(h('button', { class: 'btn primary', onclick: question }, t('next') + ' ›'));
      }
      box.textContent = '';
      box.append(h('div', { class: 'stats' }, h('span', {}, (n + 1) + ' / ' + N), h('span', {}, t('score') + ' ' + score), streak > 1 ? h('span', { class: 'tag ok' }, 'Streak ×' + streak) : null),
        h('div', { class: 'timebar' }, bar), snap.canvas,
        h('p', {}, hard ? 'The scope has been rotated. Which opening has the question mark?' : 'Behind the head. Which opening has the question mark?'),
        h('div', { class: 'choices' }, choices), result);
      timer = setInterval(() => {
        if (!box.isConnected) { clearInterval(timer); return; }
        left -= 0.1;
        bar.style.width = Math.max(0, left / SECONDS * 100) + '%';
        if (left <= 3 && Math.abs(left % 1) < 0.1) sound.play('tick');
        if (left <= 0) answer(null);
      }, 100);
    }
    question();
  }

  /* ---------- 3. Clock Reflex ---------- */
  function reflex(host) {
    stop();
    host.textContent = '';
    let left = 60, score = 0, streak = 0, right = 0, asked = 0, q = null, locked = false, timer = null, alive = true;
    const bar = h('i', { style: 'width:100%' });
    const stats = h('div', { class: 'stats' }), text = h('h2'), result = h('p', { class: 'answer' });
    const dial = Facts.clockDial((hr, btn) => {
      if (locked || !alive) return;
      locked = true;
      asked++;
      const gap = Facts.hourGap(hr, q.hour);
      if (gap <= 1) { right++; streak++; score += (gap === 0 ? 150 : 100) + Math.min(streak - 1, 5) * 20; sound.play('good'); result.textContent = gap === 0 ? 'Exactly right!' : 'Close enough: ' + q.hour + ' o\'clock'; }
      else { streak = 0; left -= 3; sound.play('bad'); result.textContent = short(q.to) + ' is at ' + q.hour + ' o\'clock (−3 s)'; }
      btn.classList.add(gap <= 1 ? 'good' : 'bad');
      dial.querySelector(`[data-hour="${q.hour}"]`).classList.add('good');
      if (branch(q.to).seg) store.mark('seg:' + q.to, gap <= 1);
      setTimeout(() => { if (alive) ask(); }, gap <= 1 ? 600 : 1300);
    });
    function ask() {
      const facing = right >= 5 && Math.random() < 0.45;
      q = Facts.clockQuestion(undefined, facing);
      dial.querySelectorAll('button').forEach(b => b.classList.remove('good', 'bad'));
      text.textContent = q.text;
      locked = false;
      stats.textContent = '';
      stats.append(h('span', {}, t('score') + ' ' + score), h('span', {}, right + ' / ' + asked), streak > 1 ? h('span', { class: 'tag ok' }, 'Streak ×' + streak) : '');
    }
    const box = h('div', { class: 'card play' }, stats, h('div', { class: 'timebar' }, bar), text, dial, result, h('button', { class: 'btn', onclick: () => menu(host) }, 'Quit'));
    host.append(box);
    current = () => { alive = false; clearInterval(timer); };
    timer = setInterval(() => {
      if (!box.isConnected) { clearInterval(timer); return; }
      left -= 0.1;
      bar.style.width = Math.max(0, left / 60 * 100) + '%';
      if (left <= 0) {
        current(); current = null;
        finish(host, 'reflex', 'Clock Reflex', score, right >= 18 ? 3 : right >= 12 ? 2 : right >= 5 ? 1 : 0, [`${right} of ${asked} openings placed correctly.`], () => reflex(host));
      }
    }, 100);
    sound.play('go');
    ask();
  }

  /* ---------- menu ---------- */
  function menu(host) {
    stop();
    host.textContent = '';
    heading(host, true);
    const best = k => h('span', { class: 'tag' }, t('best') + ' ' + (store.db.highs[k] || 0));
    host.append(h('div', { class: 'game-grid' },
      h('div', { class: 'card' }, h('h2', {}, 'Foreign Body Rescue'), h('p', {}, 'An object is stuck in a segment. Drive the scope there and grab it before the oxygen meter runs down. Wall hits cost oxygen. Five rescues.'),
        Object.entries(LEVELS).map(([k, v]) => [h('div', { class: 'row between' }, h('button', { class: 'btn ' + (k === 'cadet' ? 'primary' : k === 'fellow' ? 'accent' : ''), onclick: () => rescue(host, k) }, v.name), best('rescue-' + k)), h('p', { class: 'muted small' }, v.desc)])),
      h('div', { class: 'card' }, h('h2', {}, 'Name That Opening'), h('p', {}, 'Ten live views from inside the airway. Name the marked opening before time runs out. Streaks multiply the score.'),
        h('div', { class: 'row between' }, h('button', { class: 'btn primary', onclick: () => namer(host, false) }, 'Normal'), best('namer')),
        h('div', { class: 'row between' }, h('button', { class: 'btn accent', onclick: () => namer(host, true) }, 'Rotated scope'), best('namer-hard'))),
      h('div', { class: 'card' }, h('h2', {}, 'Clock Reflex'), h('p', {}, 'Sixty seconds. Tap the clock position of each opening. After five correct answers, some questions switch to facing the patient.'),
        h('div', { class: 'row between' }, h('button', { class: 'btn primary', onclick: () => reflex(host) }, t('start')), best('reflex')))),
      h('p', { class: 'source' }, 'Games train anatomy and orientation only. They do not model real foreign body removal or certify any skill.'));
  }

  views.games = main => {
    const host = h('div', {});
    main.append(h('header', { class: 'page-head' }, h('h1', {}, t('games')), h('p', {}, 'Learn the airway by playing. Turn the sound on.')), host);
    menu(host);
    return stop;
  };
  window.Games = { rescue, namer, reflex, JUNCTIONS };
})();
