/*
 * Multiverso da Loucura — som.
 * Tudo sintetizado com Web Audio: não há ficheiros de áudio, por isso funciona offline.
 * Uso: Som.iniciar() num clique, Som.musica('terror'), Som.susto(), Som.ponto(), ...
 */
window.Som = (() => {
  'use strict';

  let ctx = null, master, musBus, sfxBus, rev, ruidoBuf;
  let mudo = false, comMusica = true;
  let seq = null;       // faixa a tocar
  let pedida = null;    // faixa que devia estar a tocar (mesmo com a música desligada)

  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const agora = () => ctx.currentTime;

  function impulso(seg, queda) {
    const n = Math.floor(ctx.sampleRate * seg), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, queda);
    }
    return b;
  }

  function iniciar() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ctx = new AC(); } catch (e) { ctx = null; return false; }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 14; comp.ratio.value = 5;
    comp.attack.value = 0.004; comp.release.value = 0.22;
    master = ctx.createGain(); master.gain.value = mudo ? 0 : 0.9;
    master.connect(comp); comp.connect(ctx.destination);
    musBus = ctx.createGain(); musBus.gain.value = 0.6; musBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
    rev = ctx.createConvolver(); rev.buffer = impulso(2.8, 2.4);
    const rg = ctx.createGain(); rg.gain.value = 0.55; rev.connect(rg); rg.connect(master);
    ruidoBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = ruidoBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (pedida && comMusica) { const p = pedida; pedida = null; musica(p); }
    return true;
  }

  /* ---------- Blocos de construção ---------- */

  function envelope(g, t0, d, v, a, r) {
    a = Math.min(a, d * 0.5);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t0 + a);
    g.gain.setValueAtTime(Math.max(v, 0.0002), Math.max(t0 + a, t0 + d - r));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  }

  function saida(g, o) {
    g.connect(o.dest || sfxBus);
    if (o.rev) { const s = ctx.createGain(); s.gain.value = o.rev; g.connect(s); s.connect(rev); }
  }

  function filtrar(no, f, t0, d) {
    if (!f) return no;
    const fl = ctx.createBiquadFilter();
    fl.type = f.tipo || 'lowpass'; fl.Q.value = f.q || 0.8;
    fl.frequency.setValueAtTime(f.f, t0);
    if (f.ate) fl.frequency.exponentialRampToValueAtTime(f.ate, t0 + d);
    no.connect(fl); return fl;
  }

  function tremolo(g, hzLfo, t0, d) {
    const l = ctx.createOscillator(), lg = ctx.createGain(), tg = ctx.createGain();
    l.frequency.value = hzLfo; lg.gain.value = 0.45; tg.gain.value = 0.55;
    l.connect(lg); lg.connect(tg.gain); g.connect(tg);
    l.start(t0); l.stop(t0 + d + 0.1);
    return tg;
  }

  /* Uma nota: {f, t, d, v, tipo, a, r, ate, det, vib:{f,p}, filtro, trem, dest, rev} */
  function nota(o) {
    const t0 = o.t ?? agora(), d = o.d ?? 0.2;
    const osc = ctx.createOscillator(); osc.type = o.tipo || 'sine';
    osc.frequency.setValueAtTime(o.f, t0);
    if (o.ate) osc.frequency.exponentialRampToValueAtTime(o.ate, t0 + d);
    if (o.det) osc.detune.value = o.det;
    if (o.vib) {
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.frequency.value = o.vib.f; lg.gain.value = o.vib.p;
      l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + d + 0.1);
    }
    const g = ctx.createGain();
    envelope(g, t0, d, o.v ?? 0.2, o.a ?? 0.008, o.r ?? Math.min(0.25, d * 0.6));
    let fim = filtrar(osc, o.filtro, t0, d);
    fim.connect(g);
    saida(o.trem ? tremolo(g, o.trem, t0, d) : g, o);
    osc.start(t0); osc.stop(t0 + d + 0.05);
  }

  /* Ruído filtrado: {t, d, v, a, r, filtro, trem, dest, rev} */
  function ruido(o) {
    const t0 = o.t ?? agora(), d = o.d ?? 0.2;
    const src = ctx.createBufferSource(); src.buffer = ruidoBuf; src.loop = true;
    const g = ctx.createGain();
    envelope(g, t0, d, o.v ?? 0.2, o.a ?? 0.004, o.r ?? Math.min(0.2, d * 0.7));
    filtrar(src, o.filtro, t0, d).connect(g);
    saida(o.trem ? tremolo(g, o.trem, t0, d) : g, o);
    src.start(t0, Math.random() * 1.5); src.stop(t0 + d + 0.05);
  }

  /* Acorde sustentado com serras desafinadas: pad([midi...], t, d, {v, lp, lpAte, a, r, det, trem, tipo, dest, rev}) */
  function pad(notas, t0, d, o = {}) {
    const g = ctx.createGain();
    envelope(g, t0, d, o.v ?? 0.04, o.a ?? 0.3, o.r ?? 0.6);
    const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 0.7;
    fl.frequency.setValueAtTime(o.lp || 1200, t0);
    if (o.lpAte) fl.frequency.exponentialRampToValueAtTime(o.lpAte, t0 + d);
    for (const m of notas) for (const det of [-(o.det ?? 7), o.det ?? 7]) {
      const osc = ctx.createOscillator(); osc.type = o.tipo || 'sawtooth';
      osc.frequency.value = hz(m); osc.detune.value = det;
      osc.connect(fl); osc.start(t0); osc.stop(t0 + d + 0.05);
    }
    fl.connect(g);
    saida(o.trem ? tremolo(g, o.trem, t0, d) : g, o);
  }

  /* ---------- Percussão ---------- */
  function bombo(t, v = 0.6, dest) {
    nota({ f: 150, ate: 42, t, d: 0.32, v, a: 0.002, r: 0.3, dest });
    ruido({ t, d: 0.03, v: v * 0.2, r: 0.03, filtro: { tipo: 'highpass', f: 2000 }, dest });
  }
  function tarola(t, v = 0.3, dest) {
    ruido({ t, d: 0.18, v, a: 0.001, r: 0.17, filtro: { tipo: 'bandpass', f: 1900, q: 0.8 }, dest });
    nota({ f: 190, ate: 140, t, d: 0.1, v: v * 0.5, tipo: 'triangle', r: 0.1, dest });
  }
  function prato(t, v = 0.1, d = 0.05, dest) {
    ruido({ t, d, v, a: 0.001, r: d, filtro: { tipo: 'highpass', f: 7500 }, dest });
  }
  function palma(t, v = 0.25, dest) {
    for (let i = 0; i < 3; i++) ruido({ t: t + i * 0.012, d: 0.09, v: v * (i === 2 ? 1 : 0.6), a: 0.001, r: 0.08, filtro: { tipo: 'bandpass', f: 1300, q: 1.2 }, dest });
  }
  function coracao(t, v, dest) {
    nota({ f: 72, ate: 38, t, d: 0.26, v, a: 0.004, r: 0.24, dest });
    nota({ f: 62, ate: 34, t: t + 0.3, d: 0.3, v: v * 0.7, a: 0.004, r: 0.28, dest });
  }

  /* ---------- Faixas (sequenciador por passos) ---------- */

  /* Música das perguntas: um ambiente por universo */
  const QUIZ = {
    hippie: {
      bpm: 96, acordes: [[50, 62, 66, 69], [48, 60, 64, 67], [43, 59, 62, 67], [50, 62, 66, 69]],
      passo(s, ac, t, b) {
        if (s % 4 === 0) nota({ f: hz(ac[0]), t, d: 0.5, v: 0.2, tipo: 'triangle', r: 0.4, dest: b });
        if (s % 2 === 0) { const n = ac[1 + [0, 2, 1, 2, 0, 1, 2, 1][s / 2] ]; nota({ f: hz(n + 12) * 0.985, ate: hz(n + 12), t, d: 0.4, v: 0.09, tipo: 'sawtooth', r: 0.4, filtro: { tipo: 'bandpass', f: 2600, ate: 800, q: 3 }, dest: b, rev: 0.4 }); }
        prato(t, s % 4 === 2 ? 0.06 : 0.025, 0.04, b);
        if (s === 3 || s === 6 || s === 11 || s === 14) nota({ f: s % 2 ? 330 : 240, ate: 180, t, d: 0.12, v: 0.12, r: 0.12, dest: b });
      }
    },
    espaco: {
      bpm: 110, acordes: [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]],
      passo(s, ac, t, b) {
        if (s === 0) pad(ac.slice(1), t, 2.1, { v: 0.03, lp: 700, lpAte: 1800, a: 0.4, r: 0.8, dest: b, rev: 0.5 });
        if (s % 2 === 0) nota({ f: hz(ac[0]), t, d: 0.18, v: 0.2, tipo: 'sawtooth', r: 0.15, filtro: { tipo: 'lowpass', f: 380 }, dest: b });
        const n = ac[1 + (s % 3)] + (s % 8 < 4 ? 12 : 24);
        nota({ f: hz(n), t, d: 0.16, v: 0.045, tipo: 'square', r: 0.14, filtro: { tipo: 'lowpass', f: 2400 }, dest: b, rev: 0.5 });
        if (s % 4 === 2) prato(t, 0.04, 0.03, b);
        if (s === 0 || s === 8) bombo(t, 0.3, b);
      }
    },
    hobbit: {
      bpm: 104, acordes: [[43, 59, 62, 67], [48, 60, 64, 67], [43, 59, 62, 67], [50, 57, 62, 66]],
      passo(s, ac, t, b, bar) {
        // baixo dedilhado, harpa nos contratempos e uma flauta a passear
        if (s === 0 || s === 8) nota({ f: hz(ac[0]), t, d: 0.5, v: 0.22, tipo: 'triangle', r: 0.45, dest: b });
        if (s === 4 || s === 12) nota({ f: hz(ac[0] + 7), t, d: 0.4, v: 0.16, tipo: 'triangle', r: 0.35, dest: b });
        if (s % 4 === 2) ac.slice(1).forEach((n, i) => nota({ f: hz(n + 12), t: t + i * 0.025, d: 0.5, v: 0.045, tipo: 'triangle', r: 0.5, dest: b, rev: 0.5 }));
        const mel = [[79, 0, 83, 0, 86, 0, 83, 81], [84, 0, 0, 0, 88, 0, 84, 0], [86, 0, 83, 0, 79, 0, 81, 83], [81, 0, 0, 0, 78, 0, 74, 0]][bar];
        const m = s % 2 === 0 ? mel[s / 2] : 0;
        if (m) { nota({ f: hz(m), t, d: 0.3, v: 0.07, a: 0.03, r: 0.2, vib: { f: 5.5, p: 5 }, dest: b, rev: 0.5 }); ruido({ t, d: 0.12, v: 0.012, r: 0.1, filtro: { tipo: 'bandpass', f: 3000, q: 1 }, dest: b }); }
        if (s === 0 || s === 6 || s === 8 || s === 14) nota({ f: 95, ate: 70, t, d: 0.2, v: 0.2, r: 0.2, dest: b });
      }
    },
    tropa: {
      bpm: 112, acordes: [[38, 57, 62, 65], [38, 57, 62, 65], [34, 58, 62, 65], [33, 57, 61, 64]],
      passo(s, ac, t, b, bar) {
        const rit = [1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 1, 1, 1];
        if (rit[s]) tarola(t, s % 4 === 0 ? 0.2 : 0.1, b);
        if (s === 0 || s === 8) bombo(t, 0.45, b);
        if (s % 4 === 0) pad([ac[0], ac[0] + 12], t, 0.3, { v: 0.07, lp: 600, a: 0.01, r: 0.22, dest: b });
        const mel = [[74, 0, 0, 0, 77, 0, 74, 0], [69, 0, 0, 0, 0, 0, 0, 0], [70, 0, 0, 0, 74, 0, 77, 0], [76, 0, 0, 0, 73, 0, 69, 0]][bar];
        if (s % 2 === 0 && mel[s / 2]) nota({ f: hz(mel[s / 2]), t, d: 0.3, v: 0.05, tipo: 'square', r: 0.2, filtro: { tipo: 'lowpass', f: 1800 }, dest: b, rev: 0.3 });
      }
    }
  };
  function faixaQuiz(u) {
    const q = QUIZ[u];
    return { bpm: q.bpm, div: 4, passos: 64, vol: 0.85, tocar(p, t, b) { const bar = Math.floor(p / 16); q.passo(p % 16, q.acordes[bar], t, b, bar); } };
  }

  function faixaDanca(tr, brilho) {
    return {
      bpm: 122, div: 4, passos: 64, vol: 0.95,
      tocar(p, t, b) {
        const acordes = [[38, 53, 57, 60, 64], [43, 53, 55, 59, 62], [36, 52, 55, 59, 64], [45, 52, 55, 60, 64]];
        const bar = Math.floor(p / 16), s = p % 16, ac = acordes[bar].map(n => n + tr);
        if (s % 4 === 0) bombo(t, 0.55, b);
        if (s % 4 === 2) prato(t, 0.07, 0.09, b);
        if (s % 2 === 1) prato(t, 0.025, 0.02, b);
        if (s === 4 || s === 12) palma(t, 0.2, b);
        const bx = [0, null, 12, null, 0, null, 12, 0, null, 0, 12, null, 7, null, 12, 10][s];
        if (bx !== null) nota({ f: hz(ac[0] + bx), t, d: 0.15, v: 0.22, tipo: 'sawtooth', r: 0.12, filtro: { tipo: 'lowpass', f: 600, q: 5 }, dest: b });
        if (s === 2 || s === 5 || s === 10 || s === 13) pad(ac.slice(1), t, 0.16, { v: 0.03, lp: 3000, a: 0.005, r: 0.14, dest: b, rev: 0.2 });
        if (brilho) { if (s % 2 === 0) nota({ f: hz(ac[1 + (s / 2) % 4] + 24), t, d: 0.3, v: 0.05, tipo: 'triangle', r: 0.3, dest: b, rev: 0.5 }); }
        else if (bar % 2 === 1 && (s === 0 || s === 3 || s === 6 || s === 8)) nota({ f: hz(ac[[3, 4, 3, 2][[0, 3, 6, 8].indexOf(s)]] + 12), t, d: 0.2, v: 0.06, tipo: 'square', r: 0.18, filtro: { tipo: 'lowpass', f: 2200 }, dest: b, rev: 0.3 });
      }
    };
  }

  const FAIXAS = {
    /* Sala de espera do multiverso: arpejos suaves e misteriosos */
    lobby: {
      bpm: 92, div: 4, passos: 64, vol: 0.9,
      tocar(p, t, b) {
        const acordes = [[50, 57, 62, 65, 69], [46, 58, 62, 65, 69], [43, 58, 62, 67, 70], [45, 57, 61, 64, 67]];
        const bar = Math.floor(p / 16), s = p % 16, ac = acordes[bar], dur = 60 / 92 / 4;
        if (s === 0) {
          pad(ac.slice(1, 4), t, dur * 17, { v: 0.03, lp: 900, a: 0.6, r: 1.2, dest: b, rev: 0.5 });
          nota({ f: hz(ac[0] - 12), t, d: dur * 15, v: 0.16, tipo: 'triangle', a: 0.05, r: 0.9, dest: b });
        }
        if (s % 2 === 0) nota({ f: hz(ac[[1, 3, 4, 2, 3, 4, 2, 1][s / 2]] + 12), t, d: 0.55, v: 0.06, tipo: 'triangle', r: 0.55, dest: b, rev: 0.7 });
        if (s === 0 || s === 10) bombo(t, 0.28, b);
        if (s % 4 === 2) prato(t, 0.03, 0.04, b);
      }
    },

    /* Música assustadora dos desafios */
    terror: {
      bpm: 60, div: 4, passos: 32, vol: 1,
      tocar(p, t, b, total) {
        const volta = Math.floor(total / 32);
        if (p === 0 || p === 16) {
          pad([26, 38], t, 4.7, { v: 0.1, lp: 240, lpAte: 520, a: 1.2, r: 1.6, det: 9, dest: b, rev: 0.3 });
          nota({ f: hz(26), t, d: 4.4, v: 0.22, a: 0.8, r: 1.5, dest: b });
          coracao(t, 0.5, b);
        }
        if (p === 8 || p === 24) coracao(t, 0.36, b);
        const sino = { 4: 74, 6: 77, 10: 80, 12: 76, 20: 74, 22: 77, 26: 73, 29: 68 }[p];
        if (sino) {
          nota({ f: hz(sino), t, d: 1.8, v: 0.05, a: 0.004, r: 1.8, det: 14, dest: b, rev: 0.9 });
          nota({ f: hz(sino) * 2.01, t, d: 0.9, v: 0.015, r: 0.9, dest: b, rev: 0.9 });
        }
        if (p === 8) pad([56, 57, 62, 63], t, 3.2, { v: 0.026, lp: 1400, a: 0.9, r: 1.4, trem: 8, dest: b, rev: 0.6 });
        if (p === 24) pad([55, 56, 61, 62], t, 2.6, { v: 0.026, lp: 1100, a: 0.7, r: 1.3, trem: 10, dest: b, rev: 0.6 });
        if (p === 14 && volta % 2 === 1) nota({ f: 1900, ate: 950, t, d: 3.2, v: 0.016, a: 1, r: 1.5, dest: b, rev: 1 });
        if (p === 28) ruido({ t, d: 1.9, v: 0.06, a: 1.6, r: 0.25, filtro: { tipo: 'bandpass', f: 500, ate: 2600, q: 2 }, dest: b, rev: 0.5 });
        if (p === 30 && volta % 2 === 0) {
          nota({ f: hz(38), t, d: 1.4, v: 0.3, tipo: 'triangle', r: 1.4, dest: b, rev: 0.5 });
          ruido({ t, d: 0.25, v: 0.18, r: 0.25, filtro: { tipo: 'lowpass', f: 300 }, dest: b });
        }
      }
    },

    /* Enquanto o cronómetro corre */
    tensao: {
      bpm: 148, div: 4, passos: 32, vol: 0.9,
      tocar(p, t, b, total) {
        const s = p % 16, bar = Math.floor(p / 16), volta = Math.floor(total / 32);
        const raiz = [40, 40, 43, 39][(volta * 2 + bar) % 4];
        const pat = [0, 0, 12, 0, 7, 0, 12, 0, 0, 0, 12, 0, 10, 0, 7, 0];
        nota({ f: hz(raiz + pat[s]), t, d: 0.11, v: 0.2, tipo: 'sawtooth', r: 0.1, filtro: { tipo: 'lowpass', f: 700, q: 4 }, dest: b });
        if (s % 4 === 0) bombo(t, 0.5, b);
        if (s === 4 || s === 12) tarola(t, 0.26, b);
        if (s % 2 === 1) prato(t, 0.04, 0.03, b);
        if (s === 0) pad([raiz + 24, raiz + 31, raiz + 36], t, 0.5, { v: 0.035, lp: 2200, a: 0.01, r: 0.4, dest: b, rev: 0.3 });
        if (s === 14 && bar === 1) ruido({ t, d: 0.25, v: 0.09, a: 0.2, r: 0.03, filtro: { tipo: 'highpass', f: 4000 }, dest: b });
      }
    },

    danca: faixaDanca(0, false),
    festa: faixaDanca(2, true),
    'quiz-hippie': faixaQuiz('hippie'),
    'quiz-espaco': faixaQuiz('espaco'),
    'quiz-hobbit': faixaQuiz('hobbit'),
    'quiz-tropa': faixaQuiz('tropa')
  };

  function agendar() {
    if (!seq) return;
    const def = seq.def, dur = 60 / def.bpm / def.div;
    while (seq.prox < agora() + 0.28) {
      try { def.tocar(seq.passo % def.passos, seq.prox, seq.bus, seq.passo); } catch (e) { /* uma nota falhada não pára a música */ }
      seq.prox += dur; seq.passo++;
    }
  }

  function pararSeq(fade) {
    if (!seq) return;
    clearInterval(seq.timer);
    const b = seq.bus;
    try {
      b.gain.cancelScheduledValues(agora());
      b.gain.setValueAtTime(b.gain.value, agora());
      b.gain.linearRampToValueAtTime(0.0001, agora() + fade);
    } catch (e) {}
    setTimeout(() => { try { b.disconnect(); } catch (e) {} }, fade * 1000 + 3000);
    seq = null;
  }

  /* Põe uma faixa a tocar em ciclo (ou pára, com null). */
  function musica(nome, fade = 0.5) {
    pedida = nome || null;
    if (!ctx || !comMusica) return;
    if (seq && seq.nome === nome) return;
    pararSeq(fade);
    const def = nome && FAIXAS[nome];
    if (!def) return;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, agora());
    bus.gain.linearRampToValueAtTime(def.vol || 1, agora() + 0.4);
    bus.connect(musBus);
    seq = { nome, def, bus, passo: 0, prox: agora() + 0.1, timer: setInterval(agendar, 45) };
    agendar();
  }

  /* ---------- Efeitos ---------- */
  /* Os efeitos só tocam depois de o contexto existir, e ele só é criado num clique ou numa tecla (ver iniciar) */
  const pronto = () => !!ctx;
  const fx = fn => (...a) => { if (pronto()) try { fn(...a); } catch (e) {} };

  const clique = fx(() => nota({ f: 660, ate: 880, d: 0.06, v: 0.12, tipo: 'triangle', r: 0.05 }));
  const passar = fx(() => {
    const t = agora();
    ruido({ t, d: 0.45, v: 0.14, a: 0.2, r: 0.2, filtro: { tipo: 'bandpass', f: 500, ate: 3500, q: 1.5 }, rev: 0.3 });
    for (let i = 0; i < 5; i++) ruido({ t: t + 0.12 + i * 0.05, d: 0.08, v: 0.06, r: 0.08, filtro: { tipo: 'highpass', f: 5000 + i * 600 } });
  });
  const ponto = fx(() => {
    const t = agora();
    [76, 81, 88].forEach((m, i) => nota({ f: hz(m), t: t + i * 0.07, d: 0.3, v: 0.14, tipo: 'triangle', r: 0.28, rev: 0.3 }));
    nota({ f: hz(93), t: t + 0.21, d: 0.5, v: 0.07, r: 0.5, rev: 0.5 });
  });
  const perde = fx(() => {
    const t = agora();
    [64, 60, 55].forEach((m, i) => nota({ f: hz(m), t: t + i * 0.11, d: 0.28, v: 0.13, tipo: 'sawtooth', r: 0.25, filtro: { tipo: 'lowpass', f: 900 } }));
    nota({ f: hz(48), ate: hz(40), t: t + 0.33, d: 0.5, v: 0.16, tipo: 'sawtooth', r: 0.4, filtro: { tipo: 'lowpass', f: 600 } });
  });
  const certo = fx(() => {
    const t = agora();
    [72, 76, 79, 84].forEach((m, i) => nota({ f: hz(m), t: t + i * 0.06, d: 0.9, v: 0.12, tipo: 'triangle', r: 0.8, rev: 0.5 }));
    prato(t + 0.18, 0.08, 0.6);
  });
  const errado = fx(() => {
    const t = agora();
    nota({ f: 110, t, d: 0.5, v: 0.22, tipo: 'sawtooth', r: 0.1, filtro: { tipo: 'lowpass', f: 700 } });
    nota({ f: 117, t, d: 0.5, v: 0.22, tipo: 'sawtooth', r: 0.1, filtro: { tipo: 'lowpass', f: 700 } });
  });
  const ding = fx(() => { nota({ f: hz(88), d: 0.7, v: 0.12, r: 0.7, rev: 0.5 }); nota({ f: hz(100), d: 0.4, v: 0.04, r: 0.4, rev: 0.5 }); });
  const roleta = fx(() => nota({ f: 900 + Math.random() * 500, d: 0.03, v: 0.07, tipo: 'square', r: 0.03, filtro: { tipo: 'bandpass', f: 1400, q: 2 } }));
  const tic = fx(alto => nota({ f: alto ? 1500 : 1100, d: 0.05, v: 0.12, tipo: 'square', r: 0.05, filtro: { tipo: 'bandpass', f: 1400, q: 3 } }));
  const rufar = fx((d = 1.4) => {
    const t = agora(), n = Math.floor(d / 0.045);
    for (let i = 0; i < n; i++) tarola(t + i * 0.045, 0.05 + 0.16 * (i / n));
  });
  const crash = fx(() => {
    const t = agora();
    ruido({ t, d: 1.6, v: 0.2, a: 0.002, r: 1.6, filtro: { tipo: 'highpass', f: 5000 }, rev: 0.4 });
    bombo(t, 0.6);
  });
  const alarme = fx(() => {
    const t = agora();
    for (let i = 0; i < 3; i++) {
      nota({ f: 880, t: t + i * 0.36, d: 0.26, v: 0.16, tipo: 'square', r: 0.04, filtro: { tipo: 'lowpass', f: 2600 } });
      nota({ f: 660, t: t + i * 0.36, d: 0.26, v: 0.12, tipo: 'square', r: 0.04, filtro: { tipo: 'lowpass', f: 2600 } });
    }
    nota({ f: 220, ate: 110, t: t + 1.1, d: 0.7, v: 0.2, tipo: 'sawtooth', r: 0.5, filtro: { tipo: 'lowpass', f: 900 } });
  });
  /* Antes do susto: tudo a subir */
  const subida = fx((d = 0.9) => {
    const t = agora();
    ruido({ t, d, v: 0.2, a: d * 0.95, r: 0.04, filtro: { tipo: 'highpass', f: 300, ate: 6000 } });
    nota({ f: 110, ate: 1400, t, d, v: 0.1, tipo: 'sawtooth', a: d * 0.9, r: 0.04, filtro: { tipo: 'lowpass', f: 3000 } });
    pad([61, 62, 68], t, d, { v: 0.03, lp: 2500, a: d * 0.9, r: 0.04, trem: 14 });
  });
  /* O susto: trovão, acorde dissonante e sirene */
  const susto = fx(() => {
    const t = agora();
    ruido({ t, d: 2.6, v: 0.55, a: 0.005, r: 2.5, filtro: { tipo: 'lowpass', f: 900, ate: 70 }, rev: 0.5 });
    nota({ f: 130, ate: 28, t, d: 1.3, v: 0.6, a: 0.003, r: 1.2 });
    pad([38, 44, 51, 57, 62, 68], t, 2.2, { v: 0.05, lp: 3200, lpAte: 300, a: 0.006, r: 1.8, det: 16, rev: 0.6 });
    nota({ f: hz(86), ate: hz(85), t, d: 1.6, v: 0.04, tipo: 'sawtooth', r: 1.4, trem: 11, rev: 0.8 });
    for (let i = 0; i < 4; i++) nota({ f: i % 2 ? 392 : 523, t: t + 0.5 + i * 0.34, d: 0.3, v: 0.07, tipo: 'square', r: 0.05, filtro: { tipo: 'lowpass', f: 1500 }, rev: 0.3 });
  });
  const trovao = fx(() => {
    const t = agora();
    ruido({ t, d: 2.2, v: 0.4, a: 0.01, r: 2.1, filtro: { tipo: 'lowpass', f: 700, ate: 60 }, rev: 0.5 });
    ruido({ t, d: 0.12, v: 0.25, r: 0.1, filtro: { tipo: 'highpass', f: 2500 } });
  });
  /* Portal de faíscas a abrir */
  const portal = fx((d = 1.6) => {
    const t = agora();
    nota({ f: 90, ate: 720, t, d, v: 0.12, tipo: 'sawtooth', a: 0.3, r: 0.2, filtro: { tipo: 'lowpass', f: 400, ate: 3500, q: 6 }, vib: { f: 9, p: 14 }, rev: 0.6 });
    ruido({ t, d, v: 0.12, a: d * 0.7, r: 0.2, filtro: { tipo: 'bandpass', f: 800, ate: 5000, q: 4 }, trem: 17, rev: 0.4 });
    for (let i = 0; i < 14; i++) ruido({ t: t + Math.random() * d, d: 0.05, v: 0.09, r: 0.05, filtro: { tipo: 'highpass', f: 6000 } });
  });
  const revela = fx(() => {
    const t = agora();
    pad([50, 57, 62, 65, 69], t, 1.6, { v: 0.05, lp: 500, lpAte: 4000, a: 0.02, r: 1.2, rev: 0.6 });
    [74, 81, 86].forEach((m, i) => nota({ f: hz(m), t: t + i * 0.05, d: 1.2, v: 0.08, tipo: 'triangle', r: 1.1, rev: 0.7 }));
    ruido({ t, d: 0.9, v: 0.1, r: 0.9, filtro: { tipo: 'highpass', f: 6000 }, rev: 0.4 });
  });
  const zap = fx(() => {
    const t = agora();
    for (let i = 0; i < 9; i++) {
      ruido({ t: t + i * 0.055, d: 0.05, v: 0.3, r: 0.02, filtro: { tipo: 'highpass', f: 1800 + Math.random() * 3000 } });
      nota({ f: 90 + Math.random() * 60, t: t + i * 0.055, d: 0.05, v: 0.22, tipo: 'sawtooth', r: 0.02 });
    }
    nota({ f: 1800, ate: 120, t, d: 0.55, v: 0.12, tipo: 'square', r: 0.2, filtro: { tipo: 'lowpass', f: 3000 } });
  });
  const bip = fx(() => nota({ f: 1320, d: 0.35, v: 0.22, tipo: 'square', r: 0.05, filtro: { tipo: 'lowpass', f: 3500 } }));
  const batida = fx((v = 0.5) => coracao(agora(), v));
  const lider = fx(() => {
    const t = agora();
    [[67, 0], [72, 0.1], [76, 0.2], [79, 0.3], [84, 0.46]].forEach(([m, dt]) => {
      nota({ f: hz(m), t: t + dt, d: dt > 0.4 ? 0.8 : 0.16, v: 0.1, tipo: 'sawtooth', r: 0.14, filtro: { tipo: 'lowpass', f: 2600 }, rev: 0.4 });
      nota({ f: hz(m - 12), t: t + dt, d: dt > 0.4 ? 0.8 : 0.16, v: 0.07, tipo: 'square', r: 0.14, filtro: { tipo: 'lowpass', f: 1500 } });
    });
    prato(t + 0.46, 0.09, 0.7);
  });
  const fanfarra = fx(() => {
    const t = agora();
    const mel = [[60, 0, .18], [60, .2, .18], [60, .4, .18], [64, .6, .5], [62, 1.15, .18], [64, 1.35, .18], [67, 1.55, .5], [72, 2.1, 1.4]];
    for (const [m, dt, d] of mel) {
      for (const o of [0, 4, 7]) nota({ f: hz(m + o), t: t + dt, d, v: 0.06, tipo: 'sawtooth', r: Math.min(0.3, d * 0.5), filtro: { tipo: 'lowpass', f: 2800 }, rev: 0.4 });
      nota({ f: hz(m - 12), t: t + dt, d, v: 0.09, tipo: 'square', r: 0.1, filtro: { tipo: 'lowpass', f: 1200 } });
    }
    [0, .6, 1.55, 2.1].forEach(dt => bombo(t + dt, 0.55));
    ruido({ t: t + 2.1, d: 2, v: 0.18, a: 0.002, r: 2, filtro: { tipo: 'highpass', f: 5000 }, rev: 0.4 });
  });
  const fogo = fx(() => {
    const t = agora();
    nota({ f: 500, ate: 2200, t, d: 0.5, v: 0.04, a: 0.1, r: 0.1 });
    ruido({ t: t + 0.5, d: 0.9, v: 0.3, a: 0.002, r: 0.9, filtro: { tipo: 'lowpass', f: 1800, ate: 200 }, rev: 0.5 });
    for (let i = 0; i < 10; i++) ruido({ t: t + 0.7 + Math.random() * 0.8, d: 0.04, v: 0.08, r: 0.04, filtro: { tipo: 'highpass', f: 5000 } });
  });
  const aplausos = fx((d = 2.6) => {
    const t = agora();
    ruido({ t, d, v: 0.12, a: 0.3, r: d * 0.5, filtro: { tipo: 'bandpass', f: 2200, q: 0.6 }, trem: 23, rev: 0.3 });
    for (let i = 0; i < 40; i++) palma(t + Math.random() * d * 0.85, 0.05 + Math.random() * 0.06);
  });

  /* Jingle de entrada de cada universo */
  const jingle = fx(u => {
    const t = agora() + 0.05;
    if (u === 'hippie') {
      pad([50, 57, 62], t, 3.2, { v: 0.04, lp: 1200, a: 0.2, r: 1, rev: 0.5 });
      const lick = [62, 66, 69, 72, 71, 69, 66, 69, 74], ds = [.22, .22, .22, .33, .22, .22, .22, .22, .9];
      let x = t;
      lick.forEach((n, i) => { nota({ f: hz(n) * 0.97, ate: hz(n), t: x, d: ds[i] + 0.25, v: 0.16, tipo: 'sawtooth', r: ds[i] + 0.2, filtro: { tipo: 'bandpass', f: 2600, ate: 700, q: 3 }, rev: 0.4 }); x += ds[i]; });
      for (let i = 0; i < 12; i++) prato(t + i * 0.22, i % 2 ? 0.03 : 0.06, 0.05);
    } else if (u === 'espaco') {
      const fan = [[60, 0, .15], [64, .16, .15], [67, .32, .15], [72, .48, .55], [70, 1.08, .2], [72, 1.3, .2], [74, 1.52, 1.1]];
      for (const [m, dt, d] of fan) {
        nota({ f: hz(m), t: t + dt, d, v: 0.11, tipo: 'sawtooth', r: Math.min(0.3, d * 0.5), filtro: { tipo: 'lowpass', f: 2400 }, rev: 0.5 });
        nota({ f: hz(m - 12), t: t + dt, d, v: 0.08, tipo: 'square', r: 0.1, filtro: { tipo: 'lowpass', f: 1300 }, rev: 0.3 });
      }
      [0, .48, 1.52].forEach(dt => nota({ f: hz(36), ate: hz(31), t: t + dt, d: 0.5, v: 0.4, r: 0.45 }));
      [2.5, 2.68, 2.82].forEach(dt => nota({ f: 2600, ate: 320, t: t + dt, d: 0.17, v: 0.1, tipo: 'sawtooth', r: 0.1, filtro: { tipo: 'bandpass', f: 1800, q: 2 }, rev: 0.4 }));
      pad([38, 45], t + 2.3, 1.5, { v: 0.05, lp: 520, a: 0.15, r: 0.8, det: 12, trem: 6 });
    } else if (u === 'hobbit') {
      // flauta de aldeia com harpa e tambor
      const mel = [[79, 0, .2], [83, .2, .2], [86, .4, .4], [88, .8, .2], [86, 1.0, .2], [83, 1.2, .4], [81, 1.6, .2], [83, 1.8, .2], [81, 2.0, .2], [79, 2.2, 1.0]];
      for (const [m, dt, d] of mel) {
        nota({ f: hz(m), t: t + dt, d: d + 0.08, v: 0.13, a: 0.03, r: Math.min(0.3, d), vib: { f: 5.5, p: 6 }, rev: 0.5 });
        ruido({ t: t + dt, d: 0.1, v: 0.02, r: 0.08, filtro: { tipo: 'bandpass', f: 3200, q: 1 } });
      }
      [[43, 0], [48, .8], [50, 1.6], [43, 2.2]].forEach(([m, dt]) => {
        nota({ f: hz(m), t: t + dt, d: 0.7, v: 0.2, tipo: 'triangle', r: 0.6 });
        [12, 16, 19, 24].forEach((o, i) => nota({ f: hz(m + o + 12), t: t + dt + 0.2 + i * 0.05, d: 0.6, v: 0.045, tipo: 'triangle', r: 0.6, rev: 0.6 }));
      });
      [0, .4, .8, 1.2, 1.6, 2.0, 2.2].forEach(dt => nota({ f: 95, ate: 68, t: t + dt, d: 0.2, v: 0.25, r: 0.2 }));
    } else if (u === 'tropa') {
      for (let i = 0; i < 16; i++) tarola(t + i * 0.05, 0.05 + i * 0.012);
      const cham = [[55, .85, .14], [55, 1.0, .14], [60, 1.15, .45], [64, 1.65, .14], [60, 1.8, .14], [67, 1.95, 1.0]];
      for (const [m, dt, d] of cham) nota({ f: hz(m + 12), t: t + dt, d, v: 0.12, tipo: 'square', r: 0.08, filtro: { tipo: 'lowpass', f: 1900 }, rev: 0.4 });
      [.85, 1.15, 1.65, 1.95].forEach(dt => bombo(t + dt, 0.5));
      [1.0, 1.4, 1.5, 1.8, 2.3, 2.4, 2.5, 2.6].forEach(dt => tarola(t + dt, 0.14));
      ruido({ t: t + 2.2, d: 1.8, v: 0.22, a: 0.6, r: 0.9, filtro: { tipo: 'lowpass', f: 320 }, trem: 13 });
    } else {
      // famílias sem universo próprio (as que se juntam na configuração): um arpejo de portal a abrir
      [60, 64, 67, 72, 76, 79].forEach((m, i) => nota({ f: hz(m), t: t + i * 0.11, d: 0.5, v: 0.11, tipo: 'triangle', r: 0.4, rev: 0.5 }));
      nota({ f: hz(84), t: t + 0.72, d: 1.1, v: 0.09, r: 0.9, rev: 0.6 });
      for (let i = 0; i < 6; i++) prato(t + i * 0.11, 0.04, 0.05);
    }
  });

  /* ---------- Controlo ---------- */
  function alternarMudo() {
    mudo = !mudo;
    if (ctx) master.gain.setTargetAtTime(mudo ? 0 : 0.9, agora(), 0.03);
    return mudo;
  }
  function alternarMusica() {
    comMusica = !comMusica;
    if (!comMusica) { const p = pedida; pararSeq(0.3); pedida = p; }
    else if (pedida) { const p = pedida; musica(p); }
    return comMusica;
  }

  return {
    iniciar, musica, alternarMudo, alternarMusica,
    get mudo() { return mudo; }, get comMusica() { return comMusica; }, get faixa() { return seq ? seq.nome : null; }, get contexto() { return ctx; },
    clique, passar, ponto, perde, certo, errado, ding, roleta, tic, rufar, crash, alarme, subida, susto, trovao,
    portal, revela, zap, bip, batida, lider, fanfarra, fogo, aplausos, jingle
  };
})();
