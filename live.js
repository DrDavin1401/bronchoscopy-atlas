/* Live view from a real bronchoscope tower through a video capture device, and the install page.
   The app only displays the video. It cannot control the machine and is not a medical device. */
(function () {
  const { h, store, sound, views, toast, L, label, segments, tree } = UI;

  const head = (title, sub) => h('header', { class: 'page-head' }, h('h1', {}, title), sub ? h('p', {}, sub) : null);
  const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  function save(blob, name) {
    const a = h('a', { href: URL.createObjectURL(blob), download: name });
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  views.live = main => {
    let stream = null, recorder = null, raf = 0, frozen = false, closed = false, here = '';
    const video = h('video', { autoplay: true, playsinline: true, muted: true });
    video.muted = true;
    const canvas = h('canvas', { class: 'live-canvas', width: 720, height: 720 });
    const g = canvas.getContext('2d');
    const status = h('p', { class: 'answer' });
    const source = h('select', { 'aria-label': 'Video device', onchange: () => start(source.value) }, h('option', { value: '' }, 'Default video device'));
    const zoom = h('input', { type: 'range', min: 1, max: 2.5, step: 0.05, value: 1 });
    const panX = h('input', { type: 'range', min: -1, max: 1, step: 0.02, value: 0 });
    const turn = h('select', {}, h('option', { value: 0 }, 'No turn'), h('option', { value: 90 }, 'Turn 90°'), h('option', { value: 180 }, 'Turn 180°'), h('option', { value: 270 }, 'Turn 270°'));
    const mask = h('input', { type: 'checkbox' });
    mask.checked = true;
    const agree = h('input', { type: 'checkbox' });
    const startBtn = h('button', { class: 'btn primary', disabled: true, onclick: () => start(source.value) }, 'Start live view');
    agree.addEventListener('change', () => { startBtn.disabled = !agree.checked; });
    const freeze = h('button', { class: 'btn', onclick: () => { frozen = !frozen; freeze.textContent = frozen ? 'Resume' : 'Freeze'; } }, 'Freeze');
    const record = h('button', { class: 'btn', onclick: toggleRecord }, '● Record');
    const gallery = h('div', { class: 'gallery' });

    function frame() {
      if (closed) return;
      raf = requestAnimationFrame(frame);
      if (frozen || !stream || video.readyState < 2) return;
      const vw = video.videoWidth, vh = video.videoHeight, side = Math.min(vw, vh) / Number(zoom.value);
      const sx = (vw - side) / 2 + Number(panX.value) * (vw - side) / 2, sy = (vh - side) / 2;
      g.fillStyle = '#000'; g.fillRect(0, 0, 720, 720);
      g.save();
      if (mask.checked) { g.beginPath(); g.arc(360, 360, 358, 0, 7); g.clip(); }
      g.translate(360, 360); g.rotate(Number(turn.value) * Math.PI / 180);
      g.drawImage(video, sx, sy, side, side, -360, -360, 720, 720);
      g.restore();
      if (here) { g.fillStyle = '#000a'; g.fillRect(250, 670, 220, 34); g.fillStyle = '#fde047'; g.font = 'bold 20px system-ui'; g.textAlign = 'center'; g.fillText(here, 360, 694); }
    }

    async function listDevices() {
      const devices = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput');
      const chosen = source.value;
      source.textContent = '';
      source.append(h('option', { value: '' }, 'Default video device'), ...devices.map((d, i) => h('option', { value: d.deviceId }, d.label || 'Video device ' + (i + 1))));
      source.value = chosen;
    }

    async function start(deviceId) {
      if (!agree.checked) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { status.textContent = 'This browser cannot open video devices. Use Chrome or Edge on a computer, and the https address.'; return; }
      stopStream();
      status.textContent = 'Opening the video device…';
      try {
        const next = await navigator.mediaDevices.getUserMedia({ audio: false, video: deviceId ? { deviceId: { exact: deviceId }, width: { ideal: 1920 }, height: { ideal: 1080 } } : { width: { ideal: 1920 }, height: { ideal: 1080 } } });
        if (closed) { next.getTracks().forEach(t => t.stop()); return; }
        stream = next;
        video.srcObject = stream;
        await video.play();
        await listDevices();
        status.textContent = 'Live: ' + (stream.getVideoTracks()[0].label || 'video device') + '. Check that this is the scope and not the computer camera.';
      } catch (e) {
        status.textContent = e.name === 'NotAllowedError' ? 'Video permission was refused. Allow the camera for this site and try again.' : e.name === 'NotFoundError' ? 'No video device found. Plug in the capture device and try again.' : 'Could not open this video device (' + e.name + '). Close other programs that use it.';
      }
    }
    function stopStream() {
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      if (stream) stream.getTracks().forEach(t => t.stop());
      stream = null; frozen = false; freeze.textContent = 'Freeze';
      g.fillStyle = '#000'; g.fillRect(0, 0, 720, 720);
    }

    function snapshot() {
      if (!stream) { toast('Start the live view first.'); return; }
      const url = canvas.toDataURL('image/jpeg', 0.92);
      const name = 'scope-' + (here || 'view') + '-' + stamp() + '.jpg';
      gallery.append(h('figure', {}, h('img', { src: url, alt: here || 'Snapshot' }), h('figcaption', {}, here || 'No segment chosen'),
        h('button', { class: 'chip', onclick: () => canvas.ownerDocument && fetch(url).then(r => r.blob()).then(b => save(b, name)) }, 'Save')));
      sound.play('tick');
    }

    function toggleRecord() {
      if (recorder && recorder.state !== 'inactive') { recorder.stop(); return; }
      if (!stream) { toast('Start the live view first.'); return; }
      if (!window.MediaRecorder || !canvas.captureStream) { toast('Recording is not supported in this browser.'); return; }
      const type = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
      const chunks = [];
      recorder = new MediaRecorder(canvas.captureStream(25), type ? { mimeType: type } : undefined);
      recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        record.textContent = '● Record';
        record.classList.remove('accent');
        const mime = recorder.mimeType || 'video/webm';
        if (chunks.length) save(new Blob(chunks, { type: mime }), 'scope-' + stamp() + (mime.includes('mp4') ? '.mp4' : '.webm'));
      };
      recorder.start(1000);
      record.textContent = '■ Stop recording';
      record.classList.add('accent');
    }

    const map = tree(Facts.normal(), { upper: false, onPick: id => { map.flag(here2, 'sel', false); here2 = id; map.flag(id, 'sel'); here = UI.short(id); where.textContent = label(id); const c = UI.card(id); tip.textContent = c.look || ''; } });
    let here2 = '';
    const where = h('b', {}, 'Tap the map to mark where you are');
    const tip = h('p', { class: 'muted small' });
    const box = h('div', { class: 'live-frame' }, canvas);

    main.append(
      head(L(['Live scope', 'ភ្ជាប់កែវឆ្លុះពិត', 'Endoscope en direct']), 'Show the picture from a real bronchoscope tower next to the airway map, for teaching.'),
      h('div', { class: 'card warn' }, h('h2', {}, 'Before you connect'), h('ul', {},
        h('li', {}, 'Teaching display only. Not a medical device: never use this screen to guide or decide patient care. Keep working from the tower\'s own monitor.'),
        h('li', {}, 'Ask your hospital\'s biomedical engineer before plugging anything into the endoscopy tower (electrical safety).'),
        h('li', {}, 'The processor may print the patient\'s name on screen. Crop it out with Zoom before any snapshot or recording, and follow consent and hospital rules.')),
        h('label', { class: 'check' }, agree, h('span', {}, 'I understand and have permission to display this video'))),
      h('div', { class: 'live' },
        h('div', { class: 'card' }, box, status,
          h('div', { class: 'row' }, startBtn, h('button', { class: 'btn', onclick: () => { stopStream(); status.textContent = 'Stopped.'; } }, 'Stop'), freeze,
            h('button', { class: 'btn', onclick: snapshot }, 'Snapshot'), record,
            h('button', { class: 'btn', onclick: () => { const f = box.requestFullscreen || box.webkitRequestFullscreen; if (f) f.call(box); else toast('Full screen is not supported here.'); } }, 'Full screen')),
          h('div', { class: 'form' }, h('label', {}, h('span', {}, 'Video device'), source), h('label', {}, h('span', {}, 'Zoom (crop)'), zoom), h('label', {}, h('span', {}, 'Move left / right'), panX), h('label', {}, h('span', {}, 'Rotation of the picture'), turn), h('label', { class: 'check' }, mask, h('span', {}, 'Round mask (hides the corners)')))),
        h('div', {}, h('div', { class: 'card' }, where, tip, map.el))),
      h('div', { class: 'card' }, h('h2', {}, 'Snapshots (this visit only)'), h('p', { class: 'muted small' }, 'They disappear when you leave this page unless you save them to your device.'), gallery),
      h('div', { class: 'card' }, h('h2', {}, 'How to connect'), h('ol', {},
        h('li', {}, 'Find a video OUTPUT on the endoscopy processor (HDMI, SDI, DVI or composite).'),
        h('li', {}, 'Use a USB video capture device that matches that output. It should be a "UVC" (plug-and-play) type.'),
        h('li', {}, 'Plug it into a computer (Windows or Mac) or a compatible Android device, open this app in Chrome or Edge, tick the box above and press Start.'),
        h('li', {}, 'Choose the capture device in "Video device".')),
        h('p', { class: 'muted small' }, 'Most iPhones and many tablets cannot read USB capture devices in the browser. Test with your own equipment first.')));
    stopStream();
    frame();
    return () => { closed = true; cancelAnimationFrame(raf); stopStream(); };
  };

  /* ---------- install on a phone or computer ---------- */
  let ask = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (location.hash.startsWith('#/install')) UI.route(); });

  views.install = main => {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    const android = /Android/.test(ua);
    const installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const online = /^https:$/.test(location.protocol) && !['localhost', '127.0.0.1'].includes(location.hostname);
    const address = location.href.split('#')[0];
    const card = (title, steps, current) => h('div', { class: 'card' + (current ? ' current' : '') }, h('h2', {}, title, current ? h('span', { class: 'tag ok' }, 'This device') : null), h('ol', {}, steps.map(s => h('li', {}, s))));
    main.append(head(L(['Install the app', 'ដំឡើងកម្មវិធី', 'Installer l\'application']), 'Free to install from the link. No app store is needed, and lessons keep working without internet.'),
      installed ? h('div', { class: 'card' }, h('p', { class: 'answer' }, 'The app is already installed on this device.')) : null,
      h('div', { class: 'card' }, h('h2', {}, 'The link to share'),
        online ? [h('p', { class: 'link-box' }, address), h('div', { class: 'row' },
          h('button', { class: 'btn primary', onclick: () => { (navigator.clipboard ? navigator.clipboard.writeText(address) : Promise.reject()).then(() => toast('Link copied.')).catch(() => toast('Press and hold the link to copy it.')); } }, 'Copy link'),
          navigator.share ? h('button', { class: 'btn', onclick: () => navigator.share({ title: 'Dr.Share Bronchoscopy Atlas', url: address }).catch(() => {}) }, 'Share') : null)]
          : h('p', {}, 'You are running the copy on your computer. Phones need the web address (https) of your published site, for example your Netlify link.'),
        ask ? h('button', { class: 'btn accent big', onclick: () => { ask.prompt(); ask.userChoice.then(() => { ask = null; UI.route(); }); } }, 'Install now') : null),
      card('Android phone or tablet', ['Open the link in Chrome.', 'Tap the menu (three dots).', 'Choose "Install app" or "Add to Home screen".'], android),
      card('iPhone or iPad', ['Open the link in Safari.', 'Tap the Share button (a square with an arrow).', 'Choose "Add to Home Screen", then "Add".'], ios),
      card('Windows, Mac or Linux computer', ['Open the link in Chrome or Edge.', 'Click the install icon at the right end of the address bar, or open the menu and choose "Install".', 'On a Mac with Safari: File, then "Add to Dock".'], !ios && !android),
      h('p', { class: 'muted small' }, 'After installing, open the app once with internet so it can save its files for offline use.'));
  };
})();
