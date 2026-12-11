(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const P = window.PROJECTS || [];
  const GROUPS = { design: 'Diseño & Branding', marketing: 'Marketing & Contenido', video: 'Video & Producción', web: 'Web & E-commerce' };
  const ARROW = '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- Work grid ---------- */
  const grid = $('#grid');
  grid.innerHTML = P.map((p, i) => `
    <button class="card-p ${p.span === 2 ? 'span2' : ''} ${p.videos || p.clips ? 'play' : ''}" data-i="${i}" data-g="${(p.groups || [p.group]).join(' ')}" aria-label="Abrir proyecto ${p.title}">
      <div class="im"><img src="${p.cover}" alt="" loading="lazy" style="object-position:${p.pos}"></div>
      <span class="num glass">${String(i + 1).padStart(2, '0')}</span>
      <span class="go">${ARROW}</span>
      <div class="info glass"><div><h3>${p.title}</h3><p class="meta">${p.tags.join(' · ')}</p></div><span class="yr">${p.year}</span></div>
    </button>`).join('');
  const cards = $$('.card-p', grid);
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { setTimeout(() => e.target.classList.add('in'), (e.target.dataset.stag || 0) * 90); io.unobserve(e.target); }
  }), { threshold: .08 });
  cards.forEach(c => io.observe(c));

  /* filters */
  $$('.pill').forEach(b => b.addEventListener('click', () => {
    $$('.pill').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b); });
    const f = b.dataset.f;
    grid.classList.toggle('flat', f !== 'all');
    let n = 0;
    cards.forEach(c => {
      const show = f === 'all' || c.dataset.g.split(' ').includes(f);
      c.classList.toggle('gone', !show);
      if (show) { c.classList.remove('in'); c.dataset.stag = n++; requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => c.classList.add('in'), n * 70))); }
    });
  }));

  /* ---------- Reveal on scroll ---------- */
  const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => { if (!el.closest('.hero')) rio.observe(el); });

  /* count up */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const to = +e.target.dataset.count; let t0;
    const step = t => { t0 ??= t; const k = Math.min((t - t0) / 1400, 1); e.target.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- Progress, nav hide, active link ---------- */
  const bar = $('.progress i'), navWrap = $('.nav-wrap'); let lastY = 0;
  const links = $$('.nav-links a');
  const secs = links.map(a => $(a.getAttribute('href')));
  addEventListener('scroll', () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    navWrap.classList.toggle('away', y > lastY && y > 400 && !$('.mobile-menu:not([hidden])'));
    lastY = y;
    let cur = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === cur));
  }, { passive: true });

  /* mobile menu */
  const burger = $('.burger'), mm = $('.mobile-menu');
  const toggleMenu = open => { burger.setAttribute('aria-expanded', open); mm.hidden = !open; };
  burger.addEventListener('click', () => toggleMenu(mm.hidden));
  $$('a', mm).forEach(a => a.addEventListener('click', () => toggleMenu(false)));

  /* ---------- Cursor, magnetic, parallax ---------- */
  if (fine && !reduce) {
    const cur = $('.cursor'); let x = 0, y = 0, tx = 0, ty = 0;
    addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; cur.classList.remove('hide'); });
    document.addEventListener('mouseleave', () => cur.classList.add('hide'));
    (function loop() { x += (tx - x) * .2; y += (ty - y) * .2; cur.style.transform = `translate(${x}px,${y}px)`; requestAnimationFrame(loop); })();
    document.addEventListener('mouseover', e => cur.classList.toggle('big', !!e.target.closest('a,button,.card-p,input,textarea')));

    $$('.magnetic').forEach(m => {
      m.addEventListener('mousemove', e => { const r = m.getBoundingClientRect(); m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
      m.addEventListener('mouseleave', () => m.style.transform = '');
    });
    // card tilt
    cards.forEach(c => {
      c.addEventListener('mousemove', e => { const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(1000px) rotateY(${px * 5}deg) rotateX(${-py * 5}deg) translateY(-4px)`; });
      c.addEventListener('mouseleave', () => c.style.transform = '');
    });
    // hero parallax
    const hero = $('.hero'), ph = $('[data-parallax]'), orbs = $$('.hero .orb'), chips = $$('.hero .chip,.hero .badge');
    hero.addEventListener('mousemove', e => {
      const px = e.clientX / innerWidth - .5, py = e.clientY / innerHeight - .5;
      ph.style.transform = `translate(${px * -14}px,${py * -14}px)`;
      orbs.forEach((o, i) => o.style.translate = `${px * (40 + i * 25)}px ${py * (40 + i * 25)}px`);
      chips.forEach((c, i) => c.style.translate = `${px * (24 + i * 8)}px ${py * (24 + i * 8)}px`);
    });
  }

  /* ---------- Project viewer ---------- */
  const V = $('#viewer'), body = $('.v-body', V); let cur = -1, lastFocus = null;
  const vio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); vio.unobserve(e.target); } }), { root: body, threshold: .05 });
  function render(i) {
    cur = (i + P.length) % P.length; const p = P[cur];
    $('.v-count', V).textContent = `${String(cur + 1).padStart(2, '0')} / ${String(P.length).padStart(2, '0')}`;
    $('.v-cat', V).textContent = (p.groups || [p.group]).map(g => GROUPS[g]).join(' · ');
    $('#v-title').textContent = p.title;
    $('.v-desc', V).textContent = p.desc;
    $('.v-client', V).textContent = p.client; $('.v-year', V).textContent = p.year;
    $('.v-tags', V).innerHTML = p.tags.map(t => `<span>${t}</span>`).join('');
    const url = 'https://doraschafer.myportfolio.com/' + p.slug;
    $('.v-actions', V).innerHTML = (p.link ? `<a class="btn btn-lime btn-sm" target="_blank" rel="noopener" href="${p.link[1]}"><span>${p.link[0]}</span><b class="ico">${ARROW}</b></a>` : '') +
      (p.slug ? `<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${url}"><span>Ver caso completo</span></a>` : '');
    body.scrollTop = 0; vio.disconnect();
    if (p.clips) {
      body.innerHTML = `<h4 class="v-label">Videos</h4>
        <div class="v-clips">${p.clips.map(([src, poster, name]) => `<video controls playsinline preload="none" poster="${poster}" src="${src}" aria-label="${p.title}, ${name}"></video>`).join('')}</div>
        <h4 class="v-label">Gráficas</h4>
        <div class="v-shots">${p.gallery.map(([s, w, h]) => `<figure class="v-fig"><img src="${s}" width="${w}" height="${h}" loading="lazy" alt="${p.title}"></figure>`).join('')}</div>`;
      const vids = $$('video', body);
      vids.forEach(v => v.addEventListener('play', () => vids.forEach(o => o !== v && o.pause())));
      $$('.v-fig', body).forEach(f => vio.observe(f));
    } else if (p.gallery) {
      body.innerHTML = p.gallery.map(([s, w, h]) => `<figure class="v-fig ${p.id === 'logos' ? 'logo' : ''}"><img src="${s}" width="${w}" height="${h}" loading="lazy" alt="${p.title}"></figure>`).join('');
      $$('.v-fig', body).forEach(f => vio.observe(f));
    } else if (p.videos) {
      body.innerHTML = `<div class="v-vids">${p.videos.map(id => `<div class="v-vid"><iframe loading="lazy" allowfullscreen allow="autoplay; fullscreen" title="${p.title}" src="https://www-ccv.adobe.io/v1/player/ccv/${id}/embed?bgcolor=%23191919&lazyLoading=true&api_key=BehancePro2View"></iframe></div>`).join('')}</div>`;
    } else {
      body.innerHTML = `<div class="v-fig in" style="opacity:1"><img src="${p.cover}" alt="${p.title}"></div><div class="v-note glass">El material completo de este proyecto está en mi portfolio online.</div>`;
    }
  }
  function open(i) {
    lastFocus = document.activeElement; render(i); V.hidden = false;
    requestAnimationFrame(() => V.classList.add('open')); document.documentElement.style.overflow = 'hidden';
    setTimeout(() => $('.v-close', V).focus(), 300);
  }
  function close() {
    $$('video', body).forEach(v => v.pause());
    V.classList.remove('open'); document.documentElement.style.overflow = '';
    setTimeout(() => { if (!V.classList.contains('open')) { V.hidden = true; body.innerHTML = ''; } }, 550); lastFocus && lastFocus.focus && lastFocus.focus();
  }
  cards.forEach(c => c.addEventListener('click', () => open(+c.dataset.i)));
  $('.v-close', V).addEventListener('click', close);
  $('.viewer-bg', V).addEventListener('click', close);
  $('.v-prev', V).addEventListener('click', () => render(cur - 1));
  $('.v-next', V).addEventListener('click', () => render(cur + 1));
  addEventListener('keydown', e => {
    if (!V.classList.contains('open') || (e.target.tagName === 'VIDEO' && e.key !== 'Escape')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') render(cur + 1);
    if (e.key === 'ArrowLeft') render(cur - 1);
  });

})();
