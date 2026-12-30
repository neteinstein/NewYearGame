/*
 * Multiverso da Loucura — cenários e efeitos em canvas.
 * Fundo: o que se mexe atrás do palco (portal de faíscas, cacos de realidade, estrelas, flores, símbolos, brasas).
 * Fx: confetes e fogo de artifício por cima de tudo.
 */
window.Fundo = (() => {
  'use strict';
  const cv = document.getElementById('fundo'), x = cv.getContext('2d');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, modo = '', P = [], cacos = [], faiscas = [], soltas = [];
  let forca = 1, forcaAlvo = 1, t = 0;

  const CORES = {
    multi: ['#ff6ec7', '#4cc9f0', '#ffe14d', '#8fd14f', '#8a4dff'],
    hippie: ['#ff6ec7', '#ffa94d', '#ffe14d', '#7ae04c', '#c39bff'],
    espaco: ['#ffffff', '#bfe4ff', '#9bd4ff', '#ffe9a8'],
    hobbit: ['#ffe9a8', '#ffd23f', '#c8ff9a', '#fff6d6'],
    tropa: ['#c9d1a5', '#8f9d6a', '#e8e4c9'],
    terror: ['#ff4d2e', '#ff8a1f', '#e0123c', '#ffc94a']
  };
  const GLIFOS = { hippie: ['✿', '☮', '❀', '♥', '✌'] };
  const QUANTOS = { multi: 70, hippie: 26, espaco: 150, hobbit: 46, tropa: 50, terror: 70 };
  const r = (a, b) => a + Math.random() * (b - a);
  const escolhe = a => a[Math.floor(Math.random() * a.length)];

  function tam() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function nova(m, inicio) {
    const cor = escolhe(CORES[m]);
    if (m === 'espaco') return { a: r(0, 6.283), d: inicio ? r(0, 1) : r(0, 0.08), v: r(0.002, 0.009), cor };
    if (m === 'hippie') return { x: r(0, 1), y: inicio ? r(0, 1) : 1.1, v: r(0.0006, 0.002), s: r(26, 70), g: escolhe(GLIFOS.hippie), fase: r(0, 6.283), rot: r(-0.4, 0.4), cor };
    if (m === 'hobbit') return { x: r(0, 1), y: r(0.15, 0.95), vx: r(-0.0006, 0.0006), vy: r(-0.0005, 0.0003), s: r(2, 5), fase: r(0, 6.283), cor };
    if (m === 'tropa') return { x: r(0, 1), y: r(0, 1), vx: r(0.0003, 0.0012), vy: r(-0.0003, 0.0003), s: r(1, 3), cor };
    if (m === 'terror') return { x: r(0, 1), y: inicio ? r(0, 1) : 1.05, v: r(0.0012, 0.004), s: r(1.5, 4.5), fase: r(0, 6.283), cor };
    return { x: r(0, 1), y: r(0, 1), s: r(0.6, 2.2), fase: r(0, 6.283), cor };
  }

  function definir(m) {
    if (m === modo) return;
    modo = m;
    P = Array.from({ length: QUANTOS[m] || 60 }, () => nova(m, true));
    if (!cacos.length) cacos = Array.from({ length: 13 }, () => ({
      x: r(0, 1), y: r(0, 1), s: r(60, 230), rot: r(0, 6.283), vr: r(-0.0016, 0.0016), vx: r(-0.00012, 0.00012), vy: r(-0.00012, 0.00012),
      f: [r(0.5, 1), r(0.5, 1), r(0.5, 1)], cor: escolhe(CORES.multi)
    }));
    if (!faiscas.length) faiscas = Array.from({ length: 170 }, () => ({ a: r(0, 6.283), v: r(0.012, 0.05), off: r(-0.06, 0.06), len: r(0.08, 0.5), w: r(1, 3.2) }));
    if (calmo) quadro();
  }

  /* 0 esconde o portal, 1 mostra-o com toda a força */
  function portal(v) { forcaAlvo = v; if (calmo) { forca = v; quadro(); } }

  function desenhaPortal() {
    if (forca < 0.02) return;
    const cx = W / 2, cy = H * 0.47, R = Math.min(W, H) * 0.37;
    x.save();
    x.globalCompositeOperation = 'lighter';
    x.lineCap = 'round';
    for (const f of faiscas) {
      f.a += f.v * (0.6 + forca * 0.6);
      const raio = R * (1 + f.off * (0.6 + 0.4 * Math.sin(t * 0.05 + f.a * 3)));
      x.beginPath(); x.arc(cx, cy, raio, f.a, f.a + f.len * 0.5);
      x.strokeStyle = `rgba(255,${120 + Math.floor(f.len * 160)},30,${0.10 * forca})`; x.lineWidth = f.w * 4; x.stroke();
      x.beginPath(); x.arc(cx, cy, raio, f.a + f.len * 0.25, f.a + f.len * 0.5);
      x.strokeStyle = `rgba(255,${190 + Math.floor(f.len * 120)},120,${0.75 * forca})`; x.lineWidth = f.w; x.stroke();
    }
    if (Math.random() < 0.9 * forca) {
      const a = r(0, 6.283), v = r(2, 7);
      soltas.push({ x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, vx: -Math.sin(a) * v + Math.cos(a) * r(0, 2), vy: Math.cos(a) * v + Math.sin(a) * r(0, 2), vida: r(20, 50) });
    }
    soltas = soltas.filter(s => s.vida > 0);
    for (const s of soltas) {
      x.beginPath(); x.moveTo(s.x, s.y); s.x += s.vx; s.y += s.vy; s.vy += 0.08; s.vida--;
      x.lineTo(s.x, s.y); x.strokeStyle = `rgba(255,200,90,${Math.min(1, s.vida / 20) * forca})`; x.lineWidth = 2; x.stroke();
    }
    x.restore();
  }

  function desenhaCacos(alfa) {
    for (const c of cacos) {
      c.x += c.vx; c.y += c.vy; c.rot += c.vr;
      if (c.x < -0.2) c.x = 1.2; if (c.x > 1.2) c.x = -0.2; if (c.y < -0.2) c.y = 1.2; if (c.y > 1.2) c.y = -0.2;
      x.save(); x.translate(c.x * W, c.y * H); x.rotate(c.rot);
      x.beginPath();
      for (let i = 0; i < 3; i++) { const a = i * 2.094, d = c.s * c.f[i]; i ? x.lineTo(Math.cos(a) * d, Math.sin(a) * d) : x.moveTo(Math.cos(a) * d, Math.sin(a) * d); }
      x.closePath();
      x.globalAlpha = 0.055 * alfa; x.fillStyle = c.cor; x.fill();
      x.globalAlpha = 0.3 * alfa; x.strokeStyle = c.cor; x.lineWidth = 1.2; x.stroke();
      x.restore();
    }
    x.globalAlpha = 1;
  }

  function quadro() {
    t++;
    forca += (forcaAlvo - forca) * 0.05;
    x.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    if (modo === 'multi') {
      for (const p of P) {
        x.globalAlpha = 0.35 + 0.35 * Math.sin(t * 0.03 + p.fase);
        x.fillStyle = p.cor; x.beginPath(); x.arc(p.x * W, p.y * H, p.s, 0, 6.283); x.fill();
      }
      x.globalAlpha = 1;
      desenhaCacos(1);
      desenhaPortal();
    } else if (modo === 'espaco') {
      const max = Math.hypot(cx, cy);
      x.lineCap = 'round';
      for (let i = 0; i < P.length; i++) {
        const p = P[i], d0 = p.d;
        p.d += p.v * (0.3 + p.d * 2.2);
        if (p.d > 1.05) { P[i] = nova('espaco'); continue; }
        x.beginPath();
        x.moveTo(cx + Math.cos(p.a) * d0 * max, cy + Math.sin(p.a) * d0 * max);
        x.lineTo(cx + Math.cos(p.a) * p.d * max, cy + Math.sin(p.a) * p.d * max);
        x.strokeStyle = p.cor; x.globalAlpha = Math.min(1, p.d * 2.2); x.lineWidth = 0.8 + p.d * 2.4; x.stroke();
      }
      x.globalAlpha = 1;
    } else if (modo === 'hippie') {
      x.textAlign = 'center'; x.textBaseline = 'middle';
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        p.y -= p.v; p.rot = Math.sin(t * 0.02 + p.fase) * 0.4;
        if (p.y < -0.12) { P[i] = nova('hippie'); continue; }
        x.save(); x.translate((p.x + Math.sin(t * 0.012 + p.fase) * 0.02) * W, p.y * H); x.rotate(p.rot);
        x.globalAlpha = 0.34; x.fillStyle = p.cor;
        x.font = `900 ${p.s * (W / 1920 + 0.4)}px "Arial Black", Arial, sans-serif`;
        x.fillText(p.g, 0, 0); x.restore();
      }
      x.globalAlpha = 1;
    } else if (modo === 'hobbit') {
      // pirilampos ao cair da noite
      x.globalCompositeOperation = 'lighter';
      for (const p of P) {
        p.x += p.vx + Math.sin(t * 0.01 + p.fase) * 0.0004; p.y += p.vy + Math.cos(t * 0.013 + p.fase) * 0.0004;
        if (p.x < -0.03) p.x = 1.03; if (p.x > 1.03) p.x = -0.03; if (p.y < 0.1) p.y = 0.95; if (p.y > 0.98) p.y = 0.15;
        const brilho = 0.5 + 0.5 * Math.sin(t * 0.045 + p.fase * 3), px = p.x * W, py = p.y * H;
        const g = x.createRadialGradient(px, py, 0, px, py, p.s * 5);
        g.addColorStop(0, p.cor); g.addColorStop(1, 'rgba(255,220,120,0)');
        x.globalAlpha = 0.5 * brilho; x.fillStyle = g; x.beginPath(); x.arc(px, py, p.s * 5, 0, 6.283); x.fill();
        x.globalAlpha = 0.9 * brilho; x.fillStyle = '#fffbe0'; x.beginPath(); x.arc(px, py, p.s * 0.6, 0, 6.283); x.fill();
      }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    } else if (modo === 'tropa') {
      // holofotes a varrer o céu
      for (const lado of [0, 1]) {
        const a = -1.57 + (lado ? -1 : 1) * (0.5 + 0.35 * Math.sin(t * 0.008 + lado * 2));
        const ox = lado ? W * 0.92 : W * 0.08, oy = H * 1.05, L = H * 1.5;
        const g = x.createLinearGradient(ox, oy, ox + Math.cos(a) * L, oy + Math.sin(a) * L);
        g.addColorStop(0, 'rgba(230,240,180,0.20)'); g.addColorStop(1, 'rgba(230,240,180,0)');
        x.fillStyle = g; x.beginPath(); x.moveTo(ox, oy);
        x.lineTo(ox + Math.cos(a - 0.09) * L, oy + Math.sin(a - 0.09) * L);
        x.lineTo(ox + Math.cos(a + 0.09) * L, oy + Math.sin(a + 0.09) * L); x.closePath(); x.fill();
      }
      for (let i = 0; i < P.length; i++) {
        const p = P[i]; p.x += p.vx; p.y += p.vy; if (p.x > 1.02) p.x = -0.02;
        x.globalAlpha = 0.45; x.fillStyle = p.cor; x.beginPath(); x.arc(p.x * W, p.y * H, p.s, 0, 6.283); x.fill();
      }
      x.globalAlpha = 1;
    } else if (modo === 'terror') {
      desenhaCacos(0.5);
      x.globalCompositeOperation = 'lighter';
      for (let i = 0; i < P.length; i++) {
        const p = P[i]; p.y -= p.v; if (p.y < -0.05) { P[i] = nova('terror'); continue; }
        const px = (p.x + Math.sin(t * 0.03 + p.fase) * 0.012) * W;
        x.globalAlpha = (0.45 + 0.4 * Math.sin(t * 0.2 + p.fase)) * Math.min(1, p.y * 1.6);
        x.fillStyle = p.cor; x.beginPath(); x.arc(px, p.y * H, p.s, 0, 6.283); x.fill();
      }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    }
  }

  function ciclo() { quadro(); requestAnimationFrame(ciclo); }

  tam();
  window.addEventListener('resize', () => { tam(); if (calmo) quadro(); });
  if (!calmo) requestAnimationFrame(ciclo);

  return { definir, portal };
})();

window.Fx = (() => {
  'use strict';
  const cv = document.getElementById('fx'), x = cv.getContext('2d');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, ps = [], aCorrer = false;
  const FESTA = ['#ff6ec7', '#4cc9f0', '#ffe14d', '#8fd14f', '#ff8a1f', '#ffffff', '#8a4dff'];
  const r = (a, b) => a + Math.random() * (b - a);

  function tam() { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; }
  tam(); window.addEventListener('resize', tam);

  function ciclo() {
    x.clearRect(0, 0, W, H);
    ps = ps.filter(p => p.vida > 0 && p.y < H + 60);
    for (const p of ps) {
      p.vy += p.g; p.vx *= p.at; p.vy *= p.at; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vida--;
      x.save(); x.globalAlpha = Math.min(1, p.vida / 25); x.translate(p.x, p.y); x.rotate(p.rot); x.fillStyle = p.cor;
      if (p.forma === 'ret') x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2 * (0.4 + Math.abs(Math.sin(p.vida * 0.2))));
      else { x.beginPath(); x.arc(0, 0, p.s / 2, 0, 6.283); x.fill(); }
      x.restore();
    }
    if (ps.length) requestAnimationFrame(ciclo); else { aCorrer = false; x.clearRect(0, 0, W, H); }
  }
  function arranca() { if (!aCorrer && !calmo) { aCorrer = true; requestAnimationFrame(ciclo); } }

  /* Chuva de confetes. cores: lista de cores (por omissão, as da festa). */
  function confetes(n = 150, cores = FESTA) {
    if (calmo) return;
    const k = W / 1920 + 0.3;
    for (let i = 0; i < n; i++) ps.push({ x: r(0, W), y: r(-H * 0.4, -10), vx: r(-3, 3), vy: r(2, 7), g: 0.1, at: 0.992, rot: r(0, 6.283), vr: r(-0.2, 0.2), s: r(10, 22) * k, cor: cores[i % cores.length], vida: r(200, 320), forma: 'ret' });
    arranca();
  }
  /* Um foguete a rebentar em (px, py), em fracções do ecrã. */
  function fogo(px = r(0.15, 0.85), py = r(0.15, 0.5), cor = FESTA[Math.floor(r(0, FESTA.length))]) {
    if (calmo) return;
    const k = W / 1920 + 0.3, n = 80;
    for (let i = 0; i < n; i++) {
      const a = r(0, 6.283), v = r(2, 10) * k;
      ps.push({ x: px * W, y: py * H, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.07, at: 0.972, rot: 0, vr: 0, s: r(4, 8) * k, cor: i % 5 ? cor : '#ffffff', vida: r(50, 95), forma: 'bola' });
    }
    arranca();
  }
  /* Faíscas a saltar de um ponto (para pontos ganhos, choques, etc.). */
  function faiscas(px, py, cor = '#ffc94a', n = 26) {
    if (calmo) return;
    for (let i = 0; i < n; i++) {
      const a = r(0, 6.283), v = r(2, 9);
      ps.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, g: 0.25, at: 0.97, rot: 0, vr: 0, s: r(3, 7), cor, vida: r(25, 50), forma: 'bola' });
    }
    arranca();
  }
  function limpar() { ps = []; }

  return { confetes, fogo, faiscas, limpar };
})();
