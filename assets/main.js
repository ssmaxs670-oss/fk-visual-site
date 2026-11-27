/* ===================== НАЛАШТУВАННЯ =====================
   Змініть ці значення на свої. Усе інше працює автоматично. */
const FK = {
  phone: '+380689472351',
  phoneLabel: '+380 68 947 23 51',
  email: 'fkvisual.design@gmail.com',
  instagram: 'https://instagram.com/',      // посилання на ваш Instagram
  tiktok: 'https://www.tiktok.com/',        // посилання на ваш TikTok
  telegram: 'https://t.me/',                // посилання на ваш Telegram
  // Google Form для заявок (необов'язково). Якщо вставите посилання,
  // під формою з'явиться кнопка «Заповнити Google Form».
  googleForm: '',
  // Google Form для відгуків (сторінка «Відгуки»).
  reviewForm: '',
  // Щоб заявки з форми на сайті приходили на пошту без сервера:
  // створіть безкоштовну форму на formspree.io і вставте її адресу,
  // напр. 'https://formspree.io/f/abcdwxyz'. Якщо порожньо — відкриється
  // готовий лист у поштовій програмі клієнта.
  formEndpoint: ''
};
/* ======================================================== */

document.documentElement.classList.add('js');

/* social + contact links */
document.querySelectorAll('[data-link]').forEach(a => {
  const k = a.dataset.link;
  if (k === 'viber') a.href = 'viber://chat?number=' + encodeURIComponent(FK.phone);
  else if (k === 'tel') a.href = 'tel:' + FK.phone;
  else if (k === 'mail') a.href = 'mailto:' + FK.email;
  else if (FK[k]) a.href = FK[k];
});
document.querySelectorAll('[data-gform]').forEach(el => {
  const url = FK[el.dataset.gform];
  if (url) { el.hidden = false; const a = el.querySelector('a') || el; a.href = url; }
});
const y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();

/* dropdowns */
document.querySelectorAll('.menu .has-drop > button').forEach(btn => {
  const li = btn.parentElement;
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const open = !li.classList.contains('open');
    document.querySelectorAll('.menu .has-drop.open').forEach(o => { o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); });
    li.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
  });
  li.addEventListener('mouseenter', () => { if (window.matchMedia('(hover:hover)').matches) { li.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); } });
  li.addEventListener('mouseleave', () => { if (window.matchMedia('(hover:hover)').matches) { li.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
});
document.addEventListener('click', () => document.querySelectorAll('.menu .has-drop.open').forEach(o => { o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); }));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.menu .has-drop.open').forEach(o => o.classList.remove('open'));
    document.body.classList.remove('nav-open');
  }
});

/* mobile menu */
const burger = document.querySelector('.burger');
if (burger) burger.addEventListener('click', () => {
  const open = document.body.classList.toggle('nav-open');
  burger.setAttribute('aria-expanded', open);
});

/* reveal on scroll */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
document.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));

/* marquee: duplicate content for seamless loop */
document.querySelectorAll('.marquee .track').forEach(t => { t.innerHTML += t.innerHTML; });

/* portfolio filter */
const filters = document.querySelectorAll('.filters button');
filters.forEach(b => b.addEventListener('click', () => {
  filters.forEach(x => x.setAttribute('aria-pressed', x === b));
  const f = b.dataset.f;
  document.querySelectorAll('.work').forEach(w => { w.hidden = !(f === 'all' || w.dataset.cat.split(' ').includes(f)); });
}));
const hashCat = new URLSearchParams(location.search).get('cat');
if (hashCat) { const b = document.querySelector(`.filters button[data-f="${hashCat}"]`); if (b) b.click(); }

/* preselect service in order form */
const svcParam = new URLSearchParams(location.search).get('s');
const sel = document.querySelector('select[name=service]');
if (svcParam && sel) { [...sel.options].forEach(o => { if (o.value === svcParam || o.text === svcParam) o.selected = true; }); }

/* forms */
document.querySelectorAll('form.form').forEach(form => {
  const status = form.querySelector('.status');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    status.className = 'status';
    const missing = [...form.querySelectorAll('[required]')].filter(i => i.type === 'checkbox' ? !i.checked : !i.value.trim());
    if (missing.length) {
      status.textContent = missing.some(i => i.type === 'checkbox') && missing.length === 1
        ? 'Поставте позначку згоди з політикою конфіденційності.'
        : 'Заповніть обов’язкові поля: ' + missing.filter(i => i.type !== 'checkbox').map(i => i.closest('label').firstChild.textContent.trim().replace(' *', '')).join(', ') + '.';
      status.className = 'status err'; missing[0].focus(); return;
    }
    const d = new FormData(form);
    if (FK.formEndpoint) {
      try {
        const r = await fetch(FK.formEndpoint, { method: 'POST', body: d, headers: { Accept: 'application/json' } });
        if (!r.ok) throw 0;
        form.reset();
        status.textContent = 'Дякуємо! Заявку надіслано — ми зв’яжемося з вами протягом робочого дня.'; status.className = 'status ok';
      } catch {
        status.textContent = 'Не вдалося надіслати заявку. Зателефонуйте нам: ' + FK.phoneLabel; status.className = 'status err';
      }
    } else {
      const lines = []; for (const [k, v] of d.entries()) if (k !== 'consent' && v) lines.push(form.querySelector(`[name="${k}"]`).closest('label').firstChild.textContent.trim().replace(' *', '') + ': ' + v);
      const subj = 'Заявка з сайту FK Visual' + (d.get('service') ? ': ' + d.get('service') : '');
      location.href = 'mailto:' + FK.email + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(lines.join('\n'));
      status.textContent = 'Ми відкрили лист із вашою заявкою — залишилось натиснути «Надіслати».'; status.className = 'status ok';
    }
  });
});

/* ===================== Брендбокс ===================== */
(function(){
  const stage = document.getElementById('pgStage'); if (!stage) return;
  const PALS = {
    cyan:  {bg:'#0E0F11',mark:'#14D4DC',text:'#FFFFFF',soft:'#1B1D21',light:'#E6FBFC',dark:'#0E0F11',name:'Бірюза'},
    coffee:{bg:'#2B211B',mark:'#E8B04B',text:'#F7F1E7',soft:'#3A2D25',light:'#F7F1E7',dark:'#2B211B',name:'Кава'},
    lime:  {bg:'#1B2340',mark:'#D8FF5B',text:'#FFFFFF',soft:'#26305A',light:'#EEF2FF',dark:'#1B2340',name:'Нічний лайм'},
    sage:  {bg:'#F5F1E8',mark:'#2F4A36',text:'#2F4A36',soft:'#C9D6C1',light:'#FFFFFF',dark:'#2F4A36',name:'Шавлія'},
    rose:  {bg:'#FBE9ED',mark:'#E2516E',text:'#7A2337',soft:'#F3C6CF',light:'#FFFFFF',dark:'#7A2337',name:'Пудра'},
    orange:{bg:'#FF5B2E',mark:'#111317',text:'#111317',soft:'#FF8A3D',light:'#FFF1EA',dark:'#111317',name:'Помаранч'}
  };
  const FONTS = {
    geo:  {ff:"'Montserrat',Arial,sans-serif",fw:800,ls:'-.02em',tt:'none',name:'Геометричний'},
    serif:{ff:"Georgia,'Times New Roman',serif",fw:700,ls:'0',tt:'none',name:'Елегантний'},
    wide: {ff:"'Montserrat',Arial,sans-serif",fw:600,ls:'.18em',tt:'uppercase',name:'Мінімалізм'}
  };
  const MARK_NAMES = {orbit:'Орбіта',leaf:'Листок',bolt:'Імпульс',mono:'Монограма',wave:'Хвиля',spark:'Іскра'};
  function svg(type, fg, bg, initial){
    const L = (initial || 'B').toUpperCase().replace(/[<>&"]/g,'');
    const g = {
      orbit:`<circle cx="50" cy="50" r="36" fill="none" stroke="${fg}" stroke-width="10"/><path d="M30 50H70M50 30V70" stroke="${fg}" stroke-width="10"/>`,
      leaf:`<path d="M50 6C82 28 88 66 50 94C12 66 18 28 50 6Z" fill="${fg}"/><path d="M50 22V84" stroke="${bg}" stroke-width="5"/>`,
      bolt:`<path d="M58 4 20 56h26l-8 40 42-56H54z" fill="${fg}"/>`,
      mono:`<rect x="6" y="6" width="88" height="88" rx="24" fill="${fg}"/><text x="50" y="69" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-weight="900" font-size="54" fill="${bg}">${L}</text>`,
      wave:`<g fill="none" stroke="${fg}" stroke-width="9" stroke-linecap="round"><path d="M8 30Q29 12 50 30T92 30"/><path d="M8 52Q29 34 50 52T92 52"/><path d="M8 74Q29 56 50 74T92 74"/></g>`,
      spark:`<path d="M50 4C54 38 62 46 96 50C62 54 54 62 50 96C46 62 38 54 4 50C38 46 46 38 50 4Z" fill="${fg}"/>`
    }[type];
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${g}</svg>`;
  }
  const st = {mark:'orbit', pal:'cyan', font:'geo'};
  const nameIn = document.getElementById('pgName');
  const orderBtn = document.getElementById('pgOrder');
  // icons on the mark picker
  document.querySelectorAll('.pg-marks button').forEach(b => b.innerHTML = svg(b.dataset.mark, '#14D4DC', '#0E0F11', 'B'));
  function render(pop){
    const p = PALS[st.pal], f = FONTS[st.font];
    const name = (nameIn.value.trim() || 'Ваш бренд');
    Object.entries({bg:p.bg,mark:p.mark,text:p.text,soft:p.soft,light:p.light,dark:p.dark,ff:f.ff,fw:f.fw,ls:f.ls,tt:f.tt}).forEach(([k,v]) => stage.style.setProperty('--'+k, v));
    stage.querySelectorAll('.pg-word').forEach(w => w.textContent = name);
    stage.querySelectorAll('.pg-handle').forEach(h => h.textContent = '@' + (name.toLowerCase().replace(/[^a-zа-яіїєґ0-9]+/gi,'') || 'brand'));
    stage.querySelectorAll('.pg-mark').forEach(m => {
      const inAva = m.closest('.pg-ava, .pg-grid .t3');
      m.innerHTML = svg(st.mark, inAva && st.pal!=='sage' && st.pal!=='rose' ? p.mark : p.mark, p.bg, name.trim()[0]);
    });
    // the mark on the light card back sits on --light: use dark ink if the mark colour is too light
    stage.querySelectorAll('.pg-card.back .pg-mark').forEach(m => m.innerHTML = svg(st.mark, ['cyan','lime','coffee'].includes(st.pal) ? p.bg : p.mark, p.light, name.trim()[0]));
    document.querySelectorAll('[data-mark]').forEach(b => b.setAttribute('aria-checked', b.dataset.mark === st.mark));
    document.querySelectorAll('[data-pal]').forEach(b => b.setAttribute('aria-checked', b.dataset.pal === st.pal));
    document.querySelectorAll('[data-font]').forEach(b => b.setAttribute('aria-checked', b.dataset.font === st.font));
    const brief = `Брендбокс: назва «${name}», знак «${MARK_NAMES[st.mark]}», палітра «${p.name}», шрифт «${f.name}». `;
    orderBtn.href = 'order.html?s=' + encodeURIComponent('Logo Business') + '&brief=' + encodeURIComponent(brief) + '#form';
    if (pop) { stage.classList.remove('pop'); void stage.offsetWidth; stage.classList.add('pop'); }
  }
  document.querySelectorAll('.pg-marks button').forEach(b => b.addEventListener('click', () => { st.mark = b.dataset.mark; render(true); }));
  document.querySelectorAll('.pg-pals button').forEach(b => b.addEventListener('click', () => { st.pal = b.dataset.pal; render(); }));
  document.querySelectorAll('.pg-fonts button').forEach(b => b.addEventListener('click', () => { st.font = b.dataset.font; render(); }));
  nameIn.addEventListener('input', () => render());
  const pick = o => { const k = Object.keys(o); return k[Math.floor(Math.random()*k.length)]; };
  document.getElementById('pgRandom').addEventListener('click', () => {
    let m, p, f; do { m = pick(MARK_NAMES); p = pick(PALS); f = pick(FONTS); } while (m === st.mark && p === st.pal && f === st.font);
    Object.assign(st, {mark:m, pal:p, font:f}); render(true);
  });
  // arrow keys inside radio groups
  document.querySelectorAll('.pg [role=radiogroup]').forEach(g => g.addEventListener('keydown', e => {
    if (!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)) return;
    const bs = [...g.querySelectorAll('button')]; const i = bs.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); const n = bs[(i + (e.key==='ArrowRight'||e.key==='ArrowDown' ? 1 : -1) + bs.length) % bs.length]; n.focus(); n.click();
  }));
  render();
})();

/* ===================== Калькулятор ===================== */
(function(){
  const rows = [...document.querySelectorAll('.calc-row')]; if (!rows.length) return;
  const fmt = n => n.toLocaleString('uk-UA').replace(/ /g,' ');
  const totalEl = document.getElementById('calcTotal');
  let shown = 0;
  function animate(to){
    const from = shown; shown = to;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { totalEl.textContent = fmt(to); return; }
    const t0 = performance.now();
    (function step(now){ const k = Math.min(1,(now-t0)/450); totalEl.textContent = fmt(Math.round(from + (to-from)*(1-Math.pow(1-k,3)))); if (k<1) requestAnimationFrame(step); })(t0);
    totalEl.parentElement.classList.remove('bump'); void totalEl.offsetWidth; totalEl.parentElement.classList.add('bump');
  }
  function update(){
    let sum = 0, cnt = 0, lo = 0, hi = 0, kinds = 0; const items = [];
    rows.forEach(r => {
      const q = +r.querySelector('output').textContent; r.classList.toggle('on', q > 0);
      if (!q) return;
      const p = +r.dataset.price; sum += p*q; cnt += q; kinds++;
      const [a,b] = r.dataset.term.split('–').map(Number); lo = Math.max(lo,a); hi = Math.max(hi,b);
      items.push({n:r.dataset.name, q, s:p*q});
    });
    if (kinds > 2) hi += kinds - 2;
    animate(sum);
    document.getElementById('calcCount').textContent = cnt;
    document.getElementById('calcTerm').textContent = cnt ? `${lo}–${hi} дн.` : '—';
    const list = document.getElementById('calcList');
    list.innerHTML = items.length ? items.map(i => `<li><span>${i.n} × ${i.q}</span><b>${fmt(i.s)} грн</b></li>`).join('') : '<li class="empty">Додайте послуги кнопкою «+»</li>';
    document.getElementById('calcHint').hidden = sum < 4500;
    const send = document.getElementById('calcSend');
    send.setAttribute('aria-disabled', items.length ? 'false' : 'true');
    const brief = 'Розрахунок з калькулятора: ' + items.map(i => `${i.n} × ${i.q} — ${fmt(i.s)} грн`).join('; ') + `. Разом орієнтовно ${fmt(sum)} грн. `;
    send.href = 'order.html?s=' + encodeURIComponent('Інше / потрібна порада') + '&brief=' + encodeURIComponent(brief) + '#form';
  }
  rows.forEach(r => {
    const out = r.querySelector('output'), max = +r.dataset.max;
    r.querySelector('.plus').addEventListener('click', () => { out.textContent = Math.min(max, +out.textContent + 1); update(); });
    r.querySelector('.minus').addEventListener('click', () => { out.textContent = Math.max(0, +out.textContent - 1); update(); });
  });
  document.getElementById('calcReset').addEventListener('click', () => { rows.forEach(r => r.querySelector('output').textContent = 0); update(); });
  update();
})();

/* ===================== До / після ===================== */
document.querySelectorAll('.ba').forEach(ba => {
  const r = ba.querySelector('input[type=range]');
  r.addEventListener('input', () => ba.style.setProperty('--pos', r.value + '%'));
});

/* brief from Брендбокс / калькулятора → поле «Опис завдання» */
(function(){
  const b = new URLSearchParams(location.search).get('brief');
  const ta = document.querySelector('textarea[name=task]');
  if (b && ta && !ta.value) ta.value = b;
})();
