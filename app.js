/* =========================================================
   Тексты открытки — их легко поменять здесь
   ========================================================= */
const CONFIG = {
  name: 'мамочка',                 // большое имя на главном экране
  greeting: 'Дорогая мамочка!',
  from: 'твой ребёнок',            // подпись под письмом
  letter: [
    'С днём рождения! Сегодня мне хочется сказать тебе всё то, что я не всегда успеваю сказать в обычные дни.',
    'Спасибо за твою заботу, за тепло твоих рук, за терпение и за то, что ты всегда веришь в меня — даже тогда, когда я сомневаюсь в себе.',
    'Ты — мой самый родной человек, мой пример и моя опора. Рядом с тобой любой дом становится уютным, а любая беда — не такой страшной.',
    'Я очень тебя люблю и горжусь тем, что я твой ребёнок. Пусть этот день будет наполнен улыбками, цветами и любовью, а каждый следующий — ещё счастливее.'
  ],
  reasons: [
    ['🤗', 'За самые тёплые объятия на свете'],
    ['🌷', 'За то, что с тобой всегда уютно и спокойно'],
    ['💡', 'За мудрые советы, которые всегда к месту'],
    ['😊', 'За твою улыбку, которая делает день светлее'],
    ['🍰', 'За самую вкусную еду, которую никто не повторит'],
    ['🛡️', 'За то, что ты всегда на моей стороне'],
    ['✨', 'За веру в меня, даже когда я сомневаюсь'],
    ['💖', 'Просто за то, что ты — моя мама']
  ],
  wishes: [
    ['🌿', 'Крепкого здоровья'],
    ['☀️', 'Солнечных дней'],
    ['💐', 'Море цветов'],
    ['😄', 'Поводов для улыбок'],
    ['🏡', 'Тепла и уюта'],
    ['🌸', 'Душевной гармонии'],
    ['✈️', 'Ярких путешествий'],
    ['💫', 'Исполнения желаний'],
    ['💞', 'Любви близких'],
    ['🍀', 'Удачи во всём'],
    ['🕊️', 'Спокойствия'],
    ['🎉', 'Бесконечной радости']
  ],
  candles: 5
};

(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmall = Math.min(screen.width, screen.height) < 700 || window.matchMedia('(pointer: coarse)').matches;
  const lowPower = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 2;
  const DPR = Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 2);
  const rand = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;

  /* ---------------- контент ---------------- */
  function fillContent() {
    $('[data-name]').textContent = CONFIG.name;
    $('[data-greet]').textContent = CONFIG.greeting;
    $('[data-from]').textContent = CONFIG.from;

    const body = $('#letterBody');
    CONFIG.letter.forEach((t, i) => {
      const p = document.createElement('p');
      p.textContent = t;
      p.style.transitionDelay = (0.35 + i * 0.45) + 's';
      body.appendChild(p);
    });

    const cards = $('#cards');
    CONFIG.reasons.forEach(([emoji, text], i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'card reveal';
      b.style.setProperty('--d', (i % 4) * 0.08 + 's');
      b.setAttribute('aria-label', 'Причина ' + (i + 1) + ': ' + text);
      b.innerHTML =
        '<span class="card__inner">' +
          '<span class="card__face card__front"><span class="card__emoji">' + emoji + '</span>' +
          '<span class="card__num">№ ' + (i + 1) + '</span><span class="card__tap">нажми</span></span>' +
          '<span class="card__face card__back"><p></p></span>' +
        '</span>';
      b.querySelector('p').textContent = text;
      b.addEventListener('click', (e) => {
        b.classList.toggle('is-flipped');
        if (b.classList.contains('is-flipped')) {
          const r = b.getBoundingClientRect();
          FX.hearts(r.left + r.width / 2, r.top + r.height / 2, 10);
        }
        e.stopPropagation();
      });
      cards.appendChild(b);
    });

    const list = $('#wishList');
    CONFIG.wishes.forEach(([emoji, text], i) => {
      const li = document.createElement('li');
      li.className = 'reveal';
      li.style.setProperty('--d', (i * 0.07) + 's');
      li.innerHTML = '<span aria-hidden="true">' + emoji + '</span>';
      li.appendChild(document.createTextNode(text));
      list.appendChild(li);
    });

    const candles = $('#candles');
    for (let i = 0; i < CONFIG.candles; i++) {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'candle';
      c.setAttribute('aria-label', 'Задуть свечу ' + (i + 1));
      c.style.height = (52 + (i % 2) * 14) + '%';
      c.innerHTML = '<span class="flame"></span><span class="smoke"></span>';
      candles.appendChild(c);
    }
  }

  /* ---------------- появление при прокрутке ---------------- */
  function setupReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    els.forEach(e => { if (!e.closest('.hero')) io.observe(e); });
  }
  function revealHero() {
    document.querySelectorAll('.hero .reveal').forEach(e => e.classList.add('is-in'));
  }

  /* ---------------- спрайты (рисуются один раз) ---------------- */
  function makeSprite(size, draw) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    draw(c.getContext('2d'), size);
    return c;
  }
  const glowSprite = (color) => makeSprite(64, (g, s) => {
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.18, color);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
  });
  const petalSprite = (c1, c2) => makeSprite(48, (g, s) => {
    const gr = g.createLinearGradient(0, 0, s, s);
    gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(s / 2, s * 0.06);
    g.bezierCurveTo(s * 0.98, s * 0.25, s * 0.86, s * 0.86, s / 2, s * 0.96);
    g.bezierCurveTo(s * 0.14, s * 0.86, s * 0.02, s * 0.25, s / 2, s * 0.06);
    g.fill();
    g.globalAlpha = 0.35; g.strokeStyle = '#fff'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(s / 2, s * 0.2); g.quadraticCurveTo(s * 0.55, s * 0.6, s / 2, s * 0.9); g.stroke();
  });
  const heartSprite = makeSprite(48, (g, s) => {
    g.fillStyle = '#ff6f98';
    g.translate(s / 2, s / 2); g.scale(s / 100, s / 100); g.translate(-50, -46);
    g.fill(new Path2D('M50 86 C20 62 3 45 3 26 3 12 14 3 27 3 37 3 45 9 50 17 55 9 63 3 73 3 86 3 97 12 97 26 97 45 80 62 50 86Z'));
  });

  /* ---------------- фон: лепестки и искры ---------------- */
  const BG = (() => {
    const cv = $('#bg');
    const ctx = cv.getContext('2d', { alpha: true });
    const petals = [petalSprite('#ffd1dc', '#ff7fa3'), petalSprite('#fff0e0', '#f6b9a0'), petalSprite('#ffc2d4', '#e85a8a')];
    const spark = glowSprite('rgba(255,220,160,0.55)');
    let W = 0, H = 0, items = [], stars = [], running = false, last = 0, raf = 0;

    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const area = W * H;
      const nP = Math.round(Math.min(isSmall || lowPower ? 22 : 42, area / 26000));
      const nS = Math.round(Math.min(isSmall || lowPower ? 30 : 60, area / 18000));
      while (items.length < nP) items.push(newPetal(true));
      items.length = nP;
      while (stars.length < nS) stars.push({ x: Math.random(), y: Math.random(), r: rand(6, 16), p: rand(0, TAU), s: rand(0.6, 1.6) });
      stars.length = nS;
      if (reduceMotion) drawFrame(0, 0);
    }
    function newPetal(anywhere) {
      return {
        x: Math.random() * W, y: anywhere ? Math.random() * H : -30,
        size: rand(10, 22), vy: rand(18, 42), vx: rand(-10, 14),
        rot: rand(0, TAU), vr: rand(-1, 1), sway: rand(0.6, 1.6), ph: rand(0, TAU),
        flip: rand(0, TAU), vf: rand(1, 2.4), img: petals[(Math.random() * petals.length) | 0], a: rand(0.55, 0.95)
      };
    }
    function drawFrame(t, dt) {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (const s of stars) {
        const a = 0.25 + 0.75 * Math.abs(Math.sin(s.p + t * 0.001 * s.s));
        ctx.globalAlpha = a * 0.8;
        ctx.drawImage(spark, s.x * W - s.r / 2, s.y * H - s.r / 2, s.r, s.r);
      }
      ctx.globalCompositeOperation = 'source-over';
      for (const p of items) {
        if (dt) {
          p.y += p.vy * dt;
          p.x += (p.vx + Math.sin(t * 0.001 * p.sway + p.ph) * 22) * dt;
          p.rot += p.vr * dt; p.flip += p.vf * dt;
          if (p.y > H + 30 || p.x < -40 || p.x > W + 40) Object.assign(p, newPetal(false));
        }
        const sx = Math.cos(p.flip);
        ctx.globalAlpha = p.a;
        ctx.setTransform(DPR * sx * Math.cos(p.rot), DPR * sx * Math.sin(p.rot), -DPR * Math.sin(p.rot), DPR * Math.cos(p.rot), p.x * DPR, p.y * DPR);
        ctx.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
      }
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.globalAlpha = 1;
    }
    function loop(t) {
      const dt = Math.min((t - last) / 1000, 0.05); last = t;
      drawFrame(t, dt);
      if (running) raf = requestAnimationFrame(loop);
    }
    function start() {
      if (running || reduceMotion) return;
      running = true; last = performance.now(); raf = requestAnimationFrame(loop);
    }
    function stop() { running = false; cancelAnimationFrame(raf); }
    return { resize, start, stop };
  })();

  /* ---------------- эффекты: конфетти, салют, сердечки ---------------- */
  const FX = (() => {
    const cv = $('#fx');
    const ctx = cv.getContext('2d');
    const COLORS = ['#ff7fa3', '#ffb3c7', '#f6d08f', '#fff4dc', '#ff5c8a', '#c48bff', '#8fd3ff'];
    const glows = COLORS.map(c => glowSprite(c));
    const MAX = isSmall || lowPower ? 380 : 900;
    let W = 0, H = 0, parts = [], rockets = [], running = false, last = 0;

    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    function add(p) { if (parts.length < MAX) parts.push(p); }
    function kick() {
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
    }

    function confetti(x, y, n = 140, spread = 1) {
      if (reduceMotion) n = Math.min(n, 30);
      for (let i = 0; i < n; i++) {
        const a = rand(-Math.PI, 0) * spread - (spread < 1 ? Math.PI / 2 * (1 - spread) : 0);
        const v = rand(260, 720);
        add({
          k: 0, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120,
          w: rand(6, 11), h: rand(10, 16), rot: rand(0, TAU), vr: rand(-12, 12),
          c: COLORS[(Math.random() * COLORS.length) | 0], life: rand(2.4, 3.6), t: 0, drag: 2.2, g: 520
        });
      }
      kick();
    }
    function hearts(x, y, n = 12) {
      for (let i = 0; i < n; i++) {
        const a = rand(0, TAU), v = rand(60, 220);
        add({ k: 2, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 140, s: rand(12, 24), life: rand(1, 1.6), t: 0, drag: 2.5, g: -60, rot: rand(-.4, .4) });
      }
      kick();
    }
    function sparkle(x, y) {
      for (let i = 0; i < 9; i++) {
        const a = rand(0, TAU), v = rand(40, 160);
        add({ k: 1, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: rand(10, 20), img: glows[(Math.random() * glows.length) | 0], life: rand(.5, .9), t: 0, drag: 3, g: 60 });
      }
      kick();
    }
    function burst(x, y) {
      const img = glows[(Math.random() * glows.length) | 0];
      const img2 = glows[(Math.random() * glows.length) | 0];
      const n = isSmall || lowPower ? 60 : 110;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + rand(-.05, .05), v = rand(120, 330) * (i % 2 ? 1 : .72);
        add({ k: 1, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: rand(10, 18), img: i % 3 ? img : img2, life: rand(1.2, 1.9), t: 0, drag: 1.6, g: 140, tw: Math.random() < .3 });
      }
      add({ k: 3, x, y, life: .35, t: 0, s: 220, img });
      AUDIO.pop();
    }
    function fireworks(count = 7) {
      if (reduceMotion) { confetti(W / 2, H * .6, 60); return; }
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          const tx = rand(W * .15, W * .85), ty = rand(H * .12, H * .45);
          rockets.push({ x: tx + rand(-40, 40), y: H + 10, tx, ty, t: 0, dur: rand(.8, 1.1), sx: 0 });
          rockets[rockets.length - 1].sx = rockets[rockets.length - 1].x;
          kick();
        }, i * rand(260, 420));
      }
    }

    function loop(t) {
      const dt = Math.min((t - last) / 1000, 0.05); last = t;
      ctx.clearRect(0, 0, W, H);

      // ракеты
      ctx.globalCompositeOperation = 'lighter';
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.t += dt;
        const k = Math.min(r.t / r.dur, 1), e = 1 - Math.pow(1 - k, 3);
        const x = r.sx + (r.tx - r.sx) * e, y = (H + 10) + (r.ty - (H + 10)) * e;
        ctx.globalAlpha = 1;
        ctx.drawImage(glows[2], x - 9, y - 9, 18, 18);
        if (Math.random() < .6) add({ k: 1, x, y, vx: rand(-20, 20), vy: rand(30, 80), s: 8, img: glows[2], life: .5, t: 0, drag: 2, g: 40 });
        if (k >= 1) { rockets.splice(i, 1); burst(r.tx, r.ty); }
      }

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.t += dt;
        if (p.t >= p.life) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
        const f = Math.exp(-p.drag * dt);
        p.vx *= f; p.vy = p.vy * f + p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const fade = 1 - p.t / p.life;

        if (p.k === 0) { // конфетти
          ctx.globalCompositeOperation = 'source-over';
          p.rot += p.vr * dt;
          ctx.globalAlpha = Math.min(1, fade * 2);
          ctx.fillStyle = p.c;
          const sc = Math.cos(p.rot * 1.3);
          ctx.setTransform(DPR * Math.cos(p.rot), DPR * Math.sin(p.rot), -DPR * Math.sin(p.rot) * sc, DPR * Math.cos(p.rot) * sc, p.x * DPR, p.y * DPR);
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        } else if (p.k === 1) { // искра
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = p.tw ? fade * (0.4 + 0.6 * Math.abs(Math.sin(p.t * 30))) : fade;
          const s = p.s * (0.5 + fade * 0.5);
          ctx.drawImage(p.img, p.x - s / 2, p.y - s / 2, s, s);
        } else if (p.k === 2) { // сердечко
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = Math.min(1, fade * 1.6);
          const s = p.s * (0.7 + 0.3 * fade);
          ctx.setTransform(DPR * Math.cos(p.rot), DPR * Math.sin(p.rot), -DPR * Math.sin(p.rot), DPR * Math.cos(p.rot), p.x * DPR, p.y * DPR);
          ctx.drawImage(heartSprite, -s / 2, -s / 2, s, s);
          ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        } else { // вспышка
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = fade * .8;
          const s = p.s * (1.2 - fade * .4);
          ctx.drawImage(p.img, p.x - s / 2, p.y - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      if (parts.length || rockets.length) requestAnimationFrame(loop);
      else { running = false; ctx.clearRect(0, 0, W, H); }
    }
    return { resize, confetti, hearts, sparkle, fireworks };
  })();

  /* ---------------- музыка: шкатулка «С днём рождения» ---------------- */
  const AUDIO = (() => {
    let ac = null, master = null, wet = null, on = false, timer = 0, nextT = 0, idx = 0;
    const N = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const G4 = 67, A4 = 69, B4 = 71, C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79;
    const melody = [
      [G4, .75], [G4, .25], [A4, 1], [G4, 1], [C5, 1], [B4, 2],
      [G4, .75], [G4, .25], [A4, 1], [G4, 1], [D5, 1], [C5, 2],
      [G4, .75], [G4, .25], [G5, 1], [E5, 1], [C5, 1], [B4, 1], [A4, 2],
      [F5, .75], [F5, .25], [E5, 1], [C5, 1], [D5, 1], [C5, 3], [null, 3]
    ];
    // аккорды по тактам (3/4), первый такт начинается после затакта в 1 долю
    const chords = [[48, 55, 64], [43, 55, 62], [43, 55, 65], [48, 55, 64], [48, 55, 64], [41, 57, 65], [48, 55, 64], [43, 55, 62], [48, 55, 64], [48, 52, 55]];
    const BEAT = 0.46;
    let events = [];
    (function build() {
      let t = 0;
      for (const [n, d] of melody) { if (n) events.push({ t, n, v: .26, len: 2.2 }); t += d; }
      chords.forEach((ch, b) => {
        const bt = 1 + b * 3;
        events.push({ t: bt, n: ch[0], v: .16, len: 2.6 });
        events.push({ t: bt + 1, n: ch[1], v: .07, len: 1.6 });
        events.push({ t: bt + 2, n: ch[2], v: .07, len: 1.6 });
      });
      events.sort((a, b) => a.t - b.t);
      events.loopLen = t;
    })();

    function init() {
      if (ac) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0;
      const comp = ac.createDynamicsCompressor();
      master.connect(comp); comp.connect(ac.destination);
      // лёгкое «эхо» для объёма
      const delay = ac.createDelay(1); delay.delayTime.value = 0.28;
      const fb = ac.createGain(); fb.gain.value = 0.28;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
      wet = ac.createGain(); wet.gain.value = 0.35;
      wet.connect(delay); delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(master);
    }
    function note(time, midi, vel, len) {
      const f = N(midi);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.exponentialRampToValueAtTime(vel, time + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, time + len);
      g.connect(master); g.connect(wet);
      const partials = [[1, 1], [2, .32], [3.01, .12], [4.2, .05]];
      for (const [m, a] of partials) {
        const o = ac.createOscillator();
        o.type = 'sine'; o.frequency.value = f * m;
        if (a === 1) { o.connect(g); }
        else { const pg = ac.createGain(); pg.gain.value = a; o.connect(pg); pg.connect(g); }
        o.start(time); o.stop(time + len + 0.05);
      }
    }
    function schedule() {
      const ahead = ac.currentTime + 0.35;
      const L = events.loopLen;
      while (true) {
        const ev = events[idx];
        const t = nextT + ev.t * BEAT;
        if (t > ahead) break;
        note(t, ev.n, ev.v, ev.len);
        idx++;
        if (idx >= events.length) { idx = 0; nextT += L * BEAT; }
      }
    }
    function play() {
      init(); if (!ac) return false;
      if (ac.state === 'suspended') ac.resume();
      on = true;
      master.gain.cancelScheduledValues(ac.currentTime);
      master.gain.setTargetAtTime(0.9, ac.currentTime, 0.4);
      nextT = ac.currentTime + 0.15; idx = 0;
      clearInterval(timer); timer = setInterval(schedule, 90); schedule();
      return true;
    }
    function pause() {
      if (!ac) return;
      on = false;
      master.gain.setTargetAtTime(0, ac.currentTime, 0.15);
      clearInterval(timer);
    }
    function pop() {
      if (!ac || !on) return;
      const t = ac.currentTime;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(rand(500, 900), t); o.frequency.exponentialRampToValueAtTime(80, t + .25);
      g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.0001, t + .3);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + .32);
    }
    return { play, pause, pop, get on() { return on; }, get ctx() { return ac; } };
  })();

  /* ---------------- музыка: кнопка ---------------- */
  function setupMusic() {
    const btn = $('#musicBtn');
    btn.hidden = false;
    const sync = () => {
      btn.setAttribute('aria-pressed', String(AUDIO.on));
      btn.setAttribute('aria-label', AUDIO.on ? 'Выключить музыку' : 'Включить музыку');
    };
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (AUDIO.on) AUDIO.pause(); else AUDIO.play();
      sync();
    });
    document.addEventListener('visibilitychange', () => {
      if (!AUDIO.ctx) return;
      if (document.hidden) AUDIO.ctx.suspend(); else if (AUDIO.on) AUDIO.ctx.resume();
    });
    sync();
  }

  /* ---------------- подарок ---------------- */
  function setupIntro() {
    const intro = $('#intro'), gift = $('#giftBtn');
    let opened = false;
    gift.addEventListener('click', () => {
      if (opened) return; opened = true;
      gift.classList.add('is-open');
      if (navigator.vibrate) navigator.vibrate(30);
      AUDIO.play();
      setupMusic();
      const r = gift.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height * .35;
      setTimeout(() => FX.confetti(cx, cy, isSmall ? 120 : 200), 180);
      setTimeout(() => {
        intro.classList.add('is-open');
        document.body.classList.remove('is-locked');
        revealHero();
        setTimeout(() => FX.fireworks(isSmall ? 3 : 4), 500);
      }, 750);
      setTimeout(() => intro.remove(), 1800);
    });
  }

  /* ---------------- торт ---------------- */
  function setupCake() {
    const candles = Array.from(document.querySelectorAll('.candle'));
    const btn = $('#blowBtn'), done = $('#cakeDone');
    let finished = false;
    function out(c) {
      if (c.classList.contains('is-out')) return;
      c.classList.add('is-out');
      if (navigator.vibrate) navigator.vibrate(15);
      check();
    }
    function check() {
      if (finished || candles.some(c => !c.classList.contains('is-out'))) return;
      finished = true;
      btn.textContent = 'Зажечь свечи снова 🕯️';
      done.textContent = 'Желание обязательно сбудется! ✨';
      const r = $('#cakeEl').getBoundingClientRect();
      FX.confetti(r.left + r.width / 2, r.top + r.height * .3, isSmall ? 110 : 180);
      setTimeout(() => FX.fireworks(isSmall ? 4 : 6), 400);
    }
    candles.forEach(c => c.addEventListener('click', (e) => { e.stopPropagation(); out(c); }));
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (finished) {
        finished = false;
        candles.forEach(c => c.classList.remove('is-out'));
        btn.textContent = 'Задуть все свечи 🌬️';
        done.textContent = '';
        return;
      }
      candles.forEach((c, i) => setTimeout(() => out(c), i * 140));
    });
  }

  /* ---------------- общее ---------------- */
  function setup() {
    fillContent();
    setupReveal();
    setupIntro();
    setupCake();

    $('#fireBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      FX.fireworks(isSmall ? 6 : 9);
      const r = e.currentTarget.getBoundingClientRect();
      FX.hearts(r.left + r.width / 2, r.top, 16);
    });

    // искорки от касания в любом месте
    document.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a') || reduceMotion) return;
      FX.sparkle(e.clientX, e.clientY);
    }, { passive: true });

    // пересчёт размеров без лишней работы
    let rt = 0, lastW = 0, lastH = 0;
    const onResize = () => {
      cancelAnimationFrame(rt);
      rt = requestAnimationFrame(() => {
        const w = window.innerWidth, h = window.innerHeight;
        // на телефонах адресная строка меняет высоту — мелкие изменения игнорируем
        if (w === lastW && Math.abs(h - lastH) < 120 && lastW) return;
        lastW = w; lastH = h;
        BG.resize(); FX.resize();
      });
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', () => setTimeout(onResize, 250));
    BG.resize(); FX.resize(); lastW = window.innerWidth; lastH = window.innerHeight;
    BG.start();

    // экономим батарею: фон замирает, когда вкладка не видна
    document.addEventListener('visibilitychange', () => { if (document.hidden) BG.stop(); else BG.start(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
  else setup();
})();
