// A cozinha ao vivo: a página inteira acompanha um dia de trabalho de exemplo.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = $$('.states li');
  if (cards.length !== 9) return;
  const art = cards.map(li => $('svg', li).innerHTML);

  // [prato, legenda, ferramenta, detalhe, sessão, semana, tokens em milhões]
  const steps = [
    [0, 'Cozinhando…',        'pensando…', '',                13, 31, 147.7],
    [1, 'Cortando cebola',    'Edit',      'App.swift',       28, 33, 151.2],
    [2, 'Na frigideira',      'Bash',      'Roda os testes',  46, 36, 158.9],
    [3, 'Temperando',         'Grep',      'sessionPct',      61, 38, 163.4],
    [6, 'Pedindo permissão',  'Bash',      'git push',        78, 41, 170.1],
    [4, 'Prato pronto',       'pronto',    '',                92, 44, 176.8],
    [8, 'Acabou o gás',       'sem gás',   'renova às 20:59', 100, 46, 180.3],
  ];

  const hero = $('.cook .chef'), label = $('.cook p'), stage = $('.stage');
  const chefs = [hero, ...$$('.w .chef'), $('.panel .chef')];
  const tools = $$('.tool');
  let shown = { s: 13, w: 31, t: 147.7 }, frame;

  function paint({ s, w, t }) {
    $$('.dial').forEach(d => {
      const pct = $('svg', d).getAttribute('aria-label').startsWith('sessão') ? s : w;
      $$('rect', d).forEach((r, i) => r.classList.toggle('off', i >= pct / 100 * 24));
      $('text', d).textContent = Math.round(pct) + '%';
    });
    $$('.big, .bar b').forEach(e => e.textContent = Math.round(s) + '%');
    $$('.tokens b').forEach(e => e.textContent = t.toFixed(1).replace('.', ',') + ' mi');
    $('.s .dim:last-child').textContent = 'semana ' + Math.round(w) + '%';
  }

  function tween(to) {
    cancelAnimationFrame(frame);
    if (calm) { shown = to; return paint(to); }
    const from = { ...shown }, start = performance.now();
    const tick = now => {
      const k = Math.min(1, (now - start) / 900), e = 1 - (1 - k) ** 3;
      shown = { s: from.s + (to.s - from.s) * e, w: from.w + (to.w - from.w) * e, t: from.t + (to.t - from.t) * e };
      paint(shown);
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  function show(dish, name, tool, detail) {
    chefs.forEach(c => c.innerHTML = art[dish]);
    hero.setAttribute('aria-label', 'O cozinheiro do Claudinho: ' + name);
    label.textContent = name;
    $$('.w > b, .m .side b').forEach(e => e.textContent = name);
    tools.forEach(p => {
      p.replaceChildren(Object.assign(document.createElement('b'), { textContent: '▸ ' + tool }), ' ' + detail);
    });
    stage.classList.toggle('empty', dish === 8);
    hero.classList.remove('drop'); hero.getBoundingClientRect(); hero.classList.add('drop');
    cards.forEach((li, i) => li.classList.toggle('now', i === dish));
  }

  let at = 0, timer, playing = !calm;
  function go(i) {
    at = i % steps.length;
    const [dish, name, tool, detail, s, w, t] = steps[at];
    show(dish, name, tool, detail);
    tween({ s, w, t });
  }
  const pause = $('#pause');
  function run(on) {
    playing = on;
    clearInterval(timer);
    if (on) timer = setInterval(() => go(at + 1), 2600);
    pause.textContent = on ? 'Pausar a cozinha' : 'Ligar o fogo';
  }
  pause.addEventListener('click', () => run(!playing));

  // Clicar num prato leva ele para o topo.
  cards.forEach((li, i) => {
    li.tabIndex = 0;
    li.setAttribute('role', 'button');
    const pick = () => {
      run(false);
      const step = steps.findIndex(x => x[0] === i);
      if (step >= 0) go(step);
      else show(i, $('h3', li).textContent, i === 5 ? 'sua vez' : 'descansando', '');
      stage.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
    };
    li.addEventListener('click', pick);
    li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });

  $('.live').hidden = false;
  run(playing);
  if (calm) return;

  // Os anéis enchem e os blocos sobem quando entram na tela.
  document.documentElement.classList.add('js');
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
  }), { threshold: 0.2 });
  $$('.states li, .widgets figure, .panel, .facts li, h2, pre').forEach((el, i) => {
    el.classList.add('rise');
    el.style.setProperty('--d', (i % 3) * 90 + 'ms');
    seen.observe(el);
  });
  shown = { s: 0, w: 0, t: 0 };
  tween({ s: 13, w: 31, t: 147.7 });
})();
