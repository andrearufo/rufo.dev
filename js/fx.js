// Effetti della pagina, condivisi da IT ed EN (le battute seguono <html lang>).

// Sfondo dell'apertura: griglia di punti che ondeggia piano e si accende attorno al cursore.
(() => {
  const hero = document.getElementById('top');
  const cv = document.createElement('canvas');
  cv.className = 'dots';
  cv.setAttribute('aria-hidden', 'true');
  hero.prepend(cv);
  const ctx = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GAP = 28;
  let w, h, dpr, color, accent, mx = -1e4, my = -1e4, visible = true;

  const size = () => {
    dpr = devicePixelRatio || 1;
    w = cv.width = hero.offsetWidth * dpr;
    h = cv.height = hero.offsetHeight * dpr;
    const s = getComputedStyle(document.documentElement);
    color = s.getPropertyValue('--color-text-muted').trim();
    accent = s.getPropertyValue('--color-accent').trim();
  };

  const draw = t => {
    ctx.clearRect(0, 0, w, h);
    const g = GAP * dpr;
    for (let x = g / 2; x < w; x += g) {
      for (let y = g / 2; y < h; y += g) {
        const wave = still ? 0 : Math.sin(x / 140 + y / 210 + t / 1400);
        const near = Math.max(0, 1 - Math.hypot(x - mx, y - my) / dpr / 180); // 1 sotto il cursore, 0 lontano
        ctx.fillStyle = near > .05 ? accent : color;
        ctx.globalAlpha = .3 + near * .7;
        ctx.beginPath();
        ctx.arc(x + wave * 3 * dpr, y, (1.1 + wave * .35 + near * 2.6) * dpr, 0, 7);
        ctx.fill();
      }
    }
  };

  // ridisegna solo mentre l'apertura è visibile
  const loop = t => { if (visible) draw(t); requestAnimationFrame(loop); };

  hero.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect();
    mx = (e.clientX - r.left) * dpr; my = (e.clientY - r.top) * dpr;
    if (still) draw(0);
  });
  hero.addEventListener('pointerleave', () => { mx = my = -1e4; if (still) draw(0); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
  addEventListener('resize', () => { size(); draw(0); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { size(); draw(0); });

  size();
  still ? draw(0) : requestAnimationFrame(loop);
})();

// Mascotte: una finestra di terminale con gli occhi. Entra dopo l'apertura, segue il cursore
// e commenta ogni sezione una volta. Cliccandola salta; la × la nasconde per sempre.
(() => {
  const T = {
    it: {
      lines: {
        about: 'Ciao! Sono il terminale di Andrea. Ti faccio da guida.',
        services: 'Sei cose. Lui le fa tutte, io guardo.',
        work: 'Progetti veri, niente lorem ipsum.',
        technology: 'Laravel e Vue. Il resto lo installiamo.',
        opensource: 'Prova Tris∞: non finisce mai in pareggio.',
        approach: 'Prima capire. Me lo ripete sempre.',
        background: '16 anni di git log.',
        contact: 'Scrivigli! Io intanto tengo il cursore acceso.'
      },
      pokes: ['Ehi, solletico!', 'sudo make me a sandwich', '$ git commit -m "ciao"', 'Compilo... fatto.'],
      body: 'Mascotte: clicca per un messaggio',
      close: 'Nascondi la mascotte'
    },
    en: {
      lines: {
        about: 'Hi! I\'m Andrea\'s terminal. I\'ll show you around.',
        services: 'Six things. He does them all, I watch.',
        work: 'Real projects, no lorem ipsum.',
        technology: 'Laravel and Vue. The rest we install.',
        opensource: 'Try Tris∞: it never ends in a draw.',
        approach: 'Understand first. He keeps telling me.',
        background: '16 years of git log.',
        contact: 'Write to him! I\'ll keep the cursor blinking.'
      },
      pokes: ['Hey, that tickles!', 'sudo make me a sandwich', '$ git commit -m "hi"', 'Compiling... done.'],
      body: 'Mascot: click for a message',
      close: 'Hide the mascot'
    }
  }[document.documentElement.lang] || null;
  if (!T) return;

  const el = document.createElement('div');
  el.className = 'mascot is-away';
  el.innerHTML = `
    <p class="mascot-bubble" role="status" aria-live="polite"></p>
    <button class="mascot-body" type="button" aria-label="${T.body}">
      <svg viewBox="0 0 64 56" aria-hidden="true">
        <rect x="2" y="2" width="60" height="52" rx="10" class="m-frame"/>
        <circle cx="11" cy="10" r="2"/><circle cx="18" cy="10" r="2"/><circle cx="25" cy="10" r="2"/>
        <g class="m-eyes"><g><ellipse cx="22" cy="31" rx="6" ry="7"/><circle class="m-pupil" cx="22" cy="31" r="3"/></g>
        <g><ellipse cx="42" cy="31" rx="6" ry="7"/><circle class="m-pupil" cx="42" cy="31" r="3"/></g></g>
        <rect class="m-cursor" x="29" y="44" width="6" height="3" rx="1"/>
      </svg>
    </button>
    <button class="mascot-close" type="button" aria-label="${T.close}">×</button>`;
  if (localStorage.getItem('mascot-off')) return;
  document.body.append(el);

  const bubble = el.querySelector('.mascot-bubble');
  let timer;
  const say = text => {
    bubble.textContent = text;
    el.classList.add('is-talking');
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove('is-talking'), 4000);
  };

  // le pupille seguono il cursore, al massimo 2.5px dal centro
  const svg = el.querySelector('svg'), pupils = el.querySelectorAll('.m-pupil');
  addEventListener('pointermove', e => {
    const r = svg.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const k = 2.5 / Math.max(1, Math.hypot(dx, dy) / 40);
    const c = v => Math.max(-2.5, Math.min(2.5, v / 40 * k));
    pupils.forEach(p => p.style.transform = `translate(${c(dx)}px, ${c(dy)}px)`);
  }, { passive: true });

  // una battuta per sezione, quando la sezione arriva a metà schermo
  const seen = new Set();
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting || seen.has(e.target.id)) return;
    seen.add(e.target.id);
    say(T.lines[e.target.id]);
  }), { rootMargin: '-45% 0px -45% 0px' });
  Object.keys(T.lines).forEach(id => { const s = document.getElementById(id); if (s) io.observe(s); });

  // resta nascosta finché l'apertura è visibile, così non copre il testo dell'hero
  new IntersectionObserver(([e]) => el.classList.toggle('is-away', e.isIntersecting), { threshold: .35 })
    .observe(document.getElementById('top'));

  el.querySelector('.mascot-body').onclick = () => {
    el.classList.remove('is-hop'); void el.offsetWidth; el.classList.add('is-hop');
    say(T.pokes[Math.floor(Math.random() * T.pokes.length)]);
  };
  el.querySelector('.mascot-close').onclick = () => { el.remove(); localStorage.setItem('mascot-off', 1); };
})();
