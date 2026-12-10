/* ============================================================
   Portfólio - Arthur S.
   ============================================================ */

/* ---------- Utilitários ---------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Ano no rodapé ---------- */
$('#year').textContent = new Date().getFullYear();

/* ---------- Barra de progresso + nav ---------- */
const progress = $('#scrollProgress');
const nav = $('#nav');

function onScroll() {
  const h = document.documentElement;
  const total = h.scrollHeight - h.clientHeight;
  const pct = total > 0 ? (h.scrollTop / total) * 100 : 0;
  progress.style.width = pct + '%';
  nav.classList.toggle('scrolled', h.scrollTop > 20);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Menu mobile ---------- */
const navToggle = $('#navToggle');
const navLinks = $('#navLinks');
navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
$$('#navLinks a').forEach(a =>
  a.addEventListener('click', () => navLinks.classList.remove('open'))
);

/* ---------- Reveal on scroll ---------- */
const revealObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
);
$$('.reveal').forEach(el => revealObserver.observe(el));

/* ---------- Barras de habilidade ---------- */
const skillObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const bar = entry.target;
      bar.style.width = bar.dataset.level + '%';
      skillObserver.unobserve(bar);
    });
  },
  { threshold: 0.4 }
);
$$('.bar-fill').forEach(bar => skillObserver.observe(bar));

/* ---------- Contadores ---------- */
const counterObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10) || 0;
      const duration = 1200;
      const start = performance.now();

      const tick = now => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      counterObserver.unobserve(el);
    });
  },
  { threshold: 0.6 }
);
$$('[data-count]').forEach(el => counterObserver.observe(el));

/* ---------- Chuva estilo Matrix ---------- */
(function matrixRain() {
  if (reduceMotion) return;

  const canvas = $('#rain');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const glyphs =
    'アァカサタナハマヤャラワガザダバパ' +
    'イィキシチニヒミリヰギジヂビピ' +
    'ウゥクスツヌフムユュルグズブヅプ' +
    'エェケセテネヘメレヱゲゼデベペ' +
    'オォコソトノホモヨョロヲゴゾドボポ' +
    '0123456789';

  const fontSize = 15;
  let columns = 0;
  let drops = [];
  let rafId = null;
  let last = 0;
  const interval = 1000 / 30; // ~30 fps

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    columns = Math.floor(w / fontSize);
    drops = Array.from({ length: columns }, () => Math.random() * -50);
    ctx.fillStyle = '#05070d';
    ctx.fillRect(0, 0, w, h);
  }

  function draw(now) {
    rafId = requestAnimationFrame(draw);
    if (now - last < interval) return;
    last = now;

    const w = canvas.clientWidth;
    const h = canvas.clientHeight;

    ctx.fillStyle = 'rgba(5, 7, 13, 0.08)';
    ctx.fillRect(0, 0, w, h);

    ctx.font = fontSize + 'px "MS Gothic", monospace';
    for (let i = 0; i < columns; i++) {
      const char = glyphs[Math.floor(Math.random() * glyphs.length)];
      const x = i * fontSize;
      const y = drops[i] * fontSize;

      ctx.fillStyle = Math.random() > 0.96 ? '#c8ffd8' : '#5cff9a';
      ctx.fillText(char, x, y);

      if (y > h && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i] += 1;
    }
  }

  window.addEventListener('resize', () => {
    resize();
  });

  resize();
  rafId = requestAnimationFrame(draw);

  // Pausa a animação quando a aba não está visível (economiza CPU)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else {
      last = 0;
      rafId = requestAnimationFrame(draw);
    }
  });
})();
