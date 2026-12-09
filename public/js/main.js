// Z'ink Tattoo – effektek, animációk, interakciók
(function () {
  const D = window.ZINK_DESIGNS, FLASH = window.ZINK_FLASH;
  const hasGSAP = !!window.gsap;
  const isTouch = matchMedia('(hover: none)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  document.getElementById('year').textContent = new Date().getFullYear();

  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  // ================= SMOOTH SCROLL (Lenis) =================
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, touchMultiplier: 1.4 });
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else { (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(); }
    lenis.stop();
  }
  window.zinkScrollTo = (target, offset = 0) => {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset, duration: 1.4 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + offset, behavior: 'smooth' });
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    e.preventDefault(); closeMenu();
    window.zinkScrollTo(id === '#top' ? document.body : id, id === '#foglalas' ? -40 : 0);
  }));

  // ================= PRELOADER =================
  function runLoader(done) {
    const num = $('#loaderNum'), fill = $('#loaderFill'), bar = $('#loaderBar');
    if (!hasGSAP) { $('#loader').remove(); return done(); }
    const o = { v: 0 };
    gsap.timeline()
      .to(o, { v: 100, duration: 1.9, ease: 'power2.inOut', onUpdate() {
        const v = Math.round(o.v); num.textContent = v;
        fill.style.clipPath = `inset(${100 - v}% 0 0 0)`; bar.style.width = v + '%';
      } })
      .to('.loader__count, .loader__line', { opacity: 0, duration: .3 })
      .to('.loader__logo', { scale: 1.15, opacity: 0, duration: .6, ease: 'power3.in' }, '<')
      .to('#loader', { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'expo.inOut' }, '-=.2')
      .add(() => { $('#loader').remove(); done(); }, '-=.5');
  }

  // ================= SPLIT TEXT (karakterekre) =================
  $$('.split').forEach(el => {
    el.innerHTML = [...el.textContent].map(c => `<span class="ch">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  });

  function heroIntro() {
    document.body.classList.remove('is-loading');
    if (lenis) lenis.start();
    if (!hasGSAP) return;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero__title .ch', { yPercent: 120, rotate: 8, duration: 1.3, stagger: .045 })
      .from('.hero__sub', { y: 30, opacity: 0, duration: 1 }, .6)
      .from('.hero__actions > *', { y: 30, opacity: 0, stagger: .1, duration: 1 }, .75)
      .from('.nav', { yPercent: -100, opacity: 0, duration: 1 }, .4)
      .from('.hero__arm', { opacity: 0, duration: 1.6 }, .2)
      .from('.scroll-hint', { opacity: 0, duration: 1 }, 1);
  }
  runLoader(() => { heroIntro(); setTimeout(() => hasGSAP && ScrollTrigger.refresh(), 300); });

  // ================= CUSTOM CURSOR + MAGNETIC =================
  if (!isTouch && hasGSAP) {
    const c = $('#cursor'), d = $('#cursorDot'), label = $('#cursorLabel');
    const xTo = gsap.quickTo(c, 'x', { duration: .45, ease: 'power3' }), yTo = gsap.quickTo(c, 'y', { duration: .45, ease: 'power3' });
    const dx = gsap.quickTo(d, 'x', { duration: .1 }), dy = gsap.quickTo(d, 'y', { duration: .1 });
    addEventListener('mousemove', e => { xTo(e.clientX); yTo(e.clientY); dx(e.clientX); dy(e.clientY); });
    document.addEventListener('mouseover', e => {
      const t = e.target.closest('a, button, label, .card, .work, [data-cursor], .bp');
      c.classList.toggle('is-hover', !!t);
      const lab = e.target.closest('[data-cursor]');
      c.classList.toggle('is-label', !!lab); label.textContent = lab ? lab.dataset.cursor : '';
    });
    $$('[data-magnetic]').forEach(el => {
      const strength = 0.3;
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * strength, y: (e.clientY - r.top - r.height / 2) * strength, duration: .4, ease: 'power3.out' });
      });
      el.addEventListener('mouseleave', () => gsap.to(el, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1,.35)' }));
    });
  }

  // ================= NAV + MENU + PROGRESS =================
  const nav = $('#nav'); let lastY = 0;
  function onScroll(y) {
    nav.classList.toggle('is-scrolled', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > 400 && !document.body.classList.contains('menu-open'));
    lastY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }
  if (lenis) lenis.on('scroll', ({ scroll }) => onScroll(scroll)); else addEventListener('scroll', () => onScroll(scrollY), { passive: true });
  $('#burger').addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    if (lenis) open ? lenis.stop() : lenis.start();
  });
  function closeMenu() { if (document.body.classList.contains('menu-open')) { document.body.classList.remove('menu-open'); if (lenis) lenis.start(); } }

  // ================= HERO INK CANVAS (tintafüst az egér/ujj nyomán) =================
  (function ink() {
    const cv = $('#inkCanvas'); if (!cv) return;
    const ctx = cv.getContext('2d'); let W, H, parts = [];
    const dpr = Math.min(devicePixelRatio, 1.5);
    const size = () => { W = cv.width = cv.offsetWidth * dpr; H = cv.height = cv.offsetHeight * dpr; };
    size(); addEventListener('resize', size);
    const spawn = (x, y, n = 2) => { for (let i = 0; i < n; i++) parts.push({ x: x * dpr, y: y * dpr, r: 2 + Math.random() * 8, vx: (Math.random() - .5) * 1.2, vy: (Math.random() - .5) * 1.2 - .3, a: .5, g: Math.random() < .25 }); };
    const hero = $('#hero');
    hero.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); spawn(e.clientX - r.left, e.clientY - r.top); });
    hero.addEventListener('touchmove', e => { const r = cv.getBoundingClientRect(), t = e.touches[0]; spawn(t.clientX - r.left, t.clientY - r.top, 3); }, { passive: true });
    let vis = true; new IntersectionObserver(([en]) => vis = en.isIntersecting).observe(hero);
    (function loop() {
      requestAnimationFrame(loop); if (!vis) return;
      if (Math.random() < .25) spawn(Math.random() * W / dpr, H / dpr + 10, 1);
      ctx.clearRect(0, 0, W, H);
      parts = parts.filter(p => p.a > .01);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.r += .35; p.a *= .975;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, p.g ? `rgba(201,163,107,${p.a * .35})` : `rgba(120,110,100,${p.a * .18})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
      }
      if (parts.length > 400) parts.splice(0, parts.length - 400);
    })();
  })();

  if (!hasGSAP) return; // innentől minden GSAP-függő

  // Hero parallax + 3D kar görgetésre
  gsap.to('.hero__content', { yPercent: 30, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true, onUpdate: s => window.ZinkArm && window.ZinkArm.setScroll(s.progress) });
  gsap.to('.hero__title .line--outline', { xPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // ================= MARQUEE (görgetési sebességre gyorsul) =================
  $$('.marquee__row').forEach(row => {
    const track = row.querySelector('.marquee__track');
    row.appendChild(track.cloneNode(true)); row.appendChild(track.cloneNode(true));
    const dir = +row.dataset.dir;
    const tween = dir > 0
      ? gsap.fromTo(row.children, { xPercent: 0 }, { xPercent: -100, repeat: -1, duration: 22, ease: 'none' })
      : gsap.fromTo(row.children, { xPercent: -100 }, { xPercent: 0, repeat: -1, duration: 22, ease: 'none' });
    ScrollTrigger.create({ trigger: '.marquee', start: 'top bottom', end: 'bottom top', onUpdate: s => {
      const v = Math.abs(s.getVelocity()) / 300;
      gsap.to(tween, { timeScale: 1 + Math.min(v, 6), duration: .2, overwrite: true, onComplete: () => gsap.to(tween, { timeScale: 1, duration: 1 }) });
    } });
  });

  // ================= ABOUT =================
  const art = $('#aboutArt');
  art.innerHTML = D.rose;
  art.querySelectorAll('path, circle').forEach(p => {
    try { const l = Math.ceil(p.getTotalLength()); p.style.setProperty('--len', l); } catch {}
  });
  gsap.to(art.querySelectorAll('path, circle'), { strokeDashoffset: 0, stagger: .05, ease: 'none',
    scrollTrigger: { trigger: '.about', start: 'top 70%', end: 'center 45%', scrub: 1 } });
  gsap.from('.about__frame', { clipPath: 'inset(100% 0 0 0)', scale: 1.2, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.about__frame', start: 'top 80%' } });

  // Szavankénti kiemelés görgetésre
  $$('.scrub-text').forEach(p => {
    p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    gsap.to(p.querySelectorAll('.w'), { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 55%', scrub: true } });
  });

  // Címek előtűnése
  $$('.title-xl').forEach(t => {
    gsap.from(t, { yPercent: 40, opacity: 0, skewY: 4, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 88%' } });
  });
  $$('.section-label').forEach(t => gsap.from(t, { x: -30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 90%' } }));

  // Számlálók
  $$('[data-count]').forEach(el => {
    const o = { v: 0 };
    gsap.to(o, { v: +el.dataset.count, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => el.textContent = Math.round(o.v) });
  });

  // 3D dőlés (tilt)
  $$('[data-tilt]').forEach(el => {
    if (isTouch) return;
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      gsap.to(el, { rotateY: x * 14, rotateX: -y * 14, transformPerspective: 900, duration: .6, ease: 'power3.out' });
    });
    el.addEventListener('mouseleave', () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: 1, ease: 'elastic.out(1,.4)' }));
  });

  // ================= WORKS – vízszintes lapozós galéria =================
  const works = [
    { id: 'moth', title: 'Éjjeli lepke', place: 'Mellkas', tag: 'Blackwork', skin: ['#d8b08d', '#a97c5b'] },
    { id: 'snake', title: 'Kígyó', place: 'Alkar', tag: 'Linework', skin: ['#e6c4a4', '#b48d6c'] },
    { id: 'wave', title: 'Hullám', place: 'Lábszár', tag: 'Japán ihletésű', skin: ['#c99a76', '#8f6649'] },
    { id: 'dagger', title: 'Tőr', place: 'Felkar', tag: 'Old school', skin: ['#f0d6bd', '#c9a383'] },
    { id: 'mandala', title: 'Mandala', place: 'Hát', tag: 'Dotwork', skin: ['#b98a66', '#7f5a40'] },
    { id: 'eye', title: 'Szem', place: 'Kézfej', tag: 'Geometrikus', skin: ['#e2bc98', '#ad8462'] }
  ];
  const track = $('#worksTrack');
  track.innerHTML = works.map((w, i) => `
    <article class="work" data-cursor="Nézd">
      <div class="work__skin" style="background:radial-gradient(120% 90% at 30% 25%, ${w.skin[0]}, ${w.skin[1]})"><div class="work__art">${D[w.id]}</div></div>
      <div class="work__shade"></div>
      <span class="work__tag">${w.tag}</span>
      <div class="work__meta"><div><p>${w.place}</p><h3>${w.title}</h3></div></div>
    </article>`).join('');
  const cards = $$('.work');

  ScrollTrigger.matchMedia({
    all() {
      const dist = () => track.scrollWidth - innerWidth;
      const tw = gsap.to(track, { x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '.works', pin: '.works__pin', start: 'top top', end: () => '+=' + dist(), scrub: 1, invalidateOnRefresh: true,
          onUpdate: s => {
            $('#worksBar').style.width = (s.progress * 100) + '%';
            const v = gsap.utils.clamp(-12, 12, s.getVelocity() / -250);
            gsap.to(cards, { skewX: v, rotateY: v * .8, duration: .4, overwrite: 'auto' });
            gsap.to(cards, { skewX: 0, rotateY: 0, duration: .8, delay: .15, overwrite: false });
          } } });
      // minden kártyán belül parallax
      cards.forEach(c => gsap.fromTo(c.querySelector('.work__art'), { xPercent: -14, rotate: -8 }, { xPercent: 14, rotate: 8, ease: 'none',
        scrollTrigger: { trigger: c, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } }));
    }
  });
  cards.forEach(c => c.addEventListener('click', () => window.zinkScrollTo('#flash')));

  // ================= 3D ÉRME – megpörgethető tetkó =================
  (function coin() {
    const coinEl = $('#spinCoin'), stage = $('#spinStage'), front = $('#spinFront'), back = $('#spinBack');
    const picks = $('#spinPicks'), nameEl = $('#spinName');
    let current = 0;
    const set = i => {
      current = i; front.innerHTML = D[FLASH[i].id];
      back.innerHTML = D[FLASH[i].id] + `<span class="spin__back-txt">Z'ink</span>`;
      nameEl.textContent = FLASH[i].name;
      picks.querySelectorAll('button').forEach((b, k) => b.classList.toggle('is-active', k === i));
    };
    picks.innerHTML = FLASH.map((f, i) => `<button type="button" class="spin__pick" aria-label="${f.name}">${D[f.id]}</button>`).join('');
    picks.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const i = [...picks.children].indexOf(b);
      vel += 38; // nagy pörgetés a csere közben
      gsap.fromTo(nameEl, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, ease: 'expo.out' });
      setTimeout(() => set(i), 180);
    });
    set(0);

    let rot = 0, vel = 0.4, drag = false, lx = 0, tilt = 0;
    const down = e => { drag = true; lx = (e.touches ? e.touches[0] : e).clientX; };
    const move = e => {
      if (!drag) return; const x = (e.touches ? e.touches[0] : e).clientX;
      vel = (x - lx) * .6; rot += (x - lx) * .6; lx = x;
    };
    const up = () => drag = false;
    stage.addEventListener('mousedown', down); stage.addEventListener('touchstart', down, { passive: true });
    addEventListener('mousemove', move); addEventListener('touchmove', move, { passive: true });
    addEventListener('mouseup', up); addEventListener('touchend', up);
    let vis = false; new IntersectionObserver(([en]) => vis = en.isIntersecting).observe(stage);
    gsap.ticker.add(() => {
      if (!vis) return;
      if (!drag) { rot += vel; vel += (0.4 - vel) * .025; }
      tilt += ((Math.sin(Date.now() / 900) * 8) - tilt) * .1;
      coinEl.style.transform = `rotateX(${tilt}deg) rotateY(${rot}deg)`;
    });
    ScrollTrigger.create({ trigger: '.spin', start: 'top bottom', end: 'bottom top', onUpdate: s => { vel += s.getVelocity() / 4000; } });
  })();

  // ================= FLASH – fordítható kártyák =================
  const fg = $('#flashGrid');
  fg.innerHTML = FLASH.map((f, i) => `
    <div class="card" tabindex="0" data-i="${i}">
      <div class="card__inner">
        <div class="card__face card__front">${D[f.id]}<span class="card__nm">${f.name}</span></div>
        <div class="card__face card__back">${D[f.id]}
          <h3>${f.name}</h3>
          <dl><dt>Stílus</dt><dd>${f.style}</dd><dt>Méret</dt><dd>${f.size}</dd><dt>Ár</dt><dd>${f.price}</dd></dl>
          <button type="button" class="btn btn--sm" data-want="${i}"><span>Ezt kérem</span><i>→</i></button>
        </div>
      </div>
    </div>`).join('');
  fg.addEventListener('click', e => {
    const want = e.target.closest('[data-want]');
    if (want) {
      e.stopPropagation();
      const meta = FLASH[+want.dataset.want];
      window.ZinkBooking && window.ZinkBooking.preselectFlash(meta);
      toast(`„${meta.name}” hozzáadva a foglaláshoz ✓`);
      window.zinkScrollTo('#foglalas', -40);
      return;
    }
    const card = e.target.closest('.card');
    if (card) card.classList.toggle('is-flipped');
  });
  fg.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('card')) e.target.classList.toggle('is-flipped'); });
  gsap.from('.card', { y: 80, rotateX: -30, rotateY: 20, opacity: 0, transformPerspective: 1000, stagger: { each: .08, grid: 'auto', from: 'start' }, duration: 1.1, ease: 'expo.out',
    scrollTrigger: { trigger: '#flashGrid', start: 'top 80%' } });
  if (!isTouch) $$('.card').forEach(c => {
    const svg = c.querySelector('.card__front svg');
    c.addEventListener('mousemove', e => {
      const r = c.getBoundingClientRect();
      gsap.to(svg, { x: ((e.clientX - r.left) / r.width - .5) * 16, y: ((e.clientY - r.top) / r.height - .5) * 16, rotate: ((e.clientX - r.left) / r.width - .5) * 10, duration: .5 });
    });
    c.addEventListener('mouseleave', () => gsap.to(svg, { x: 0, y: 0, rotate: 0, duration: .8, ease: 'elastic.out(1,.4)' }));
  });

  // ================= PROCESS – kirajzolódó vonal =================
  const path = $('#processPath');
  const len = path.getTotalLength();
  gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
  gsap.to(path, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.process__wrap', start: 'top 65%', end: 'bottom 65%', scrub: true } });
  $$('.step').forEach(s => {
    ScrollTrigger.create({ trigger: s, start: 'top 65%', onEnter: () => s.classList.add('is-on'), onLeaveBack: () => s.classList.remove('is-on') });
    gsap.from(s.querySelector('div'), { x: 60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 80%' } });
  });

  // ================= BOOKING belépő =================
  gsap.from('.booker', { y: 100, opacity: 0, scale: .96, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.booker', start: 'top 85%' } });

  // ================= FAQ – sima nyitás =================
  $$('.faq__item').forEach(d => {
    const sum = d.querySelector('summary'), body = d.querySelector('div');
    sum.addEventListener('click', e => {
      e.preventDefault();
      if (d.open) {
        gsap.to(body, { height: 0, opacity: 0, duration: .45, ease: 'power3.inOut', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'all' }); } });
      } else {
        d.open = true;
        gsap.fromTo(body, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: .6, ease: 'power3.out', onComplete: () => ScrollTrigger.refresh() });
      }
    });
  });
  gsap.from('.faq__item', { y: 40, opacity: 0, stagger: .08, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: '.faq__list', start: 'top 85%' } });

  // ================= FOOTER =================
  gsap.from('.footer__big-row', { yPercent: 100, opacity: 0, stagger: .12, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.footer__big', start: 'top 85%' } });

  // ================= TOAST =================
  let tt;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('is-on'), 2800); }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
