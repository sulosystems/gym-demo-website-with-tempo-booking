(() => {
  /* Tempo: set a real business slug to use the live Tempo pop-up. Left empty, a built-in stand-in
     that looks and behaves like the Tempo booking pop-up runs, so the demo works with no setup. */
  const TEMPO = { slug: '', origin: 'https://tempo.sulosystems.com' };

  const SERVICES = [
    { group: 'Try us free', items: [
      { id: 'tour', name: 'Free tour + 7-day pass', price: 0, mins: 30, note: 'Walk the floor, meet a coach, train all week' },
      { id: 'intro', name: 'Free intro workout', price: 0, mins: 45, note: 'Machine walkthrough and a starter plan' },
    ]},
    { group: 'Training', items: [
      { id: 'pt1', name: '1:1 personal training', price: 70, mins: 60, note: 'Your plan, your coach, no waiting for equipment' },
      { id: 'pt30', name: '30-minute express', price: 45, mins: 30, note: 'Short on time? Make it count' },
      { id: 'partner', name: 'Partner training', price: 90, mins: 60, note: 'Bring a friend, split the cost' },
      { id: 'assess', name: 'Fitness check-in', price: 40, mins: 45, note: 'Baselines, goals and next steps' },
    ]},
    { group: 'Classes', items: [
      { id: 'bootcamp', cls: 1, name: 'Bootcamp', price: 15, mins: 45, note: 'Circuits for every level, bring a water bottle' },
      { id: 'boxing', cls: 1, name: 'Boxing fundamentals', price: 15, mins: 60, note: 'Pads, bags and good habits' },
      { id: 'strong55', cls: 1, name: 'Strength 55+', price: 12, mins: 50, note: 'Steady, friendly and social' },
      { id: 'mobility', cls: 1, name: 'Stretch & mobility', price: 12, mins: 40, note: 'Loosen up, move better' },
    ]},
  ];
  const STAFF = [
    { id: 'any', name: 'First available', role: 'We will match you with the next free coach' },
    { id: 'sam', name: 'Sam', role: 'Owner · head trainer' },
    { id: 'keisha', name: 'Keisha', role: 'Boxing & bootcamp' },
    { id: 'tomas', name: 'Tomás', role: 'Strength & lifting' },
    { id: 'joan', name: 'Joan', role: 'Strength 55+ & mobility' },
  ];
  const COACHES = STAFF.slice(1);
  const byId = (id) => SERVICES.flatMap((g) => g.items).find((s) => s.id === id);
  const money = (n) => (n === 0 ? 'Free' : '$' + n);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---- Service tabs and cards ---- */
  const tabs = document.getElementById('tabs');
  const cards = document.getElementById('cards');
  let activeGroup = SERVICES[0].group;
  const drawCards = () => {
    tabs.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.group === activeGroup)));
    const g = SERVICES.find((x) => x.group === activeGroup);
    cards.innerHTML = g.items.map((s) => `
      <button class="card" type="button" data-tempo-open data-tempo-service="${s.id}">
        <span class="card__top"><span class="card__name">${esc(s.name)}</span><span class="card__price">${money(s.price)}</span></span>
        <span class="card__note">${esc(s.note)}</span>
        <span class="card__foot"><span>${s.mins} min</span><span class="card__go">Book →</span></span>
      </button>`).join('');
  };
  tabs.innerHTML = SERVICES.map((g) => `<button class="tab" type="button" role="tab" data-group="${g.group}">${g.group}</button>`).join('');
  tabs.addEventListener('click', (e) => { const t = e.target.closest('.tab'); if (t) { activeGroup = t.dataset.group; drawCards(); } });
  drawCards();

  /* ---- Hours ---- */
  const HOURS_TXT = [['Mon – Fri', '5:30 am – 9 pm'], ['Sat', '7 am – 6 pm'], ['Sun', '8 am – 4 pm']];
  const dow = new Date().getDay();
  const todayIdx = dow === 0 ? 2 : dow === 6 ? 1 : 0;
  document.getElementById('hours').innerHTML = HOURS_TXT.map(([d, t], i) => `<dt class="${i === todayIdx ? 'today' : ''}">${d}</dt><dd class="${i === todayIdx ? 'today' : ''}">${t}</dd>`).join('');
  const closeEl = document.getElementById('close-time');
  if (closeEl) closeEl.textContent = dow === 6 ? '6 pm' : dow === 0 ? '4 pm' : '9 pm';

  const year = document.getElementById('year'); if (year) year.textContent = new Date().getFullYear();

  /* ---- Scroll reveal ---- */
  const revealEls = document.querySelectorAll('.section__head, .cards, .tabs, .bento, .split__photo, .split__copy, .review, .visit__card, .strip div');
  revealEls.forEach((el) => el.classList.add('reveal'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    revealEls.forEach((el) => io.observe(el));
  } else revealEls.forEach((el) => el.classList.add('in'));

  /* ---- Real Tempo embed ---- */
  if (TEMPO.slug) {
    const s = document.createElement('script');
    s.src = `${TEMPO.origin}/embed.js`; s.async = true; s.setAttribute('data-slug', TEMPO.slug); s.setAttribute('data-theme', 'light');
    document.head.appendChild(s);
    addEventListener('tempo:booked', () => toast('New booking', 'A client just booked online'));
    return;
  }

  const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const HOURS = { 0: [8, 16], 1: [6, 20], 2: [6, 20], 3: [6, 20], 4: [6, 20], 5: [6, 20], 6: [8, 16] };
  const dateKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const hash = (str) => { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967295; };
  const fmtTime = (mins) => { const h = Math.floor(mins / 60), m = mins % 60; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
  const longDate = (d) => `${DAY[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`;

  const upcomingDays = () => {
    const out = []; const d = new Date(); d.setHours(0, 0, 0, 0);
    for (let i = 1; out.length < 12 && i < 40; i++) {
      const x = new Date(d); x.setDate(d.getDate() + i);
      if (HOURS[x.getDay()]) out.push(x);
    }
    return out;
  };
  const slotsFor = (date, svc, staff) => {
    const [a, b] = HOURS[date.getDay()];
    const out = [];
    for (let t = a * 60; t + svc.mins <= b * 60; t += 30) {
      if (hash(`${dateKey(date)}|${t}|${staff}|${svc.id}`) > 0.36) out.push(t);
    }
    return out;
  };

  const CLASS_IDS = ['bootcamp', 'boxing', 'strong55', 'mobility'];
  const CLASS_TIMES = { wk: [6 * 60, 9 * 60 + 30, 17 * 60 + 30, 18 * 60 + 30], sat: [9 * 60, 10 * 60 + 15] };
  const CAP = 12;
  const taken = {};
  const classesFor = (svcId) => {
    const out = []; const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    for (let i = 1; i <= 10; i++) {
      const d = new Date(d0); d.setDate(d0.getDate() + i);
      const dow = d.getDay(); if (!HOURS[dow]) continue;
      (dow === 6 ? CLASS_TIMES.sat : CLASS_TIMES.wk).forEach((t, n) => {
        if (CLASS_IDS[(i + n) % 4] !== svcId) return;
        const key = `${svcId}|${dateKey(d)}|${t}`;
        const coach = COACHES[Math.floor(hash(key + 'c') * COACHES.length)];
        const booked = Math.min(CAP, 2 + Math.floor(hash(key + 'b') * 10.4));
        out.push({ key, date: d, time: t, coach: coach.id, left: Math.max(0, CAP - booked - (taken[key] || 0)) });
      });
    }
    return out;
  };

  let tp = null; let st = null; let lastFocus = null;
  const STEPS = ['service', 'staff', 'time', 'details', 'done'];

  const isClass = () => { const v = st.service && byId(st.service); return !!(v && v.cls); };
  const selClass = () => (st.cls ? classesFor(st.service).find((c) => c.key === st.cls) : null);

  const render = () => {
    const step = STEPS[st.step];
    const svc = st.service && byId(st.service);
    const stf = STAFF.find((s) => s.id === st.staff);
    const cls = isClass() ? selClass() : null;
    const when = cls ? { date: cls.date, time: cls.time } : (st.date && st.time != null ? { date: st.date, time: st.time } : null);
    const side = tp.querySelector('.tp__sum');
    side.innerHTML = `
      <div class="tp__row ${svc ? '' : 'tp__row--empty'}"><small>Service</small><b>${svc ? esc(svc.name) : 'Not chosen yet'}</b>${svc ? `<span>${svc.mins} min · ${money(svc.price)}</span>` : ''}</div>
      <div class="tp__row ${stf ? '' : 'tp__row--empty'}"><small>${isClass() ? 'Coach' : 'With'}</small><b>${stf ? esc(stf.name) : 'Not chosen yet'}</b></div>
      <div class="tp__row ${when ? '' : 'tp__row--empty'}"><small>When</small><b>${when ? longDate(when.date) : 'Not chosen yet'}</b>${when ? `<span>${fmtTime(when.time)}${cls && cls.left === 0 ? ' · waitlist' : ''}</span>` : ''}</div>`;
    tp.querySelectorAll('.tp__steps i').forEach((el, n) => el.classList.toggle('on', n <= Math.min(st.step, 3)));
    tp.querySelector('.tp__steps').hidden = step === 'done';

    const main = tp.querySelector('.tp__body');
    const title = tp.querySelector('.tp__title');
    const lede = tp.querySelector('.tp__lede');
    const next = tp.querySelector('.tp__next');
    const back = tp.querySelector('.tp__back');
    const foot = tp.querySelector('.tp__foot');
    back.hidden = st.step === 0 || step === 'done';
    foot.hidden = step === 'done';
    const waitlist = !!(cls && cls.left === 0);
    next.textContent = step === 'details' ? (waitlist ? 'Join waitlist' : (svc && svc.price === 0 ? 'Book free visit' : 'Confirm booking')) : 'Continue';

    if (step === 'service') {
      title.textContent = 'What would you like to book?'; lede.textContent = 'Start with a free tour, or jump straight into a session or class.';
      main.innerHTML = SERVICES.map((g) => `<div class="tp__group">${g.group}</div><div class="tp__list">${g.items.map((s) =>
        `<button type="button" class="tp__opt ${st.service === s.id ? 'is-sel' : ''}" data-svc="${s.id}"><b>${esc(s.name)}</b><em>${money(s.price)}</em><span>${s.mins} min · ${esc(s.note)}</span></button>`).join('')}</div>`).join('');
      next.disabled = !st.service;
    } else if (step === 'staff') {
      title.textContent = 'Who would you like to train with?'; lede.textContent = 'Choose a favourite, or let us find the soonest time.';
      main.innerHTML = `<div class="tp__list">${STAFF.map((s) =>
        `<button type="button" class="tp__opt ${st.staff === s.id ? 'is-sel' : ''}" data-staff="${s.id}"><b>${esc(s.name)}</b><span>${esc(s.role)}</span></button>`).join('')}</div>`;
      next.disabled = !st.staff;
    } else if (step === 'time' && isClass()) {
      title.textContent = 'Pick a class'; lede.textContent = `${svc.name} · ${svc.mins} min · ${CAP} spots per class`;
      const list = classesFor(st.service);
      let lastDay = ''; let html = '';
      list.forEach((c) => {
        const day = longDate(c.date);
        if (day !== lastDay) { html += `${lastDay ? '</div>' : ''}<div class="tp__daylabel">${day}</div><div class="tp__list">`; lastDay = day; }
        const coach = STAFF.find((x) => x.id === c.coach);
        const cls2 = c.left === 0 ? 'full' : c.left <= 3 ? 'low' : '';
        const label = c.left === 0 ? 'Full · join waitlist' : `${c.left} spot${c.left === 1 ? '' : 's'} left`;
        html += `<button type="button" class="tp__cls ${st.cls === c.key ? 'is-sel' : ''}" data-cls="${c.key}"><time>${fmtTime(c.time)}</time><b>${esc(svc.name)}</b><span>with ${esc(coach.name)}</span><i class="tp__spots ${cls2}">${label}</i></button>`;
      });
      main.innerHTML = html + (lastDay ? '</div>' : '');
      next.disabled = !st.cls;
    } else if (step === 'time') {
      title.textContent = 'Pick a time'; lede.textContent = `${svc.name} · ${svc.mins} min`;
      const days = upcomingDays();
      if (!st.date) st.date = days[0];
      const slots = slotsFor(st.date, svc, st.staff);
      main.innerHTML = `<div class="tp__days">${days.map((d) =>
        `<button type="button" class="tp__day ${dateKey(d) === dateKey(st.date) ? 'is-sel' : ''}" data-day="${dateKey(d)}"><small>${DAY[d.getDay()]}</small><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small></button>`).join('')}</div>
        ${slots.length ? `<div class="tp__slots">${slots.map((t) => `<button type="button" class="tp__slot ${st.time === t ? 'is-sel' : ''}" data-time="${t}">${fmtTime(t)}</button>`).join('')}</div>` : '<p class="tp__none">Fully booked that day. Try another date.</p>'}`;
      next.disabled = st.time == null;
    } else if (step === 'details') {
      title.textContent = 'Your details'; lede.textContent = `${longDate(when.date)} at ${fmtTime(when.time)} with ${stf.name}`;
      main.innerHTML = `<form class="tp__form" novalidate>
        <div class="tp__f"><label for="tp-name">Full name</label><input id="tp-name" autocomplete="name" value="${esc(st.name || '')}" required></div>
        <div class="tp__2">
          <div class="tp__f"><label for="tp-email">Email</label><input id="tp-email" type="email" autocomplete="email" value="${esc(st.email || '')}" required></div>
          <div class="tp__f"><label for="tp-phone">Mobile${waitlist ? '' : ' (optional)'}</label><input id="tp-phone" type="tel" autocomplete="tel" value="${esc(st.phone || '')}"></div>
        </div>
        <div class="tp__f"><label for="tp-goal">Anything we should know? (optional)</label><input id="tp-goal" placeholder="Goals, injuries, experience" value="${esc(st.goal || '')}"></div>
        <label class="tp__check"><input type="checkbox" id="tp-sms" ${st.sms || waitlist ? 'checked' : ''}><span>${waitlist ? 'Text me the moment a spot opens.' : 'Text me a reminder the day before.'} Message and data rates may apply; reply STOP to opt out.</span></label>
      </form>`;
      next.disabled = false;
    } else {
      const first = esc((st.name || '').split(' ')[0] || 'friend');
      title.textContent = ''; lede.textContent = '';
      const pos = 1 + Math.floor(hash(st.cls || 'x') * 3);
      main.innerHTML = `<div class="tp__done">
        <div class="tp__tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
        <h3>${waitlist ? `You are on the waitlist, ${first}` : `You are booked in, ${first}`}</h3>
        <p>${waitlist
          ? `You are number ${pos} in line. We will text and email you the moment a spot opens, and hold it for 30 minutes so you can claim it.`
          : `A confirmation is on its way${st.email ? ' to ' + esc(st.email) : ''}${st.sms && st.phone ? ', with a reminder text the day before' : ''}. You can reschedule or cancel from the link inside.`}</p>
        <div class="tp__card"><b>${esc(svc.name)}</b><span>${longDate(when.date)} at ${fmtTime(when.time)}</span><span>with ${esc(stf.name)} · ${money(svc.price)}</span></div>
        ${waitlist ? '' : '<button type="button" class="tp__ics">Add to calendar</button>'}
        <button type="button" class="tp__next" data-close>Done</button>
      </div>`;
    }
    main.scrollTop = 0;
  };

  const go = (n) => { st.step = n; render(); };
  const forward = () => { let n = st.step + 1; if (STEPS[n] === 'staff' && isClass()) n++; go(n); };
  const backward = () => { let n = st.step - 1; if (STEPS[n] === 'staff' && isClass()) n--; go(Math.max(0, n)); };

  const confirm = () => {
    const f = tp.querySelector('.tp__form');
    const name = f.querySelector('#tp-name'); const email = f.querySelector('#tp-email');
    st.name = name.value.trim(); st.email = email.value.trim();
    st.phone = f.querySelector('#tp-phone').value.trim(); st.sms = f.querySelector('#tp-sms').checked; st.goal = f.querySelector('#tp-goal').value.trim();
    const badName = st.name.length < 2; const badEmail = !email.checkValidity() || !st.email;
    name.classList.toggle('is-bad', badName); email.classList.toggle('is-bad', badEmail);
    if (badName) { name.focus(); return; } if (badEmail) { email.focus(); return; }
    const svc = byId(st.service); const cls = isClass() ? selClass() : null;
    const waitlist = !!(cls && cls.left === 0);
    if (cls && !waitlist) taken[cls.key] = (taken[cls.key] || 0) + 1;
    const when = cls ? { date: cls.date, time: cls.time } : { date: st.date, time: st.time };
    go(4);
    setTimeout(() => toast(waitlist ? 'Waitlist · Tempo' : 'New booking · Tempo', `${st.name} · ${svc.name} · ${DAY[when.date.getDay()]} ${fmtTime(when.time)}`), 900);
    dispatchEvent(new CustomEvent('tempo:booked', { detail: { service: st.service } }));
  };

  const ics = () => {
    const svc = byId(st.service); const cls = isClass() ? selClass() : null;
    const date = cls ? cls.date : st.date; const t = cls ? cls.time : st.time;
    const s = new Date(date); s.setHours(0, t, 0, 0);
    const e = new Date(s.getTime() + svc.mins * 60000);
    const f = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bayview Fitness//Tempo demo//EN', 'BEGIN:VEVENT', `UID:${Date.now()}@bayviewfitness.example`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(s)}`, `DTEND:${f(e)}`, `SUMMARY:${svc.name} at Bayview Fitness`, 'LOCATION:212 Harbour Road', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); a.download = 'bayview-fitness.ics';
    document.body.appendChild(a); a.click(); a.remove();
  };

  const close = () => {
    if (!tp) return;
    const el = tp; tp = null;
    el.classList.remove('is-in');
    document.documentElement.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    setTimeout(() => el.remove(), 280);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab' || !tp) return;
    const f = [...tp.querySelectorAll('button:not([disabled]):not([hidden]), input, [href]')].filter((x) => x.offsetParent);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  const openTempo = (serviceId) => {
    if (tp) return;
    lastFocus = document.activeElement;
    st = { step: 0, service: byId(serviceId) ? serviceId : null, staff: null, date: null, time: null, cls: null };
    if (st.service) st.step = isClass() ? 2 : 1;
    tp = document.createElement('div');
    tp.className = 'tp';
    tp.innerHTML = `
      <div class="tp__modal" role="dialog" aria-modal="true" aria-label="Book at Bayview Fitness">
        <button class="tp__close" type="button" aria-label="Close" data-close>&times;</button>
        <aside class="tp__side">
          <div class="tp__biz"><div class="tp__logo">B</div><div><div class="tp__bizname">Bayview Fitness</div><div class="tp__bizsub">Gym · Training · Classes</div></div></div>
          <div class="tp__sum"></div>
          <div class="tp__by">Booking by <b>Tempo</b></div>
        </aside>
        <section class="tp__main">
          <div class="tp__steps"><i></i><i></i><i></i><i></i></div>
          <h3 class="tp__title"></h3><p class="tp__lede"></p>
          <div class="tp__body"></div>
          <div class="tp__foot"><button type="button" class="tp__back">‹ Back</button><button type="button" class="tp__next" disabled>Continue</button></div>
        </section>
      </div>`;
    document.body.appendChild(tp);
    document.documentElement.style.overflow = 'hidden';
    render();
    requestAnimationFrame(() => tp.classList.add('is-in'));
    document.addEventListener('keydown', onKey);
    setTimeout(() => (tp && tp.querySelector('.tp__opt, .tp__cls, .tp__close') || {}).focus?.(), 60);

    tp.addEventListener('click', (e) => {
      const t = e.target;
      if (t === tp || t.closest('[data-close]')) { close(); return; }
      const svcBtn = t.closest('[data-svc]'); if (svcBtn) { st.service = svcBtn.dataset.svc; st.time = null; st.cls = null; if (isClass()) { const c = null; st.staff = null; } render(); return; }
      const stfBtn = t.closest('[data-staff]'); if (stfBtn) { st.staff = stfBtn.dataset.staff; st.time = null; render(); return; }
      const clsBtn = t.closest('[data-cls]'); if (clsBtn) { st.cls = clsBtn.dataset.cls; const c = selClass(); st.staff = c ? c.coach : null; render(); return; }
      const dayBtn = t.closest('[data-day]'); if (dayBtn) { st.date = upcomingDays().find((d) => dateKey(d) === dayBtn.dataset.day); st.time = null; render(); return; }
      const slotBtn = t.closest('[data-time]'); if (slotBtn) { st.time = Number(slotBtn.dataset.time); render(); return; }
      if (t.closest('.tp__ics')) { ics(); return; }
      if (t.closest('.tp__back')) { backward(); return; }
      if (t.closest('.tp__foot .tp__next')) { if (STEPS[st.step] === 'details') confirm(); else forward(); }
    });
    tp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.tp__form input')) { e.preventDefault(); confirm(); } });
  };

  function toast(kicker, text) {
    const wrap = document.querySelector('.toasts');
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<div class="toast__icon">T</div><div class="toast__k">${esc(kicker)}</div><div class="toast__t">${esc(text)}</div>`;
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-in'));
    setTimeout(() => { el.classList.remove('is-in'); setTimeout(() => el.remove(), 500); }, 6500);
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tempo-open]');
    if (!b) return;
    e.preventDefault();
    openTempo(b.dataset.tempoService);
  });
  /* ---- Hero: next class with spots, straight from the booking engine ---- */
  const nextEl = document.getElementById('next-free');
  if (nextEl) {
    const all = CLASS_IDS.flatMap((id) => classesFor(id)).filter((x) => x.left > 0).sort((a, b) => a.date - b.date || a.time - b.time);
    const n = all[0];
    if (n) {
      const svc = SERVICES[2].items.find((x) => x.id === n.key.split('|')[0]);
      nextEl.innerHTML = `<span class="dot"></span>Next class: <button type="button" data-tempo-open data-tempo-service="${svc.id}">${svc.name}, ${longDate(n.date)} at ${fmtTime(n.time)}</button> · ${n.left} spots left`;
      nextEl.hidden = false;
    }
  }
})();
