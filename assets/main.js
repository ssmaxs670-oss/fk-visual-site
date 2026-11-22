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
