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

/* ============================================================
   PadovaBot — chat com IA + fallback local
   ============================================================ */
(function padovaBot() {
  const form = $('#chatForm');
  if (!form) return;

  const avatar = $('#botAvatar');
  const statusEl = $('#botStatus');
  const chatWindow = $('#chatWindow');
  const input = $('#chatInput');
  const sendBtn = $('.chat-send', form);
  const chips = $$('.chip', $('#bot'));

  const SYSTEM_PROMPT = [
    'Você é o "PadovaBot", um assistente virtual criado por alunos como homenagem ao Professor Padova, da UniFecaf.',
    'Fale sempre em português do Brasil, de forma simpática, simples e didática, como um professor de tecnologia.',
    'Responda em no máximo 3 frases curtas. Só use um exemplo de código bem curto se for realmente útil.',
    'Você ajuda com programação, hardware, redes, Windows, estudos e carreira em TI.',
    'NUNCA invente informações pessoais sobre o Professor Padova (idade, família, salário, endereço, opiniões pessoais etc.). Se perguntarem algo assim, explique que você é apenas um bot inspirado nele e que não tem dados privados.',
    'Se a pergunta fugir de tecnologia/estudos, responda em uma frase e traga a conversa de volta para esses temas.'
  ].join(' ');

  const history = [{ role: 'system', content: SYSTEM_PROMPT }];
  let busy = false;

  const FALLBACKS = [
    { re: /(^|\b)(oi|ol[áa]|bom dia|boa tarde|boa noite|e a[íi]|tudo bem)/i, text: 'Oi! 👋 Eu sou o PadovaBot, o assistente virtual inspirado no Professor Padova. Pode perguntar sobre programação, hardware, redes ou dicas de estudo. Por onde quer começar?' },
    { re: /(professor|padova|quem (é|e) você|você é real|vc é real)/i, text: 'Eu sou o PadovaBot, um assistente virtual criado pelos alunos como homenagem ao Professor Padova — não sou o professor de verdade e não tenho informações pessoais sobre ele. Mas posso ajudar com tecnologia e estudos! 😄' },
    { re: /(programa|programaç|c[óo]digo|javascript|python|html|css|logica|lógica)/i, text: 'Programação é escrever instruções que o computador executa, usando linguagens como JavaScript ou Python. O melhor jeito de começar é praticando com projetos pequenos: uma calculadora, um quiz ou uma página simples. 🚀' },
    { re: /(hardware|computador|pc|mem[óo]ria|processador|cpu|placa|fonte)/i, text: 'Hardware é a parte física do computador: processador (CPU), memória RAM, armazenamento (HD/SSD), placa-mãe e fonte. Entender o papel de cada peça ajuda muito na manutenção e nos upgrades. 🔧' },
    { re: /(rede|internet|wi-?fi|roteador|ip|dns|cabo)/i, text: 'A internet é uma rede de redes: seu dispositivo conversa com o roteador, que encaminha os dados por cabos e servidores até o destino. O DNS funciona como uma "agenda" que transforma nomes (google.com) em endereços IP. 🌐' },
    { re: /(hd|ssd|armazenamento|disco)/i, text: 'O HD usa peças mecânicas e é mais lento; o SSD usa memória flash e é bem mais rápido. Para o sistema e os programas, o SSD deixa o computador parecer novo. 💾' },
    { re: /(windows|sistema operacional|formatar|instalar)/i, text: 'O Windows é o sistema operacional que gerencia hardware, arquivos e programas. Dica: antes de formatar, faça backup dos seus arquivos e baixe os drivers do site oficial do fabricante. 🖥️' },
    { re: /(estud|dica|aprender|concentr|prova|trabalho)/i, text: 'Uma boa dica de estudo é dividir o conteúdo em blocos curtos (25 min de foco + 5 de pausa) e praticar logo depois de ler. Explicar para outra pessoa também ajuda muito a fixar. 📚' },
    { re: /(carreira|emprego|mercado|trabalhar|vaga|est[áa]gio)/i, text: 'Para entrar em TI, monte um portfólio com 2 ou 3 projetos simples e pratique lógica e uma linguagem (Python ou JavaScript são ótimas portas de entrada). Estágio e projetos pessoais contam bastante. 💼' }
  ];

  const cleanText = text =>
    text
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/^\s*[-*]\s+/gm, '• ')
      .trim();

  const fallbackAnswer = q => {
    const hit = FALLBACKS.find(f => f.re.test(q));
    if (hit) return hit.text;
    return 'Boa pergunta! Agora eu estou sem conexão com a IA, então não consigo responder tudo. Mas posso ajudar com programação, hardware, redes, Windows e dicas de estudo — tenta uma dessas! 😄';
  };

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function addMessage(text, who) {
    const div = document.createElement('div');
    div.className = 'msg ' + who;

    if (who === 'bot') {
      const name = document.createElement('span');
      name.className = 'msg-name';
      name.textContent = 'PadovaBot';
      div.appendChild(name);
    }

    const body = document.createElement('span');
    body.className = 'msg-text';
    body.textContent = text;
    div.appendChild(body);

    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return body;
  }

  function setStatus(text, typing) {
    statusEl.classList.toggle('typing', !!typing);
    statusEl.innerHTML = '<span class="dot"></span>' + text;
  }

  function talk(on) {
    avatar.classList.toggle('talking', !!on);
  }

  async function typeText(el, text) {
    if (reduceMotion) {
      el.textContent = text;
      return;
    }
    const chars = Array.from(text);
    const chunk = chars.length > 260 ? 3 : 2;
    el.textContent = '';
    for (let i = 0; i < chars.length; i += chunk) {
      el.textContent += chars.slice(i, i + chunk).join('');
      chatWindow.scrollTop = chatWindow.scrollHeight;
      await sleep(16);
    }
  }

  function showTyping() {
    const div = document.createElement('div');
    div.className = 'msg bot';
    const name = document.createElement('span');
    name.className = 'msg-name';
    name.textContent = 'PadovaBot';
    const dots = document.createElement('span');
    dots.className = 'typing';
    dots.innerHTML = '<span></span><span></span><span></span>';
    div.append(name, dots);
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return div;
  }

  async function askAI(messages) {
    const res = await fetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'openai', messages, temperature: 0.7 })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const text = data && data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content
      : '';
    if (!text || !text.trim()) throw new Error('Resposta vazia');
    return cleanText(text);
  }

  async function handleQuestion(question) {
    const q = (question || '').trim();
    if (!q || busy) return;

    busy = true;
    sendBtn.disabled = true;
    input.value = '';

    addMessage(q, 'user');
    history.push({ role: 'user', content: q });
    if (history.length > 13) history.splice(1, history.length - 13);

    const typing = showTyping();
    setStatus('Digitando…', true);
    talk(true);

    let text;
    try {
      text = await askAI(history);
    } catch (err) {
      text = fallbackAnswer(q);
    }

    typing.remove();
    const el = addMessage('', 'bot');
    await typeText(el, text);

    history.push({ role: 'assistant', content: text });
    if (history.length > 13) history.splice(1, history.length - 13);

    talk(false);
    setStatus('Online', false);
    busy = false;
    sendBtn.disabled = false;
    if (window.matchMedia('(hover: hover)').matches) input.focus();
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    handleQuestion(input.value);
  });

  chips.forEach(chip => {
    chip.addEventListener('click', () => handleQuestion(chip.dataset.q || chip.textContent));
  });
})();

