// Időpontfoglaló – 5 lépéses varázsló, szerver API-val (ha nincs szerver: böngészőben tárol)
(function () {
  const form = document.getElementById('bookForm');
  if (!form) return;
  const $ = s => form.querySelector(s);
  const $$ = s => [...form.querySelectorAll(s)];

  const SLOTS = ['10:00', '12:00', '14:00', '16:00', '18:00'];
  const OPEN_DAYS = [2, 3, 4, 5, 6];
  const MONTHS = ['Január', 'Február', 'Március', 'Április', 'Május', 'Június', 'Július', 'Augusztus', 'Szeptember', 'Október', 'November', 'December'];
  const DAYS = ['vasárnap', 'hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat'];
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = new Date(); today.setHours(0, 0, 0, 0);

  // ---------- API (szerver vagy helyi tároló) ----------
  const api = {
    mode: null,
    async detect() {
      if (this.mode) return this.mode;
      try {
        const r = await fetch('api/slots?date=' + iso(today), { cache: 'no-store' });
        const ok = r.ok && (r.headers.get('content-type') || '').includes('json');
        this.mode = ok ? 'server' : 'local';
      } catch { this.mode = 'local'; }
      return this.mode;
    },
    local() { try { return JSON.parse(localStorage.getItem('zink_bookings') || '[]'); } catch { return []; } },
    async slots(date) {
      if (await this.detect() === 'server') {
        const r = await fetch('api/slots?date=' + date, { cache: 'no-store' });
        return r.json();
      }
      const taken = this.local().filter(b => b.date === date).map(b => b.time);
      const open = isOpen(new Date(date + 'T12:00:00'));
      return { date, open, slots: SLOTS.map(t => ({ time: t, available: open && !taken.includes(t) })) };
    },
    async book(data) {
      if (await this.detect() === 'server') {
        const r = await fetch('api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || 'Hiba történt.');
        return j;
      }
      const list = this.local();
      if (list.some(b => b.date === data.date && b.time === data.time)) throw new Error('Ezt az időpontot már lefoglalták.');
      const id = 'ZK-' + Math.random().toString(16).slice(2, 8).toUpperCase();
      list.push({ ...data, id, createdAt: new Date().toISOString() });
      try { localStorage.setItem('zink_bookings', JSON.stringify(list)); } catch {}
      return { ok: true, id };
    }
  };
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  const isOpen = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return OPEN_DAYS.includes(x.getDay()) && x >= tomorrow; }; // legkorábban holnapra

  // ---------- állapot ----------
  const data = { style: '', size: '', placement: '', idea: '', date: '', time: '', name: '', phone: '', email: '', instagram: '', flash: '' };
  let step = 0, priceRange = '';
  const panes = $$('.pane');
  const stepBtns = [...document.querySelectorAll('#bookerSteps button')];
  const nextBtn = $('#nextBtn'), prevBtn = $('#prevBtn'), nav = $('#bookerNav'), err = $('#bookError');

  function showError(msg) {
    err.textContent = msg || '';
    if (msg && window.gsap) gsap.fromTo(err, { x: -8 }, { x: 0, duration: .4, ease: 'elastic.out(1,.3)' });
  }

  function validate(s) {
    if (s === 0 && !data.style) return 'Válassz egy stílust!';
    if (s === 1) {
      if (!data.size) return 'Válaszd ki a méretet!';
      if (!data.placement) return 'Jelöld meg, hova kerüljön a tetoválás!';
    }
    if (s === 2) {
      if (!data.date) return 'Válassz egy napot a naptárban!';
      if (!data.time) return 'Válassz egy időpontot!';
    }
    if (s === 3) {
      const marks = [['name', v => v.length > 2], ['phone', v => /^[+\d][\d\s\-()/]{6,}$/.test(v)], ['email', v => /^\S+@\S+\.\S+$/.test(v)]];
      let bad = null;
      marks.forEach(([k, fn]) => {
        const f = form.elements[k].closest('.field');
        const ok = fn(data[k]); f.classList.toggle('is-error', !ok);
        if (!ok && !bad) bad = k;
      });
      if (bad === 'name') return 'Add meg a teljes neved!';
      if (bad === 'phone') return 'Adj meg egy érvényes telefonszámot!';
      if (bad === 'email') return 'Adj meg egy érvényes e-mail címet!';
      if (!$('#f-adult').checked) return 'Tetoválást csak 18 év felett vállalok.';
      if (!$('#f-gdpr').checked) return 'Az adatkezelési hozzájárulás szükséges.';
    }
    return '';
  }

  function go(n, dir = 1) {
    const from = panes[step], to = panes[n];
    showError('');
    step = n;
    stepBtns.forEach((b, i) => { b.classList.toggle('is-active', i === n); b.classList.toggle('is-done', i < n); });
    document.getElementById('stepsBar').style.transform = `translateX(${Math.min(n, 4) * 100}%)`;
    nav.classList.toggle('has-prev', n > 0 && n < 5);
    nav.style.display = n === 5 ? 'none' : '';
    nextBtn.querySelector('span').textContent = n === 4 ? 'Foglalás elküldése' : 'Tovább';
    if (n === 4) renderSummary();
    if (n === 2) renderCalendar();
    if (window.gsap && from !== to) {
      gsap.to(from, { opacity: 0, x: -40 * dir, duration: .25, ease: 'power2.in', onComplete() {
        from.classList.remove('is-active'); gsap.set(from, { clearProps: 'all' });
        to.classList.add('is-active');
        gsap.fromTo(to, { opacity: 0, x: 40 * dir }, { opacity: 1, x: 0, duration: .5, ease: 'power3.out' });
        gsap.fromTo(to.querySelectorAll('.choice, .chip, .field, .cal, .slots, .summary > div, .check, .body-pick'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: .04, duration: .5, ease: 'power3.out', delay: .05 });
      } });
    } else { from.classList.remove('is-active'); to.classList.add('is-active'); }
    const top = document.getElementById('booker').getBoundingClientRect().top;
    if (top < 0) window.zinkScrollTo ? window.zinkScrollTo('#booker', -90) : document.getElementById('booker').scrollIntoView();
  }

  nextBtn.addEventListener('click', async () => {
    const e = validate(step);
    if (e) return showError(e);
    if (step < 4) return go(step + 1, 1);
    // küldés
    nextBtn.disabled = true; nextBtn.querySelector('span').textContent = 'Küldés…';
    try {
      const res = await api.book(data);
      document.getElementById('doneId').textContent = res.id;
      go(5, 1);
      setTimeout(celebrate, 400);
    } catch (ex) {
      showError(ex.message);
      if (/foglalt/i.test(ex.message)) { data.time = ''; setTimeout(() => go(2, -1), 1200); }
    } finally { nextBtn.disabled = false; }
  });
  prevBtn.addEventListener('click', () => step > 0 && go(step - 1, -1));
  stepBtns.forEach((b, i) => b.addEventListener('click', () => {
    if (step === 5) return;
    if (i < step) return go(i, -1);
    for (let s = step; s < i; s++) { const e = validate(s); if (e) { if (s !== step) go(s, 1); return showError(e); } }
    go(i, 1);
  }));

  // ---------- 1–2. lépés mezők ----------
  form.addEventListener('change', e => {
    const t = e.target;
    if (t.name in data && t.type !== 'checkbox') data[t.name] = t.value.trim();
    if (t.name === 'size') {
      priceRange = t.dataset.price;
      const el = document.getElementById('estimate');
      el.textContent = priceRange === 'egyedi' ? 'egyedi árajánlat' :
        priceRange.split('-').map(n => Number(n).toLocaleString('hu-HU')).join(' – ') + ' Ft';
      if (window.gsap) gsap.fromTo(el, { scale: 1.3, color: '#fff' }, { scale: 1, color: '#c9a36b', duration: .6, ease: 'back.out(2)' });
    }
    if (t.name === 'placement') setPlacement(t.value, false);
    showError('');
  });
  form.addEventListener('input', e => { const t = e.target; if (t.name in data && t.type !== 'radio') data[t.name] = t.value.trim(); });

  const parts = [...document.querySelectorAll('#bodySvg .bp')];
  function setPlacement(v, fromSvg) {
    data.placement = v;
    document.getElementById('placementNow').textContent = v;
    parts.forEach(p => p.classList.toggle('is-on', p.dataset.part === v));
    if (fromSvg) $$('input[name="placement"]').forEach(i => i.checked = false);
  }
  parts.forEach(p => p.addEventListener('click', () => {
    setPlacement(p.dataset.part, true);
    if (window.gsap) gsap.fromTo(p, { scale: 1.25, transformOrigin: 'center' }, { scale: 1, duration: .5, ease: 'back.out(3)' });
  }));

  // ---------- 3. naptár ----------
  let view = new Date(today.getFullYear(), today.getMonth(), 1);
  const maxView = new Date(today.getFullYear(), today.getMonth() + 4, 1);
  const grid = document.getElementById('calGrid');
  document.getElementById('calPrev').addEventListener('click', () => { view.setMonth(view.getMonth() - 1); renderCalendar(-1); });
  document.getElementById('calNext').addEventListener('click', () => { view.setMonth(view.getMonth() + 1); renderCalendar(1); });

  function renderCalendar(dir = 0) {
    document.getElementById('calTitle').textContent = `${view.getFullYear()}. ${MONTHS[view.getMonth()]}`;
    document.getElementById('calPrev').disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
    document.getElementById('calNext').disabled = view >= maxView;
    const first = (view.getDay() + 6) % 7; // hétfővel kezdődő hét
    const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    let html = '';
    for (let i = 0; i < first; i++) html += '<span></span>';
    for (let d = 1; d <= days; d++) {
      const date = new Date(view.getFullYear(), view.getMonth(), d);
      const id = iso(date), open = isOpen(date);
      const cls = ['cal__day', open ? 'is-open' : 'is-closed', +date === +today ? 'is-today' : '', data.date === id ? 'is-selected' : ''].join(' ');
      html += open ? `<button type="button" class="${cls}" data-date="${id}">${d}</button>` : `<span class="${cls}">${d}</span>`;
    }
    grid.innerHTML = html;
    if (window.gsap) gsap.fromTo(grid.children, { opacity: 0, y: 10 * (dir || 1), scale: .9 }, { opacity: 1, y: 0, scale: 1, stagger: .008, duration: .35, ease: 'power2.out' });
  }
  grid.addEventListener('click', e => {
    const b = e.target.closest('[data-date]'); if (!b) return;
    data.date = b.dataset.date; data.time = '';
    grid.querySelectorAll('.is-selected').forEach(x => x.classList.remove('is-selected'));
    b.classList.add('is-selected');
    loadSlots();
  });

  async function loadSlots() {
    const d = new Date(data.date + 'T12:00:00');
    document.getElementById('slotsDate').textContent = `${d.getFullYear()}. ${MONTHS[d.getMonth()].toLowerCase()} ${d.getDate()}., ${DAYS[d.getDay()]}`;
    const box = document.getElementById('slotsGrid');
    box.innerHTML = '<p style="color:#8f897e">Szabad időpontok betöltése…</p>';
    try {
      const res = await api.slots(data.date);
      box.innerHTML = res.slots.map(s => `<button type="button" class="slot" data-time="${s.time}" ${s.available ? '' : 'disabled'}>${s.time}<small>${s.available ? 'szabad' : 'foglalt'}</small></button>`).join('');
      const slots = box.querySelectorAll('.slot');
      if (window.gsap) gsap.to(slots, { opacity: 1, y: 0, stagger: .06, duration: .4, ease: 'power3.out' });
      else slots.forEach(s => { s.style.opacity = 1; s.style.transform = 'none'; });
      if (!res.slots.some(s => s.available)) box.insertAdjacentHTML('beforeend', '<p style="grid-column:1/-1;color:#8f897e">Erre a napra minden időpont betelt – válassz másik napot.</p>');
    } catch { box.innerHTML = '<p style="color:#ff6b6b">Nem sikerült betölteni az időpontokat.</p>'; }
  }
  document.getElementById('slotsGrid').addEventListener('click', e => {
    const b = e.target.closest('.slot'); if (!b || b.disabled) return;
    data.time = b.dataset.time;
    b.parentElement.querySelectorAll('.is-selected').forEach(x => x.classList.remove('is-selected'));
    b.classList.add('is-selected'); showError('');
    if (window.gsap) gsap.fromTo(b, { scale: .92 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
  });

  // ---------- 5. összegzés ----------
  function renderSummary() {
    const d = data.date ? new Date(data.date + 'T12:00:00') : null;
    const rows = [
      ['Stílus', data.style + (data.flash ? ` · flash: ${data.flash}` : ''), 0],
      ['Méret', data.size, 1], ['Testrész', data.placement, 1],
      ['Időpont', d ? `${d.getFullYear()}. ${MONTHS[d.getMonth()].toLowerCase()} ${d.getDate()}. (${DAYS[d.getDay()]}) ${data.time}` : '', 2],
      ['Becsült ár', document.getElementById('estimate').textContent, 1],
      ['Név', data.name, 3], ['Telefon', data.phone, 3], ['E-mail', data.email, 3],
      ['Instagram', data.instagram || '—', 3],
      ['Ötlet', data.idea || '—', 1, 'wide']
    ];
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    document.getElementById('summary').innerHTML = rows.map(([k, v, s, c]) =>
      `<div class="${c || ''}"><dt>${k}</dt><dd>${esc(v)}</dd><button type="button" data-goto="${s}">módosítás</button></div>`).join('');
  }
  document.getElementById('summary').addEventListener('click', e => { const b = e.target.closest('[data-goto]'); if (b) go(+b.dataset.goto, -1); });

  // ---------- siker animáció + tintafröccs ----------
  function celebrate() {
    if (!window.gsap) return;
    const svg = document.querySelector('.done__svg');
    gsap.to(svg.querySelector('circle'), { strokeDashoffset: 0, duration: .9, ease: 'power2.inOut' });
    gsap.to(svg.querySelector('path'), { strokeDashoffset: 0, duration: .5, delay: .7, ease: 'power2.out' });
    const r = svg.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let i = 0; i < 36; i++) {
      const s = document.createElement('i'); s.className = 'splat';
      const size = 4 + Math.random() * 14;
      Object.assign(s.style, { width: size + 'px', height: size + 'px', left: cx + 'px', top: cy + 'px', background: ['#c9a36b', '#ece6da', '#b3262c', '#111'][i % 4] });
      document.body.appendChild(s);
      const a = Math.random() * Math.PI * 2, dist = 80 + Math.random() * 260;
      gsap.to(s, { x: Math.cos(a) * dist, y: Math.sin(a) * dist + 120, opacity: 0, scale: .3, duration: 1.4 + Math.random(), ease: 'power3.out', onComplete: () => s.remove() });
    }
  }

  document.getElementById('newBooking').addEventListener('click', () => {
    form.reset(); Object.keys(data).forEach(k => data[k] = '');
    parts.forEach(p => p.classList.remove('is-on'));
    document.getElementById('placementNow').textContent = '—';
    document.getElementById('estimate').textContent = 'válassz méretet';
    document.getElementById('slotsGrid').innerHTML = '';
    document.getElementById('slotsDate').textContent = 'Először válassz egy napot →';
    document.getElementById('flashPick').hidden = true;
    document.querySelectorAll('.done__svg circle, .done__svg path').forEach(p => p.style.strokeDashoffset = 400);
    go(0, -1);
  });

  // ---------- flash minta előválasztás (kártyákról) ----------
  const STYLE_MAP = { 'Fine line': 'Fine line', 'Blackwork': 'Blackwork', 'Old school': 'Old school', 'Traditional': 'Old school', 'Dotwork': 'Dotwork / Geometrikus', 'Geometrikus': 'Dotwork / Geometrikus', 'Linework': 'Fine line', 'Japán ihletésű': 'Blackwork' };
  window.ZinkBooking = {
    preselectFlash(meta) {
      data.flash = meta.name;
      const st = STYLE_MAP[meta.style] || 'Blackwork';
      const input = form.querySelector(`input[name="style"][value="${st}"]`);
      if (input) { input.checked = true; data.style = st; }
      const box = document.getElementById('flashPick');
      box.hidden = false;
      box.innerHTML = `${window.ZINK_DESIGNS[meta.id]}<span>Kiválasztott flash: <b>${meta.name}</b> (${meta.price})</span><button type="button" aria-label="Eltávolítás">×</button>`;
      box.querySelector('button').onclick = () => { data.flash = ''; box.hidden = true; };
      if (step !== 0 && step !== 5) go(0, -1);
    }
  };
})();
