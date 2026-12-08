/* Quiz and review: clinical questions, clock face, labels on the tree, weak spots, history. */
(function () {
  const { h, s, store, t, sound, tree, views, card, branch, label, short, segments, shuffle, pick } = UI;

  const allMcq = () => LEARN.mcq.concat(store.db.mcq);
  const box = key => (store.db.items[key] || { box: 0 }).box;
  /* weakest and unseen first, with a little shuffling */
  const weakest = (list, keyOf, n) => shuffle(list).sort((a, b) => box(keyOf(a)) - box(keyOf(b))).slice(0, n);

  views.quiz = main => {
    const host = h('div', {});
    main.append(h('header', { class: 'page-head' }, h('h1', {}, t('quiz')), h('p', {}, 'Questions you get wrong come back sooner.')), host);

    function result(title, score, total) {
      store.addScore(title, score, total);
      sound.play(score / total >= 0.7 ? 'win' : 'lose');
      host.textContent = '';
      host.append(h('div', { class: 'card play pop' }, h('h2', {}, title), h('p', { class: 'answer' }, `${t('score')}: ${score} / ${total}`),
        h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: home }, t('done')))));
    }

    /* run a list of {title, prompt, options, answer, why, key} */
    function run(title, items) {
      let i = 0, score = 0;
      function show() {
        if (i >= items.length) { result(title, score, items.length); return; }
        const q = items[i];
        let done = false;
        const out = h('div', {});
        const choices = q.options.map((o, k) => h('button', { class: 'choice', onclick: () => {
          if (done) return;
          done = true;
          const ok = k === q.answer;
          if (ok) score++;
          choices[q.answer].classList.add('good');
          if (!ok) choices[k].classList.add('bad');
          sound.play(ok ? 'good' : 'bad');
          store.mark(q.key, ok);
          out.append(h('p', { class: 'answer' }, ok ? t('correct') : t('wrong')), h('p', {}, q.why), h('p', { class: 'source' }, q.source),
            h('button', { class: 'btn primary', onclick: () => { i++; show(); } }, t('next') + ' ›'));
        } }, o));
        host.textContent = '';
        host.append(h('div', { class: 'card play' }, h('div', { class: 'stats' }, h('span', {}, (i + 1) + ' / ' + items.length), h('span', { class: 'tag' }, q.topic)),
          h('h2', {}, q.prompt), h('div', { class: 'choices' }, choices), out,
          h('div', { class: 'row' }, h('button', { class: 'btn', onclick: home }, 'Quit'))));
      }
      show();
    }

    const mcqItem = q => ({ prompt: q.q, options: q.options, answer: q.answer, why: q.why, source: q.source, topic: q.topic, key: 'mcq:' + q.id });

    function clockItem(c) {
      const facing = Math.random() < 0.35;
      const q = Facts.clockQuestion(c, facing);
      const hours = shuffle([q.hour, (q.hour + 2) % 12 || 12, (q.hour + 5) % 12 || 12, (q.hour + 8) % 12 || 12]);
      return { prompt: q.text, options: hours.map(x => 'About ' + x + ' o\'clock'), answer: hours.indexOf(q.hour), why: short(q.to) + (facing ? ': facing the patient turns the picture by 180 degrees.' : ' is at about ' + q.hour + ' o\'clock from behind the head.'), source: 'Calculated from the 3D model.', topic: 'Orientation', key: branch(q.to).seg ? 'seg:' + q.to : 'clock:' + q.to };
    }

    function segmentItem(b) {
      const same = segments().filter(x => x.id !== b.id);
      const options = shuffle([b].concat(shuffle(same).slice(0, 3)));
      const c = card(b.id);
      const kind = Math.random() < 0.5;
      return {
        prompt: kind ? `Which code is the ${c.name.toLowerCase()}?` : `${b.code} is the:`,
        options: options.map(x => kind ? x.code : card(x.id).name),
        answer: options.indexOf(b), why: c.look + ' ' + c.ct, source: c.source, topic: 'Segments', key: 'seg:' + b.id
      };
    }

    function labelsGame(side) {
      const list = segments().filter(b => side === 'all' || (side === 'right' ? b.id[0] === 'r' : b.id[0] === 'l'));
      const diagram = tree(Facts.normal(), { labels: false, upper: false, onPick: id => place(id) });
      const bank = h('div', { class: 'wrap labels-bank' });
      const status = h('p', { class: 'answer' }, 'Tap a code, then tap its branch on the tree.');
      let chosen = null, right = 0, errors = 0;
      const chips = shuffle(list).map(b => {
        const c = h('button', { class: 'chip', onclick: () => { chosen = { b, c }; bank.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c)); } }, b.code);
        bank.appendChild(c);
        return c;
      });
      function place(id) {
        if (!chosen) { status.textContent = 'Choose a code first.'; return; }
        if (id === chosen.b.id) {
          right++; sound.play('good'); store.mark('seg:' + id, true);
          const end = chosen.b.map;
          diagram.marks.appendChild(s('text', { x: end[0], y: end[1] + 1.5, 'text-anchor': 'middle', class: 'tl sel' }, chosen.b.code));
          diagram.flag(id, 'seen');
          chosen.c.remove(); chosen = null;
          status.textContent = right + ' of ' + chips.length + ' placed.';
          if (right === chips.length) result('Label the tree', Math.max(0, chips.length - errors), chips.length);
        } else {
          errors++; sound.play('bad'); store.mark('seg:' + chosen.b.id, false);
          status.textContent = 'Not that branch. Dashed branches point backward.';
        }
      }
      host.textContent = '';
      host.append(h('div', { class: 'card play' }, h('h2', {}, 'Label the tree'), bank, status, diagram.el,
        h('div', { class: 'row' }, h('button', { class: 'btn', onclick: home }, 'Quit'))));
    }

    function weakRun() {
      const segs = weakest(segments(), b => 'seg:' + b.id, 5).map(segmentItem);
      const qs = weakest(allMcq(), q => 'mcq:' + q.id, 5).map(mcqItem);
      run('Weak spots', shuffle(segs.concat(qs)));
    }

    function history() {
      const rows = store.db.history.filter(x => x.total).slice(-20);
      return h('div', { class: 'card' }, h('h2', {}, 'Your scores'),
        rows.length ? h('div', { class: 'bars' }, rows.map(x => h('i', { style: `height:${Math.round(x.score / x.total * 100)}%`, title: `${x.mode}: ${x.score}/${x.total} on ${new Date(x.at).toLocaleDateString()}` }))) : h('p', { class: 'muted' }, 'No quiz taken yet.'),
        rows.length ? h('p', { class: 'muted small' }, 'Last ' + rows.length + ' results, as percent correct.') : null);
    }
    function competency() {
      return h('div', { class: 'card' }, h('h2', {}, 'Knowledge by lobe'),
        ['RUL', 'RML', 'RLL', 'LUL', 'LING', 'LLL'].map(lobe => {
          const list = segments().filter(b => b.lobe === lobe);
          const pct = Math.round(list.reduce((a, b) => a + Math.min(3, box('seg:' + b.id)), 0) / (list.length * 3) * 100);
          return h('div', { class: 'lobe-row' }, h('span', {}, AIRWAY.LOBES[lobe].name), h('div', { class: 'meter' }, h('i', { style: `width:${pct}%;background:${AIRWAY.LOBES[lobe].color}` })), h('b', {}, pct + '%'));
        }),
        h('p', { class: 'source' }, 'This reflects answers in this app only. It does not certify procedural competence.'));
    }

    function home() {
      host.textContent = '';
      const tile = (title, text, go) => h('button', { class: 'tile', onclick: go }, h('b', {}, title), h('span', {}, text));
      host.append(
        h('div', { class: 'tiles' },
          tile('Clinical questions', '10 questions with explanations', () => run('Clinical questions', weakest(allMcq(), q => 'mcq:' + q.id, 10).map(mcqItem))),
          tile('Clock face', '10 orientation questions, both positions', () => run('Clock face', shuffle(Facts.clockFacts().filter(c => c.off >= 0.45).map((c, i) => i)).slice(0, 10).map(clockItem))),
          tile('Segment names', '10 codes and names', () => run('Segment names', weakest(segments(), b => 'seg:' + b.id, 10).map(segmentItem))),
          tile('Label the tree: right', 'Place RB1 to RB10', () => labelsGame('right')),
          tile('Label the tree: left', 'Place the left segments', () => labelsGame('left')),
          tile('Review weak spots', 'Mixed, weakest first', weakRun),
          h('a', { class: 'tile', href: '#/games' }, h('b', {}, 'Name the opening'), h('span', {}, 'Live 3D views, in Games'))),
        h('div', { style: 'height:14px' }), competency(), history());
    }
    home();
  };
})();
