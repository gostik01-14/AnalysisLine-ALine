const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement, lite = root.classList.contains('lite');
const nf = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
const fp = n => nf.format(Math.round(n)), rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/* Тема */
const meta = $('meta[name=theme-color]'), tb = $('#themeToggle');

function applyTheme(t) {
  root.dataset.theme = t;
  meta.content = t === 'dark' ? '#051427' : '#eef5f9';
  tb.setAttribute('aria-pressed', t === 'dark');
}

applyTheme(root.dataset.theme);

tb.addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(t);
  try { localStorage.setItem('theme', t) } catch (e) {}
});

matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
  try { if (localStorage.getItem('theme')) return } catch (x) {}
  applyTheme(e.matches ? 'dark' : 'light');
});

/* Меню и шапка */
const mb = $('#menuBtn'), mn = $('#menu'), hd = $('#hd');

const closeMenu = () => {
  mn.classList.remove('open');
  mb.setAttribute('aria-expanded', 'false');
};

mb.addEventListener('click', () => mb.setAttribute('aria-expanded', mn.classList.toggle('open')));
mn.addEventListener('click', e => { if (e.target.closest('a')) closeMenu() });
document.addEventListener('click', e => { if (!e.target.closest('header')) closeMenu() });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu() });
matchMedia('(min-width:1001px)').addEventListener('change', closeMenu);

let sp = false;
addEventListener('scroll', () => {
  if (sp) return;
  sp = true;
  requestAnimationFrame(() => {
    hd.classList.toggle('scrolled', scrollY > 8);
    sp = false;
  });
}, { passive: true });

/* Плавное появление блоков (отключено в лёгком режиме) */
const rv = $$('.rv');

if ('IntersectionObserver' in window && !lite) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const t = e.target;
    t.classList.add('in');
    io.unobserve(t);
    t.addEventListener('transitionend', () => t.style.transitionDelay = '', { once: true });
  }), { threshold: .12 });

  rv.forEach((el, i) => {
    el.style.transitionDelay = (i % 3) * 70 + 'ms';
    io.observe(el);
  });
} else rv.forEach(el => el.classList.add('in'));

/* Плавный счётчик чисел */
function tween(el, to, fmt, dur = 650) {
  cancelAnimationFrame(el._r);
  if (lite || dur <= 0) {
    el.textContent = fmt(to);
    el.dataset.v = to;
    return;
  }
  const from = +el.dataset.v || 0, t0 = performance.now();
  const step = t => {
    const k = Math.min((t - t0) / dur, 1), v = from + (to - from) * (1 - Math.pow(1 - k, 3));
    el.textContent = fmt(v);
    if (k < 1) el._r = requestAnimationFrame(step);
    else el.dataset.v = to;
  };
  el._r = requestAnimationFrame(step);
}

/* Живой пример в hero: меняется раз в несколько секунд, только пока виден на экране */
const demo = [
  { n: 'Беспроводные наушники', c: 1250, p: 2990, d: 85 },
  { n: 'Органайзер для кухни', c: 420, p: 1190, d: 72 },
  { n: 'Детский конструктор', c: 980, p: 2490, d: 91 }
];

let di = 0;

function setDemo(d, a) {
  const dur = a ? 500 : 0, profit = d.p - d.c - Math.round(d.p * .2);
  $('#dName').textContent = d.n;
  tween($('#dCost'), d.c, fp, dur);
  tween($('#dPrice'), d.p, fp, dur);
  tween($('#dProfit'), profit, n => '+' + fp(n), dur);
  tween($('#dDemand'), d.d, n => Math.round(n) + '/100', dur);
  $('#dMeter').style.transform = 'scaleX(' + d.d / 100 + ')';
}

if (!lite && 'IntersectionObserver' in window) {
  let tm = null, vis = false;
  const sync = () => {
    const go = vis && !document.hidden;
    if (go && !tm) tm = setInterval(() => {
      di = (di + 1) % demo.length;
      setDemo(demo[di], true);
    }, 4500);
    else if (!go && tm) {
      clearInterval(tm);
      tm = null;
    }
  };
  new IntersectionObserver(e => {
    vis = e[0].isIntersecting;
    sync();
  }).observe($('#heroVisual'));
  document.addEventListener('visibilitychange', sync);
}

/* Данные анализа */
const niches = [
  { sales: 420, rating: 4.4, competition: 'Средняя', margin: 32 },
  { sales: 680, rating: 4.2, competition: 'Высокая', margin: 28 },
  { sales: 310, rating: 4.7, competition: 'Низкая', margin: 45 },
  { sales: 540, rating: 4.5, competition: 'Высокая', margin: 41 },
  { sales: 290, rating: 4.8, competition: 'Средняя', margin: 39 },
  { sales: 380, rating: 4.3, competition: 'Средняя', margin: 35 }
];

const recMap = {
  'Высокая': 'Рынок перенасыщен. Рекомендуем уточнить целевую аудиторию или выбрать другую нишу.',
  'Средняя': 'Хороший потенциал. Стоит протестировать небольшую партию.',
  'Низкая': 'Отличная ниша с малым количеством конкурентов. Рекомендуем к закупке.'
};

const compMap = {
  'Высокая': ['danger', 'down', [70, 130]],
  'Средняя': ['warning', 'up', [30, 70]],
  'Низкая': ['success', 'up', [5, 30]]
};

const badge = (el, k, t) => {
  el.className = 'stat-trend trend-' + k;
  el.textContent = '';
  if (k !== 'neutral') el.insertAdjacentHTML('beforeend', '<svg class="ic ic-fill" aria-hidden="true"><use href="#i-' + k + '"/></svg>');
  el.append(t);
};

function fill() {
  const n = niches[rnd(0, niches.length - 1)], price = rnd(2000, 7000), c = compMap[n.competition];
  tween($('#statPrice'), price, fp);
  tween($('#statSales'), n.sales, v => Math.round(v) + ' шт.');
  tween($('#statRevenue'), n.sales * price, fp);
  tween($('#statRating'), n.rating, v => v.toFixed(1));
  tween($('#statMargin'), n.margin, v => Math.round(v) + '%');
  $('#statCompetition').textContent = n.competition;
  badge($('#tSales'), 'up', rnd(5, 25) + '% к прошлому месяцу');
  badge($('#tRevenue'), 'up', 'стабильно');
  badge($('#tRating'), 'neutral', rnd(200, 2400).toLocaleString('ru-RU') + ' отзывов');
  badge($('#tComp'), c[1], rnd(...c[2]) + ' активных продавцов');
  badge($('#tMargin'), n.margin >= 40 ? 'up' : n.margin >= 33 ? 'neutral' : 'down', n.margin >= 40 ? 'выше среднего по нише' : n.margin >= 33 ? 'в среднем по нише' : 'ниже среднего по нише');
  $('#cCard').className = 'stat-card ' + c[0];
  $('#recommendation').textContent = recMap[n.competition];
}

/* График: адаптивный, без искажений, с подсказкой при наведении или касании */
const svg = $('#lineChart'), box = $('#chartBox'), tip = $('#tip');
let data = [], pts = [], lastW = 0;

function gen() {
  let v = rnd(18, 40);
  const now = new Date(), o = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    v = Math.max(8, Math.min(70, v + (Math.random() - .42) * 12));
    o.push({ l: d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }), v: Math.round(v) });
  }
  return o;
}

function drawChart(anim) {
  const W = lastW = Math.max(box.clientWidth, 280), H = W < 480 ? 200 : 240, m = { l: 34, r: 10, t: 14, b: 26 };
  if (!data.length) return;
  const vs = data.map(d => d.v), lo = Math.floor(Math.min(...vs) / 10) * 10, hi = Math.ceil(Math.max(...vs) / 10) * 10, rg = hi - lo || 1;
  const X = i => m.l + i / (data.length - 1) * (W - m.l - m.r), Y = v => H - m.b - (v - lo) / rg * (H - m.t - m.b);
  pts = data.map((d, i) => [X(i), Y(d.v)]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('');
  let s = '<defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--accent);stop-opacity:.3"/><stop offset="1" style="stop-color:var(--accent);stop-opacity:0"/></linearGradient></defs>';
  for (let k = 0; k <= 4; k++) {
    const v = lo + rg * k / 4, y = Y(v).toFixed(1);
    s += `<line class="g" x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}"/><text class="ax" x="${m.l - 6}" y="${+y + 4}" text-anchor="end">${Math.round(v)}</text>`;
  }
  const step = W < 480 ? 7 : 5;
  data.forEach((d, i) => {
    if (i % step === 0) s += `<text class="ax" x="${pts[i][0].toFixed(1)}" y="${H - 6}" text-anchor="middle">${d.l}</text>`;
  });
  s += `<path d="${line}L${pts[pts.length - 1][0].toFixed(1)},${H - m.b}L${pts[0][0].toFixed(1)},${H - m.b}Z" fill="url(#ag)"/><path class="ln" pathLength="1" d="${line}"/><line id="hl" class="g" y1="${m.t}" y2="${H - m.b}" style="opacity:0"/><circle id="hc" r="5" style="opacity:0;fill:var(--accent);stroke:var(--surface-2);stroke-width:2"/>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = s;
  svg.classList.toggle('draw', !!anim && !lite);
}

function hideTip() {
  tip.classList.remove('on');
  const a = $('#hl'), b = $('#hc');
  if (a) a.style.opacity = b.style.opacity = 0;
}

svg.addEventListener('pointermove', e => {
  if (!pts.length) return;
  const x = e.clientX - svg.getBoundingClientRect().left, dx = pts[1][0] - pts[0][0];
  const i = Math.max(0, Math.min(pts.length - 1, Math.round((x - pts[0][0]) / dx))), [px, py] = pts[i];
  const hl = $('#hl'), hc = $('#hc');
  hl.setAttribute('x1', px);
  hl.setAttribute('x2', px);
  hc.setAttribute('cx', px);
  hc.setAttribute('cy', py);
  hl.style.opacity = hc.style.opacity = 1;
  tip.textContent = data[i].l + ': ' + data[i].v + ' шт.';
  tip.style.left = Math.min(Math.max(px, 48), box.clientWidth - 48) + 'px';
  tip.style.top = py + 'px';
  tip.classList.add('on');
});

svg.addEventListener('pointerleave', hideTip);
svg.addEventListener('pointercancel', hideTip);

if ('ResizeObserver' in window) {
  let raf;
  new ResizeObserver(() => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      if (box.clientWidth && Math.abs(box.clientWidth - lastW) > 1) drawChart(false);
    });
  }).observe(box);
}

/* Формы */
const valid = v => {
  v = v.trim();
  if (/^\d{5,12}$/.test(v)) return true;
  try { return new URL(/^https?:\/\//i.test(v) ? v : 'https://' + v).hostname.includes('.') } catch (e) { return false }
};

let busy = false;

function setBusy(on) {
  $$('.js-go').forEach(b => {
    b.disabled = on;
    b.classList.toggle('loading', on);
    b.querySelector('.lbl').textContent = on ? 'Анализируем…' : 'Анализировать';
  });
}

function run() {
  if (busy) return;
  busy = true;
  setBusy(true);
  setTimeout(() => {
    fill();
    data = gen();
    const r = $('#results');
    r.classList.add('show');
    drawChart(true);
    busy = false;
    setBusy(false);
    r.scrollIntoView({ behavior: lite ? 'auto' : 'smooth', block: 'start' });
  }, 1200);
}

function bind(form, input, err, after) {
  input.addEventListener('input', () => {
    input.removeAttribute('aria-invalid');
    err.textContent = '';
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value;
    if (!valid(v)) {
      input.setAttribute('aria-invalid', 'true');
      err.textContent = v.trim()
        ? 'Не удалось распознать ссылку. Вставьте адрес товара или артикул из 5–12 цифр.'
        : 'Вставьте ссылку на товар или артикул.';
      input.focus();
      return;
    }
    if (after) after(v);
    run();
  });
}

const pu = $('#productUrl');
bind($('#analyzeForm'), pu, $('#formErr'));
bind($('#heroForm'), $('#heroInput'), $('#heroErr'), v => {
  pu.value = v;
  pu.removeAttribute('aria-invalid');
  $('#formErr').textContent = '';
});

/* ---------- Логотип: ALine превращается в Analysis Line ---------- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const logo = $('#logo'), wmA = $('#wmA'), wmExt = $('#wmExt');
let wmHold = false, wmTimer, wmRz;

function wmMeasure() {
  wmExt.style.left = wmA.offsetWidth + 'px';
  [...wmExt.children].forEach(el => el.style.setProperty('--x', -el.offsetLeft + 'px'));
  logo.style.setProperty('--ext', wmExt.offsetWidth + 'px');
}

const wmOpen = () => {
  wmMeasure();
  logo.classList.add('open');
};

const wmClose = () => { if (!wmHold) logo.classList.remove('open') };

function wmPlay(ms) {
  wmOpen();
  clearTimeout(wmTimer);
  wmTimer = setTimeout(wmClose, ms);
}

logo.addEventListener('pointerenter', e => {
  if (e.pointerType === 'mouse') {
    wmHold = true;
    clearTimeout(wmTimer);
    wmOpen();
  }
});
logo.addEventListener('pointerleave', () => {
  wmHold = false;
  wmClose();
});
logo.addEventListener('focus', () => {
  wmHold = true;
  wmOpen();
});
logo.addEventListener('blur', () => {
  wmHold = false;
  wmClose();
});
logo.addEventListener('click', () => wmPlay(2600));
addEventListener('resize', () => {
  clearTimeout(wmRz);
  wmRz = setTimeout(wmMeasure, 150);
});
if (document.fonts) document.fonts.ready.then(wmMeasure);

if (!reduce) {
  setTimeout(() => wmPlay(3200), 900);
  if (!lite) setInterval(() => {
    if (!document.hidden && !wmHold && !mn.classList.contains('open')) wmPlay(2800);
  }, 15000);
}

/* ---------- Окно входа и регистрации ---------- */
const modal = $('#authModal'), panes = $('#panes'), tInd = $('#tabInd'), toastEl = $('#toast');
let cur = 'login', lastFocus = null, unlockT;

function moveInd() {
  const t = $('.tab[aria-selected=true]');
  tInd.style.setProperty('--x', t.offsetLeft + 'px');
  tInd.style.setProperty('--w', t.offsetWidth + 'px');
}

function focusFirst() {
  const i = $('.pane.active input');
  if (i) i.focus({ preventScroll: true });
}

function setTab(t, animate) {
  const prev = $('#pane-' + cur), next = $('#pane-' + t);
  $$('.tab').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t));
  if (t !== cur) {
    if (animate && !reduce) {
      panes.style.height = panes.offsetHeight + 'px';
      prev.classList.remove('active');
      next.style.setProperty('--dir', t === 'register' ? '16px' : '-16px');
      next.classList.add('active');
      const h1 = next.offsetHeight + 12;
      void panes.offsetHeight;
      panes.style.height = h1 + 'px';
      clearTimeout(panes._t);
      panes._t = setTimeout(() => { panes.style.height = '' }, 380);
    } else {
      prev.classList.remove('active');
      next.classList.add('active');
      panes.style.height = '';
    }
    cur = t;
  }
  moveInd();
}

function openAuth(t) {
  closeMenu();
  clearTimeout(unlockT);
  lastFocus = document.activeElement;
  const sw = innerWidth - root.clientWidth;
  if (sw > 0) document.body.style.paddingRight = sw + 'px';
  root.classList.add('lock');
  setTab(t, false);
  tInd.classList.add('na');
  moveInd();
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => requestAnimationFrame(() => tInd.classList.remove('na')));
  setTimeout(focusFirst, 80);
}

function closeAuth() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  unlockT = setTimeout(() => {
    root.classList.remove('lock');
    document.body.style.paddingRight = '';
  }, 300);
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}

function showToast(m) {
  toastEl.textContent = m;
  toastEl.classList.add('on');
  clearTimeout(toastEl._h);
  toastEl._h = setTimeout(() => toastEl.classList.remove('on'), 3500);
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-auth]');
  if (b) {
    e.preventDefault();
    openAuth(b.dataset.auth);
  }
});

$('#authClose').addEventListener('click', closeAuth);
modal.addEventListener('click', e => { if (e.target === modal) closeAuth() });
$$('.tab').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab, true)));

$('#tabs').addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const t = cur === 'login' ? 'register' : 'login';
  setTab(t, true);
  $('#tab-' + t).focus();
});

$$('.link[data-tab]').forEach(b => b.addEventListener('click', () => {
  setTab(b.dataset.tab, true);
  setTimeout(focusFirst, 60);
}));

addEventListener('resize', moveInd);
if (document.fonts) document.fonts.ready.then(moveInd);

modal.addEventListener('click', e => {
  const b = e.target.closest('.pw-btn');
  if (!b) return;
  const i = b.parentElement.querySelector('input'), show = i.type === 'password';
  i.type = show ? 'text' : 'password';
  b.setAttribute('aria-pressed', show);
  b.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
});

document.addEventListener('keydown', e => {
  if (!modal.classList.contains('open')) return;
  if (e.key === 'Escape') {
    closeAuth();
    return;
  }
  if (e.key !== 'Tab') return;
  const f = $$('#authModal button,#authModal input').filter(el => !el.disabled && el.offsetParent !== null);
  if (!f.length) return;
  const a = f[0], z = f[f.length - 1];
  if (e.shiftKey && document.activeElement === a) {
    e.preventDefault();
    z.focus();
  } else if (!e.shiftKey && document.activeElement === z) {
    e.preventDefault();
    a.focus();
  }
});

const setErr = (i, m) => {
  i.closest('.fld').querySelector('.fld-err').textContent = m || '';
  if (m) i.setAttribute('aria-invalid', 'true');
  else i.removeAttribute('aria-invalid');
};

function validate(form) {
  const f = form.elements, reg = form.dataset.kind === 'register';
  let bad = null;
  const chk = (i, m) => {
    setErr(i, m);
    if (m && !bad) bad = i;
  };
  if (reg) chk(f.firstname, f.firstname.value.trim().length < 2 ? 'Введите имя (минимум 2 символа).' : '');
  const l = f.login.value.trim();
  chk(f.login, !l ? 'Введите логин.' : reg && !/^\S{3,32}$/.test(l) ? 'Логин: от 3 до 32 символов, без пробелов.' : '');
  const p = f.password.value;
  chk(f.password, !p ? 'Введите пароль.' : reg && p.length < 8 ? 'Пароль: минимум 8 символов.' : '');
  if (reg) {
    chk(f.password2, f.password2.value !== p ? 'Пароли не совпадают.' : '');
    const em = f.email.value.trim();
    chk(f.email, em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ? 'Проверьте адрес почты.' : '');
  }
  return bad;
}

$$('.pane').forEach(form => {
  form.addEventListener('input', e => {
    if (e.target.matches('input')) setErr(e.target, '');
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = validate(form);
    if (bad) {
      bad.focus();
      return;
    }
    const reg = form.dataset.kind === 'register', b = form.querySelector('[type=submit]'), lbl = b.querySelector('.lbl'), old = lbl.textContent;
    const who = (reg ? form.elements.firstname : form.elements.login).value.trim();
    b.disabled = true;
    b.classList.add('loading');
    lbl.textContent = reg ? 'Создаём…' : 'Входим…';
    setTimeout(() => {
      b.disabled = false;
      b.classList.remove('loading');
      lbl.textContent = old;
      form.reset();
      closeAuth();
      showToast(reg ? 'Аккаунт создан. Добро пожаловать, ' + who + '!' : 'Вы вошли как ' + who);
    }, 900);
  });
});