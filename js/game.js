/*
 * Multiverso da Loucura — motor do jogo.
 * O jogo é uma sequência de diapositivos (ROTEIRO) construída a partir de js/data.js e do plano escolhido na configuração
 * (ordem das rondas, perguntas que entram, duelos de cada ronda).
 * O estado (famílias, pontos, onde vamos) fica guardado no browser, por isso um F5 não estraga a festa.
 */
(() => {
  'use strict';

  const D = window.MULTIVERSO, Som = window.Som, Fundo = window.Fundo, Fx = window.Fx, Av = window.Avatares;
  const CHAVE = 'multiverso-da-loucura:v2';
  const ORD = ['1.º', '2.º', '3.º', '4.º'];
  const TECLAS_CHOQUE = ['q', 'c', 'm', 'p'];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const curto = n => String(n).trim().split(/\s+/)[0];
  const curtoFam = f => f.nome.replace(/^fam[ií]lia\s+/i, '') || f.nome;
  const acaso = a => a[Math.floor(Math.random() * a.length)];

  /* ================= Roteiro ================= */
  const ROTEIRO = [];
  let IDX_FIM = 0, DUELOS_PRINCIPAIS = [];

  /* O plano por omissão: o que está em js/data.js, pela ordem em que lá está */
  function planoNovo() {
    return {
      rondas: D.rondas.map((r, i) => ({ r: i, on: true, anomalia: true, perguntas: r.perguntas.map((q, n) => ({ n, on: true })), duelos: [...r.duelos] })),
      finais: [...(D.duelos_finais || (D.duelo_final ? [D.duelo_final] : []))]
    };
  }
  /* Aproveita o que der de um plano guardado e completa o resto (por exemplo, se o js/data.js mudou entretanto) */
  function arranjarPlano(p) {
    const base = planoNovo();
    if (!p || !Array.isArray(p.rondas)) return base;
    const usados = new Set(), duelos = l => (Array.isArray(l) ? l : []).filter(d => D.duelos[d] && !usados.has(d) && usados.add(d));
    const rondas = [];
    for (const pr of p.rondas) {
      if (!pr || !D.rondas[pr.r] || rondas.some(x => x.r === pr.r)) continue;
      const total = D.rondas[pr.r].perguntas.length, vistas = new Set(), perguntas = [];
      for (const q of Array.isArray(pr.perguntas) ? pr.perguntas : []) if (q && q.n >= 0 && q.n < total && !vistas.has(q.n)) { vistas.add(q.n); perguntas.push({ n: q.n, on: q.on !== false }); }
      for (let n = 0; n < total; n++) if (!vistas.has(n)) perguntas.push({ n, on: true });
      rondas.push({ r: pr.r, on: pr.on !== false, anomalia: pr.anomalia !== false, perguntas, duelos: duelos(pr.duelos) });
    }
    for (const b of base.rondas) if (!rondas.some(x => x.r === b.r)) rondas.push({ ...b, duelos: duelos(b.duelos) });
    return { rondas, finais: duelos(p.finais) };
  }
  const rondasAtivas = () => E.plano.rondas.filter(pr => pr.on !== false);
  /* Os duelos que não estão em nenhuma ronda nem na final ficam de reserva (aparecem no Mapa) */
  function reserva() {
    const usados = new Set([...E.plano.rondas.flatMap(r => r.duelos), ...E.plano.finais]);
    return Object.keys(D.duelos).filter(d => !usados.has(d));
  }

  /* Constrói os diapositivos pela ordem do plano. Os ids não dependem da ordem, para os resultados já dados não se perderem. */
  function construirRoteiro() {
    const aqui = E.onde || (ROTEIRO[E.idx] && ROTEIRO[E.idx].id);
    ROTEIRO.length = 0;
    const p = s => ROTEIRO.push(s);
    p({ id: 'titulo', tipo: 'titulo' });
    p({ id: 'config', tipo: 'config' });
    p({ id: 'familias', tipo: 'familias', passos: D.familias.length - 1 });
    p({ id: 'regras', tipo: 'regras' });
    const ativas = rondasAtivas();
    ativas.forEach((pr, k) => {
      const i = pr.r, num = k + 1, qs = pr.perguntas.filter(q => q.on);
      p({ id: `r${i}`, tipo: 'ronda', ronda: i, num, total: ativas.length, perguntas: qs.length, anomalia: pr.anomalia, duelos: pr.duelos.length });
      qs.forEach((q, j) => p({ id: `r${i}p${q.n}`, tipo: 'pergunta', ronda: i, num, n: q.n, ordem: j + 1, de: qs.length }));
      if (pr.anomalia) p({ id: `r${i}a`, tipo: 'anomalia', ronda: i, num });
      pr.duelos.forEach(d => p({ id: `d-${d}`, tipo: 'duelo', ronda: i, num, duelo: d }));
      p({ id: `r${i}c`, tipo: 'classificacao', ronda: i, num });
    });
    const fin = E.plano.finais;
    if (fin.length) {
      p({ id: 'final', tipo: 'final' });
      fin.forEach((d, i) => p({ id: `d-${d}`, tipo: 'duelo', duelo: d, final: true, dobro: i === fin.length - 1 }));
    }
    p({ id: 'podio', tipo: 'podio', passos: 4 });
    p({ id: 'fim', tipo: 'fim' });
    // de reserva: os duelos das rondas que ficaram de fora e os que não estão em lado nenhum
    [...E.plano.rondas.filter(pr => pr.on === false).flatMap(pr => pr.duelos), ...reserva()].forEach(d => p({ id: `d-${d}`, tipo: 'duelo', duelo: d, extra: true }));
    IDX_FIM = ROTEIRO.findIndex(s => s.id === 'fim');
    DUELOS_PRINCIPAIS = ROTEIRO.filter(s => s.tipo === 'duelo' && !s.extra);
    const k = aqui ? ROTEIRO.findIndex(s => s.id === aqui) : -1;
    if (k >= 0) E.idx = k; else if (!(E.idx >= 0 && E.idx < ROTEIRO.length)) { E.idx = 0; E.passo = 0; }
    E.onde = ROTEIRO[E.idx].id; E.voltar = null;
  }

  /* ================= Estado ================= */
  let E;
  let placarSujo = true, janelaAberta = null, sorteando = false, anomaliaNova = null;
  let cfgVista = 'familias';   // separador aberto na configuração: 'familias' ou 'ordem'
  const limpezas = [];   // coisas a desligar quando se muda de diapositivo

  function estadoNovo() {
    return {
      v: 2,
      familias: D.familias.map(f => ({ id: f.id, nome: f.nome, tema: f.tema, avatar: f.avatar, adultos: [...f.adultos], criancas: [...f.criancas] })),
      idx: 0, passo: 0, onde: 'titulo', plano: planoNovo(),
      pontos: Object.fromEntries(D.familias.map(f => [f.id, 0])),
      historico: [], perguntas: {}, duelos: {}, anomalias: {}, dobro: false, jogou: {}, voltar: null
    };
  }
  function guardar() { try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch (e) { /* sem armazenamento: o jogo continua */ } }
  function carregar(dados) {
    let s = dados && dados.v === 2 ? dados : null;
    if (!s) try { s = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { s = null; }
    E = estadoNovo();
    if (s && s.v === 2) {
      Object.assign(E, s);
      const ok = Array.isArray(E.familias) && E.familias.length === D.familias.length && D.familias.every(f => E.familias.some(x => x.id === f.id));
      if (!ok) E.familias = estadoNovo().familias;
      for (const f of D.familias) if (typeof E.pontos[f.id] !== 'number') E.pontos[f.id] = 0;
    }
    E.plano = arranjarPlano(E.plano);
    construirRoteiro();
  }

  const atual = () => ROTEIRO[E.idx];
  function fam(id) {
    const b = D.familias.find(f => f.id === id), e = E.familias.find(f => f.id === id) || {};
    return { ...b, ...e, nome: (e.nome || '').trim() || b.nome, tema: (e.tema || '').trim() || b.tema, adultos: e.adultos || b.adultos, criancas: e.criancas || b.criancas, avatar: e.avatar || b.avatar };
  }
  const fams = () => D.familias.map(f => fam(f.id));
  const av = (f, cls = '') => `<span class="av-caixa ${cls}" data-fam="${f.id}" style="--cor:${f.cor}">${Av.svg(f.avatar)}</span>`;

  function ranking() {
    const l = fams().map((f, i) => ({ f, pts: E.pontos[f.id] || 0, i })).sort((a, b) => b.pts - a.pts || a.i - b.i);
    l.forEach((x, k) => { x.lugar = k > 0 && l[k - 1].pts === x.pts ? l[k - 1].lugar : k; });
    return l;
  }
  function liderUnico() { const l = ranking(); return l[0].pts > 0 && l[0].pts !== l[1].pts ? l[0].f.id : null; }
  const temProgresso = () => E.historico.length > 0 || Object.values(E.pontos).some(p => p > 0) || E.idx > 1;

  function anos() { const d = new Date(), y = d.getFullYear(); return d.getMonth() <= 5 ? [y - 1, y] : [y, y + 1]; }
  function tituloRonda(i) {
    const r = D.rondas[i], f = fam(r.familia), orig = D.familias.find(x => x.id === f.id).tema;
    return f.tema !== orig ? `Universo ${f.tema}` : r.titulo;
  }

  /* ================= Pontuação ================= */
  function pontuar(mud, motivo, extra = {}) {
    const antes = liderUnico(), reg = { mud: {}, motivo, ...extra };
    for (const [id, d] of Object.entries(mud)) {
      const de = E.pontos[id] || 0, para = Math.max(0, de + d);
      if (para !== de) { reg.mud[id] = para - de; E.pontos[id] = para; }
    }
    const mexeu = Object.keys(reg.mud).length > 0;
    if (!mexeu && !reg.slide) { Som.clique(); return; }   // nada mudou (já estava a zero): não fica no histórico
    E.historico.push(reg);
    if (E.historico.length > 300) E.historico.shift();
    guardar();
    atualizarPlacar(reg.mud);
    const vals = Object.values(reg.mud);
    if (vals.some(d => d > 0)) Som.ponto(); else if (vals.some(d => d < 0)) Som.perde();
    const depois = liderUnico();
    if (depois && depois !== antes) setTimeout(() => { Som.lider(); avisar(`${fam(depois).nome} passa para a frente!`); humor(depois, 'feliz'); }, 900);
  }

  function anular() {
    const reg = E.historico.pop();
    if (!reg) { avisar('Não há nada para anular.'); return; }
    const inv = {};
    for (const [id, d] of Object.entries(reg.mud)) { E.pontos[id] = Math.max(0, (E.pontos[id] || 0) - d); inv[id] = -d; }
    if (reg.slide) {
      if (E.perguntas[reg.slide]) E.perguntas[reg.slide].atribuido = false;
      if (E.duelos[reg.slide]) E.duelos[reg.slide].atribuido = false;
      if (E.anomalias[reg.slide]) { E.anomalias[reg.slide].aplicado = false; E.anomalias[reg.slide].resumo = ''; }
    }
    if (reg.dobroAntes !== undefined) E.dobro = reg.dobroAntes;
    guardar(); Som.clique();
    atualizarPlacar(inv, true);
    avisar(`Anulado: ${reg.motivo}`);
    if (reg.slide === atual().id) mostrar(0, true);
  }

  /* ================= Placar ================= */
  const mostrados = {}, anims = {};
  const COROA = '<svg class="coroa" viewBox="0 0 64 44" aria-hidden="true"><path d="M4 40 L2 10 L20 24 L32 4 L44 24 L62 10 L60 40Z" fill="#ffc94a" stroke="#1b1026" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="30" r="4" fill="#e0123c"/><circle cx="16" cy="32" r="3" fill="#4cc9f0"/><circle cx="48" cy="32" r="3" fill="#4cc9f0"/></svg>';

  function desenharPlacar() {
    placarSujo = false;
    $('#placar').innerHTML = fams().map((f, i) => `
      <article class="cartao" data-fam="${f.id}" style="--cor:${f.cor}">
        ${COROA}
        ${av(f)}
        <div class="cartao-info">
          <div class="cartao-nome" title="${esc(f.nome)}">${esc(curtoFam(f))}</div>
          <div class="cartao-tema">${esc(f.tema)}</div>
          <div class="cartao-botoes">
            <button class="mini" data-acao="menos" data-fam="${f.id}" aria-label="Tirar ${D.pontos.botao} pontos à ${esc(f.nome)}">−${D.pontos.botao}</button>
            <button class="mini" data-acao="mais" data-fam="${f.id}" aria-label="Dar ${D.pontos.botao} pontos à ${esc(f.nome)}">+${D.pontos.botao}</button>
            <kbd title="Tecla ${i + 1}: +${D.pontos.tecla}. Com Shift: −${D.pontos.tecla}">${i + 1}</kbd>
          </div>
        </div>
        <div class="cartao-pts"><output class="valor">${E.pontos[f.id] || 0}</output><small>pontos</small></div>
        <span class="cartao-lugar"></span>
      </article>`).join('');
    for (const f of fams()) mostrados[f.id] = E.pontos[f.id] || 0;
    atualizarPlacar();
  }

  /* Nas perguntas sobre uma família, ela não responde: sai do placar. Só volta se ficar com os pontos por ninguém ter acertado. */
  function familiaFora(s) {
    if (!s || s.tipo !== 'pergunta') return null;
    const rec = E.perguntas[s.id];
    if (rec && rec.atribuido && !(rec.acertaram || []).length) return null;
    return D.rondas[s.ronda].familia;
  }
  function ajustarPlacar() {
    const fora = familiaFora(atual());
    $('#placar').classList.toggle('tres', !!fora);
    $$('#placar .cartao').forEach(c => { c.hidden = c.dataset.fam === fora; });
  }

  function atualizarPlacar(mud, semFesta) {
    ajustarPlacar();
    const rk = ranking(), max = rk[0].pts;
    for (const { f, pts, lugar } of rk) {
      const el = $(`#placar .cartao[data-fam="${f.id}"]`);
      if (!el) continue;
      el.classList.toggle('lider', pts > 0 && pts === max);
      $('.cartao-lugar', el).textContent = max > 0 ? ORD[lugar] : '';
      animarNumero($('.valor', el), f.id, pts);
      if (mud && mud[f.id]) { flutuar(el, mud[f.id]); if (!semFesta) humor(f.id, mud[f.id] > 0 ? 'feliz' : 'triste'); }
    }
  }

  function animarNumero(el, id, alvo) {
    const de = mostrados[id] ?? alvo;
    cancelAnimationFrame(anims[id]);
    if (de === alvo || calmo) { mostrados[id] = alvo; el.textContent = alvo; return; }
    const t0 = performance.now(), dur = 800;
    const passo = agora => {
      const k = Math.min(1, (agora - t0) / dur), v = Math.round(de + (alvo - de) * (1 - Math.pow(1 - k, 3)));
      mostrados[id] = v; el.textContent = v;
      if (k < 1) anims[id] = requestAnimationFrame(passo);
    };
    anims[id] = requestAnimationFrame(passo);
    el.classList.remove('salta'); void el.offsetWidth; el.classList.add('salta');
  }

  function flutuar(el, d) {
    const s = document.createElement('span');
    s.className = 'flutua ' + (d > 0 ? 'mais' : 'menos');
    s.textContent = (d > 0 ? '+' : '−') + Math.abs(d);
    el.appendChild(s);
    setTimeout(() => s.remove(), 1700);
    if (d > 0) { const b = el.getBoundingClientRect(); Fx.faiscas(b.left + b.width * 0.8, b.top + b.height * 0.35, el.style.getPropertyValue('--cor') || '#ffc94a'); }
  }

  /* Põe o avatar de uma família contente ou triste durante uns segundos */
  function humor(id, h) {
    $$(`.av-caixa[data-fam="${id}"]`).forEach(el => {
      el.classList.remove('feliz', 'triste'); void el.offsetWidth; el.classList.add(h);
      clearTimeout(el._humor); el._humor = setTimeout(() => el.classList.remove(h), 2400);
    });
  }

  /* ================= Efeitos de palco ================= */
  let tAviso;
  function avisar(txt) {
    const el = $('#aviso'); el.textContent = txt; el.classList.add('visivel');
    clearTimeout(tAviso); tAviso = setTimeout(() => el.classList.remove('visivel'), 3200);
  }
  function clarao(cls = '') { const el = $('#clarao'); el.className = ''; void el.offsetWidth; el.className = 'vai ' + cls; }
  function tremer() { const el = $('#cena'); el.classList.remove('tremer'); void el.offsetWidth; el.classList.add('tremer'); setTimeout(() => el.classList.remove('tremer'), 700); }

  /* A realidade estilhaça-se entre diapositivos */
  const CACOS = (() => {
    const C = 5, L = 3, pts = [];
    for (let j = 0; j <= L; j++) for (let i = 0; i <= C; i++) {
      const dentro = i > 0 && i < C && j > 0 && j < L;
      pts.push([i / C * 100 + (dentro ? (Math.random() - 0.5) * 12 : 0), j / L * 100 + (dentro ? (Math.random() - 0.5) * 18 : 0)]);
    }
    const P = (i, j) => pts[j * (C + 1) + i].map(v => v.toFixed(1) + '%').join(' ');
    let html = '';
    for (let j = 0; j < L; j++) for (let i = 0; i < C; i++) {
      const tris = (i + j) % 2 ? [[P(i, j), P(i + 1, j), P(i, j + 1)], [P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]] : [[P(i, j), P(i + 1, j), P(i + 1, j + 1)], [P(i, j), P(i + 1, j + 1), P(i, j + 1)]];
      for (const t of tris) {
        const dx = ((i + 0.5) / C - 0.5) * 60 + (Math.random() - 0.5) * 20, dy = ((j + 0.5) / L - 0.5) * 60 + (Math.random() - 0.5) * 20;
        html += `<i style="clip-path:polygon(${t.join(',')});--dx:${dx.toFixed(1)}vw;--dy:${dy.toFixed(1)}vh;--r:${((Math.random() - 0.5) * 50).toFixed(0)}deg;--t:${(Math.random() * 0.18).toFixed(2)}s;--a:${(0.1 + Math.random() * 0.22).toFixed(2)}"></i>`;
      }
    }
    return html;
  })();
  function estilhacar() {
    if (calmo) return;
    const el = $('#estilhaco');
    el.classList.remove('vai'); el.innerHTML = CACOS; void el.offsetWidth; el.classList.add('vai');
  }
  function festa(seg = 6) {
    Fx.confetes(220);
    const n = Math.floor(seg * 1.6);
    for (let i = 0; i < n; i++) limpezas.push(adiar(() => { Fx.fogo(); if (i % 2 === 0) Som.fogo(); }, 300 + i * 620));
  }
  /* setTimeout que devolve a sua própria limpeza */
  function adiar(fn, ms) { const t = setTimeout(fn, ms); return () => clearTimeout(t); }

  /* ================= Perguntas: opções e texto ================= */
  function nomesCurtos(lista) {
    const c = lista.map(curto);
    return lista.map((n, i) => c.indexOf(c[i]) !== c.lastIndexOf(c[i]) ? n : c[i]);
  }
  function opcoes(f, tipo) {
    if (Array.isArray(tipo)) return tipo;
    const A = nomesCurtos(f.adultos), C = nomesCurtos(f.criancas);
    if (tipo === 'adultos' && A.length >= 2) return A.length === 2 ? [...A, 'Os dois'] : [...A, 'Todos'];
    if (tipo === 'filhos' && C.length >= 2) return C.length === 2 ? [...C, 'Os dois'] : C.length === 3 ? [...C, 'Dois deles', 'Os três'] : [...C, 'Vários'];
    return nomesCurtos([...f.adultos, ...f.criancas]);
  }
  function textoPergunta(f, q) {
    const A = f.adultos.map(curto);
    let t = q.texto.replace('{A1}', A[0] || 'pai').replace('{A2}', A[1] || 'mãe').replace('{familia}', f.nome);
    if (q.opcoes === 'adultos' && A.length === 2) t += `: ${A[0]} ou ${A[1]}`;
    return t + '?';
  }
  const recPergunta = s => (E.perguntas[s.id] ??= { certas: [], acertaram: [], atribuido: false, resumo: '' });

  /* ================= Duelos: sorteio e resultado ================= */
  const recDuelo = s => (E.duelos[s.id] ??= { ordem: [], jogadores: {}, atribuido: false, dobro: null, dobroFinal: false });
  const ehDobro = (s, rec) => rec.atribuido ? rec.dobroFinal : (s.dobro || (rec.dobro ?? E.dobro));
  const vezes = (fid, nome) => (E.jogou[fid] && E.jogou[fid][nome]) || 0;

  /* Em cada duelo, cada família tem um jogador. Quem pode ser depende do duelo (os «só adultos» não deixam escolher crianças). */
  const QUEM = { adulto: 'Só adultos · 1 por família', crianca: '1 criança por família', qualquer: '1 jogador por família' };
  const QUEM_PODE = { adulto: 'Só adultos.', crianca: 'Joga uma criança de cada família.', qualquer: 'Podem jogar adultos e crianças.' };
  function elegiveis(f, tipo) {
    if (tipo === 'adulto') return f.adultos;
    if (tipo === 'crianca' && f.criancas.length) return f.criancas;
    return [...f.adultos, ...f.criancas];
  }
  /* Guarda (ou limpa) o jogador de uma família neste duelo e acerta a conta de quantas vezes cada um já jogou */
  function definirJogador(rec, fid, nome) {
    const antes = rec.jogadores[fid];
    if (antes && E.jogou[fid] && E.jogou[fid][antes]) E.jogou[fid][antes]--;
    if (nome) { rec.jogadores[fid] = nome; (E.jogou[fid] ??= {})[nome] = vezes(fid, nome) + 1; }
    else delete rec.jogadores[fid];
  }
  /* Sorteia dando prioridade a quem jogou menos vezes */
  function escolhaJusta(f, tipo) {
    const lista = elegiveis(f, tipo);
    if (!lista.length) return null;
    const min = Math.min(...lista.map(n => vezes(f.id, n)));
    return acaso(lista.filter(n => vezes(f.id, n) === min));
  }

  /* Sorteia quem ainda não tem jogador; se todas as famílias já têm, sorteia tudo de novo */
  function sortear() {
    const s = atual();
    if (s.tipo !== 'duelo' || sorteando || intro.el) return;
    const d = D.duelos[s.duelo], rec = recDuelo(s);
    if (rec.atribuido) return;
    if (janelaAberta) fecharJanela();
    let fs = fams().filter(f => !rec.jogadores[f.id]);
    if (!fs.length) fs = fams();
    fs = fs.filter(f => elegiveis(f, d.jogadores).length);
    if (!fs.length) { avisar('Não há ninguém para sortear. Vê as famílias em «Famílias».'); return; }
    const res = {}, parados = {};
    fs.forEach(f => { definirJogador(rec, f.id, null); res[f.id] = escolhaJusta(f, d.jogadores); });
    mostrar(0, true);
    sorteando = true;
    const giro = setInterval(() => {
      Som.roleta();
      for (const f of fs) {
        if (parados[f.id]) continue;
        const el = $(`[data-jog="${f.id}"]`);
        if (el) el.textContent = acaso(elegiveis(f, d.jogadores));
      }
    }, 80);
    limpezas.push(() => clearInterval(giro));
    fs.forEach((f, i) => setTimeout(() => {
      parados[f.id] = true;
      definirJogador(rec, f.id, res[f.id]);
      const el = $(`[data-jog="${f.id}"]`);
      if (el && atual() === s) { el.textContent = res[f.id]; el.classList.add('saiu'); Som.ding(); humor(f.id, 'feliz'); }
      if (i === fs.length - 1) {
        clearInterval(giro); sorteando = false; guardar();
        if (atual() === s) mostrar(0, true);
      }
    }, 900 + i * 550));
  }

  /* A janela onde cada família escolhe o seu jogador */
  function jogadoresHTML(s) {
    const d = D.duelos[s.duelo], rec = recDuelo(s), falta = fams().filter(f => !rec.jogadores[f.id]).length;
    return `
      <h1>Quem vai a jogo?</h1>
      <p class="janela-txt"><span aria-hidden="true">${d.icone}</span> <b>${esc(d.nome)}</b> · ${QUEM_PODE[d.jogadores] || ''} Cada família escolhe um jogador. Pode repetir, mas primeiro joga quem ainda não jogou (os nomes mais apagados já jogaram).</p>
      <div class="escolha">${fams().map(f => {
        const lista = elegiveis(f, d.jogadores), sel = rec.jogadores[f.id];
        const outras = n => vezes(f.id, n) - (sel === n ? 1 : 0);   // sem contar com este duelo
        const min = lista.length ? Math.min(...lista.map(outras)) : 0;
        return `
          <section class="escolha-fam" style="--cor:${f.cor}">
            <header>${av(f)}<b>${esc(curtoFam(f))}</b></header>
            ${lista.length ? lista.map(n => `
              <button class="escolha-jog ${sel === n ? 'on' : ''} ${outras(n) > min ? 'ja' : ''}" data-acao="jogador" data-fam="${f.id}" data-nome="${esc(n)}" aria-pressed="${sel === n}">
                <b>${esc(n)}</b>${outras(n) ? `<small>já jogou ${outras(n)}×</small>` : ''}
              </button>`).join('') : `<p class="dica">${d.jogadores === 'adulto' ? 'Sem adultos nesta família.' : 'Sem jogadores nesta família.'} Junta-os em «Famílias».</p>`}
          </section>`;
      }).join('')}</div>
      <div class="acoes">
        <button class="btn sec" data-acao="sortear">${falta && falta < fams().length ? 'Sortear quem falta' : 'Sortear'}</button>
        <button class="btn" data-acao="fechar-janela">${falta ? 'Fechar' : 'Está escolhido'}</button>
      </div>`;
  }
  function abrirJogadores() {
    const s = atual();
    if (s.tipo !== 'duelo' || sorteando || intro.el || recDuelo(s).atribuido) return;
    janela(jogadoresHTML(s), 'larga jogadores');
  }
  function escolherJogador(fid, nome) {
    const s = atual(), rec = recDuelo(s);
    if (s.tipo !== 'duelo' || rec.atribuido) return;
    const tirar = rec.jogadores[fid] === nome;
    definirJogador(rec, fid, tirar ? null : nome);
    guardar();
    if (tirar) Som.clique(); else { Som.ding(); humor(fid, 'feliz'); }
    mostrar(0, true);
    janela(jogadoresHTML(s), 'larga jogadores', true);
  }

  function confirmarDuelo() {
    const s = atual(), rec = recDuelo(s);
    if (s.tipo !== 'duelo' || rec.atribuido) return;
    const d = D.duelos[s.duelo], porPalpites = d.pontuacao === 'palpites', pal = rec.palpites || {};
    if (!(porPalpites ? Object.keys(pal).length : rec.ordem.length)) return;
    const dob = ehDobro(s, rec), mud = {};
    let melhores;   // quem ganhou: a família da frente ou, nos palpites, as que mais acertaram
    if (porPalpites) {
      const vale = (d.pontosPalpite || 100) * (dob ? 2 : 1), max = Math.max(0, ...Object.values(pal));
      fams().forEach(f => { if (pal[f.id]) mud[f.id] = pal[f.id] * vale; });
      melhores = fams().filter(f => max > 0 && pal[f.id] === max);
    } else {
      rec.ordem.forEach((id, i) => { mud[id] = (D.pontos.duelo[i] || 0) * (dob ? 2 : 1); });
      melhores = [fam(rec.ordem[0])];
    }
    const dobroAntes = E.dobro;
    rec.dobroFinal = dob; rec.atribuido = true;
    if (!s.dobro) E.dobro = false;
    Relogio.parar();
    Som.musica('lobby');
    pontuar(mud, `duelo «${d.nome}»`, { slide: s.id, dobroAntes });
    if (melhores.length) { Som.aplausos(); Fx.confetes(170, [...melhores.map(f => f.cor), '#ffffff', '#ffc94a']); } else Som.errado();
    avisar(!melhores.length ? 'Ninguém acertou. Pokerface perfeita!' : melhores.length === 1 ? `${melhores[0].nome} ganha o duelo!` : `Empate: ${melhores.map(curtoFam).join(', ')}!`);
    mostrar(0, true);
  }

  /* ================= Anomalias ================= */
  const EFEITOS = {
    robin() {
      const rk = ranking(), prim = rk[0], ult = rk[rk.length - 1];
      if (prim.pts === ult.pts) return { texto: 'Estão todos empatados. A anomalia dissipa-se sem fazer estragos.' };
      const q = Math.min(100, prim.pts);
      return { mud: { [prim.f.id]: -q, [ult.f.id]: q }, texto: `${ult.f.nome} rouba ${q} pontos à ${prim.f.nome}.` };
    },
    imposto() {
      const rk = ranking(), prim = rk[0];
      const q = Math.min(50, Math.floor(prim.pts / (rk.length - 1) / 10) * 10);
      if (q <= 0) return { texto: 'Ainda ninguém tem pontos que cheguem para pagar impostos.' };
      const mud = { [prim.f.id]: -q * (rk.length - 1) };
      rk.slice(1).forEach(x => { mud[x.f.id] = q; });
      return { mud, texto: `${prim.f.nome} paga ${q} pontos a cada uma das outras famílias.` };
    },
    ajuda() { const ult = ranking().pop(); return { mud: { [ult.f.id]: 150 }, texto: `${ult.f.nome} recebe 150 pontos.` }; },
    dobro() { E.dobro = true; return { texto: 'O próximo duelo vale a dobrar.' }; },
    sorte() { const f = acaso(fams()); return { mud: { [f.id]: 100 }, texto: `O portal escolheu a ${f.nome}: mais 100 pontos.`, roleta: f.id }; }
  };

  function abrirPortal() {
    const s = atual();
    if (s.tipo !== 'anomalia' || E.anomalias[s.id]) return;
    const usadas = Object.values(E.anomalias).map(a => a.i);
    let livres = D.anomalias.map((_, i) => i).filter(i => !usadas.includes(i));
    if (!livres.length) livres = D.anomalias.map((_, i) => i);
    // as cartas marcadas com `sempre` saem de certeza: quando já só sobram portais para elas, é uma delas que sai
    const porAbrir = ROTEIRO.filter((x, k) => k >= E.idx && x.tipo === 'anomalia' && !E.anomalias[x.id]).length;
    const certas = livres.filter(k => D.anomalias[k].sempre);
    const i = acaso(certas.length && certas.length >= porAbrir ? certas : livres);
    $('#slide').classList.add('a-abrir');
    Som.musica(null, 0.3); Som.portal(1.7); Fundo.portal(2.2);
    limpezas.push(adiar(() => {
      E.anomalias[s.id] = { i, aplicado: false, resumo: '' };
      anomaliaNova = s.id; guardar();
      Som.revela(); clarao('quente'); Fundo.portal(1);
      Som.musica('lobby');
      mostrar(0, true);
    }, 1700));
  }

  function aplicarAnomalia() {
    const s = atual(), rec = E.anomalias[s.id];
    if (!rec || rec.aplicado) return;
    const a = D.anomalias[rec.i], fn = EFEITOS[a.efeito];
    if (!fn) return;
    const r = fn();
    rec.aplicado = true; rec.resumo = r.texto; guardar();
    const acabar = () => {
      if (r.mud) pontuar(r.mud, `anomalia «${a.titulo}»`, { slide: s.id });
      else { Som.revela(); if (a.efeito === 'dobro') avisar('O próximo duelo vale a dobrar!'); }
      if (atual() === s) mostrar(0, true);
    };
    if (r.roleta) {
      // a sorte passeia pelo placar antes de parar
      const ids = fams().map(f => f.id), alvo = ids.indexOf(r.roleta), voltas = ids.length * 3 + alvo;
      for (let k = 0; k <= voltas; k++) setTimeout(() => {
        $$('#placar .cartao').forEach(c => c.classList.toggle('na-roleta', c.dataset.fam === ids[k % ids.length]));
        Som.roleta();
        if (k === voltas) setTimeout(() => { $$('#placar .cartao').forEach(c => c.classList.remove('na-roleta')); acabar(); }, 450);
      }, k * 110 + k * k * 1.2);
    } else acabar();
  }

  /* ================= Cronómetro ================= */
  const fmt = (s, total) => total >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s);
  const relogioHTML = (seg, compacto) => `
    <div class="relogio ${compacto ? 'compacto' : ''}" id="relogio">
      <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="trilho" cx="60" cy="60" r="52"/><circle class="arco" cx="60" cy="60" r="52" pathLength="100"/></svg>
      <output class="tempo">${fmt(seg, seg)}</output>
    </div>`;

  const Relogio = {
    total: 0, resto: 0, int: null, fim: 0,
    montar(seg) { this.parar(); this.total = this.resto = seg; this.desenhar(); },
    alternar() { if (!$('#relogio') || !this.total) return; this.int ? this.pausar() : this.iniciar(); },
    iniciar() {
      if (this.resto <= 0) this.resto = this.total;
      const s = atual();
      Som.musica(s.tipo === 'duelo' ? (D.duelos[s.duelo].musica || 'tensao') : Som.faixa);
      Som.bip();
      this.fim = performance.now() + this.resto * 1000;
      this.int = setInterval(() => this.tic(), 100);
      this.desenhar();
    },
    tic() {
      const antes = Math.ceil(this.resto);
      this.resto = Math.max(0, (this.fim - performance.now()) / 1000);
      const agora = Math.ceil(this.resto);
      if (agora !== antes && agora <= 10 && agora > 0) Som.tic(agora <= 3);
      this.desenhar();
      if (this.resto <= 0) this.acabou();
    },
    pausar() { this.parar(); if (atual().tipo === 'duelo') Som.musica('terror'); this.desenhar(); },
    repor() { this.parar(); this.resto = this.total; if (atual().tipo === 'duelo') Som.musica('terror'); this.desenhar(); },
    acabou() {
      this.parar(); this.desenhar();
      Som.musica(atual().tipo === 'duelo' ? 'terror' : null, 0.2); Som.alarme(); tremer(); clarao('quente');
      avisar('Acabou o tempo!');
    },
    parar() { clearInterval(this.int); this.int = null; },
    desenhar() {
      const el = $('#relogio');
      if (!el || !this.total) return;
      $('.tempo', el).textContent = fmt(Math.ceil(this.resto), this.total);
      $('.arco', el).style.strokeDashoffset = 100 * (1 - this.resto / this.total);
      el.classList.toggle('a-correr', !!this.int);
      el.classList.toggle('urgente', this.resto <= 10 && this.resto > 0 && !!this.int);
      el.classList.toggle('acabou', this.resto <= 0);
      const b = $('#btn-relogio');
      if (b) b.textContent = this.int ? 'Pausa' : this.resto <= 0 ? 'Outra vez' : this.resto < this.total ? 'Continuar' : 'Começar';
    }
  };

  /* ================= Diapositivos ================= */
  const cab = (titulo, sub = '') => `<header class="cab"><h1>${titulo}</h1>${sub ? `<p>${sub}</p>` : ''}</header>`;

  /* Configuração, separador «Famílias e pontos» */
  function familiasCfgHTML() {
    return `
      <div class="config-grelha">${fams().map(f => `
        <section class="config-fam painel" style="--cor:${f.cor}">
          <div class="config-topo">
            <button class="config-avatar" data-acao="escolher-avatar" data-fam="${f.id}">${av(f)}<span>Trocar avatar</span></button>
            <div class="config-campos">
              <label for="cfg-nome-${f.id}">Família</label>
              <input id="cfg-nome-${f.id}" data-campo="nome" data-fam="${f.id}" value="${esc(f.nome)}" maxlength="26" autocomplete="off">
              <label for="cfg-tema-${f.id}">Tema</label>
              <input id="cfg-tema-${f.id}" data-campo="tema" data-fam="${f.id}" value="${esc(f.tema)}" maxlength="26" autocomplete="off">
              <label for="cfg-pts-${f.id}">Pontos</label>
              <input id="cfg-pts-${f.id}" type="number" inputmode="numeric" min="0" max="99999" step="50" data-pontos="${f.id}" value="${E.pontos[f.id] || 0}" autocomplete="off">
            </div>
          </div>
          ${['adultos', 'criancas'].map(g => `
            <h2>${g === 'adultos' ? 'Adultos' : 'Crianças'} <small>${f[g].length}</small></h2>
            <ul class="chips">${f[g].map((n, i) => `<li><span>${esc(n)}</span><button data-acao="cfg-tirar" data-fam="${f.id}" data-grupo="${g}" data-i="${i}" aria-label="Tirar ${esc(n)}">×</button></li>`).join('') || '<li class="vazio">Ninguém</li>'}</ul>
            <form class="juntar" data-fam="${f.id}" data-grupo="${g}">
              <input id="cfg-novo-${g}-${f.id}" maxlength="22" autocomplete="off" placeholder="${g === 'adultos' ? 'Nome do adulto' : 'Nome da criança'}" aria-label="${g === 'adultos' ? 'Novo adulto' : 'Nova criança'} da ${esc(f.nome)}">
              <button class="mini" type="submit">Juntar</button>
            </form>`).join('')}
        </section>`).join('')}
      </div>`;
  }

  /* Configuração, separador «Ordem do jogo»: uma coluna por ronda e uma para a final e a reserva */
  const CHEV = { c: 'M4 16l8-9 8 9', b: 'M4 8l8 9 8-9', e: 'M16 4l-9 8 9 8', d: 'M8 4l9 8-9 8' };
  const QUEM_CURTO = { adulto: 'só adultos', crianca: 'só crianças' };   // quando joga qualquer um, não se diz nada
  const gruposPlano = () => [...E.plano.rondas.map((_, k) => String(k)), 'f', 'x'];
  const listaDoGrupo = g => g === 'f' ? E.plano.finais : g === 'x' ? null : E.plano.rondas[+g].duelos;
  function planoHTML() {
    const P = E.plano, grupos = gruposPlano();
    const bt = (acao, dir, rotulo, dados, off) => `<button class="mini seta-mini" data-acao="${acao}" ${dados} data-d="${dir === 'c' || dir === 'e' ? -1 : 1}" aria-label="${rotulo}" title="${rotulo}" ${off ? 'disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${CHEV[dir]}" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    const duelos = (g, lista) => lista.length ? `<ol class="plano-lista">${lista.map((d, j) => {
      const x = D.duelos[d], gi = grupos.indexOf(g), dados = `data-g="${g}" data-j="${j}"`;
      return `
        <li>
          <span class="plano-txt"><span aria-hidden="true">${x.icone}</span> ${esc(x.nome)}${QUEM_CURTO[x.jogadores] ? `<small>${QUEM_CURTO[x.jogadores]}</small>` : ''}</span>
          <span class="plano-bts">
            ${bt('plano-duelo-lado', 'e', 'Passar para a coluna da esquerda', dados, gi === 0)}
            ${bt('plano-duelo', 'c', 'Jogar mais cedo', dados, g === 'x' || j === 0)}
            ${bt('plano-duelo', 'b', 'Jogar mais tarde', dados, g === 'x' || j === lista.length - 1)}
            ${bt('plano-duelo-lado', 'd', 'Passar para a coluna da direita', dados, gi === grupos.length - 1)}
          </span>
        </li>`;
    }).join('')}</ol>` : '<p class="plano-vazio">Sem duelos</p>';
    return `
      <div class="plano">
        ${P.rondas.map((pr, k) => {
          const r = D.rondas[pr.r], f = fam(r.familia), on = pr.perguntas.filter(q => q.on).length, entra = pr.on !== false;
          const num = P.rondas.slice(0, k + 1).filter(x => x.on !== false).length;
          return `
            <section class="plano-col painel ${entra ? '' : 'fora'}" style="--cor:${f.cor}">
              <header class="plano-cab">
                ${av(f)}
                <div><small>${entra ? `Ronda ${num}` : 'Fora do jogo'}</small><b>${esc(tituloRonda(pr.r))}</b></div>
                <span class="plano-bts">${bt('plano-ronda', 'e', 'Jogar esta ronda mais cedo', `data-k="${k}"`, k === 0)}${bt('plano-ronda', 'd', 'Jogar esta ronda mais tarde', `data-k="${k}"`, k === P.rondas.length - 1)}</span>
              </header>
              <button class="mini plano-ronda-on" data-acao="plano-ronda-on" data-k="${k}" aria-pressed="${entra}">${entra ? 'Esta ronda entra no jogo' : 'Esta ronda fica de fora'}</button>
              <h2>Perguntas <small>${on} de ${pr.perguntas.length}</small></h2>
              <ol class="plano-lista">${pr.perguntas.map((q, j) => {
                const texto = textoPergunta(f, r.perguntas[q.n]), dados = `data-k="${k}" data-j="${j}"`;
                return `
                  <li class="${q.on ? '' : 'fora'}">
                    <span class="plano-txt" title="${esc(texto)}">${esc(texto)}</span>
                    <span class="plano-bts">
                      ${bt('plano-perg', 'c', 'Perguntar mais cedo', dados, j === 0)}
                      ${bt('plano-perg', 'b', 'Perguntar mais tarde', dados, j === pr.perguntas.length - 1)}
                      <button class="mini" data-acao="plano-perg-on" ${dados} aria-pressed="${q.on}" title="${q.on ? 'Esta pergunta entra no jogo' : 'Esta pergunta fica de fora'}">${q.on ? 'Entra' : 'Fora'}</button>
                    </span>
                  </li>`;
              }).join('')}</ol>
              <h2>Duelos <small>${pr.duelos.length}</small></h2>
              ${duelos(String(k), pr.duelos)}
              <button class="mini plano-anomalia" data-acao="plano-anomalia" data-k="${k}" aria-pressed="${pr.anomalia}">Anomalia antes dos duelos: ${pr.anomalia ? 'sim' : 'não'}</button>
            </section>`;
        }).join('')}
        <section class="plano-col painel" style="--cor:#ff5d6c">
          <header class="plano-cab"><div><small>Depois das rondas</small><b>Ronda final</b></div></header>
          <h2>Duelos <small>o último vale a dobrar</small></h2>
          ${duelos('f', P.finais)}
          <h2>Reserva <small>ficam no Mapa</small></h2>
          ${duelos('x', reserva())}
        </section>
      </div>`;
  }

  function cartaoUniverso(f, novo) {
    return `
      <article class="uni-cartao u-${f.universo} ${novo ? 'novo' : ''}" style="--cor:${f.cor}">
        ${av(f, 'grande')}
        <p class="uni-tema">${esc(f.tema)}</p>
        <h2>${esc(f.nome)}</h2>
        <dl>
          <dt>Adultos</dt><dd>${f.adultos.map(esc).join(' · ') || 'Ninguém'}</dd>
          <dt>Crianças</dt><dd>${f.criancas.map(esc).join(' · ') || 'Ninguém'}</dd>
        </dl>
      </article>`;
  }

  function barrasHTML() {
    const rk = ranking(), max = Math.max(1, rk[0].pts);
    return `<ol class="barras">${rk.map((x, k) => `
      <li style="--cor:${x.f.cor};--w:${Math.max(4, x.pts / max * 100).toFixed(1)}%;--i:${k}">
        <span class="b-lugar">${ORD[x.lugar]}</span>
        ${av(x.f)}
        <div class="b-meio"><b>${esc(x.f.nome)}</b><div class="b-trilho"><div class="b-barra"></div></div></div>
        <output class="b-pts">${x.pts}</output>
      </li>`).join('')}</ol>`;
  }

  const RENDER = {
    titulo() {
      const [a, b] = anos();
      return `
        <div class="hero">
          <p class="sobre">Passagem de Ano ${a} → ${b}</p>
          <h1 class="logo"><span class="logo-1 racha" data-t="Multiverso">Multiverso</span><span class="logo-2">da Loucura</span></h1>
          <p class="hero-sub">Quatro famílias. Quatro universos. Só uma sai campeã.</p>
          <div class="hero-fams">${fams().map(f => `<div class="hero-fam" style="--cor:${f.cor}">${av(f)}<b>${esc(f.nome)}</b><span>${esc(f.tema)}</span></div>`).join('')}</div>
          <div class="acoes">
            <button class="btn grande" data-acao="avancar">${temProgresso() ? 'Continuar' : 'Abrir o portal'}</button>
            ${temProgresso() ? '<button class="btn sec" data-acao="novo-jogo">Novo jogo</button>' : ''}
          </div>
          <p class="dica">Setas para avançar e recuar · F para ecrã inteiro · «Teclas» mostra os atalhos todos</p>
        </div>`;
    },

    config() {
      const ordem = cfgVista === 'ordem';
      return `
        <div class="config">
          <header class="cab config-cab">
            <h1>Configurar o Multiverso</h1>
            <nav class="config-abas" aria-label="O que queres configurar">
              <button class="aba" data-acao="cfg-vista" data-vista="familias" aria-pressed="${!ordem}">Famílias e pontos</button>
              <button class="aba" data-acao="cfg-vista" data-vista="ordem" aria-pressed="${ordem}">Ordem do jogo</button>
            </nav>
            <p class="dica">${ordem
              ? `Jogam-se ${rondasAtivas().length} de ${E.plano.rondas.length} rondas: cada uma pode ficar de fora. As setas para cima e para baixo mudam a ordem; as setas para os lados passam um duelo para a coluna vizinha (outra ronda, a final ou a reserva).`
              : 'Confirma as famílias, os avatares e quem são os adultos e as crianças. Em «Pontos» podes começar com uma pontuação já definida. Voltas aqui quando quiseres, em «Configurar».'}</p>
          </header>
          ${ordem ? planoHTML() : familiasCfgHTML()}
          <div class="acoes">
            ${ordem
              ? '<button class="btn sec" data-acao="plano-repor">Repor a ordem original</button>'
              : '<button class="btn sec" data-acao="cfg-repor">Repor as famílias originais</button><button class="btn sec" data-acao="novo-jogo">Pôr os pontos a zero</button>'}
            <button class="btn" data-acao="avancar">Tudo pronto</button>
          </div>
        </div>`;
    },

    familias() {
      return `
        <div class="fams">
          ${cab('Quatro universos em rota de colisão')}
          <div class="fams-grelha">${fams().map((f, i) => i <= E.passo ? cartaoUniverso(f, i === E.passo) : '<div class="uni-cartao por-abrir"><span>?</span></div>').join('')}</div>
        </div>`;
    },

    regras() {
      return `
        <div class="regras">
          ${cab('As regras do Multiverso')}
          <div class="regras-grelha">${D.regras.map(r => `<article class="regra painel"><h2>${esc(r.titulo)}</h2><p>${esc(r.texto)}</p></article>`).join('')}</div>
        </div>`;
    },

    ronda(s) {
      const r = D.rondas[s.ronda], f = fam(r.familia);
      return `
        <div class="ronda u-${f.universo}" style="--cor:${f.cor}">
          <div class="ronda-portal">${av(f, 'gigante')}</div>
          <div class="ronda-txt">
            <p class="sobre">Ronda ${s.num} de ${s.total}</p>
            <h1 class="uni-titulo">${esc(tituloRonda(s.ronda))}</h1>
            <p class="ronda-fam">${esc(f.nome)}</p>
            <p class="lema">${esc(r.lema)}</p>
            <ul class="ronda-plano">
              ${s.perguntas ? `<li><b>${s.perguntas}</b> ${s.perguntas === 1 ? 'pergunta' : 'perguntas'} sobre a ${esc(f.nome)}</li>` : ''}
              ${s.anomalia ? '<li><b>1</b> anomalia</li>' : ''}
              ${s.duelos ? `<li><b>${s.duelos}</b> ${s.duelos === 1 ? 'duelo' : 'duelos'} entre as quatro famílias</li>` : ''}
            </ul>
          </div>
        </div>`;
    },

    pergunta(s) {
      const r = D.rondas[s.ronda], f = fam(r.familia), q = r.perguntas[s.n], rec = recPergunta(s);
      const ops = opcoes(f, q.opcoes), outras = fams().filter(o => o.id !== f.id), marcada = rec.certas.length > 0;
      const texto = textoPergunta(f, q);
      let rodape;
      if (rec.atribuido) rodape = `<p class="perg-feito">${esc(rec.resumo)}</p>`;
      else if (marcada) rodape = `
        <div class="quem-acertou">
          <span>Quem acertou?</span>
          ${outras.map(o => `<button class="fam-botao ${rec.acertaram.includes(o.id) ? 'on' : ''}" style="--cor:${o.cor}" data-acao="acertou" data-fam="${o.id}" aria-pressed="${rec.acertaram.includes(o.id)}">${av(o)}<b>${esc(curtoFam(o))}</b></button>`).join('')}
          <button class="btn" data-acao="atribuir">${rec.acertaram.length ? 'Dar os pontos' : 'Ninguém acertou'}</button>
        </div>`;
      else rodape = `<p class="perg-dica">Respondem todos ao mesmo tempo. Depois a ${esc(f.nome)} conta a verdade e o Guardião do Portal carrega na resposta certa.</p>`;
      return `
        <div class="perg u-${f.universo}" style="--cor:${f.cor}">
          <header class="perg-cab">
            ${av(f)}
            <div class="perg-quem"><p class="sobre">Pergunta ${s.ordem} de ${s.de} sobre a</p><h2 class="uni-titulo">${esc(f.nome)}</h2></div>
            <span class="selo">Vale ${D.pontos.pergunta} pontos</span>
            <button class="relogio-botao" data-acao="relogio" title="Cronómetro de 20 segundos (T)">${relogioHTML(20, true)}</button>
          </header>
          <h1 class="perg-texto ${texto.length > 85 ? 'longa' : ''}">${esc(texto)}</h1>
          <div class="opcoes n${ops.length}">${ops.map((o, i) => `
            <button class="opcao ${rec.certas.includes(i) ? 'certa' : marcada ? 'apagada' : ''}" data-acao="opcao" data-i="${i}" ${rec.atribuido ? 'disabled' : ''}>
              <span class="letra">${'ABCDEFGH'[i] || ''}</span><span class="txt">${esc(o)}</span>
            </button>`).join('')}
          </div>
          <footer class="perg-rodape">${rodape}</footer>
        </div>`;
    },

    anomalia(s) {
      const rec = E.anomalias[s.id], a = rec ? D.anomalias[rec.i] : null;
      if (!a) return `
        <div class="anomalia fechada">
          <p class="sobre">Anomalia no Multiverso</p>
          <h1 class="louco">Algo quer atravessar</h1>
          <p class="lema">Há uma carta de caos presa do outro lado do portal. Pode ajudar quem vai atrás ou baralhar tudo.</p>
          <button class="btn grande" data-acao="abrir-portal">Abrir o portal</button>
        </div>`;
      return `
        <div class="anomalia aberta">
          <article class="carta ${anomaliaNova === s.id ? 'nova' : ''}">
            <p class="sobre">Anomalia</p>
            <h1>${esc(a.titulo)}</h1>
            <p class="carta-txt">${esc(a.texto)}</p>
            ${a.efeito
              ? `<button class="btn" data-acao="aplicar-anomalia" ${rec.aplicado ? 'disabled' : ''}>${rec.aplicado ? 'Efeito aplicado' : 'Aplicar o efeito'}</button>${rec.resumo ? `<p class="carta-resumo">${esc(rec.resumo)}</p>` : ''}`
              : '<p class="carta-resumo">Esta carta é aplicada à mão pelo Guardião do Portal, com os botões do placar.</p>'}
          </article>
        </div>`;
    },

    duelo(s) {
      const d = D.duelos[s.duelo], rec = recDuelo(s), dob = ehDobro(s, rec);
      const pts = D.pontos.duelo.map(p => p * (dob ? 2 : 1));
      const porPalpites = d.pontuacao === 'palpites', pal = rec.palpites || {}, maxPal = d.palpites || 3, valePal = (d.pontosPalpite || 100) * (dob ? 2 : 1);
      const marcado = porPalpites ? Object.keys(pal).length > 0 : rec.ordem.length > 0;
      const escolhidos = fams().some(f => rec.jogadores[f.id]);
      const n = DUELOS_PRINCIPAIS.indexOf(s) + 1;
      return `
        <div class="duelo">
          <section class="duelo-esq painel">
            <header class="duelo-cab">
              <span class="duelo-icone" aria-hidden="true">${d.icone}</span>
              <div>
                <p class="sobre">${s.extra ? 'Duelo de reserva' : `Duelo ${n} de ${DUELOS_PRINCIPAIS.length}`} · ${esc(d.quem || QUEM[d.jogadores] || '')}</p>
                <h1 class="${d.nome.length > 24 ? 'longo' : ''}">${esc(d.nome)}</h1>
              </div>
              ${dob ? '<span class="selo dobro">Vale a dobrar</span>' : ''}
            </header>
            <div class="duelo-corpo">
              <div class="duelo-regras"><h2>Como se joga</h2><ol>${d.regras.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
              <div class="duelo-material">
                <h2>Material</h2><ul>${d.material.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
                ${d.nota ? `<p class="nota">${esc(d.nota)}</p>` : ''}
                ${d.base ? `<p class="base">Jogo original: <a href="https://www.pedrovicente.pt/pt/games#${d.base.ancora}" target="_blank" rel="noopener">${esc(d.base.nome)}</a></p>` : ''}
              </div>
            </div>
          </section>
          <aside class="duelo-dir painel">
            ${d.tempo ? `
              <div class="duelo-relogio">
                ${relogioHTML(d.tempo)}
                <div class="col"><button class="btn" data-acao="relogio" id="btn-relogio">Começar</button><button class="mini" data-acao="relogio-repor">Repor o tempo</button></div>
              </div>` : ''}
            <h2>${rec.atribuido ? 'Resultado' : !escolhidos ? 'Primeiro, cada família escolhe um jogador' : porPalpites ? 'Quantos palpites acertou cada família?' : 'Carrega nas famílias pela ordem de chegada'}</h2>
            <ol class="linhas">${fams().map(f => {
              const pos = rec.ordem.indexOf(f.id), jog = rec.jogadores[f.id], n = pal[f.id];
              if (porPalpites) return `<li><div class="linha palpites ${n !== undefined ? 'posta' : ''}" style="--cor:${f.cor}">
                ${av(f)}
                <span class="linha-txt"><b>${esc(curtoFam(f))}</b><span class="jog ${jog ? 'saiu' : ''}" data-jog="${f.id}">${jog ? esc(jog) : 'Jogador por escolher'}</span></span>
                <span class="palp" role="group" aria-label="Palpites certos da ${esc(f.nome)}">${Array.from({ length: maxPal + 1 }, (_, k) => `<button class="mini" data-acao="palpite" data-fam="${f.id}" data-n="${k}" aria-pressed="${n === k}" ${rec.atribuido ? 'disabled' : ''}>${k}</button>`).join('')}</span>
                <span class="linha-lugar">${n !== undefined ? `<small>+${n * valePal}</small>` : ''}</span>
              </div></li>`;
              return `<li><button class="linha ${pos >= 0 ? 'posta' : ''}" style="--cor:${f.cor}" data-acao="lugar" data-fam="${f.id}" ${rec.atribuido ? 'disabled' : ''}>
                ${av(f)}
                <span class="linha-txt"><b>${esc(curtoFam(f))}</b><span class="jog ${jog ? 'saiu' : ''}" data-jog="${f.id}">${jog ? esc(jog) : 'Jogador por escolher'}</span></span>
                <span class="linha-lugar">${pos >= 0 ? `${ORD[pos]}<small>+${pts[pos] || 0}</small>` : ''}</span>
              </button></li>`;
            }).join('')}</ol>
            <div class="duelo-acoes">
              <button class="mini ${escolhidos || rec.atribuido ? '' : 'chama'}" data-acao="jogadores" ${rec.atribuido ? 'disabled' : ''} title="Cada família escolhe quem joga (J)">Jogadores</button>
              <button class="mini" data-acao="sortear" ${rec.atribuido ? 'disabled' : ''} title="Sortear quem joga (R)">Sortear</button>
              ${d.virtual ? '<button class="mini" data-acao="choque">Choque Virtual</button>' : ''}
              <button class="mini" data-acao="dobro" aria-pressed="${dob}" ${rec.atribuido || s.dobro ? 'disabled' : ''} title="Este duelo vale a dobrar">×2</button>
              <button class="mini" data-acao="limpar-ordem" ${rec.atribuido || !marcado ? 'disabled' : ''}>Limpar</button>
              <button class="btn" data-acao="confirmar-duelo" ${rec.atribuido || !marcado ? 'disabled' : ''}>${rec.atribuido ? 'Pontos dados' : 'Dar os pontos'}</button>
            </div>
          </aside>
        </div>`;
    },

    classificacao(s) {
      return `<div class="classi">${cab(`Classificação depois da ronda ${s.num}`)}${barrasHTML()}</div>`;
    },

    final() {
      const dobro = D.pontos.duelo.slice(0, 3).map(p => p * 2).join(', ');
      const FINAIS = E.plano.finais, n = FINAIS.length, adultos = FINAIS.every(d => D.duelos[d].jogadores === 'adulto');
      const falta = n > 1 ? `Faltam ${['', '', 'dois', 'três', 'quatro'][n] || n} duelos${adultos ? ', só para adultos' : ''}. O último vale a dobrar` : `Falta um duelo${adultos ? ', só para adultos' : ''}, e vale a dobrar`;
      return `
        <div class="final">
          <p class="sobre">Ronda final</p>
          <h1 class="louco racha" data-t="Colapso do Multiverso">Colapso do Multiverso</h1>
          <p class="lema">Os quatro universos chocam uns contra os outros. ${falta}: ${dobro} pontos para os três primeiros.</p>
          <div class="final-fams">${ranking().map(x => `<div style="--cor:${x.f.cor}">${av(x.f)}<b>${x.pts}</b><span>${esc(curtoFam(x.f))}</span></div>`).join('')}</div>
        </div>`;
    },

    podio() {
      const rk = ranking(), tudo = E.passo >= 4, empate = rk[0].pts === rk[1].pts;
      return `
        <div class="podio">
          ${cab(tudo ? (empate ? 'Empate no topo do Multiverso' : 'Campeões do Multiverso') : 'O pódio do Multiverso')}
          <div class="podio-palco">${[1, 0, 2, 3].map(k => {
            const x = rk[k], rev = E.passo >= 4 - k;
            return `
              <div class="degrau d${k} ${rev ? 'revelado' : ''} ${rev && E.passo === 4 - k ? 'novo' : ''}" style="--cor:${rev ? x.f.cor : '#5b3a73'}">
                <div class="degrau-topo">${rev ? `${av(x.f, 'grande')}<b>${esc(x.f.nome)}</b><output>${x.pts} pontos</output>` : '<span class="misterio">?</span>'}</div>
                <div class="degrau-bloco"><span>${ORD[rev ? x.lugar : k]}</span></div>
              </div>`;
          }).join('')}</div>
          <p class="dica">${tudo ? (empate ? 'Desempatem com um Choque Virtual ou com pedra, papel, tesoura.' : 'Parabéns! Os outros universos pedem a desforra para o ano.') : `Carrega em → para revelar o ${ORD[3 - E.passo]} lugar`}</p>
        </div>`;
    },

    fim() {
      const camp = ranking()[0], [, b] = anos();
      return `
        <div class="fim">
          <p class="sobre">O multiverso sobreviveu. Por pouco.</p>
          <h1 class="logo"><span class="logo-1">Feliz</span><span class="logo-2" id="fim-ano">${b}</span></h1>
          <p class="fim-relogio" id="fim-relogio"></p>
          ${camp.pts > 0 ? `<div class="fim-camp" style="--cor:${camp.f.cor}">${av(camp.f)}<p>Campeões do Multiverso<b>${esc(camp.f.nome)}</b></p></div>` : ''}
          <div class="acoes"><button class="btn sec" data-acao="fogo">Mais fogo de artifício</button><button class="btn sec" data-acao="novo-jogo">Novo jogo</button></div>
        </div>`;
    }
  };

  function rotulo(s) {
    const base = s.ronda !== undefined ? `Ronda ${s.num} · ${tituloRonda(s.ronda)}` : '';
    switch (s.tipo) {
      case 'titulo': return 'Passagem de Ano';
      case 'config': return 'Configuração';
      case 'familias': return 'Os quatro universos';
      case 'regras': return 'Regras';
      case 'ronda': return base;
      case 'pergunta': return `${base} · Pergunta ${s.ordem} de ${s.de}`;
      case 'anomalia': return `${base} · Anomalia`;
      case 'duelo': return s.extra ? 'Duelo de reserva' : s.final ? `Ronda final · ${s.dobro ? 'Duelo a dobrar' : 'Duelo'}` : `${base} · Duelo`;
      case 'classificacao': return `${base} · Classificação`;
      case 'final': return 'Ronda final';
      case 'podio': return 'Pódio';
      default: return 'Feliz Ano Novo';
    }
  }
  function universo(s) {
    if (s.tipo === 'duelo' || s.tipo === 'final') return 'terror';
    if (s.tipo === 'ronda' || s.tipo === 'pergunta') return fam(D.rondas[s.ronda].familia).universo;
    return 'multi';
  }
  const PORTAL = { titulo: 1, config: 0.2, familias: 0.45, regras: 0.25, anomalia: 1, classificacao: 0.3, podio: 0.45, fim: 0.7 };
  const SEM_PLACAR = ['titulo', 'config', 'fim'];
  const SETA = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d > 0 ? 'M8 4l9 8-9 8' : 'M16 4l-9 8 9 8'}" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  function desenharTopo() {
    const s = atual(), n = s.extra ? '' : `${E.idx + 1} / ${IDX_FIM + 1}`;
    $('#topo').innerHTML = `
      <div class="marca"><b>Multiverso</b><i>da Loucura</i></div>
      <div class="migalha">${esc(rotulo(s))}<small>${n}</small></div>
      <nav class="controlos" aria-label="Controlos do jogo">
        <button data-acao="mapa" title="Mapa do jogo (M)">Mapa</button>
        <button data-acao="classificacao" title="Classificação (C)">Classificação</button>
        <button data-acao="anular" title="Anular a última pontuação (Z)">Anular</button>
        <button data-acao="ir-config" title="Famílias, avatares, jogadores, pontos e ordem do jogo">Configurar</button>
        <button data-acao="musica" aria-pressed="${Som.comMusica}" title="Ligar ou desligar a música (N)">Música</button>
        <button data-acao="som" aria-pressed="${!Som.mudo}" title="Ligar ou desligar todo o som (S)">Som</button>
        <button data-acao="ecra" title="Ecrã inteiro (F)">Ecrã inteiro</button>
        <button data-acao="ajuda" title="Atalhos do teclado">Teclas</button>
        <button data-acao="recuar" class="seta" title="Anterior (←)" aria-label="Anterior">${SETA(-1)}</button>
        <button data-acao="avancar" class="seta" title="Seguinte (→)" aria-label="Seguinte">${SETA(1)}</button>
      </nav>`;
  }

  /* ================= Mostrar e navegar ================= */
  const intro = { el: null, t: [] };

  function limpar() {
    while (limpezas.length) try { limpezas.pop()(); } catch (e) {}
    Relogio.parar(); sorteando = false;
    fimIntro(true);
  }

  /* dir: 1 em frente, -1 para trás, 0 sem estilhaços. mesmo: redesenha o diapositivo actual sem animações de entrada. */
  function mostrar(dir = 1, mesmo = false) {
    const s = atual(), u = universo(s);
    if (!mesmo) limpar();
    document.body.dataset.universo = u;
    Fundo.definir(u); Fundo.portal(PORTAL[s.tipo] ?? 0);
    $('#cena').classList.toggle('sem-placar', SEM_PLACAR.includes(s.tipo));
    const el = $('#slide');
    el.className = `slide t-${s.tipo}`;
    el.innerHTML = RENDER[s.tipo](s);
    if (!mesmo) { void el.offsetWidth; el.classList.add(dir < 0 ? 'entra-tras' : 'entra'); if (dir !== 0) { estilhacar(); Som.passar(); } }
    desenharTopo();
    if (placarSujo) desenharPlacar(); else ajustarPlacar();
    Relogio.desenhar();
    if (!mesmo) entrar(s);
  }

  function entrar(s) {
    anomaliaNova = null;
    switch (s.tipo) {
      case 'titulo': case 'config': case 'regras': case 'anomalia': Som.musica('lobby'); break;
      case 'familias': Som.musica(null); Som.jingle(fams()[E.passo].universo); break;
      case 'ronda': { const f = fam(D.rondas[s.ronda].familia); Som.musica(null); Som.jingle(f.universo); humor(f.id, 'feliz'); break; }
      case 'pergunta': {
        const f = fam(D.rondas[s.ronda].familia);
        Som.musica(recPergunta(s).certas.length ? 'lobby' : `quiz-${f.universo}`);
        Relogio.montar(20); break;
      }
      case 'duelo': {
        const d = D.duelos[s.duelo];
        Relogio.montar(d.tempo || 0);
        if (recDuelo(s).atribuido) Som.musica('lobby'); else { Fx.limpar(); introDuelo(s); }
        break;
      }
      case 'classificacao': Som.musica('lobby'); Som.rufar(0.9); limpezas.push(adiar(() => Som.crash(), 950)); break;
      case 'final': Fx.limpar(); Som.musica('terror'); Som.trovao(); clarao('rubro'); tremer(); break;
      case 'podio': Som.musica(E.passo >= 4 ? 'festa' : null); if (E.passo < 4) Som.rufar(1.2); break;
      case 'fim': Som.musica('festa'); festa(8); relogioFim(); break;
    }
  }

  /* A entrada de um desafio: escuro, subida, susto e música assustadora */
  function introDuelo(s) {
    const d = D.duelos[s.duelo];
    const el = document.createElement('div');
    el.className = 'intro-desafio';
    el.dataset.acao = 'saltar-intro';
    el.innerHTML = `
      <div class="intro-txt">
        <p class="intro-aviso">Perigo no Multiverso</p>
        <p class="intro-titulo racha" data-t="Desafio">Desafio</p>
        <p class="intro-nome"><span aria-hidden="true">${d.icone}</span> ${esc(d.nome)}</p>
      </div>`;
    $('#cena').appendChild(el);
    intro.el = el;
    Som.musica(null, 0.25); Som.subida(0.9);
    intro.t = [
      setTimeout(() => { el.classList.add('impacto'); Som.susto(); clarao('rubro'); tremer(); Som.musica('terror'); }, 900),
      setTimeout(() => fimIntro(), 4300)
    ];
  }
  function fimIntro(jaSaiu) {
    intro.t.forEach(clearTimeout); intro.t = [];
    const el = intro.el;
    if (!el) return;
    intro.el = null;
    if (jaSaiu) { el.remove(); return; }
    if (!el.classList.contains('impacto')) Som.musica('terror');
    el.classList.add('sai');
    setTimeout(() => el.remove(), 450);
  }

  function ir(idx, passo = 0, dir = 1) {
    if (idx < 0 || idx >= ROTEIRO.length) return;
    E.idx = idx; E.passo = passo; E.onde = ROTEIRO[idx].id; guardar();
    mostrar(dir);
  }

  function passoMudou() {
    const s = atual();
    guardar(); mostrar(0, true);
    if (s.tipo === 'familias') { const f = fams()[E.passo]; Som.jingle(f.universo); humor(f.id, 'feliz'); }
    if (s.tipo === 'podio') {
      const rk = ranking(), k = 4 - E.passo, x = rk[k];
      if (!x) return;
      Som.crash(); humor(x.f.id, 'feliz');
      if (E.passo >= 4) { Som.fanfarra(); Som.musica('festa'); festa(7); clarao('quente'); }
      else { Som.ding(); limpezas.push(adiar(() => Som.rufar(1.2), 700)); }
    }
  }

  function avancar() {
    if (janelaAberta) return;
    if (intro.el) { fimIntro(); return; }
    const s = atual();
    if (E.passo < (s.passos || 0)) { E.passo++; passoMudou(); return; }
    if (s.extra) { const v = E.voltar ?? IDX_FIM; E.voltar = null; ir(v, ROTEIRO[v].passos || 0); return; }
    if (E.idx < IDX_FIM) ir(E.idx + 1);
  }
  function recuar() {
    if (janelaAberta) return;
    if (intro.el) { fimIntro(); return; }
    const s = atual();
    if (E.passo > 0) { E.passo--; guardar(); mostrar(0, true); return; }
    if (s.extra) { const v = E.voltar ?? IDX_FIM; E.voltar = null; ir(v, ROTEIRO[v].passos || 0, -1); return; }
    if (E.idx > 0) ir(E.idx - 1, ROTEIRO[E.idx - 1].passos || 0, -1);
  }

  /* Contagem decrescente para a meia-noite no último diapositivo */
  function relogioFim() {
    let eraFesta = null;
    const tic = () => {
      const el = $('#fim-relogio'), ano = $('#fim-ano');
      if (!el) return;
      const d = new Date(), festaJa = d.getMonth() === 0 && d.getDate() === 1;
      if (festaJa) {
        el.textContent = 'Já é Ano Novo. Um brinde ao multiverso!';
        if (ano) ano.textContent = d.getFullYear();
        if (eraFesta === false) { Som.fanfarra(); festa(12); clarao('quente'); }
      } else {
        const alvo = new Date(d.getFullYear() + 1, 0, 1), seg = Math.max(0, Math.floor((alvo - d) / 1000));
        if (ano) ano.textContent = alvo.getFullYear();
        if (seg < 86400) {
          const p = n => String(n).padStart(2, '0');
          el.textContent = `Faltam ${p(Math.floor(seg / 3600))}:${p(Math.floor(seg % 3600 / 60))}:${p(seg % 60)} para a meia-noite`;
          if (seg <= 10 && seg > 0) Som.tic(seg <= 3);
        } else el.textContent = `Faltam ${Math.ceil(seg / 86400)} dias para ${alvo.getFullYear()}`;
      }
      eraFesta = festaJa;
    };
    tic();
    const int = setInterval(tic, 1000);
    limpezas.push(() => clearInterval(int));
  }

  /* ================= Janelas ================= */
  function janela(html, cls = '', quieta = false) {
    const j = $('#janela');
    j.innerHTML = `<div class="janela-fundo" data-acao="fechar-janela"></div><div class="janela-caixa painel ${cls} ${quieta ? 'quieta' : ''}" role="dialog" aria-modal="true">${html}<button class="mini janela-fechar" data-acao="fechar-janela">Fechar (Esc)</button></div>`;
    j.hidden = false; janelaAberta = cls || 'janela';
  }
  function fecharJanela() {
    if (!janelaAberta) return;
    const era = janelaAberta;
    $('#janela').hidden = true; $('#janela').innerHTML = ''; janelaAberta = null;
    if (era.includes('choque')) Choque.fechar();
  }

  function abrirMapa() {
    const feito = s => (s.tipo === 'pergunta' && E.perguntas[s.id]?.atribuido) || (s.tipo === 'duelo' && E.duelos[s.id]?.atribuido) || (s.tipo === 'anomalia' && !!E.anomalias[s.id]);
    const nome = s => ({
      titulo: 'Abertura', config: 'Configuração', familias: 'Os quatro universos', regras: 'Regras', ronda: 'Entrada no universo',
      pergunta: `Pergunta ${s.ordem}`, anomalia: 'Anomalia', classificacao: 'Classificação', final: 'Colapso do Multiverso', podio: 'Pódio', fim: 'Feliz Ano Novo'
    }[s.tipo] || `${D.duelos[s.duelo].icone} ${D.duelos[s.duelo].nome}`);
    const mosaico = s => {
      const i = ROTEIRO.indexOf(s);
      return `<button class="mosaico m-${s.tipo} ${feito(s) ? 'feito' : ''} ${i === E.idx ? 'aqui' : ''}" data-acao="ir" data-idx="${i}">${esc(nome(s))}</button>`;
    };
    const grupo = (t, lista, cor = '') => `<section class="mapa-grupo" ${cor ? `style="--cor:${cor}"` : ''}><h2>${esc(t)}</h2><div>${lista.map(mosaico).join('')}</div></section>`;
    const sem = ROTEIRO.filter(s => s.ronda === undefined && !s.extra);
    const temRonda = ROTEIRO.some((s, i) => i > E.idx && s.tipo === 'ronda'), temFinal = ROTEIRO.some(s => s.tipo === 'final');
    janela(`
      <h1>Mapa do Multiverso</h1>
      <div class="mapa-atalhos">
        <span>Atalhos, sem perder os pontos:</span>
        <button class="mini" data-acao="saltar-ronda" ${temRonda ? '' : 'disabled'}>Saltar para a ronda seguinte</button>
        <button class="mini" data-acao="ir-final" ${temFinal ? '' : 'disabled'}>Ir para a ronda final</button>
        <button class="mini" data-acao="ir-podio">Acabar já: ir para o pódio</button>
      </div>
      <div class="mapa">
        ${grupo('Antes de começar', sem.filter(s => ['titulo', 'config', 'familias', 'regras'].includes(s.tipo)))}
        ${rondasAtivas().map((pr, k) => grupo(`Ronda ${k + 1} · ${tituloRonda(pr.r)}`, ROTEIRO.filter(s => s.ronda === pr.r), fam(D.rondas[pr.r].familia).cor)).join('')}
        ${grupo('Final', sem.filter(s => ['final', 'duelo', 'podio', 'fim'].includes(s.tipo)))}
        ${grupo('Duelos de reserva', ROTEIRO.filter(s => s.extra))}
      </div>`, 'larga mapa-janela');
  }

  function abrirAjuda() {
    const l = [
      ['→ · Espaço · Enter', 'Avançar'], ['←', 'Recuar'], ['1 2 3 4', `Dar ${D.pontos.tecla} pontos à família 1, 2, 3 ou 4`], ['Shift + 1 2 3 4', `Tirar ${D.pontos.tecla} pontos`],
      ['Z', 'Anular a última pontuação'], ['T', 'Começar ou parar o cronómetro'], ['J', 'Escolher os jogadores de um duelo'], ['R', 'Sortear os jogadores que faltam'], ['M', 'Mapa do jogo: saltar rondas, ir à final ou acabar mais cedo'],
      ['C', 'Classificação'], ['F', 'Ecrã inteiro'], ['N', 'Ligar ou desligar a música'], ['S', 'Ligar ou desligar todo o som'], ['Esc', 'Fechar janelas']
    ];
    janela(`<h1>Teclas do Guardião do Portal</h1><dl class="teclas">${l.map(([k, v]) => `<dt>${k.split(' ').map(x => /^[·+]$/.test(x) ? x : `<kbd>${esc(x)}</kbd>`).join(' ')}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`, 'ajuda');
  }

  function abrirClassificacao() { janela(`<h1>Classificação</h1><div class="classi">${barrasHTML()}</div>`, 'larga'); Som.rufar(0.6); }

  function escolherAvatar(fid) {
    const f = fam(fid), donos = Object.fromEntries(fams().filter(o => o.id !== fid).map(o => [o.avatar, o]));
    janela(`
      <h1>Avatar da ${esc(f.nome)}</h1>
      <div class="galeria">${Av.LISTA.map(a => {
        const dono = donos[a.id];
        return `<button class="galeria-item ${a.id === f.avatar ? 'atual' : ''}" style="--cor:${dono ? dono.cor : f.cor}" data-acao="avatar" data-fam="${fid}" data-avatar="${a.id}" ${dono ? 'disabled' : ''}>
          <span class="av-caixa">${Av.svg(a.id)}</span><b>${esc(a.nome)}</b>${dono ? `<small>Já é da ${esc(curtoFam(dono))}</small>` : ''}
        </button>`;
      }).join('')}</div>`, 'larga');
  }

  function pedirNovoJogo() {
    janela(`
      <h1>Começar um jogo novo?</h1>
      <p class="janela-txt">Os pontos voltam a zero e o jogo recomeça do início. As famílias, os avatares, os jogadores e a ordem do jogo ficam como estão.</p>
      <div class="acoes"><button class="btn" data-acao="novo-jogo-sim">Recomeçar</button><button class="btn sec" data-acao="fechar-janela">Cancelar</button></div>`, 'confirmar');
  }

  /* ================= Choque Virtual ================= */
  const Choque = {
    fase: 'fechado', tempos: {}, t0: 0, tm: [],
    abrir() {
      this.fase = 'pronto'; this.tempos = {};
      janela(`
        <h1 class="louco">Choque Virtual</h1>
        <p class="choque-estado" id="choque-estado">Um dedo de cada família na sua tecla. Quando o ecrã ficar verde, carreguem. O mais lento leva o choque, e quem carregar antes do tempo também.</p>
        <div class="choque-pistas">${fams().map((f, i) => `
          <div class="pista" data-fam="${f.id}" style="--cor:${f.cor}">${av(f)}<b>${esc(curtoFam(f))}</b><kbd>${TECLAS_CHOQUE[i].toUpperCase()}</kbd><output>&nbsp;</output></div>`).join('')}
        </div>
        <div class="acoes"><button class="btn" data-acao="choque-armar">Armar (Espaço)</button></div>`, 'larga choque');
      Som.musica('terror');
    },
    limpaTempos() { this.tm.forEach(t => { clearTimeout(t); clearInterval(t); }); this.tm = []; },
    armar() {
      if (this.fase === 'armado' || this.fase === 'agora' || this.fase === 'fechado') return;
      this.limpaTempos(); this.fase = 'armado'; this.tempos = {};
      const cx = $('.janela-caixa.choque'); if (!cx) return;
      cx.classList.remove('agora', 'fim'); cx.classList.add('armado');
      $$('.pista', cx).forEach(p => { p.classList.remove('vitima', 'salvo'); $('output', p).innerHTML = '&nbsp;'; });
      $('#choque-estado').textContent = 'Esperem pelo verde…';
      Som.batida(0.5);
      this.tm.push(setInterval(() => Som.batida(0.5), 800));
      this.tm.push(setTimeout(() => this.agora(), 2200 + Math.random() * 4200));
    },
    agora() {
      this.limpaTempos(); this.fase = 'agora'; this.t0 = performance.now();
      const cx = $('.janela-caixa.choque'); if (!cx) return;
      cx.classList.remove('armado'); cx.classList.add('agora');
      $('#choque-estado').textContent = 'AGORA!';
      Som.bip();
      this.tm.push(setTimeout(() => this.terminar(), 3000));
    },
    tecla(ev) {
      const k = ev.key.toLowerCase();
      if (k === 'escape') { fecharJanela(); return; }
      if (k === ' ' || k === 'enter') { ev.preventDefault(); this.armar(); return; }
      const i = TECLAS_CHOQUE.indexOf(k);
      if (i < 0 || ev.repeat) return;
      const f = fams()[i];
      if (this.fase === 'armado') this.terminar([f.id], `Falsa partida! A ${f.nome} leva o choque.`);
      else if (this.fase === 'agora' && this.tempos[f.id] === undefined) {
        this.tempos[f.id] = performance.now() - this.t0;
        const p = $(`.pista[data-fam="${f.id}"]`);
        if (p) { p.classList.add('salvo'); $('output', p).textContent = `${Math.round(this.tempos[f.id])} ms`; }
        Som.tic(true);
        if (Object.keys(this.tempos).length === fams().length) this.terminar();
      }
    },
    terminar(forcadas, msg) {
      this.limpaTempos(); this.fase = 'fim';
      const cx = $('.janela-caixa.choque'); if (!cx) return;
      const ids = fams().map(f => f.id);
      let vitimas = forcadas;
      if (!vitimas) {
        const sem = ids.filter(id => this.tempos[id] === undefined);
        vitimas = sem.length ? sem : [ids.reduce((a, b) => this.tempos[a] >= this.tempos[b] ? a : b)];
      }
      cx.classList.remove('armado', 'agora'); cx.classList.add('fim');
      for (const id of vitimas) {
        const p = $(`.pista[data-fam="${id}"]`);
        if (p) { p.classList.remove('salvo'); p.classList.add('vitima'); $('output', p).textContent = 'CHOQUE!'; }
        humor(id, 'triste');
      }
      Som.zap(); clarao('choque'); tremer();
      $('#choque-estado').textContent = msg || (vitimas.length === ids.length ? 'Ninguém carregou. Choque para todos!' : `${vitimas.map(id => fam(id).nome).join(' e ')}: choque! Armem outra vez para a ronda seguinte.`);
    },
    fechar() { this.limpaTempos(); this.fase = 'fechado'; if (atual().tipo === 'duelo') Som.musica(recDuelo(atual()).atribuido ? 'lobby' : 'terror'); }
  };

  /* ================= Acções (botões) ================= */
  function refazerConfig(foco) {
    placarSujo = true; guardar();
    if (atual().tipo === 'config') { mostrar(0, true); if (foco) $(foco)?.focus(); }
  }

  const troca = (l, a, b) => { if (a >= 0 && b >= 0 && a < l.length && b < l.length) [l[a], l[b]] = [l[b], l[a]]; };
  /* O plano mudou: refaz os diapositivos e redesenha a configuração */
  function planoMudou() { construirRoteiro(); guardar(); Som.clique(); mostrar(0, true); }

  const ACOES = {
    avancar, recuar, anular,
    'saltar-intro': () => fimIntro(),
    mapa: abrirMapa, ajuda: abrirAjuda, classificacao: abrirClassificacao,
    'fechar-janela': fecharJanela,
    ir(el) { const i = +el.dataset.idx, s = ROTEIRO[i]; fecharJanela(); if (s.extra && !atual().extra) E.voltar = E.idx; ir(i, 0, i < E.idx ? -1 : 1); },
    'saltar-ronda'() { const i = ROTEIRO.findIndex((s, k) => k > E.idx && s.tipo === 'ronda'); if (i >= 0) { fecharJanela(); ir(i); } },
    'ir-final'() { const i = ROTEIRO.findIndex(s => s.tipo === 'final'); if (i >= 0) { fecharJanela(); ir(i); } },
    'ir-podio'() { fecharJanela(); ir(ROTEIRO.findIndex(s => s.tipo === 'podio')); },
    'ir-config'() { fecharJanela(); if (atual().tipo !== 'config') ir(ROTEIRO.findIndex(s => s.tipo === 'config'), 0, -1); },
    musica() { Som.alternarMusica(); desenharTopo(); },
    som() { Som.alternarMudo(); desenharTopo(); },
    ecra() {
      const d = document, el = d.documentElement;
      try { (d.fullscreenElement ? d.exitFullscreen() : el.requestFullscreen())?.catch?.(() => avisar('Este browser não deixou abrir o ecrã inteiro. Experimenta a tecla F11.')); }
      catch (e) { avisar('Este browser não deixou abrir o ecrã inteiro. Experimenta a tecla F11.'); }
    },
    mais(el) { pontuar({ [el.dataset.fam]: D.pontos.botao }, `+${D.pontos.botao} à ${fam(el.dataset.fam).nome}`); },
    menos(el) { pontuar({ [el.dataset.fam]: -D.pontos.botao }, `−${D.pontos.botao} à ${fam(el.dataset.fam).nome}`); },

    /* configuração */
    'cfg-vista'(el) { cfgVista = el.dataset.vista === 'ordem' ? 'ordem' : 'familias'; Som.clique(); mostrar(0, true); },
    'plano-ronda'(el) { troca(E.plano.rondas, +el.dataset.k, +el.dataset.k + +el.dataset.d); planoMudou(); },
    'plano-ronda-on'(el) { const r = E.plano.rondas[+el.dataset.k]; r.on = r.on === false; planoMudou(); },
    'plano-perg'(el) { troca(E.plano.rondas[+el.dataset.k].perguntas, +el.dataset.j, +el.dataset.j + +el.dataset.d); planoMudou(); },
    'plano-perg-on'(el) { const q = E.plano.rondas[+el.dataset.k].perguntas[+el.dataset.j]; q.on = !q.on; planoMudou(); },
    'plano-anomalia'(el) { const r = E.plano.rondas[+el.dataset.k]; r.anomalia = !r.anomalia; planoMudou(); },
    'plano-duelo'(el) { const l = listaDoGrupo(el.dataset.g); if (l) troca(l, +el.dataset.j, +el.dataset.j + +el.dataset.d); planoMudou(); },
    'plano-duelo-lado'(el) {
      const grupos = gruposPlano(), g = el.dataset.g, j = +el.dataset.j, alvo = grupos[grupos.indexOf(g) + +el.dataset.d];
      if (!alvo) return;
      const de = listaDoGrupo(g), id = de ? de[j] : reserva()[j];
      if (!id) return;
      if (de) de.splice(j, 1);
      if (alvo !== 'x') listaDoGrupo(alvo).push(id);
      planoMudou();
    },
    'plano-repor'() { E.plano = planoNovo(); planoMudou(); avisar('Ordem original reposta.'); },
    'escolher-avatar': el => escolherAvatar(el.dataset.fam),
    avatar(el) {
      E.familias.find(f => f.id === el.dataset.fam).avatar = el.dataset.avatar;
      fecharJanela(); Som.ding(); refazerConfig(); desenharPlacar(); humor(el.dataset.fam, 'feliz');
    },
    'cfg-tirar'(el) { E.familias.find(f => f.id === el.dataset.fam)[el.dataset.grupo].splice(+el.dataset.i, 1); Som.clique(); refazerConfig(); },
    'cfg-repor'() { E.familias = estadoNovo().familias; E.jogou = {}; Som.clique(); refazerConfig(); avisar('Famílias originais repostas.'); },
    'novo-jogo': pedirNovoJogo,
    'novo-jogo-sim'() {
      const { familias, plano } = E; E = estadoNovo(); E.familias = familias; E.plano = plano; construirRoteiro();
      fecharJanela(); Fx.limpar(); placarSujo = true; guardar(); mostrar(-1); avisar('Jogo novo. Boa sorte a todos os universos!');
    },

    /* perguntas */
    opcao(el) {
      const s = atual(), rec = recPergunta(s), i = +el.dataset.i;
      if (rec.atribuido) return;
      const k = rec.certas.indexOf(i);
      if (k >= 0) rec.certas.splice(k, 1); else rec.certas.push(i);
      if (!rec.certas.length) rec.acertaram = [];
      guardar(); Relogio.parar();
      if (k < 0) { Som.certo(); Som.musica('lobby'); clarao('quente'); } else Som.clique();
      mostrar(0, true);
    },
    acertou(el) {
      const rec = recPergunta(atual()), id = el.dataset.fam, k = rec.acertaram.indexOf(id);
      if (k >= 0) rec.acertaram.splice(k, 1); else rec.acertaram.push(id);
      guardar(); Som.clique(); mostrar(0, true);
    },
    atribuir() {
      const s = atual(), rec = recPergunta(s), f = fam(D.rondas[s.ronda].familia);
      if (rec.atribuido || !rec.certas.length) return;
      const mud = {};
      if (rec.acertaram.length) {
        rec.acertaram.forEach(id => { mud[id] = D.pontos.pergunta; });
        rec.resumo = `Acertaram: ${rec.acertaram.map(id => curtoFam(fam(id))).join(', ')}. Mais ${D.pontos.pergunta} pontos para cada.`;
      } else {
        mud[f.id] = D.pontos.ninguemAcertou;
        rec.resumo = `Ninguém acertou. A ${f.nome} fica com ${D.pontos.ninguemAcertou} pontos.`;
        Som.errado();
      }
      rec.atribuido = true;
      pontuar(mud, `pergunta ${s.ordem} sobre a ${f.nome}`, { slide: s.id });
      mostrar(0, true);
    },

    /* cronómetro */
    relogio: () => Relogio.alternar(),
    'relogio-repor': () => Relogio.repor(),

    /* duelos */
    sortear,
    jogadores: abrirJogadores,
    jogador: el => escolherJogador(el.dataset.fam, el.dataset.nome),
    lugar(el) {
      const rec = recDuelo(atual());
      if (rec.atribuido || sorteando) return;
      const id = el.dataset.fam, i = rec.ordem.indexOf(id);
      if (i >= 0) rec.ordem.splice(i, 1); else rec.ordem.push(id);
      guardar(); Som.clique(); mostrar(0, true);
    },
    palpite(el) {
      const rec = recDuelo(atual()), id = el.dataset.fam, n = +el.dataset.n;
      if (rec.atribuido || sorteando) return;
      rec.palpites ??= {};
      if (rec.palpites[id] === n) delete rec.palpites[id]; else rec.palpites[id] = n;
      guardar(); Som.clique(); mostrar(0, true);
    },
    'limpar-ordem'() { if (sorteando) return; const rec = recDuelo(atual()); rec.ordem = []; rec.palpites = {}; guardar(); Som.clique(); mostrar(0, true); },
    dobro() { if (sorteando) return; const s = atual(), rec = recDuelo(s); rec.dobro = !ehDobro(s, rec); guardar(); Som.clique(); mostrar(0, true); },
    'confirmar-duelo': confirmarDuelo,
    choque: () => Choque.abrir(),
    'choque-armar': () => Choque.armar(),

    /* anomalias */
    'abrir-portal': abrirPortal,
    'aplicar-anomalia': aplicarAnomalia,

    fogo() { festa(5); Som.fanfarra(); }
  };

  /* ================= Eventos ================= */
  let somLigado = false;
  function ligarSom() { if (Som.iniciar() && !somLigado) somLigado = true; }

  document.addEventListener('pointerdown', ligarSom, true);
  document.addEventListener('keydown', ligarSom, true);

  document.addEventListener('click', ev => {
    const el = ev.target.closest('[data-acao]');
    if (!el || el.disabled) return;
    const fn = ACOES[el.dataset.acao];
    if (!fn) return;
    fn(el, ev);
    if (el.tagName === 'BUTTON' && document.activeElement === el) el.blur();
  });

  document.addEventListener('input', ev => {
    const el = ev.target;
    if (el.dataset && el.dataset.pontos) {   // pontuação definida à mão, para recomeçar sem perder os pontos
      E.pontos[el.dataset.pontos] = Math.max(0, Math.min(99999, Math.round(+el.value) || 0));
      placarSujo = true; guardar(); return;
    }
    if (!el.dataset || !el.dataset.campo) return;
    E.familias.find(f => f.id === el.dataset.fam)[el.dataset.campo] = el.value;
    placarSujo = true; guardar();
  });

  document.addEventListener('submit', ev => {
    const f = ev.target.closest('form.juntar');
    if (!f) return;
    ev.preventDefault();
    const inp = $('input', f), nome = inp.value.trim().replace(/\s+/g, ' ');
    if (!nome) return;
    const lista = E.familias.find(x => x.id === f.dataset.fam)[f.dataset.grupo];
    if (lista.length >= 8) { avisar('Já são oito. O multiverso não aguenta mais gente nesta lista.'); return; }
    lista.push(nome); Som.ding();
    refazerConfig('#' + inp.id);
  });

  document.addEventListener('keydown', ev => {
    const alvo = ev.target, k = ev.key;
    if (alvo.matches && alvo.matches('input, textarea, select')) { if (k === 'Escape') alvo.blur(); return; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (janelaAberta && janelaAberta.includes('choque')) { Choque.tecla(ev); return; }
    if (k === 'Escape') { if (janelaAberta) fecharJanela(); else if (intro.el) fimIntro(); return; }
    const emBotao = alvo.matches && alvo.matches('button, a');
    if ((k === ' ' || k === 'Enter') && emBotao) return;   // o botão trata de si
    const m = /^Digit([1-4])$/.exec(ev.code);
    if (m && !janelaAberta) {
      const f = fams()[+m[1] - 1], q = D.pontos.tecla * (ev.shiftKey ? -1 : 1);
      if (f && f.id !== familiaFora(atual())) pontuar({ [f.id]: q }, `${q > 0 ? '+' : '−'}${Math.abs(q)} à ${f.nome}`);
      ev.preventDefault(); return;
    }
    const tecla = k.length === 1 ? k.toLowerCase() : k;
    if (janelaAberta) {
      const jog = janelaAberta.includes('jogadores');
      if (jog && tecla === 'r') sortear();
      else if ((tecla === 'm' && janelaAberta.includes('mapa')) || tecla === 'c' || (jog && (tecla === 'j' || tecla === 'Enter'))) fecharJanela();
      return;
    }
    switch (tecla) {
      case 'ArrowRight': case 'PageDown': case ' ': case 'Enter': ev.preventDefault(); avancar(); break;
      case 'ArrowLeft': case 'PageUp': case 'Backspace': ev.preventDefault(); recuar(); break;
      case 'm': abrirMapa(); break;
      case 'c': abrirClassificacao(); break;
      case 'z': anular(); break;
      case 't': Relogio.alternar(); break;
      case 'r': sortear(); break;
      case 'j': abrirJogadores(); break;
      case 'f': ACOES.ecra(); break;
      case 'n': ACOES.musica(); break;
      case 's': ACOES.som(); break;
      case '?': abrirAjuda(); break;
    }
  });

  function ajustar() {
    const k = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    $('#palco').style.setProperty('--escala', k.toFixed(4));
  }
  window.addEventListener('resize', ajustar);

  /* ================= Arranque ================= */
  function arrancar(dados) {
    carregar(dados);
    ajustar();
    mostrar(0);
    try { window.claude?.hot?.snapshot?.(() => E); } catch (e) {}
  }
  if (window.claude?.hot?.ready) window.claude.hot.ready(arrancar);
  else arrancar(window.claude?.hot?.data ?? {});

  /* Para testes e para os curiosos da consola */
  window.Jogo = { get estado() { return E; }, ROTEIRO, ir, avancar, recuar, pontuar, irPara: id => ir(ROTEIRO.findIndex(s => s.id === id)) };
})();
