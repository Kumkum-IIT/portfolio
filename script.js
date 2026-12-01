// Small KnowNow board demo: mood -> 11 face-down tiles -> reveal one, one re-roll.
(() => {
  const TILES = {
    '🧭': { kind: 'Go somewhere', low: 'Walk a street near you that you have never walked down.', ok: 'Find a café or library you have never been to and spend 20 minutes there.', high: 'Take a bus to a stop you have never got off at and explore for an hour.' },
    '🧠': { kind: 'Learn something', low: 'Look up how one object on your desk is made.', ok: 'Ask someone older how they learned their favourite skill.', high: 'Teach a friend something you learned this week in five minutes.' },
    '🔧': { kind: 'Unstick something', low: 'Fix one small thing you have been ignoring.', ok: 'Reply to the message you have been putting off.', high: 'Book the appointment you keep postponing.' },
    '🎲': { kind: 'See what happens', low: 'Order the item you would never pick.', ok: 'Let a coin flip decide your lunch.', high: 'Say yes to the next invitation you get today.' },
    '🔑': { kind: 'Open a door', low: 'Send a thank-you note to someone who helped you.', ok: 'Ask a shopkeeper how they started their business.', high: 'Introduce yourself to someone at work you have never spoken to.' },
    '🗺️': { kind: 'Map your world', low: 'Sketch the route you take every day from memory.', ok: 'Find the oldest building within a kilometre of you.', high: 'Plan and lead a mini walking tour for a friend.' },
    '💥': { kind: 'Break a pattern', low: 'Take a different route home.', ok: 'Spend an hour with your phone in another room.', high: 'Do one thing today you usually say "maybe later" to.' },
    '🪛': { kind: 'Make or repair', low: 'Sew on a loose button.', ok: 'Cook something with only what is already in the kitchen.', high: 'Build or repair something and give it to someone.' },
    '🎭': { kind: 'Step on stage', low: 'Read one paragraph aloud to yourself, slowly.', ok: 'Share a story in a group chat as a voice note.', high: 'Speak up first in your next meeting or class.' },
    '📖': { kind: 'Read the room', low: 'Read a page of something outside your usual genre.', ok: 'Ask someone what they are reading and why.', high: 'Swap a book with a friend and discuss it this week.' },
    '🌀': { kind: 'Wildcard', low: 'Spend ten minutes outside without headphones.', ok: 'Compliment a stranger on something specific.', high: 'Volunteer an hour somewhere nearby.' },
  };
  const effort = { low: '1 · quiet', ok: '3 · steady', high: '5 · exposed' };

  const q = document.getElementById('demo-q');
  const moods = document.getElementById('moods');
  const board = document.getElementById('board');
  const note = document.getElementById('demo-note');
  let mood, turns;

  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(p => p[1]);

  function deal(m) {
    mood = m; turns = 0;
    moods.hidden = true; board.hidden = false;
    q.textContent = 'Turn one over.';
    note.innerHTML = 'Each face hints at the <em>kind</em> of challenge. You get one re-roll.';
    board.innerHTML = '';
    shuffle(Object.keys(TILES)).forEach((e, i) => {
      const b = document.createElement('button');
      b.textContent = e;
      b.style.animationDelay = `${i * 40}ms`;
      b.setAttribute('aria-label', TILES[e].kind);
      b.title = TILES[e].kind;
      b.onclick = () => reveal(b, e);
      board.appendChild(b);
    });
  }

  function reveal(btn, e) {
    turns++;
    const t = TILES[e];
    board.querySelectorAll('button').forEach(b => { b.classList.remove('picked'); });
    btn.style.animationDelay = '0ms';
    btn.classList.add('picked');
    btn.disabled = true;
    const final = turns >= 2;
    q.textContent = final ? "Today's challenge" : t.kind;
    note.innerHTML = `<strong>${t[mood]}</strong>Effort ${effort[mood]}. ` +
      (final ? 'That is the one for today.' : 'Keep it, or turn one more.');
    if (!final) {
      const keep = document.createElement('button');
      keep.textContent = 'Keep this one';
      keep.onclick = () => { turns = 1; reveal(btn, e); };
      note.appendChild(document.createElement('br'));
      note.appendChild(keep);
    } else {
      board.querySelectorAll('button:not(.picked)').forEach(b => b.disabled = true);
      const again = document.createElement('button');
      again.textContent = 'Start over';
      again.onclick = () => { board.hidden = true; moods.hidden = false; q.textContent = 'How are you feeling today?'; note.textContent = 'Tap a mood to deal the board.'; };
      note.appendChild(document.createElement('br'));
      note.appendChild(again);
    }
  }

  moods.querySelectorAll('button').forEach(b => b.onclick = () => deal(b.dataset.mood));
})();

// ---------- Site interactions ----------
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Theme toggle
  $('#theme').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    localStorage.setItem('theme', next);
    $('meta[name="theme-color"]').content = next === 'dark' ? '#09090f' : '#f8f7f4';
  });

  // Mobile menu
  const menu = $('#menu'), menuBtn = $('#menu-btn');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Scroll: progress bar, nav shadow, back-to-top, timeline fill
  const bar = $('#progress'), nav = $('#nav'), toTop = $('#to-top'), tl = $('#timeline');
  let ticking = false;
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
    nav.classList.toggle('scrolled', scrollY > 20);
    toTop.classList.toggle('show', scrollY > innerHeight);
    const r = tl.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .7 - r.top) / r.height));
    tl.style.setProperty('--tl', p.toFixed(3));
    if (scrollY < innerHeight * .5) $$('#menu a.active').forEach(a => a.classList.remove('active'));
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  // Scrollspy
  const links = $$('#menu a[href^="#"]');
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(l => { const s = $(l.getAttribute('href')); if (s) spy.observe(s); });

  // Reveal on scroll, staggered within each parent
  const groups = new Map();
  $$('.reveal').forEach(el => {
    const k = el.parentElement;
    const i = groups.get(k) || 0;
    groups.set(k, i + 1);
    el.style.setProperty('--d', `${Math.min(i, 6) * 70}ms`);
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  $$('.reveal, .bars').forEach(el => io.observe(el));

  // Count-up stats
  const fmt = (v, d, sep) => sep
    ? Math.round(v).toLocaleString('en-US')
    : v.toFixed(d);
  const counter = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      counter.unobserve(en.target);
      const el = en.target, end = parseFloat(el.dataset.count), d = +(el.dataset.decimals || 0), sep = !!el.dataset.sep;
      if (reduced) { el.textContent = fmt(end, d, sep); return; }
      const t0 = performance.now(), dur = 1400;
      const step = t => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
        el.textContent = fmt(end * e, d, sep);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: .6 });
  $$('[data-count]').forEach(el => counter.observe(el));

  // Rotating role line
  const roles = ['Data analyst at ANNAM.AI', 'Building evals for an agriculture SLM', 'Applied ML: LoRA, RAG, VLMs', 'Founder of KnowNow', 'Published at ICA 2026 (Springer)'];
  const rot = $('#rotator');
  if (rot && !reduced) {
    let i = 0;
    setInterval(() => {
      rot.firstElementChild.classList.add('out');
      setTimeout(() => {
        i = (i + 1) % roles.length;
        const s = document.createElement('span');
        s.textContent = roles[i];
        rot.replaceChildren(s);
      }, 380);
    }, 2800);
  }

  // Filters (work + projects) and project search
  const search = $('#proj-search'), empty = $('#proj-empty');
  const replay = el => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
  const applyProjects = () => {
    const grid = $('#proj-grid');
    const f = $('.filters[data-target="#proj-grid"] .active').dataset.filter;
    const q = (search.value || '').trim().toLowerCase();
    let shown = 0;
    $$('.proj', grid).forEach(el => {
      const ok = (f === 'all' || el.dataset.tags.split(' ').includes(f)) && (!q || el.textContent.toLowerCase().includes(q));
      const wasHidden = el.classList.contains('is-filtered-out');
      el.classList.toggle('is-filtered-out', !ok);
      if (ok) { shown++; el.classList.add('in'); if (wasHidden) replay(el); }
    });
    empty.hidden = shown > 0;
  };
  $$('.filters').forEach(group => {
    const target = $(group.dataset.target);
    $$('button', group).forEach(b => b.setAttribute('aria-pressed', b.classList.contains('active')));
    group.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      $$('button', group).forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', b === btn); });
      if (target.id === 'proj-grid') return applyProjects();
      const f = btn.dataset.filter;
      [...target.children].forEach(el => {
        const ok = f === 'all' || el.dataset.tags.split(' ').includes(f);
        el.classList.toggle('is-filtered-out', !ok);
        if (ok) { el.classList.add('in'); replay(el); }
      });
    });
  });
  const allCount = $('.filters[data-target="#proj-grid"] .count');
  if (allCount) allCount.textContent = $$('#proj-grid .proj').length;
  search.addEventListener('input', applyProjects);
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); search.focus(); }
  });

  // Spotlight + gentle tilt on cards
  if (finePointer) {
    $$('.card, .proj, .skill, .pub, .tl-card, .edu-card').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
        if (!reduced && el.matches('.proj, .skill')) {
          const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          el.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-3px)`;
        }
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    if (!reduced) $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .25}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  // Copy email
  const toast = $('#toast');
  let toastTimer;
  const showToast = msg => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
  };
  $('#copy-email').addEventListener('click', async e => {
    const email = e.currentTarget.dataset.email;
    try { await navigator.clipboard.writeText(email); showToast('Email copied ✓'); }
    catch { showToast(email); }
  });

  // Certificate lightbox
  const lb = $('#lightbox'), lbImg = $('#lb-img'), lbOpen = $('#lb-open');
  if (lb.showModal) {
    $$('a[data-lightbox]').forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      lbImg.src = a.getAttribute('href');
      lbImg.alt = a.textContent.replace('↗', '').trim();
      lbOpen.href = a.getAttribute('href');
      lb.showModal();
    }));
    $('#lb-close').addEventListener('click', () => lb.close());
    lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  }
})();
