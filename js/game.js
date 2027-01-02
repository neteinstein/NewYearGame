/*
 * Multiverso da Loucura — motor do jogo.
 * O jogo é uma sequência de diapositivos (ROTEIRO) construída a partir de js/data.js e do plano escolhido na configuração
 * (ordem das rondas, perguntas que entram, duelos de cada ronda).
 * O estado (famílias, pontos, onde vamos) fica guardado no browser, por isso um F5 não estraga a festa.
 */
(() => {
  'use strict';

  const D = window.MULTIVERSO, Som = window.Som, Fundo = window.Fundo, Fx = window.Fx, Av = window.Avatares;
  const V = 3, CHAVE = 'multiverso-da-loucura:v3';
  const CHAVE_ANTIGA = 'multiverso-da-loucura:v2';   // o jogo guardado pela versão anterior: só serve para lá ir buscar as famílias
  const ord = i => `${i + 1}.º`;
  const TECLAS_CHOQUE = ['q', 'c', 'm', 'p', 'z', 't', 'l', 'a', 'u', 'x'];
  const LOBBY = ['titulo', 'config'];   // os diapositivos fora do jogo: ir para lá a meio deixa o jogo em pausa
  const NUM_F = ['zero', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
  const NUM_M = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
  const MIN_EQ = (D.equipas && D.equipas.min) || 2, MAX_EQ = (D.equipas && D.equipas.max) || 10;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const curto = n => String(n).trim().split(/\s+/)[0];
  const curtoFam = f => { const c = f.nome.replace(/^(fam[ií]lia|equipa)\s+/i, ''); return !c || /^\d+$/.test(c) ? f.nome : c; };   // «Família Girassol» fica «Girassol», mas «Equipa 5» fica inteira
  const acaso = a => a[Math.floor(Math.random() * a.length)];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /*
   * Famílias ou equipas: escolhe-se na configuração. Os textos do jogo estão escritos com «família» e são trocados aqui.
   * Os nomes escritos à mão nunca são mexidos: `tx` é para os textos com valores lá dentro e só troca as partes fixas.
   */
  const emEquipas = () => E.desig === 'equipas';
  const tr = s => emEquipas()
    ? String(s ?? '').replace(/família(s?)/gi, (m, pl) => { const x = 'equipa' + (pl ? 's' : ''); return m === m.toUpperCase() ? x.toUpperCase() : m[0] === 'F' ? cap(x) : x; })
    : String(s ?? '');
  const tx = (partes, ...vals) => partes.reduce((a, p, i) => a + tr(p) + (i < vals.length ? vals[i] : ''), '');

  /* ================= Roteiro ================= */
  const ROTEIRO = [];
  let IDX_FIM = 0, DUELOS_PRINCIPAIS = [];

  const baralhar = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const chaveP = q => `${q.r}.${q.n}`;

  /* Em que ronda do js/data.js estão as perguntas de uma família (-1 nas que se juntaram na configuração) */
  const idxRonda = id => D.rondas.findIndex(r => r.familia === id);
  /*
   * De onde vêm as perguntas sobre cada família: da sua ronda no js/data.js ou, nas que se juntaram na configuração,
   * das perguntas genéricas (quatro para cada uma). `r` é a chave que fica guardada no plano.
   */
  function fontes(lista) {
    const G = D.perguntas_genericas || [], n = Math.min(4, G.length);
    return (lista || E.familias).map(e => {
      const i = idxRonda(e.id);
      if (i >= 0) return { r: i, fid: e.id, perguntas: D.rondas[i].perguntas };
      return { r: e.id, fid: e.id, perguntas: Array.from({ length: n }, (_, k) => G[((e.gen || 0) * n + k) % G.length]) };
    });
  }
  const fonte = (r, lista) => fontes(lista).find(x => x.r === r) || null;

  /*
   * Espalha as perguntas pelas rondas, para não saírem todas seguidas sobre a mesma família:
   * as perguntas de cada família vão uma para cada ronda e, dentro da ronda, saem por ordem aleatória,
   * sem duas seguidas sobre a mesma família (sempre que dá). `fora` são as que estavam desligadas.
   */
  function espalharPerguntas(rondas, fora = new Set(), lista) {
    const n = rondas.length;
    rondas.forEach(pr => { pr.perguntas = []; });
    if (!n) return;
    baralhar(fontes(lista)).forEach(f => {
      const salto = Math.floor(Math.random() * n);
      baralhar(f.perguntas.map((_, q) => q)).forEach((q, k) => rondas[(salto + k) % n].perguntas.push({ r: f.r, n: q, on: !fora.has(`${f.r}.${q}`) }));
    });
    rondas.forEach(pr => {
      for (let t = 0; t < 40; t++) { baralhar(pr.perguntas); if (!pr.perguntas.some((q, k) => k && q.r === pr.perguntas[k - 1].r)) break; }
    });
  }

  /* O plano por omissão: rondas e duelos pela ordem do js/data.js, perguntas baralhadas entre as famílias */
  function planoNovo(lista) {
    const rondas = D.rondas.map((r, i) => ({ r: i, on: true, anomalia: true, perguntas: [], duelos: [...r.duelos] }));
    espalharPerguntas(rondas, undefined, lista);
    return { v: 2, rondas, finais: [...(D.duelos_finais || (D.duelo_final ? [D.duelo_final] : []))] };
  }
  /* Aproveita o que der de um plano guardado e completa o resto (se entrou ou saiu uma família, ou se o js/data.js mudou entretanto) */
  function arranjarPlano(p, lista) {
    const base = planoNovo(lista), F = fontes(lista), src = r => F.find(x => x.r === r);
    if (!p || !Array.isArray(p.rondas)) return base;
    const usados = new Set(), duelos = l => (Array.isArray(l) ? l : []).filter(d => D.duelos[d] && !usados.has(d) && usados.add(d));
    const antigo = p.v !== 2;   // plano de quando as perguntas de cada família saíam todas seguidas: fica tudo, menos essa ordem
    const rondas = [], vistas = new Set(), fora = new Set();
    for (const pr of p.rondas) {
      if (!pr || !D.rondas[pr.r] || rondas.some(x => x.r === pr.r)) continue;
      const perguntas = [];
      for (const q0 of Array.isArray(pr.perguntas) ? pr.perguntas : []) {
        const q = antigo ? { ...q0, r: pr.r } : q0;
        if (!q || !src(q.r) || !(q.n >= 0 && q.n < src(q.r).perguntas.length) || vistas.has(chaveP(q))) continue;
        vistas.add(chaveP(q));
        if (q.on === false) fora.add(chaveP(q));
        perguntas.push({ r: q.r, n: q.n, on: q.on !== false });
      }
      rondas.push({ r: pr.r, on: pr.on !== false, anomalia: pr.anomalia !== false, perguntas, duelos: duelos(pr.duelos) });
    }
    for (const b of base.rondas) if (!rondas.some(x => x.r === b.r)) rondas.push({ ...b, perguntas: [], duelos: duelos(b.duelos) });
    if (antigo) espalharPerguntas(rondas, fora, lista);
    else F.forEach(f => f.perguntas.forEach((_, n) => {   // perguntas que faltam (família nova, ou perguntas novas no js/data.js): vão para a ronda que tiver menos
      if (vistas.has(`${f.r}.${n}`)) return;
      const l = rondas.reduce((a, b) => (b.perguntas.length < a.perguntas.length ? b : a)).perguntas;
      l.splice(Math.floor(Math.random() * (l.length + 1)), 0, { r: f.r, n, on: true });
    }));
    return { v: 2, rondas, finais: duelos(p.finais) };
  }
  const rondasAtivas = () => E.plano.rondas.filter(pr => pr.on !== false);
  /* Os duelos que não estão em nenhuma ronda nem na final ficam de reserva, no catálogo */
  function reserva() {
    const usados = new Set([...E.plano.rondas.flatMap(r => r.duelos), ...E.plano.finais]);
    return Object.keys(D.duelos).filter(d => !usados.has(d));
  }

  /* Constrói os diapositivos pela ordem do plano. Os ids não dependem da ordem, para os resultados já dados não se perderem. */
  function construirRoteiro() {
    const aqui = E.onde || (ROTEIRO[E.idx] && ROTEIRO[E.idx].id);
    ROTEIRO.length = 0;
    const p = s => ROTEIRO.push(s);
    p({ id: 'config', tipo: 'config' });   // os bastidores vêm primeiro: o ecrã inicial abre logo o espectáculo
    p({ id: 'titulo', tipo: 'titulo' });
    p({ id: 'familias', tipo: 'familias', passos: E.familias.length - 1 });
    p({ id: 'regras', tipo: 'regras' });
    const ativas = rondasAtivas();
    ativas.forEach((pr, k) => {
      const i = pr.r, num = k + 1, qs = pr.perguntas.filter(q => q.on && comGente(q.r));   // sem jogadores não há respostas: a pergunta não sai
      p({ id: `r${i}`, tipo: 'ronda', ronda: i, num, total: ativas.length, perguntas: qs.length, anomalia: pr.anomalia, duelos: pr.duelos.length });
      // `ronda` é a ronda em que a pergunta se joga; `fr` é a ronda (a família) de onde ela vem
      qs.forEach((q, j) => p({ id: `r${q.r}p${q.n}`, tipo: 'pergunta', ronda: i, fr: q.r, num, n: q.n, ordem: j + 1, de: qs.length }));
      if (pr.anomalia) p({ id: `r${i}a`, tipo: 'anomalia', ronda: i, num });
      pr.duelos.forEach(d => p({ id: `d-${d}`, tipo: 'duelo', ronda: i, num, duelo: d }));
      p({ id: `r${i}c`, tipo: 'classificacao', ronda: i, num });
    });
    const fin = E.plano.finais;
    if (fin.length) {
      p({ id: 'final', tipo: 'final' });
      fin.forEach((d, i) => p({ id: `d-${d}`, tipo: 'duelo', duelo: d, final: true, dobro: i === fin.length - 1 }));
    }
    p({ id: 'podio', tipo: 'podio', passos: passosPodio() });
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
  let placarSujo = true, janelaAberta = null, sorteando = false, anomaliaNova = null, retomando = false;
  let cfgVista = 'familias';   // separador aberto na configuração: 'familias', 'ordem' ou 'material'
  const limpezas = [];   // coisas a desligar quando se muda de diapositivo

  /* As famílias de exemplo do js/data.js, com os nomes inventados e a gente toda */
  const familiasDeOrigem = () => D.familias.map(f => ({ id: f.id, nome: f.nome, tema: f.tema, avatar: f.avatar, adultos: [...f.adultos], criancas: [...f.criancas] }));
  /* Uma família de um universo ainda por preencher: sem nome (o jogo mostra o de exemplo) e sem ninguém */
  const familiaVazia = f => ({ id: f.id, nome: '', tema: f.tema, avatar: f.avatar, adultos: [], criancas: [] });
  const familiasPorPreencher = () => D.familias.map(familiaVazia);
  const temGente = f => f.adultos.length + f.criancas.length > 0;
  function estadoNovo(familias = familiasPorPreencher(), desig = 'familias', pronto = false) {
    return {
      v: V,
      familias, desig,   // desig: como se chamam os grupos no jogo, 'familias' ou 'equipas'
      festejo: { tipo: 'ano', ano: null, texto: '' },   // motivo do festejo: passagem de ano (ano null = automático, pela data) ou { tipo:'outro', texto }
      pronto,            // a primeira configuração já foi feita? Enquanto não for, o jogo abre na configuração a perguntar quem joga
      idx: 0, passo: 0, onde: pronto ? 'titulo' : 'config', plano: planoNovo(familias),
      pontos: Object.fromEntries(familias.map(f => [f.id, 0])),
      historico: [], perguntas: {}, duelos: {}, anomalias: {}, dobro: false, jogou: {}, voltar: null,
      pausa: null,       // onde o jogo ficou quando se voltou ao ecrã inicial ou à configuração: { id, idx, passo, voltar }
      material: {}   // o material que já está pronto (os vistos da configuração)
    };
  }
  function guardar() { try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch (e) { /* sem armazenamento: o jogo continua */ } }

  /* A cor das famílias que se juntam na configuração: a primeira da paleta que ainda ninguém usa */
  function corLivre(lista) {
    const C = (D.equipas && D.equipas.cores) || ['#ff8a1f'];
    const usadas = lista.map(f => String((D.familias.find(b => b.id === f.id) || f).cor || '').toLowerCase());
    return C.find(c => !usadas.includes(c.toLowerCase())) || C[lista.length % C.length];
  }
  /* As famílias guardadas: de MIN_EQ a MAX_EQ, sem repetidas. As que não são do js/data.js ficam com cor e com perguntas genéricas. */
  function arranjarFamilias(l) {
    if (!Array.isArray(l)) return null;
    const res = [];
    for (const f of l) {
      if (!f || typeof f.id !== 'string' || !/^[a-z0-9_-]{1,24}$/i.test(f.id) || res.some(x => x.id === f.id) || res.length >= MAX_EQ) continue;
      res.push({ ...f, adultos: Array.isArray(f.adultos) ? f.adultos.map(String) : [], criancas: Array.isArray(f.criancas) ? f.criancas.map(String) : [] });
    }
    if (res.length < MIN_EQ) return null;
    for (const f of res) {
      if (D.familias.some(b => b.id === f.id)) continue;
      if (!/^#[0-9a-f]{6}$/i.test(f.cor || '')) f.cor = corLivre(res);
      if (!(f.gen >= 0)) f.gen = 0;
    }
    return res;
  }

  function carregar(dados) {
    let s = dados && dados.v === V ? dados : null;
    if (!s) try { s = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { s = null; }
    E = estadoNovo();
    if (s && s.v === V) {
      Object.assign(E, s);
      E.familias = arranjarFamilias(E.familias) || familiasPorPreencher();
      E.desig = E.desig === 'equipas' ? 'equipas' : 'familias';
      E.festejo = arranjarFestejo(E.festejo);
      E.pronto = !!E.pronto;
      if (!E.pontos || typeof E.pontos !== 'object') E.pontos = {};
      for (const f of E.familias) if (typeof E.pontos[f.id] !== 'number') E.pontos[f.id] = 0;
      const p = E.pausa;
      E.pausa = p && typeof p.id === 'string' ? { id: p.id, idx: +p.idx || 0, passo: +p.passo || 0, voltar: typeof p.voltar === 'string' ? p.voltar : null } : null;
    }
    E.plano = arranjarPlano(E.plano);
    construirRoteiro();
    if (E.pausa && !LOBBY.includes(ROTEIRO[E.idx].tipo)) E.pausa = null;
  }

  const atual = () => ROTEIRO[E.idx];
  /* Uma família em jogo: o que está no js/data.js (cor, universo) com o que foi mudado na configuração. null se não joga. */
  function fam(id) {
    const k = E.familias.findIndex(f => f.id === id), e = E.familias[k];
    if (!e) return null;
    const b = D.familias.find(f => f.id === id) || { id, nome: `${tr('Família')} ${k + 1}`, tema: '', universo: 'multi', cor: e.cor || '#ff8a1f', avatar: Av.LISTA[0].id, adultos: [], criancas: [] };
    return { ...b, ...e, cor: b.cor, universo: b.universo, nome: (e.nome || '').trim() || tr(b.nome), tema: (e.tema || '').trim() || b.tema, adultos: e.adultos || b.adultos, criancas: e.criancas || b.criancas, avatar: e.avatar || b.avatar };
  }
  const fams = () => E.familias.map(f => fam(f.id));
  const famDe = r => fam(fonte(r).fid);              // a família de uma pergunta (r é a chave do plano)
  const pergDe = (r, n) => fonte(r).perguntas[n];
  const comGente = r => { const f = fonte(r) && famDe(r); return !!f && f.adultos.length + f.criancas.length > 0; };
  /* Quem dá a cara por uma ronda: a família desse universo ou, se ela não joga, só o universo (cor, cenário e mascote) */
  function donoRonda(i) {
    const b = D.familias.find(x => x.id === D.rondas[i].familia) || D.familias[0];
    return fam(b.id) || { ...b, ausente: true };
  }

  /* Quanto vale cada lugar num duelo: 1.º, 2.º e 3.º pontuam; com três famílias só os dois primeiros, com duas só quem ganha */
  function pontosDuelo() {
    const n = E.familias.length, P = D.pontos.duelo;
    return n >= 4 ? P : n === 3 ? [P[0], P[0] / 2, 0] : [P[0], 0];
  }
  function frasePontosDuelo() {
    const n = E.familias.length, P = pontosDuelo();
    return n >= 4 ? `O 1.º lugar vale ${P[0]} pontos, o 2.º vale ${P[1]} e o 3.º vale ${P[2]}.` : n === 3 ? `O 1.º lugar vale ${P[0]} pontos e o 2.º vale ${P[1]}.` : `Quem ganha leva ${P[0]} pontos.`;
  }
  /* Nos duelos de palpites (Pokerface), cada família dá um palpite por cada uma das outras; acertar em todos vale `pontosMax` */
  const maxPalpites = () => Math.max(1, E.familias.length - 1);
  const valePalpites = (d, n) => Math.round((d.pontosMax || 300) * Math.min(n, maxPalpites()) / maxPalpites() / 10) * 10;
  /* O pódio revela-se de baixo para cima: do 4.º para baixo de uma vez, depois o 3.º, o 2.º e o 1.º */
  const passosPodio = () => Math.min(E.familias.length, 4);
  const nomeUniversos = () => `Os ${NUM_M[E.familias.length] || E.familias.length} universos`;
  const av = (f, cls = '') => `<span class="av-caixa ${cls}" data-fam="${f.id}" style="--cor:${f.cor}">${Av.svg(f.avatar)}</span>`;

  function ranking() {
    const l = fams().map((f, i) => ({ f, pts: E.pontos[f.id] || 0, i })).sort((a, b) => b.pts - a.pts || a.i - b.i);
    l.forEach((x, k) => { x.lugar = k > 0 && l[k - 1].pts === x.pts ? l[k - 1].lugar : k; });
    return l;
  }
  function liderUnico() { const l = ranking(); return l[0].pts > 0 && l[0].pts !== l[1].pts ? l[0].f.id : null; }
  const temProgresso = () => E.historico.length > 0 || Object.values(E.pontos).some(p => p > 0) || E.idx > 1;

  function anos() { const d = new Date(), y = d.getFullYear(); return d.getMonth() <= 5 ? [y - 1, y] : [y, y + 1]; }
  /* Normaliza o motivo do festejo guardado. Mantém o separador escolhido (ano/outro); os textos e anos são limpos. */
  function arranjarFestejo(x) {
    x = x || {};
    const texto = String(x.texto ?? '').trim().slice(0, 40);
    let ano = Math.round(+x.ano);
    if (!(ano >= 2000 && ano <= 2100)) ano = null;
    return { tipo: x.tipo === 'outro' ? 'outro' : 'ano', ano, texto };
  }
  const festejoAtual = () => arranjarFestejo(E.festejo);
  /* Os anos a mostrar: a passagem fixada (ano-1 → ano) ou, por omissão, os dois anos calculados pela data */
  function anosFestejo() { const f = festejoAtual(); return f.tipo === 'ano' && f.ano ? [f.ano - 1, f.ano] : anos(); }
  /* O motivo livre a mostrar, ou null quando é passagem de ano (inclui «outro» ainda sem texto) */
  function motivoLivre() { const f = festejoAtual(); return f.tipo === 'outro' && f.texto ? f.texto : null; }
  function tituloRonda(i) {
    const r = D.rondas[i], f = donoRonda(i), orig = (D.familias.find(x => x.id === f.id) || f).tema;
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
            <kbd title="Tecla ${(i + 1) % 10}: +${D.pontos.tecla}. Com Shift: −${D.pontos.tecla}">${(i + 1) % 10}</kbd>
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
    return fonte(s.fr).fid;
  }
  /* O placar adapta-se ao número de famílias: até 4 cartões grandes, 5 ou 6 mais estreitos, e de 7 a 10 em duas linhas */
  function ajustarPlacar() {
    const fora = familiaFora(atual()), p = $('#placar'), n = E.familias.length, vis = n - (fora ? 1 : 0);
    $$('#placar .cartao').forEach(c => { c.hidden = c.dataset.fam === fora; });
    const cols = n >= 7 ? Math.ceil(vis / 2) : vis;
    p.className = n >= 7 ? 'duplo' : n >= 5 ? 'medio' : '';
    p.style.setProperty('--cols', cols);
    p.style.paddingInline = n <= 4 && cols < 4 ? `${Math.round((1920 - cols * 495 - (cols - 1) * 18) / 2)}px` : '';
  }

  function atualizarPlacar(mud, semFesta) {
    ajustarPlacar();
    const rk = ranking(), max = rk[0].pts;
    for (const { f, pts, lugar } of rk) {
      const el = $(`#placar .cartao[data-fam="${f.id}"]`);
      if (!el) continue;
      el.classList.toggle('lider', pts > 0 && pts === max);
      $('.cartao-lugar', el).textContent = max > 0 ? ord(lugar) : '';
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
    // a resposta certa também pode ser ninguém, por isso há sempre essa saída
    if (tipo === 'adultos' && A.length >= 2) return A.length === 2 ? [...A, 'Os dois', 'Nenhum dos dois'] : [...A, 'Todos', 'Nenhum'];
    if (tipo === 'filhos' && C.length >= 2) return C.length === 2 ? [...C, 'Os dois', 'Nenhum dos dois'] : C.length === 3 ? [...C, 'Dois deles', 'Os três', 'Nenhum'] : [...C, 'Vários', 'Nenhum'];
    return [...nomesCurtos([...f.adultos, ...f.criancas]), 'Ninguém'];
  }
  function textoPergunta(f, q) {
    const A = f.adultos.map(curto);
    let t = tr(q.texto).replace('{A1}', A[0] || 'pai').replace('{A2}', A[1] || 'mãe').replace('{familia}', f.nome);
    if (q.opcoes === 'adultos' && A.length === 2) t += `: ${A[0]} ou ${A[1]}`;
    return t + '?';
  }
  const recPergunta = s => (E.perguntas[s.id] ??= { certas: [], acertaram: [], atribuido: false, resumo: '' });

  /* ================= Duelos: sorteio e resultado ================= */
  const recDuelo = s => (E.duelos[s.id] ??= { ordem: [], jogadores: {}, atribuido: false, dobro: null, dobroFinal: false });
  const ehDobro = (s, rec) => rec.atribuido ? rec.dobroFinal : (s.dobro || (rec.dobro ?? E.dobro));
  const vezes = (fid, nome) => (E.jogou[fid] && E.jogou[fid][nome]) || 0;
  /*
   * O twist de um duelo (Desafio de Poseidon): a família que aceitar manda também uma criança a jogo e, se ganhar,
   * os pontos dela valem mais. rec.twist guarda a criança de cada família que aceitou.
   */
  const criancaTwist = (d, rec, fid) => (d.twist && rec.twist && rec.twist[fid]) || '';
  const vezesTwist = (d, rec, fid, pos) => (pos === 0 && criancaTwist(d, rec, fid) ? d.twist.vezes || 1 : 1);
  const twistHTML = d => d.twist ? `<p class="twist"><b>Twist ×${d.twist.vezes}</b>${esc(tr(d.twist.texto))}</p>` : '';
  function definirTwist(rec, fid, nome) {
    const t = (rec.twist ??= {}), antes = t[fid];
    if (antes && E.jogou[fid] && E.jogou[fid][antes]) E.jogou[fid][antes]--;
    if (nome) { t[fid] = nome; (E.jogou[fid] ??= {})[nome] = vezes(fid, nome) + 1; }
    else delete t[fid];
  }

  /* Em cada duelo, cada família tem um jogador. Quem pode ser depende do duelo (os «só adultos» não deixam escolher crianças). */
  const ICO_TROCA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4.2M4 13a8 8 0 0 0 14.3 4.2M5 3v4h4M19 21v-4h-4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const QUEM = { adulto: 'Só adultos · 1 por família', crianca: '1 criança por família', qualquer: '1 jogador por família' };
  const QUEM_PODE = { adulto: 'Só adultos.', crianca: 'Joga uma criança de cada família.', qualquer: 'Podem jogar adultos e crianças.' };
  const quem = d => tr(d.quem || QUEM[d.jogadores] || '');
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
  function escolhaJusta(f, tipo, menos) {
    let lista = elegiveis(f, tipo);
    if (menos && lista.length > 1) lista = lista.filter(n => n !== menos);   // ao trocar um jogador, sai outra pessoa
    if (!lista.length) return null;
    const min = Math.min(...lista.map(n => vezes(f.id, n)));
    return acaso(lista.filter(n => vezes(f.id, n) === min));
  }

  /*
   * Sorteia quem ainda não tem jogador; se todas as famílias já têm, sorteia tudo de novo.
   * Com `soFam`, sorteia só nessa família e sai outra pessoa (para quando quem saiu não pode jogar).
   */
  function sortear(soFam) {
    const s = atual();
    if (s.tipo !== 'duelo' || sorteando || intro.el) return;
    const d = D.duelos[s.duelo], rec = recDuelo(s);
    if (rec.atribuido) return;
    let fs;
    if (soFam) {
      fs = fams().filter(f => f.id === soFam);
      if (fs.length && rec.jogadores[soFam] && elegiveis(fs[0], d.jogadores).length < 2) { avisar(`Na ${fs[0].nome} não há mais ninguém para este duelo.`); return; }
    } else {
      fs = fams().filter(f => !rec.jogadores[f.id]);
      if (!fs.length) fs = fams();
    }
    if (janelaAberta) fecharJanela();
    fs = fs.filter(f => elegiveis(f, d.jogadores).length);
    if (!fs.length) { avisar(tr('Não há ninguém para sortear. Vê as famílias em «Configurar».')); return; }
    const res = {}, parados = {};
    fs.forEach(f => { const antes = rec.jogadores[f.id]; definirJogador(rec, f.id, null); res[f.id] = escolhaJusta(f, d.jogadores, soFam ? antes : null); });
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
    }, 900 + i * (fs.length > 5 ? 300 : 550)));
  }

  /* A janela onde cada família escolhe o seu jogador */
  function jogadoresHTML(s) {
    const d = D.duelos[s.duelo], rec = recDuelo(s), falta = fams().filter(f => !rec.jogadores[f.id]).length;
    return `
      <h1>Quem vai a jogo?</h1>
      <p class="janela-txt"><span aria-hidden="true">${d.icone}</span> <b>${esc(d.nome)}</b> · ${tr(QUEM_PODE[d.jogadores] || '')} ${tr('Cada família escolhe um jogador.')} Pode repetir, mas primeiro joga quem ainda não jogou (os nomes mais apagados já jogaram).</p>
      ${d.twist ? `<p class="dica twist-dica"><b>Twist ×${d.twist.vezes}</b> ${tr('A família que aceitar escolhe também uma criança: se ganhar, os pontos valem')} ${d.twist.vezes} vezes mais. Carregar outra vez no nome tira-a do jogo.</p>` : ''}
      <div class="escolha ${fams().length > 4 ? 'muitas' : ''}" style="--cols:${Math.min(5, Math.max(2, fams().length))}">${fams().map(f => {
        const lista = elegiveis(f, d.jogadores), sel = rec.jogadores[f.id], tw = criancaTwist(d, rec, f.id);
        const outras = n => vezes(f.id, n) - (sel === n || tw === n ? 1 : 0);   // sem contar com este duelo
        const twist = !d.twist || !(lista.length || f.criancas.length) ? '' : `
            <p class="escolha-twist">Twist ×${d.twist.vezes}: e uma criança?</p>
            ${f.criancas.length ? `<div class="twist-lista">${f.criancas.map(n => `
              <button class="escolha-jog twist ${tw === n ? 'on' : ''}" data-acao="jogador-twist" data-fam="${f.id}" data-nome="${esc(n)}" aria-pressed="${tw === n}">
                <b>${esc(n)}</b>${outras(n) ? `<small>já jogou ${outras(n)}×</small>` : ''}
              </button>`).join('')}</div>` : `<p class="dica">${tr('Sem crianças nesta família.')}</p>`}`;
        const min = lista.length ? Math.min(...lista.map(outras)) : 0;
        return `
          <section class="escolha-fam" style="--cor:${f.cor}">
            <header>${av(f)}<b>${esc(curtoFam(f))}</b>${lista.length > 1 || (lista.length && !sel) ? `<button class="mini" data-acao="sortear-um" data-fam="${f.id}" title="${sel ? `Sortear outra pessoa da ${esc(f.nome)}, sem mexer nas outras` : `Sortear só na ${esc(f.nome)}`}">${ICO_TROCA}${sel ? 'Outro' : 'Sortear'}</button>` : ''}</header>
            ${lista.length ? lista.map(n => `
              <button class="escolha-jog ${sel === n ? 'on' : ''} ${outras(n) > min ? 'ja' : ''}" data-acao="jogador" data-fam="${f.id}" data-nome="${esc(n)}" aria-pressed="${sel === n}">
                <b>${esc(n)}</b>${outras(n) ? `<small>já jogou ${outras(n)}×</small>` : ''}
              </button>`).join('') : `<p class="dica">${tr(d.jogadores === 'adulto' ? 'Sem adultos nesta família.' : 'Sem jogadores nesta família.')} Junta-os em «Configurar».</p>`}${twist}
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

  function escolherTwist(fid, nome) {
    const s = atual(), rec = recDuelo(s), d = D.duelos[s.duelo];
    if (s.tipo !== 'duelo' || rec.atribuido || !d.twist) return;
    const tirar = criancaTwist(d, rec, fid) === nome;
    definirTwist(rec, fid, tirar ? null : nome);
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
      const max = Math.max(0, ...Object.values(pal));
      fams().forEach(f => { if (pal[f.id]) mud[f.id] = valePalpites(d, pal[f.id]) * (dob ? 2 : 1); });
      melhores = fams().filter(f => max > 0 && pal[f.id] === max);
    } else {
      const P = pontosDuelo();
      rec.ordem.forEach((id, i) => { mud[id] = (P[i] || 0) * (dob ? 2 : 1) * vezesTwist(d, rec, id, i); });
      melhores = [fam(rec.ordem[0])];
    }
    const dobroAntes = E.dobro;
    rec.dobroFinal = dob; rec.atribuido = true;
    if (!s.dobro) E.dobro = false;
    Relogio.parar();
    Som.musica('lobby');
    pontuar(mud, `duelo «${d.nome}»`, { slide: s.id, dobroAntes });
    if (melhores.length) { Som.aplausos(); Fx.confetes(170, [...melhores.map(f => f.cor), '#ffffff', '#ffc94a']); } else Som.errado();
    avisar(!melhores.length ? 'Ninguém acertou. Pokerface perfeita!' : melhores.length === 1 ? (!porPalpites && vezesTwist(d, rec, melhores[0].id, 0) > 1 ? `${melhores[0].nome} ganha o duelo e o twist: vale ${d.twist.vezes} vezes mais!` : `${melhores[0].nome} ganha o duelo!`) : `Empate: ${melhores.map(curtoFam).join(', ')}!`);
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
      return { mud, texto: `${prim.f.nome} paga ${q} pontos ${tr(rk.length === 2 ? 'à outra família' : 'a cada uma das outras famílias')}.` };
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

  const calado = () => atual().tipo === 'duelo' && !!D.duelos[atual().duelo].silencio;   // estátuas, cadeiras, batata quente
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
    pausar() { this.parar(); if (atual().tipo === 'duelo') Som.musica(calado() ? null : 'terror', calado() ? 0.08 : 0.5); this.desenhar(); },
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
      if (b) b.textContent = this.int ? (calado() ? 'Parar a música' : 'Pausa') : this.resto <= 0 ? 'Outra vez' : calado() ? 'Música!' : this.resto < this.total ? 'Continuar' : 'Começar';
    }
  };

  /* ================= Diapositivos ================= */
  const cab = (titulo, sub = '') => `<header class="cab"><h1>${titulo}</h1>${sub ? `<p>${sub}</p>` : ''}</header>`;

  /* Configuração, separador «Famílias e pontos» */
  function familiasCfgHTML() {
    return `
      <div class="config-grelha ${E.familias.length > 4 ? 'rola' : ''}">${fams().map(f => `
        <section class="config-fam painel" style="--cor:${f.cor}">
          <div class="config-topo">
            <div class="config-lado">
              <button class="config-avatar" data-acao="escolher-avatar" data-fam="${f.id}">${av(f)}<span>Trocar avatar</span></button>
              ${E.familias.length > MIN_EQ ? `<button class="mini config-tirar" data-acao="cfg-fam-tirar" data-fam="${f.id}" title="${tr('Tirar esta família do jogo')}">Tirar do jogo</button>` : ''}
            </div>
            <div class="config-campos">
              <label for="cfg-nome-${f.id}">${tr('Família')}</label>
              <input id="cfg-nome-${f.id}" data-campo="nome" data-fam="${f.id}" value="${esc(E.familias.find(x => x.id === f.id).nome || '')}" placeholder="${esc(f.nome)}" maxlength="26" autocomplete="off">
              <label for="cfg-tema-${f.id}">Tema</label>
              <input id="cfg-tema-${f.id}" data-campo="tema" data-fam="${f.id}" value="${esc(f.tema)}" maxlength="26" autocomplete="off" placeholder="À escolha">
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

  /* Configuração, separador «Material»: o que é preciso para os duelos que estão no jogo, pela ordem em que se jogam */
  function listaMaterial() {
    const lista = [
      ...rondasAtivas().flatMap((pr, k) => pr.duelos.map(id => ({ id, onde: `Ronda ${k + 1} · ${tituloRonda(pr.r)}`, cor: donoRonda(pr.r).cor }))),
      ...E.plano.finais.map(id => ({ id, onde: 'Ronda final', cor: '#ff5d6c' }))
    ].map(x => ({ ...x, chave: x.id, icone: D.duelos[x.id].icone, nome: D.duelos[x.id].nome, material: D.duelos[x.id].material || [] }));
    // as anomalias que saem de certeza também podem pedir material
    if (rondasAtivas().some(pr => pr.anomalia)) D.anomalias.forEach((a, i) => { if (a.sempre && a.material) lista.push({ chave: `a${i}`, onde: 'Anomalia', cor: '#ff8a1f', icone: '🌀', nome: a.titulo, material: a.material }); });
    return lista;
  }
  function materialHTML(lista) {
    const reserva = ROTEIRO.filter(s => s.extra).length;
    return `
      <div class="mat-vista">
        <div class="mat ${lista.length > 12 ? 'muitos' : ''}">${lista.map(x => `
          <section class="mat-cartao painel" style="--cor:${x.cor}">
            <${x.id ? `button class="mat-cab" data-acao="ver-duelo" data-d="${x.id}" title="Ver como se joga"` : 'div class="mat-cab"'}>
              <span class="mat-ico" aria-hidden="true">${x.icone}</span><span><small>${esc(x.onde)}</small><b>${esc(x.nome)}</b></span>
            </${x.id ? 'button' : 'div'}>
            <ul>${x.material.map((m, i) => `<li><button class="mat-item" data-acao="mat" data-k="${x.chave}:${i}" aria-pressed="${!!E.material[`${x.chave}:${i}`]}"><span class="mat-visto" aria-hidden="true"></span><span>${esc(tr(m))}</span></button></li>`).join('') || '<li class="mat-nada">Não é preciso nada</li>'}</ul>
          </section>`).join('') || '<p class="plano-vazio">Não há duelos no jogo.</p>'}
        </div>
        ${reserva ? `<p class="mat-reserva"><b>No catálogo</b> há mais ${reserva} ${reserva === 1 ? 'duelo' : 'duelos'} de reserva. O material de cada um está na sua ficha. <button class="mini" data-acao="catalogo" data-modo="ver">Abrir o catálogo</button></p>` : ''}
      </div>`;
  }

  /* A ficha de um duelo: como se joga, quem joga, material e pontos. Abre-se na configuração, ao carregar no nome do duelo. */
  function abrirDuelo(id, doCatalogo) {
    const d = D.duelos[id];
    if (!d) return;
    const P = pontosDuelo().filter(Boolean);
    const pontos = d.pontuacao === 'palpites'
      ? `até ${d.pontosMax || 300} pontos pelos palpites certos`
      : P.length > 1 ? `${P.join(', ')} pontos pela ordem de chegada` : `${P[0]} pontos para quem ganhar`;
    const c = doCatalogo ? cat : null;
    janela(`
      <h1><span aria-hidden="true">${d.icone}</span> ${esc(d.nome)}</h1>
      <p class="info-sobre">${esc(quem(d))} · ${d.tempo ? `${d.tempo} segundos no cronómetro` : 'Sem cronómetro'} · ${pontos}</p>
      <div class="duelo-corpo">
        <div class="duelo-regras"><h2>Como se joga</h2><ol>${d.regras.map(x => `<li>${esc(tr(x))}</li>`).join('')}</ol>${twistHTML(d)}</div>
        <div class="duelo-material">
          <h2>Material</h2><ul>${(d.material || []).map(x => `<li>${esc(tr(x))}</li>`).join('')}</ul>
          ${d.nota ? `<p class="nota">${esc(tr(d.nota))}</p>` : ''}
          ${d.base ? `<p class="base">Jogo original: <a href="https://neteinstein.github.io/MultiversoDaLoucura/" target="_blank" rel="noopener">${esc(d.base.nome)}</a></p>` : ''}
        </div>
      </div>
      ${c ? `<div class="acoes">
        ${c.modo === 'juntar' ? `<button class="btn" data-acao="plano-duelo-juntar" data-g="${c.g}" data-d="${id}">Juntar ${esc(nomeGrupo(c.g))}</button>` : ''}
        ${c.modo === 'jogar' ? `<button class="btn" data-acao="ir" data-idx="${ROTEIRO.findIndex(s => s.id === `d-${id}`)}">Jogar agora</button>` : ''}
        <button class="btn sec" data-acao="catalogo-voltar">Voltar ao catálogo</button>
      </div>` : ''}`, 'larga duelo-info');
  }

  /*
   * O catálogo: os duelos que não estão em nenhuma ronda nem na final. Abre-se em três sítios:
   * na «Ordem do jogo», para juntar um duelo a uma coluna ('juntar'); no «Material», só para espreitar ('ver');
   * e no Mapa, para ir jogar um deles a meio do jogo ('jogar').
   */
  let cat = null;
  const QUEM_CAT = { adulto: 'só adultos', crianca: 'só crianças', qualquer: 'todas as idades' };
  const nomeGrupo = g => g === 'f' ? 'à ronda final' : `ao ${tituloRonda(E.plano.rondas[+g].r)}`;
  function abrirCatalogo(modo = 'ver', g) {
    if (modo === 'juntar' && !(g === 'f' || E.plano.rondas[+g])) return;
    cat = { modo, g };
    const ids = modo === 'juntar' ? reserva() : ROTEIRO.filter(s => s.extra).map(s => s.duelo);
    const item = id => {
      const d = D.duelos[id], feito = E.duelos[`d-${id}`]?.atribuido;
      const mat = (d.material || []).filter(m => !/^nada\b/i.test(m)).length;
      const sub = [QUEM_CAT[d.jogadores], d.tempo ? `${d.tempo} s` : '', mat ? `pede ${mat} ${mat === 1 ? 'coisa' : 'coisas'}` : 'sem material'].filter(Boolean).join(' · ');
      const acao = modo === 'jogar' ? `data-acao="ir" data-idx="${ROTEIRO.findIndex(s => s.id === `d-${id}`)}" title="Jogar agora"`
        : modo === 'juntar' ? `data-acao="plano-duelo-juntar" data-g="${g}" data-d="${id}" title="Juntar ${esc(nomeGrupo(g))}"`
        : `data-acao="ver-duelo" data-d="${id}" data-cat="1" title="Ver como se joga"`;
      return `
        <div class="cat-item ${feito ? 'feito' : ''}">
          <button class="cat-principal" ${acao}><span class="cat-ico" aria-hidden="true">${d.icone}</span><span class="cat-txt"><b>${esc(d.nome)}</b><small>${esc(sub)}${feito ? ' · já jogado' : ''}</small></span></button>
          ${modo !== 'ver' ? `<button class="mini cat-ver" data-acao="ver-duelo" data-d="${id}" data-cat="1" title="Ver como se joga" aria-label="Ver como se joga: ${esc(d.nome)}">?</button>` : ''}
        </div>`;
    };
    const dica = {
      juntar: 'Carrega num duelo para o juntar. O «?» mostra como se joga e o material que pede.',
      jogar: 'São os duelos de reserva, fora do caminho. Carrega num para o jogar já: quando acabar, o jogo volta ao sítio onde estava. O «?» mostra como se joga.',
      ver: 'São os duelos de reserva. Carrega num para ver como se joga. Para o pôr no jogo, vai a «Ordem do jogo» e usa «Juntar duelo».'
    }[modo];
    janela(`
      <h1>${modo === 'juntar' ? `Juntar um duelo ${esc(nomeGrupo(g))}` : 'Catálogo de duelos'}</h1>
      <p class="janela-txt cat-dica">${dica}</p>
      ${ids.length ? `<div class="cat">${ids.map(item).join('')}</div>` : '<p class="plano-vazio">Já estão todos no jogo.</p>'}`, 'larga catalogo');
  }

  /* Configuração, separador «Ordem do jogo»: uma coluna por ronda e uma para a final. Os outros duelos estão no catálogo. */
  const CHEV = { c: 'M4 16l8-9 8 9', b: 'M4 8l8 9 8-9', e: 'M16 4l-9 8 9 8', d: 'M8 4l9 8-9 8' };
  const QUEM_CURTO = { adulto: 'só adultos', crianca: 'só crianças' };   // quando joga qualquer um, não se diz nada
  const gruposPlano = () => [...E.plano.rondas.map((_, k) => String(k)), 'f'];
  const listaDoGrupo = g => g === 'f' ? E.plano.finais : E.plano.rondas[+g] ? E.plano.rondas[+g].duelos : null;
  function planoHTML() {
    const P = E.plano, grupos = gruposPlano();
    const bt = (acao, dir, rotulo, dados, off) => `<button class="mini seta-mini" data-acao="${acao}" ${dados} data-d="${dir === 'c' || dir === 'e' ? -1 : 1}" aria-label="${rotulo}" title="${rotulo}" ${off ? 'disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${CHEV[dir]}" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    const duelos = (g, lista) => `${lista.length ? `<ol class="plano-lista plano-duelos">${lista.map((d, j) => {
      const x = D.duelos[d], gi = grupos.indexOf(g), dados = `data-g="${g}" data-j="${j}"`;
      return `
        <li>
          <button class="plano-ver" data-acao="ver-duelo" data-d="${d}" title="Ver como se joga"><span class="plano-txt"><span aria-hidden="true">${x.icone}</span> ${esc(x.nome)}${x.twist ? '<small>adultos · twist com criança</small>' : QUEM_CURTO[x.jogadores] ? `<small>${QUEM_CURTO[x.jogadores]}</small>` : ''}</span></button>
          <span class="plano-bts">
            ${bt('plano-duelo-lado', 'e', 'Passar para a coluna da esquerda', dados, gi === 0)}
            ${bt('plano-duelo', 'c', 'Jogar mais cedo', dados, j === 0)}
            ${bt('plano-duelo', 'b', 'Jogar mais tarde', dados, j === lista.length - 1)}
            ${bt('plano-duelo-lado', 'd', 'Passar para a coluna da direita', dados, gi === grupos.length - 1)}
            <button class="mini seta-mini tirar" data-acao="plano-duelo-tirar" ${dados} aria-label="Tirar do jogo: volta ao catálogo" title="Tirar do jogo: volta ao catálogo">×</button>
          </span>
        </li>`;
    }).join('')}</ol>` : '<p class="plano-vazio">Sem duelos</p>'}
      <button class="mini plano-juntar" data-acao="catalogo" data-modo="juntar" data-g="${g}" ${reserva().length ? '' : 'disabled'}>+ Juntar duelo</button>`;
    return `
      <div class="plano">
        ${P.rondas.map((pr, k) => {
          const f = donoRonda(pr.r), on = pr.perguntas.filter(q => q.on).length, entra = pr.on !== false;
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
              ${pr.perguntas.length ? '' : '<p class="plano-vazio">Sem perguntas</p>'}
              <ol class="plano-lista">${pr.perguntas.map((q, j) => {
                const fq = famDe(q.r), texto = textoPergunta(fq, pergDe(q.r, q.n)), dados = `data-k="${k}" data-j="${j}"`;
                return `
                  <li class="${q.on ? '' : 'fora'}" style="--cor:${fq.cor}">
                    <span class="plano-txt" title="${esc(texto)}"><b class="plano-de">${esc(curtoFam(fq))}${comGente(q.r) ? '' : ' · sem jogadores, não sai'}</b> ${esc(texto)}</span>
                    <span class="plano-bts">
                      ${bt('plano-perg', 'c', 'Perguntar mais cedo', dados, k === 0 && j === 0)}
                      ${bt('plano-perg', 'b', 'Perguntar mais tarde', dados, k === P.rondas.length - 1 && j === pr.perguntas.length - 1)}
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
          <h2>Catálogo <small>${reserva().length} de reserva</small></h2>
          <p class="plano-nota">Há ${Object.keys(D.duelos).length} duelos ao todo. Os que não estão em nenhuma coluna ficam no catálogo: junta-os aqui com «+ Juntar duelo» ou vai buscá-los ao Mapa a meio do jogo.</p>
          <button class="mini plano-juntar" data-acao="catalogo" data-modo="ver">Ver o catálogo</button>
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
    const rk = ranking(), max = Math.max(1, rk[0].pts), n = rk.length;
    const a = n <= 4 ? 124 : [104, 88, 76, 66, 58, 52][n - 5] || 52;   // o tamanho do avatar manda no resto da linha
    return `<ol class="barras" style="--av:${a}px;--k:${(a / 124).toFixed(3)}">${rk.map((x, k) => `
      <li style="--cor:${x.f.cor};--w:${Math.max(4, x.pts / max * 100).toFixed(1)}%;--i:${k}">
        <span class="b-lugar">${ord(x.lugar)}</span>
        ${av(x.f)}
        <div class="b-meio"><b>${esc(x.f.nome)}</b><div class="b-trilho"><div class="b-barra"></div></div></div>
        <output class="b-pts">${x.pts}</output>
      </li>`).join('')}</ol>`;
  }

  const RENDER = {
    titulo() {
      const [a, b] = anosFestejo(), n = E.familias.length;
      if (E.pausa) {   // voltou-se aqui a meio do jogo: fica em pausa, com os pontos à vista
        const onde = ROTEIRO.find(s => s.id === E.pausa.id);
        const sitio = onde ? `${rotulo(onde)}${onde.tipo === 'duelo' ? ` · ${D.duelos[onde.duelo].nome}` : ''}` : '';
        return `
        <div class="hero">
          <p class="sobre em-pausa">Jogo em pausa</p>
          <h1 class="logo"><span class="logo-1 racha" data-t="Multiverso">Multiverso</span><span class="logo-2">da Loucura</span></h1>
          <p class="hero-sub">${sitio ? `Ficou em: ${esc(sitio)}` : 'O jogo espera por vocês.'}</p>
          <div class="hero-fams ${n > 4 ? 'muitas' : ''}">${fams().map(f => `<div class="hero-fam" style="--cor:${f.cor}">${av(f)}<b>${esc(f.nome)}</b><span>${E.pontos[f.id] || 0} pontos</span></div>`).join('')}</div>
          <div class="acoes">
            <button class="btn grande" data-acao="continuar">Continuar</button>
            <button class="btn sec" data-acao="novo-jogo">Recomeçar</button>
          </div>
          <p class="dica">«Continuar» volta ao sítio onde o jogo ficou, com os pontos todos · «Recomeçar» põe os pontos a zero e começa do início</p>
        </div>`;
      }
      return `
        <div class="hero">
          <p class="sobre">${motivoLivre() ? esc(motivoLivre()) : `Passagem de Ano ${a} → ${b}`}</p>
          <h1 class="logo"><span class="logo-1 racha" data-t="Multiverso">Multiverso</span><span class="logo-2">da Loucura</span></h1>
          <p class="hero-sub">${cap(NUM_F[n] || String(n))} ${tr('famílias')}. ${cap(NUM_M[n] || String(n))} universos. Só uma sai campeã.</p>
          <div class="hero-fams ${n > 4 ? 'muitas' : ''}">${fams().map(f => `<div class="hero-fam" style="--cor:${f.cor}">${av(f)}<b>${esc(f.nome)}</b><span>${esc(f.tema)}</span></div>`).join('')}</div>
          <div class="acoes">
            <button class="btn grande" data-acao="avancar">${temProgresso() ? 'Continuar' : 'Abrir o portal'}</button>
            ${temProgresso() ? '<button class="btn sec" data-acao="novo-jogo">Novo jogo</button>' : ''}
          </div>
          <p class="dica">Setas para avançar e recuar · F para ecrã inteiro · «Teclas» mostra os atalhos todos</p>
        </div>`;
    },

    config() {
      const v = cfgVista, aba = (id, t) => `<button class="aba" data-acao="cfg-vista" data-vista="${id}" aria-pressed="${v === id}">${t}</button>`;
      const mat = v === 'material' ? listaMaterial() : [], itens = mat.flatMap(x => x.material.map((_, i) => `${x.chave}:${i}`));
      const n = E.familias.length, setup = !E.pronto;   // setup: a primeira configuração, antes de o jogo abrir
      const numeros = Array.from({ length: MAX_EQ - MIN_EQ + 1 }, (_, k) => k + MIN_EQ).map(k => `<button class="mini" data-acao="cfg-num" data-n="${k}" aria-pressed="${k === n}">${k}</button>`).join('');
      const Ff = festejoAtual(), anoBase = anos()[1];
      const festejoAnos = ['auto', ...Array.from({ length: 5 }, (_, k) => anoBase + k)]
        .map(a => `<button class="mini" data-acao="cfg-festejo-ano" data-ano="${a}" aria-pressed="${a === 'auto' ? Ff.ano == null : Ff.ano === a}">${a === 'auto' ? 'Automático' : a}</button>`).join('');
      const festejoBloco = `<div class="dica cfg-festejo">
              <b>Motivo do festejo</b>
              <span class="cfg-num cfg-festejo-tipo" role="group" aria-label="Motivo do festejo">
                <button class="mini" data-acao="cfg-festejo-tipo" data-tipo="ano" aria-pressed="${Ff.tipo === 'ano'}">Passagem de ano</button>
                <button class="mini" data-acao="cfg-festejo-tipo" data-tipo="outro" aria-pressed="${Ff.tipo === 'outro'}">Outro motivo</button>
              </span>
              ${Ff.tipo === 'ano'
                ? `<span class="cfg-num cfg-festejo-anos" role="group" aria-label="Ano da passagem">${festejoAnos}</span>`
                : `<input class="cfg-festejo-texto" data-festejo="texto" maxlength="40" autocomplete="off" placeholder="Ex.: Festa de anos do Zé" value="${esc(Ff.texto || '')}" aria-label="Motivo do festejo">`}
            </div>`;
      const dica = {
        familias: tr(setup
          ? `Em cada família, escreve o nome e junta os adultos e as crianças (Enter junta cada pessoa). O tema e o avatar são à escolha.${n > 4 ? ' Com mais de quatro, a lista desliza para o lado.' : ''}`
          : `Nome, tema, avatar, adultos e crianças de cada família${n > 4 ? ' (com mais de quatro, a lista desliza para o lado)' : ''}. Em «Pontos» podes começar com uma pontuação já definida.`),
        ordem: `Jogam-se ${rondasAtivas().length} de ${E.plano.rondas.length} rondas (cada uma pode ficar de fora). Setas para cima e para baixo: mudam a ordem e, na ponta da lista, passam a pergunta para a ronda vizinha. Setas para os lados: passam o duelo para a coluna vizinha. «+ Juntar duelo» vai buscar outro ao catálogo e o × devolve-o. Carrega no nome de um duelo para ver como se joga.`,
        material: `O que é preciso ter à mão para os duelos que estão no jogo, pela ordem em que se jogam. A lista muda sozinha quando mexes na «Ordem do jogo». Carrega num material quando o tiveres pronto: ${itens.filter(k => E.material[k]).length} de ${itens.length} prontos.`
      }[v];
      const botoes = {
        familias: `<button class="btn sec" data-acao="cfg-desig" title="Muda a palavra em todo o jogo. Os nomes que escreveste ficam como estão.">${emEquipas() ? 'Chamar-lhes famílias' : 'Chamar-lhes equipas'}</button>
          <button class="btn sec" data-acao="cfg-repor" title="${tr('Enche o jogo com quatro famílias de nomes inventados, para experimentar')}">${tr('Pôr famílias de exemplo')}</button>
          ${setup ? (jogoAntigo() ? `<button class="btn sec" data-acao="cfg-recuperar" title="${tr('Vai buscar as famílias e as pessoas ao jogo que este browser tinha guardado')}">${tr('Recuperar as famílias do jogo anterior')}</button>` : '') : '<button class="btn sec" data-acao="novo-jogo">Pôr os pontos a zero</button>'}`,
        ordem: '<button class="btn sec" data-acao="plano-baralhar">Baralhar as perguntas</button><button class="btn sec" data-acao="plano-repor">Repor a ordem original</button>',
        material: '<button class="btn sec" data-acao="mat-limpar">Limpar os vistos</button>'
      }[v];
      return `
        <div class="config">
          <header class="cab config-cab">
            <h1>${setup ? 'Primeiro, quem joga?' : 'Configurar o Multiverso'}</h1>
            <nav class="config-abas" aria-label="O que queres configurar">${aba('familias', tr('Famílias e pontos'))}${aba('ordem', 'Ordem do jogo')}${aba('material', 'Material')}</nav>
            ${v === 'familias' ? `<div class="dica cfg-quantas"><b>${tr('Quantas famílias jogam?')}</b><span class="cfg-num" role="group" aria-label="${tr('Quantas famílias jogam')}">${numeros}</span><span>${dica}</span></div>${festejoBloco}` : `<p class="dica">${dica}</p>`}
          </header>
          ${v === 'ordem' ? planoHTML() : v === 'material' ? materialHTML(mat) : familiasCfgHTML()}
          <div class="acoes">${botoes}<button class="btn" data-acao="avancar">${E.pausa ? 'Voltar ao jogo' : setup ? 'Está pronto: abrir o jogo' : 'Tudo pronto'}</button></div>
        </div>`;
    },

    familias() {
      const l = fams(), n = l.length, cols = n <= 5 ? n : Math.ceil(n / 2);
      return `
        <div class="fams">
          ${cab(`${cap(NUM_M[n] || String(n))} universos em rota de colisão`)}
          <div class="fams-grelha ${n > 5 ? 'muitas' : n === 5 ? 'cinco' : n < 4 ? 'poucas' : ''}" style="--cols:${cols};--av:${cols >= 5 ? 118 : cols === 4 ? 150 : 190}px">${l.map((f, i) => i <= E.passo ? cartaoUniverso(f, i === E.passo) : '<div class="uni-cartao por-abrir"><span>?</span></div>').join('')}</div>
        </div>`;
    },

    regras() {
      return `
        <div class="regras">
          ${cab('As regras do Multiverso')}
          <div class="regras-grelha">${D.regras.map(r => `<article class="regra painel"><h2>${esc(tr(r.titulo))}</h2><p>${esc(tr(r.texto).replace('{pontos}', frasePontosDuelo()))}</p></article>`).join('')}</div>
        </div>`;
    },

    ronda(s) {
      const r = D.rondas[s.ronda], f = donoRonda(s.ronda), n = E.familias.length;
      return `
        <div class="ronda u-${f.universo}" style="--cor:${f.cor}">
          <div class="ronda-portal">${av(f, 'gigante')}</div>
          <div class="ronda-txt">
            <p class="sobre">Ronda ${s.num} de ${s.total}</p>
            <h1 class="uni-titulo">${esc(tituloRonda(s.ronda))}</h1>
            ${f.ausente ? '' : `<p class="ronda-fam">${esc(f.nome)}</p>`}
            <p class="lema">${esc(r.lema)}</p>
            <ul class="ronda-plano">
              ${s.perguntas ? `<li><b>${s.perguntas}</b> ${tr(s.perguntas === 1 ? 'pergunta sobre uma família' : 'perguntas sobre as famílias')}</li>` : ''}
              ${s.anomalia ? '<li><b>1</b> anomalia</li>' : ''}
              ${s.duelos ? `<li><b>${s.duelos}</b> ${s.duelos === 1 ? 'duelo' : 'duelos'} entre as ${NUM_F[n] || n} ${tr('famílias')}</li>` : ''}
            </ul>
          </div>
        </div>`;
    },

    pergunta(s) {
      const f = famDe(s.fr), q = pergDe(s.fr, s.n), rec = recPergunta(s);
      const ops = opcoes(f, q.opcoes), outras = fams().filter(o => o.id !== f.id), marcada = rec.certas.length > 0;
      const texto = textoPergunta(f, q);
      let rodape;
      if (rec.atribuido) rodape = `<p class="perg-feito">${esc(rec.resumo)}</p>`;
      else if (marcada) rodape = `
        <div class="quem-acertou ${outras.length > 4 ? 'muitas' : ''}">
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
            <h1>${esc(tr(a.titulo))}</h1>
            <p class="carta-txt">${esc(tr(a.texto))}</p>
            ${a.efeito
              ? `<button class="btn" data-acao="aplicar-anomalia" ${rec.aplicado ? 'disabled' : ''}>${rec.aplicado ? 'Efeito aplicado' : 'Aplicar o efeito'}</button>${rec.resumo ? `<p class="carta-resumo">${esc(rec.resumo)}</p>` : ''}`
              : '<p class="carta-resumo">Esta carta é aplicada à mão pelo Guardião do Portal, com os botões do placar.</p>'}
          </article>
        </div>`;
    },

    duelo(s) {
      const d = D.duelos[s.duelo], rec = recDuelo(s), dob = ehDobro(s, rec);
      const pts = pontosDuelo().map(p => p * (dob ? 2 : 1));
      const porPalpites = d.pontuacao === 'palpites', pal = rec.palpites || {}, maxPal = maxPalpites();
      const marcado = porPalpites ? Object.keys(pal).length > 0 : rec.ordem.length > 0;
      const escolhidos = fams().some(f => rec.jogadores[f.id]);
      // a lista das famílias cabe sempre: a partir de 7 fica em duas colunas, e as linhas encolhem o que for preciso
      const nf = E.familias.length, duas = nf >= 7 && !porPalpites, nl = duas ? Math.ceil(nf / 2) : nf;
      const lh = Math.max(40, Math.min(86, Math.floor(((d.tempo ? 430 : 590) - (nl - 1) * 9) / nl)));
      const n = DUELOS_PRINCIPAIS.indexOf(s) + 1;
      return `
        <div class="duelo">
          <section class="duelo-esq painel">
            <header class="duelo-cab">
              <span class="duelo-icone" aria-hidden="true">${d.icone}</span>
              <div>
                <p class="sobre">${s.extra ? 'Duelo de reserva' : `Duelo ${n} de ${DUELOS_PRINCIPAIS.length}`} · ${esc(quem(d))}</p>
                <h1 class="${d.nome.length > 24 ? 'longo' : ''}">${esc(d.nome)}</h1>
              </div>
              ${dob ? '<span class="selo dobro">Vale a dobrar</span>' : ''}
            </header>
            <div class="duelo-corpo">
              <div class="duelo-regras"><h2>Como se joga</h2><ol>${d.regras.map(x => `<li>${esc(tr(x))}</li>`).join('')}</ol>${twistHTML(d)}</div>
              <div class="duelo-material">
                <h2>Material</h2><ul>${d.material.map(x => `<li>${esc(tr(x))}</li>`).join('')}</ul>
                ${d.nota ? `<p class="nota">${esc(tr(d.nota))}</p>` : ''}
                ${d.base ? `<p class="base">Jogo original: <a href="https://neteinstein.github.io/MultiversoDaLoucura/" target="_blank" rel="noopener">${esc(d.base.nome)}</a></p>` : ''}
              </div>
            </div>
          </section>
          <aside class="duelo-dir painel">
            ${d.tempo ? `
              <div class="duelo-relogio">
                ${relogioHTML(d.tempo)}
                <div class="col"><button class="btn" data-acao="relogio" id="btn-relogio">Começar</button><button class="mini" data-acao="relogio-repor">Repor o tempo</button></div>
              </div>` : ''}
            <h2>${rec.atribuido ? 'Resultado' : tr(!escolhidos ? 'Primeiro, cada família escolhe um jogador' : porPalpites ? 'Quantos palpites acertou cada família?' : 'Carrega nas famílias pela ordem de chegada')}</h2>
            <ol class="linhas ${duas ? 'duas' : ''} ${lh < 78 ? 'aperto' : ''} ${lh < 58 ? 'mini-l' : ''}" style="--lh:${lh}px">${fams().map(f => {
              const pos = rec.ordem.indexOf(f.id), jog = rec.jogadores[f.id], n = pal[f.id], tw = criancaTwist(d, rec, f.id);
              const troca = jog && !rec.atribuido ? `<button class="troca" data-acao="sortear-um" data-fam="${f.id}" title="Sortear outra pessoa da ${esc(f.nome)}, se ${esc(curto(jog))} não puder jogar" aria-label="Sortear outra pessoa da ${esc(f.nome)}">${ICO_TROCA}</button>` : '';
              if (porPalpites) return `<li>${troca}<div class="linha palpites ${n !== undefined ? 'posta' : ''}" style="--cor:${f.cor}">
                ${av(f)}
                <span class="linha-txt"><b>${esc(curtoFam(f))}</b><span class="jog ${jog ? 'saiu' : ''}" data-jog="${f.id}">${jog ? esc(jog) : 'Jogador por escolher'}</span></span>
                <span class="palp" role="group" aria-label="Palpites certos da ${esc(f.nome)}">${maxPal <= 4
                  ? Array.from({ length: maxPal + 1 }, (_, k) => `<button class="mini" data-acao="palpite" data-fam="${f.id}" data-n="${k}" aria-pressed="${n === k}" ${rec.atribuido ? 'disabled' : ''}>${k}</button>`).join('')
                  : `<button class="mini" data-acao="palpite-passo" data-fam="${f.id}" data-d="-1" ${rec.atribuido ? 'disabled' : ''} aria-label="Menos um palpite certo">−</button><output>${n ?? '–'}<small>/${maxPal}</small></output><button class="mini" data-acao="palpite-passo" data-fam="${f.id}" data-d="1" ${rec.atribuido ? 'disabled' : ''} aria-label="Mais um palpite certo">+</button>`}</span>
                <span class="linha-lugar">${n !== undefined ? `<small>+${valePalpites(d, n) * (dob ? 2 : 1)}</small>` : ''}</span>
              </div></li>`;
              return `<li>${troca}<button class="linha ${pos >= 0 ? 'posta' : ''}" style="--cor:${f.cor}" data-acao="lugar" data-fam="${f.id}" ${rec.atribuido ? 'disabled' : ''}>
                ${av(f)}
                <span class="linha-txt"><b>${esc(curtoFam(f))}${tw ? `<i class="x-twist" title="Aceitou o twist: se ganhar, vale ${d.twist.vezes} vezes mais">×${d.twist.vezes}</i>` : ''}</b><span class="jog ${jog ? 'saiu' : ''}" data-jog="${f.id}">${jog ? esc(jog) : 'Jogador por escolher'}${tw ? ` + ${esc(tw)}` : ''}</span></span>
                <span class="linha-lugar">${pos >= 0 ? `${ord(pos)}<small>+${(pts[pos] || 0) * vezesTwist(d, rec, f.id, pos)}</small>` : ''}</span>
              </button></li>`;
            }).join('')}</ol>
            <div class="duelo-acoes">
              <button class="mini ${escolhidos || rec.atribuido ? '' : 'chama'}" data-acao="jogadores" ${rec.atribuido ? 'disabled' : ''} title="${tr('Cada família escolhe quem joga (J)')}">Jogadores</button>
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
      const P = pontosDuelo().filter(Boolean).map(p => p * 2), nf = E.familias.length;
      const premio = P.length >= 3 ? `${P.join(', ')} pontos para os três primeiros` : P.length === 2 ? `${P.join(' e ')} pontos para os dois primeiros` : `${P[0]} pontos para quem ganhar`;
      const FINAIS = E.plano.finais, n = FINAIS.length, adultos = FINAIS.every(d => D.duelos[d].jogadores === 'adulto');
      const falta = n > 1 ? `Faltam ${['', '', 'dois', 'três', 'quatro'][n] || n} duelos${adultos ? ', só para adultos' : ''}. O último vale a dobrar` : `Falta um duelo${adultos ? ', só para adultos' : ''}, e vale a dobrar`;
      return `
        <div class="final">
          <p class="sobre">Ronda final</p>
          <h1 class="louco racha" data-t="Colapso do Multiverso">Colapso do Multiverso</h1>
          <p class="lema">${nf === 2 ? 'Os dois universos chocam um contra o outro' : `${nomeUniversos()} chocam uns contra os outros`}. ${falta}: ${premio}.</p>
          <div class="final-fams ${nf > 5 ? 'muitas' : ''}">${ranking().map(x => `<div style="--cor:${x.f.cor}">${av(x.f)}<b>${x.pts}</b><span>${esc(curtoFam(x.f))}</span></div>`).join('')}</div>
        </div>`;
    },

    podio() {
      const rk = ranking(), n = rk.length, T = passosPodio(), tudo = E.passo >= T, empate = rk[0].pts === rk[1].pts;
      const passoDe = k => (k >= 3 ? 1 : T - k);   // em que passo aparece cada lugar
      const ordem = [1, 0, 2, ...rk.map((_, k) => k).slice(3)].filter(k => k < n);
      const prox = T - E.passo - 1;
      const dica = tudo ? (empate ? 'Desempatem com um Choque Virtual ou com pedra, papel, tesoura.' : 'Parabéns! Os outros universos pedem a desforra para o ano.')
        : `Carrega em → para revelar ${prox >= 3 && n > 4 ? `do 4.º ao ${n}.º lugar` : `o ${ord(prox)} lugar`}`;
      return `
        <div class="podio">
          ${cab(tudo ? (empate ? 'Empate no topo do Multiverso' : 'Campeões do Multiverso') : 'O pódio do Multiverso')}
          <div class="podio-palco ${n > 4 ? 'muitos' : n < 4 ? 'poucos' : ''} ${n > 6 ? 'aperto' : ''}" style="--cols:${n};--av:${n <= 6 ? 168 : [150, 136, 122, 110][n - 7]}px">${ordem.map(k => {
            const x = rk[k], rev = E.passo >= passoDe(k);
            return `
              <div class="degrau d${Math.min(k, 4)} ${rev ? 'revelado' : ''} ${rev && E.passo === passoDe(k) ? 'novo' : ''}" style="--cor:${rev ? x.f.cor : '#5b3a73'}">
                <div class="degrau-topo">${rev ? `${av(x.f, 'grande')}<b>${esc(n > 6 ? curtoFam(x.f) : x.f.nome)}</b><output>${x.pts} pontos</output>` : '<span class="misterio">?</span>'}</div>
                <div class="degrau-bloco"><span>${ord(rev ? x.lugar : k)}</span></div>
              </div>`;
          }).join('')}</div>
          <p class="dica">${dica}</p>
        </div>`;
    },

    fim() {
      const camp = ranking()[0], ml = motivoLivre(), [, b] = anosFestejo();
      const cabeca = ml
        ? `<h1 class="logo"><span class="logo-2">${esc(ml)}</span></h1>
          <p class="fim-relogio">Que grande festa!</p>`   // motivo livre: não há meia-noite para contar
        : `<h1 class="logo"><span class="logo-1">Feliz</span><span class="logo-2" id="fim-ano">${b}</span></h1>
          <p class="fim-relogio" id="fim-relogio"></p>`;
      return `
        <div class="fim">
          <p class="sobre">O multiverso sobreviveu. Por pouco.</p>
          ${cabeca}
          ${camp.pts > 0 ? `<div class="fim-camp" style="--cor:${camp.f.cor}">${av(camp.f)}<p>Campeões do Multiverso<b>${esc(camp.f.nome)}</b></p></div>` : ''}
          <div class="acoes"><button class="btn sec" data-acao="fogo">Mais fogo de artifício</button><button class="btn sec" data-acao="novo-jogo">Novo jogo</button></div>
        </div>`;
    }
  };

  function rotulo(s) {
    const base = s.ronda !== undefined ? `Ronda ${s.num} · ${tituloRonda(s.ronda)}` : '';
    switch (s.tipo) {
      case 'titulo': return E.pausa ? 'Jogo em pausa' : (motivoLivre() || 'Passagem de Ano');
      case 'config': return E.pausa ? 'Configuração · jogo em pausa' : E.pronto ? 'Configuração' : 'Primeira configuração';
      case 'familias': return nomeUniversos();
      case 'regras': return 'Regras';
      case 'ronda': return base;
      case 'pergunta': return `${base} · Pergunta ${s.ordem} de ${s.de}`;
      case 'anomalia': return `${base} · Anomalia`;
      case 'duelo': return s.extra ? 'Duelo de reserva' : s.final ? `Ronda final · ${s.dobro ? 'Duelo a dobrar' : 'Duelo'}` : `${base} · Duelo`;
      case 'classificacao': return `${base} · Classificação`;
      case 'final': return 'Ronda final';
      case 'podio': return 'Pódio';
      default: return motivoLivre() || 'Feliz Ano Novo';
    }
  }
  function universo(s) {
    if (s.tipo === 'duelo' || s.tipo === 'final') return 'terror';
    if (s.tipo === 'ronda') return donoRonda(s.ronda).universo;
    if (s.tipo === 'pergunta') return famDe(s.fr).universo;   // a pergunta veste o universo da família visada
    return 'multi';
  }
  const PORTAL = { titulo: 1, config: 0.2, familias: 0.45, regras: 0.25, anomalia: 1, classificacao: 0.3, podio: 0.45, fim: 0.7 };
  const SEM_PLACAR = ['titulo', 'config', 'fim'];
  const SETA = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d > 0 ? 'M8 4l9 8-9 8' : 'M16 4l-9 8 9 8'}" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  function desenharTopo() {
    const s = atual(), n = s.extra ? '' : `${E.idx + 1} / ${IDX_FIM + 1}`;
    $('#topo').innerHTML = `
      <button class="marca" data-acao="inicio" title="${s.tipo === 'titulo' ? 'Multiverso da Loucura' : LOBBY.includes(s.tipo) ? 'Voltar ao ecrã inicial' : 'Voltar ao ecrã inicial: o jogo fica em pausa'}" aria-label="Multiverso da Loucura: voltar ao ecrã inicial"><b>Multiverso</b><i>da Loucura</i></button>
      <div class="migalha">${esc(rotulo(s))}<small>${n}</small></div>
      <nav class="controlos" aria-label="Controlos do jogo">
        <button data-acao="mapa" title="Mapa do jogo (M)">Mapa</button>
        <button data-acao="classificacao" title="Classificação (C)">Classificação</button>
        <button data-acao="anular" title="Anular a última pontuação (Z)">Anular</button>
        <button data-acao="ir-config" title="${tr('Famílias, avatares, jogadores, pontos e ordem do jogo')}">Configurar</button>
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
      case 'familias': Som.musica(null); Som.jingle((fams()[E.passo] || fams()[0]).universo); break;
      case 'ronda': { const f = donoRonda(s.ronda); Som.musica(null); Som.jingle(f.universo); humor(f.id, 'feliz'); break; }
      case 'pergunta': {
        // as famílias sem universo próprio vão buscar a música de concurso a um dos quatro universos
        const f = famDe(s.fr), u = f.universo === 'multi' ? ['hippie', 'espaco', 'hobbit', 'tropa'][E.familias.findIndex(x => x.id === f.id) % 4] : f.universo;
        Som.musica(recPergunta(s).certas.length ? 'lobby' : `quiz-${u}`);
        Relogio.montar(20); break;
      }
      case 'duelo': {
        const d = D.duelos[s.duelo];
        Relogio.montar(d.tempo || 0);
        if (recDuelo(s).atribuido) Som.musica('lobby'); else if (retomando) Som.musica('terror'); else { Fx.limpar(); introDuelo(s); }
        break;
      }
      case 'classificacao': Som.musica('lobby'); Som.rufar(0.9); limpezas.push(adiar(() => Som.crash(), 950)); break;
      case 'final': Fx.limpar(); Som.musica('terror'); Som.trovao(); clarao('rubro'); tremer(); break;
      case 'podio': Som.musica(E.passo >= passosPodio() ? 'festa' : null); if (E.passo < passosPodio()) Som.rufar(1.2); break;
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
    // Sair do jogo para o ecrã inicial ou para a configuração deixa-o em pausa: guarda-se o sítio, para depois continuar.
    const de = atual(), para = ROTEIRO[idx];
    if (de && de.tipo === 'config' && para.tipo !== 'config') E.pronto = true;   // saiu da configuração: a primeira já está feita
    if (!LOBBY.includes(para.tipo)) E.pausa = null;
    else if (de && !LOBBY.includes(de.tipo)) E.pausa = { id: de.id, idx: E.idx, passo: E.passo, voltar: de.extra && ROTEIRO[E.voltar] ? ROTEIRO[E.voltar].id : null };
    E.idx = idx; E.passo = passo; E.onde = ROTEIRO[idx].id; guardar();
    mostrar(dir);
  }

  /* Retoma o jogo no sítio onde ficou em pausa. Devolve false se não estava em pausa. */
  function retomar() {
    const p = E.pausa;
    if (!p) return false;
    let i = ROTEIRO.findIndex(s => s.id === p.id), passo = p.passo || 0;
    if (i < 0) {   // o diapositivo saiu do jogo entretanto (mexeu-se na ordem): segue do mesmo ponto da fila
      i = Math.max(2, Math.min(p.idx || 2, IDX_FIM)); passo = 0;
      avisar('O diapositivo onde o jogo ficou já não existe. O jogo segue daqui.');
    }
    const s = ROTEIRO[i], v = p.voltar ? ROTEIRO.findIndex(x => x.id === p.voltar) : -1;
    if (s.extra) E.voltar = v >= 0 ? v : null;   // um duelo do catálogo sabe para onde voltar quando acabar
    retomando = true;
    try { ir(i, Math.min(passo, s.passos || 0), 1); } finally { retomando = false; }
    return true;
  }

  function passoMudou() {
    const s = atual();
    guardar(); mostrar(0, true);
    if (s.tipo === 'familias') { const f = fams()[E.passo]; if (f) { Som.jingle(f.universo); humor(f.id, 'feliz'); } }
    if (s.tipo === 'podio') {
      const rk = ranking(), T = passosPodio(), k = T - E.passo, x = rk[k];
      if (!x) return;
      Som.crash(); (k >= 3 ? rk.slice(3) : [x]).forEach(y => humor(y.f.id, 'feliz'));
      if (E.passo >= T) { Som.fanfarra(); Som.musica('festa'); festa(7); clarao('quente'); }
      else { Som.ding(); limpezas.push(adiar(() => Som.rufar(1.2), 700)); }
    }
  }

  function avancar() {
    if (janelaAberta) return;
    if (intro.el) { fimIntro(); return; }
    const s = atual();
    if (s.tipo === 'config' && !E.pronto && faltaGente().length) { avisarFaltaGente(); return; }   // primeira configuração: falta dizer quem joga
    if (E.pausa && LOBBY.includes(s.tipo)) { retomar(); return; }   // em pausa, avançar é continuar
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
    if (motivoLivre()) return;   // motivo livre escrito: não há meia-noite para contar (sem texto, é passagem de ano e conta-se)
    const alvo = new Date(anosFestejo()[1], 0, 1);   // 1 de Janeiro do ano escolhido (ou do automático)
    let eraFesta = null;
    const tic = () => {
      const el = $('#fim-relogio'), ano = $('#fim-ano');
      if (!el) return;
      const seg = Math.floor((alvo - new Date()) / 1000), festaJa = seg <= 0;   // ano já chegado (ou já passado): sem tempo negativo
      if (ano) ano.textContent = alvo.getFullYear();
      if (festaJa) {
        el.textContent = 'Já é Ano Novo. Um brinde ao multiverso!';
        if (eraFesta === false) { Som.fanfarra(); festa(12); clarao('quente'); }
      } else if (seg < 86400) {
        const p = n => String(n).padStart(2, '0');
        el.textContent = `Faltam ${p(Math.floor(seg / 3600))}:${p(Math.floor(seg % 3600 / 60))}:${p(seg % 60)} para a meia-noite`;
        if (seg <= 10 && seg > 0) Som.tic(seg <= 3);
      } else el.textContent = `Faltam ${Math.ceil(seg / 86400)} dias para ${alvo.getFullYear()}`;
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

  /* Desenhos pequenos (24×24) para as paragens do mapa */
  const ICONES = {
    titulo: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2"/>',
    config: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>',
    familias: '<circle cx="7.5" cy="7.5" r="3"/><circle cx="16.5" cy="7.5" r="3"/><circle cx="7.5" cy="16.5" r="3"/><circle cx="16.5" cy="16.5" r="3"/>',
    regras: '<path d="M6 3.5h12v17H6zM9.5 9h5M9.5 13h5"/>',
    anomalia: '<path d="M12 12.2c0-1.6 2.6-1.6 2.6.3 0 2.6-4.3 3.4-5.8.4-1.6-3.2 1.2-6.9 5-6.3 4.4.7 6 6.2 3 9.6-3.3 3.8-10 3-12-2"/>',
    classificacao: '<path d="M5 20v-7M12 20V5M19 20v-10"/>',
    final: '<path d="M12 2.5l2.5 6.3 6.7.6-5.1 4.4 1.6 6.6L12 16.9l-5.7 3.5 1.6-6.6-5.1-4.4 6.7-.6z"/>',
    podio: '<path d="M3 20v-6h6v6M9 20V8h6v12M15 20v-8h6v8"/>',
    fim: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>'
  };
  const ico = tipo => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${ICONES[tipo] || ''}</g></svg>`;
  const NOME_PARAGEM = { titulo: 'Abertura', config: 'Configuração', familias: 'Os universos', regras: 'Regras', ronda: 'Entrada', anomalia: 'Anomalia', classificacao: 'Classificação', final: 'Colapso', podio: 'Pódio', fim: 'Feliz Ano Novo' };

  /*
   * O mapa: um caminho às curvas que passa por todas as paragens do jogo, pela ordem em que se jogam.
   * Cada universo é uma região do mapa, com a sua cor. Carregar numa paragem leva o jogo para lá.
   */
  function abrirMapa() {
    const W = 1600, MX = 78;
    const feito = s => (s.tipo === 'pergunta' && E.perguntas[s.id]?.atribuido) || (s.tipo === 'duelo' && E.duelos[s.id]?.atribuido) || (s.tipo === 'anomalia' && !!E.anomalias[s.id]);
    const sem = ROTEIRO.filter(s => s.ronda === undefined && !s.extra);
    const grupos = [
      { t: 'Partida', cor: '#ff8a1f', lista: sem.filter(s => ['titulo', 'config', 'familias', 'regras'].includes(s.tipo)) },
      ...rondasAtivas().map((pr, k) => { const f = donoRonda(pr.r); return { t: `Ronda ${k + 1} · ${tituloRonda(pr.r)}`, cor: f.cor, uni: f.universo, lista: ROTEIRO.filter(s => s.ronda === pr.r && !s.extra) }; }),
      { t: 'Colapso do Multiverso', cor: '#ff5d6c', lista: sem.filter(s => ['final', 'duelo', 'podio', 'fim'].includes(s.tipo)) }
    ].filter(g => g.lista.length);

    // linhas do mapa: regiões inteiras, até `cap` paragens por linha; as linhas ímpares andam da direita para a esquerda.
    // Com muitas famílias as rondas crescem: aperta-se um pouco cada linha para o mapa caber em quatro.
    const emLinhas = cap => {
      const ls = [];
      for (const g of grupos) {
        const l = ls[ls.length - 1];
        if (l && l.n + g.lista.length <= cap) { l.grupos.push(g); l.n += g.lista.length; } else ls.push({ grupos: [g], n: g.lista.length });
      }
      return ls;
    };
    let linhas = emLinhas(18);
    for (let cap = 19; cap <= 22 && linhas.length > 4; cap++) linhas = emLinhas(cap);
    // cada linha leva o nome da região, os nomes de cima, as paragens e os nomes de baixo
    const folga = linhas.length <= 3, RH = folga ? 196 : 178, Y0 = folga ? 106 : 102, pts = [];
    linhas.forEach((l, r) => {
      const dx = Math.min(150, (W - 2 * MX) / Math.max(1, l.n - 1 + 0.7 * (l.grupos.length - 1))), dir = r % 2 ? -1 : 1;
      let x = dir > 0 ? MX : W - MX, k = 0;
      l.grupos.forEach((g, gi) => {
        if (gi) x += dir * dx * 0.7;
        g.r = r;
        g.pts = g.lista.map(s => { const pt = { s, g, r, dir, x: Math.round(x), y: r * RH + Y0 + (k % 2 ? 8 : -8), cima: k % 2 === 0, lw: Math.round(Math.min(176, 2 * dx - 12)) }; x += dir * dx; k++; pts.push(pt); return pt; });
      });
    });
    const caminho = l => l.map((pt, k) => {
      if (!k) return `M${pt.x} ${pt.y}${l.length === 1 ? 'h.01' : ''}`;
      const a = l[k - 1];
      return a.r === pt.r ? `L${pt.x} ${pt.y}` : `C${a.x + a.dir * 96} ${a.y} ${pt.x + a.dir * 96} ${pt.y} ${pt.x} ${pt.y}`;
    }).join('');
    const setas = pts.map((pt, k) => {   // setinhas no caminho, para se ver para que lado se anda
      const a = pts[k - 1];
      return a && a.r === pt.r && k % 2 === 0 ? `<path class="seta" d="M-4 -5L2 0L-4 5" transform="translate(${(a.x + pt.x) / 2} ${(a.y + pt.y) / 2}) rotate(${pt.dir > 0 ? 0 : 180})"/>` : '';
    }).join('');
    // uma nebulosa da cor de cada região, por trás das suas paragens
    const brilhos = grupos.map((g, k) => `<radialGradient id="neb${k}"><stop offset="0" stop-color="${g.cor}" stop-opacity=".3"/><stop offset="1" stop-color="${g.cor}" stop-opacity="0"/></radialGradient>`).join('');
    const nebulosas = grupos.map((g, k) => {
      const xs = g.pts.map(q => q.x), ys = g.pts.map(q => q.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      return `<ellipse cx="${(x0 + x1) / 2}" cy="${(y0 + y1) / 2}" rx="${(x1 - x0) / 2 + 96}" ry="${(y1 - y0) / 2 + 92}" fill="url(#neb${k})"/>`;
    }).join('');

    const paragem = (s, pt) => {
      const idx = ROTEIRO.indexOf(s), d = s.tipo === 'duelo' ? D.duelos[s.duelo] : null;
      const f = s.tipo === 'pergunta' ? famDe(s.fr) : s.tipo === 'ronda' ? donoRonda(s.ronda) : null;
      const dentro = s.tipo === 'ronda' ? av(f) : s.tipo === 'pergunta' ? '<b>?</b>' : d ? `<span class="p-emoji" aria-hidden="true">${d.icone}</span>` : ico(s.tipo);
      const nome = d ? d.nome : s.tipo === 'pergunta' ? `Pergunta ${s.ordem}` : s.tipo === 'familias' ? nomeUniversos() : s.tipo === 'fim' ? (motivoLivre() || NOME_PARAGEM.fim) : NOME_PARAGEM[s.tipo];
      const dica = s.tipo === 'pergunta' ? `${f.nome}: ${textoPergunta(f, pergDe(s.fr, s.n))}` : d ? `${d.nome} · ${quem(d)}` : s.tipo === 'ronda' ? `Entrada no ${tituloRonda(s.ronda)}` : nome;
      const cor = s.tipo === 'pergunta' ? f.cor : pt ? pt.g.cor : '#ff5d6c';
      return `<button class="paragem p-${s.tipo} ${pt ? (pt.cima ? 'cima' : 'baixo') : 'solta'} ${feito(s) ? 'feito' : ''} ${idx === E.idx ? 'aqui' : ''}" style="--cor:${cor};${pt ? `left:${pt.x}px;top:${pt.y}px;--lw:${pt.lw}px` : ''}" data-acao="ir" data-idx="${idx}" title="${esc(dica)}">
        <span class="p-no">${dentro}</span><span class="p-nome">${esc(nome)}${s.tipo === 'pergunta' ? `<small>${esc(curtoFam(f))}</small>` : ''}</span>
      </button>`;
    };
    const extras = ROTEIRO.filter(s => s.extra), jogados = extras.filter(feito).length;
    const temRonda = ROTEIRO.some((s, i) => i > E.idx && s.tipo === 'ronda'), temFinal = ROTEIRO.some(s => s.tipo === 'final');
    janela(`
      <h1>Mapa do Multiverso</h1>
      <div class="mapa-atalhos">
        <span>Atalhos, sem perder os pontos:</span>
        <button class="mini" data-acao="saltar-ronda" ${temRonda ? '' : 'disabled'}>Saltar para a ronda seguinte</button>
        <button class="mini" data-acao="ir-final" ${temFinal ? '' : 'disabled'}>Ir para a ronda final</button>
        <button class="mini" data-acao="ir-podio">Acabar já: ir para o pódio</button>
        <span class="mapa-legenda"><i class="l-aqui"></i>Estás aqui<i class="l-feito">✓</i>Já jogado<i class="l-perg">?</i>${tr('A cor é a da família da pergunta')}</span>
      </div>
      <div class="mapa-tela" style="height:${linhas.length * RH + 8}px">
        <svg class="mapa-fundo" viewBox="0 0 ${W} ${linhas.length * RH + 8}" aria-hidden="true">
          <defs>${brilhos}</defs>
          ${nebulosas}
          ${grupos.map(g => `<path class="estrada" stroke="${g.cor}" d="${caminho(g.pts)}"/>`).join('')}
          <path class="trilho" d="${caminho(pts)}"/>
          ${setas}
        </svg>
        ${grupos.map(g => `<div class="mapa-regiao ${g.uni ? `u-${g.uni}` : ''}" style="--cor:${g.cor};left:${Math.max(10, Math.min(...g.pts.map(q => q.x)) - 30)}px;top:${g.r * RH + (folga ? 8 : 2)}px">${esc(g.t)}</div>`).join('')}
        ${pts.map(pt => paragem(pt.s, pt)).join('')}
        <svg class="mapa-rosa" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 5"/><path d="M32 6l5 21 21 5-21 5-5 21-5-21-21-5 21-5z" fill="currentColor" opacity=".55"/><path d="M32 6l5 21-5 5z" fill="currentColor"/></svg>
      </div>
      ${extras.length ? `<div class="mapa-reserva"><span class="mapa-reserva-t">Fora do caminho<small>${extras.length} ${extras.length === 1 ? 'duelo' : 'duelos'} de reserva${jogados ? `, ${jogados} já ${jogados === 1 ? 'jogado' : 'jogados'}` : ''}</small></span><button class="mini" data-acao="catalogo" data-modo="jogar">Abrir o catálogo de duelos</button></div>` : ''}`, `larga mapa-janela ${folga ? '' : 'cheio'}`);
  }

  function abrirAjuda() {
    const nums = E.familias.map((_, i) => (i + 1) % 10).join(' ');
    const l = [
      ['→ · Espaço · Enter', 'Avançar'], ['←', 'Recuar'], [nums, tr(`Dar ${D.pontos.tecla} pontos à família com esse número no placar`)], [`Shift + ${nums}`, `Tirar ${D.pontos.tecla} pontos`],
      ['Z', 'Anular a última pontuação'], ['T', 'Começar ou parar o cronómetro'], ['J', 'Escolher os jogadores de um duelo'], ['R', 'Sortear os jogadores que faltam'], ['M', 'Mapa do jogo: saltar rondas, ir à final ou acabar mais cedo'],
      ['C', 'Classificação'], ['F', 'Ecrã inteiro'], ['N', 'Ligar ou desligar a música'], ['S', 'Ligar ou desligar todo o som'], ['Esc', 'Fechar janelas']
    ];
    janela(`<h1>Teclas do Guardião do Portal</h1><dl class="teclas">${l.map(([k, v]) => `<dt>${k.split(' ').map(x => /^[·+]$/.test(x) ? x : `<kbd>${esc(x)}</kbd>`).join(' ')}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <p class="janela-txt ajuda-nota">Carregar no logótipo, no canto de cima à esquerda, leva ao ecrã inicial e deixa o jogo em pausa: dali dá para continuar ou recomeçar.</p>`, 'ajuda');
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
      <p class="janela-txt">${tr('Os pontos voltam a zero e o jogo recomeça do início. As famílias, os avatares, os jogadores e a ordem do jogo ficam como estão.')}</p>
      <div class="acoes"><button class="btn" data-acao="novo-jogo-sim">Recomeçar</button><button class="btn sec" data-acao="fechar-janela">Cancelar</button></div>`, 'confirmar');
  }

  /* ================= Choque Virtual ================= */
  const Choque = {
    fase: 'fechado', tempos: {}, t0: 0, tm: [],
    abrir() {
      this.fase = 'pronto'; this.tempos = {};
      const n = E.familias.length;
      janela(`
        <h1 class="louco">Choque Virtual</h1>
        <p class="choque-estado" id="choque-estado">${tr('Um dedo de cada família na sua tecla. Quando o ecrã ficar verde, carreguem. O mais lento leva o choque, e quem carregar antes do tempo também.')}</p>
        <div class="choque-pistas ${n > 5 ? 'muitas' : ''}" style="--cols:${n > 5 ? Math.ceil(n / 2) : n}">${fams().map((f, i) => `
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
      if (!f) return;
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
    construirRoteiro();   // quem joga mudou: as perguntas sobre quem não tem jogadores não saem
    placarSujo = true; guardar();
    if (atual().tipo !== 'config') return;
    redesenharConfig();
    if (foco) $(foco)?.focus();
  }
  /* Redesenha a configuração sem fazer saltar as listas que deslizam (as famílias para o lado, as perguntas para baixo) */
  function redesenharConfig() {
    const ROLAM = '.config-grelha, .plano-col', antes = $$(ROLAM).map(el => [el.scrollLeft, el.scrollTop]);
    mostrar(0, true);
    $$(ROLAM).forEach((el, i) => { if (antes[i]) { el.scrollLeft = antes[i][0]; el.scrollTop = antes[i][1]; } });
  }

  const troca = (l, a, b) => { if (a >= 0 && b >= 0 && a < l.length && b < l.length) [l[a], l[b]] = [l[b], l[a]]; };
  /* Entrou ou saiu uma família: acerta os pontos, limpa o que era de quem já não joga e refaz as perguntas e os diapositivos */
  function familiasMudaram() {
    const ids = new Set(E.familias.map(f => f.id)), so = o => { for (const id of Object.keys(o || {})) if (!ids.has(id)) delete o[id]; };
    for (const f of E.familias) if (typeof E.pontos[f.id] !== 'number') E.pontos[f.id] = 0;
    so(E.pontos); so(E.jogou);
    for (const d of Object.values(E.duelos)) { d.ordem = (d.ordem || []).filter(id => ids.has(id)); so(d.jogadores); so(d.palpites); so(d.twist); }
    for (const p of Object.values(E.perguntas)) p.acertaram = (p.acertaram || []).filter(id => ids.has(id));
    E.plano = arranjarPlano(E.plano);
    construirRoteiro();
  }

  /* Tira uma família do jogo; as respostas já dadas às perguntas sobre ela também saem */
  function tirarFamilia(id) {
    const i = idxRonda(id), pre = `r${i >= 0 ? i : id}p`;
    E.familias = E.familias.filter(x => x.id !== id);
    for (const k of Object.keys(E.perguntas)) if (k.startsWith(pre)) delete E.perguntas[k];
  }
  /* Junta uma família: primeiro volta a que faltar das dos universos (pela ordem do js/data.js), depois vêm as novas */
  function juntarFamilia() {
    if (E.familias.length >= MAX_EQ) return;
    const usados = fams().map(f => f.avatar), avLivre = pref => (pref && !usados.includes(pref) ? pref : (Av.LISTA.find(a => !usados.includes(a.id)) || Av.LISTA[0]).id);
    const falta = D.familias.find(b => !E.familias.some(f => f.id === b.id));
    if (falta) {
      const antes = D.familias.slice(0, D.familias.indexOf(falta)).filter(b => E.familias.some(f => f.id === b.id)).length;
      E.familias.splice(antes, 0, { ...familiaVazia(falta), avatar: avLivre(falta.avatar) });
      return;
    }
    const livre = (de, usa) => { let k = de; while (usa(k)) k++; return k; };
    const k = livre(1, n => E.familias.some(f => f.id === `x${n}`)), gen = livre(0, n => E.familias.some(f => f.gen === n));
    // o nome fica em branco de propósito: o jogo mostra «Família 5» ou «Equipa 5», conforme o que estiver escolhido
    E.familias.push({ id: `x${k}`, nome: '', tema: '', avatar: avLivre(), adultos: [], criancas: [], cor: corLivre(E.familias), gen });
  }
  /* «Quantas famílias jogam?»: junta as que faltam ou tira as últimas (pergunta primeiro, se tiverem gente ou pontos) */
  function mudarQuantas(n, certo) {
    n = Math.max(MIN_EQ, Math.min(MAX_EQ, Math.round(n) || 0));
    const agora = E.familias.length;
    if (n === agora) return;
    if (n > agora) {
      for (let k = agora; k < n; k++) juntarFamilia();
      familiasMudaram(); Som.ding(); refazerConfig();
      return;
    }
    const saem = fams().slice(n);
    if (!certo && saem.some(f => temGente(f) || (E.pontos[f.id] || 0) > 0)) {
      janela(`
        <h1>${tr('Ficar com')} ${NUM_F[n] || n} ${tr('famílias')}?</h1>
        <p class="janela-txt">${saem.length === 1 ? `Sai a ${esc(saem[0].nome)}` : `Saem ${saem.map(f => esc(f.nome)).join(', ')}`}, com os jogadores e os pontos.</p>
        <div class="acoes"><button class="btn" data-acao="cfg-num-sim" data-n="${n}">Ficar com ${NUM_F[n] || n}</button><button class="btn sec" data-acao="fechar-janela">Cancelar</button></div>`, 'confirmar');
      return;
    }
    saem.forEach(f => tirarFamilia(f.id));
    familiasMudaram(); fecharJanela(); Som.clique(); refazerConfig();
  }
  function porExemplo() {
    E.familias = familiasDeOrigem().map(f => ({ ...f, nome: tr(f.nome) })); E.jogou = {};
    familiasMudaram(); fecharJanela(); Som.clique(); refazerConfig(); avisar(tr('Famílias de exemplo no jogo: os nomes são inventados.'));
  }
  /* Primeira configuração: as famílias que ainda não têm ninguém, e o aviso antes de seguir sem elas */
  const faltaGente = () => fams().filter(f => !temGente(f));
  function avisarFaltaGente() {
    const l = faltaGente(), todas = l.length === E.familias.length;
    janela(`
      <h1>${tr(todas ? 'Ainda não há ninguém nas famílias' : l.length === 1 ? 'Há uma família sem ninguém' : 'Há famílias sem ninguém')}</h1>
      <p class="janela-txt">${todas ? '' : `${l.map(f => esc(f.nome)).join(', ')}. `}${tr('Sem adultos nem crianças não há perguntas sobre a família nem jogadores para os duelos.')} Podes juntá-los agora ou mais tarde, em «Configurar».</p>
      <div class="acoes"><button class="btn" data-acao="fechar-janela">Voltar a preencher</button><button class="btn sec" data-acao="cfg-pronto-sim">Seguir assim mesmo</button></div>`, 'confirmar');
  }
  /*
   * O jogo guardado pela versão anterior (noutra chave do browser). Não se carrega como jogo: só se lá vão buscar,
   * a pedido, as famílias e as pessoas, para não ser preciso escrevê-las outra vez.
   */
  let antigo;
  function jogoAntigo() {
    if (antigo === undefined) try { const s = JSON.parse(localStorage.getItem(CHAVE_ANTIGA)); antigo = s && Array.isArray(s.familias) && s.familias.length ? s : null; } catch (e) { antigo = null; }
    return antigo;
  }
  function recuperarAntigo() {
    const s = jogoAntigo();
    if (!s) return;
    const nova = o => /^x\d+$/.test(o.id), texto = v => String(v ?? '').trim().slice(0, 26), nomes = l => (Array.isArray(l) ? l : []).map(x => String(x).trim().slice(0, 22)).filter(Boolean).slice(0, 8);
    const velhas = s.familias.filter(o => o && typeof o.id === 'string').slice(0, MAX_EQ), livres = D.familias.map(b => b.id), lugar = new Map();
    const dar = (o, id) => { lugar.set(o, id); livres.splice(livres.indexOf(id), 1); };
    // as dos universos: primeiro as que ainda têm o tema de origem, depois as outras pela ordem em que estavam
    const universos = velhas.filter(o => !nova(o));
    universos.forEach(o => { const b = D.familias.find(x => livres.includes(x.id) && x.tema.toLowerCase() === texto(o.tema).toLowerCase()); if (b) dar(o, b.id); });
    universos.forEach(o => { if (!lugar.has(o) && livres.length) dar(o, livres[0]); });
    const lista = [];
    for (const o of velhas) {
      const id = lugar.get(o) || (nova(o) ? o.id : null);
      if (!id) continue;
      const avatar = Av.LISTA.some(a => a.id === o.avatar) ? o.avatar : undefined;
      lista.push({ id, nome: texto(o.nome), tema: texto(o.tema), avatar, adultos: nomes(o.adultos), criancas: nomes(o.criancas), cor: o.cor, gen: o.gen });
    }
    const ordem = id => { const k = D.familias.findIndex(b => b.id === id); return k >= 0 ? k : D.familias.length; };
    const boas = arranjarFamilias(lista.map((f, k) => ({ f, k })).sort((a, b) => ordem(a.f.id) - ordem(b.f.id) || a.k - b.k).map(x => x.f));
    if (!boas) { avisar('Não deu para recuperar o jogo anterior.'); return; }
    const usados = boas.map(f => f.avatar).filter(Boolean);
    for (const f of boas) if (!f.avatar && !D.familias.some(b => b.id === f.id)) { f.avatar = (Av.LISTA.find(a => !usados.includes(a.id)) || Av.LISTA[0]).id; usados.push(f.avatar); }
    E.familias = boas; E.desig = s.desig === 'equipas' ? 'equipas' : 'familias'; E.jogou = {};
    familiasMudaram(); Som.ding(); refazerConfig(); desenharTopo();
    avisar(`${tr('Famílias do jogo anterior recuperadas')}: ${boas.length}. Os pontos começam a zero.`);
  }

  /* O plano mudou: refaz os diapositivos e redesenha a configuração */
  function planoMudou() { construirRoteiro(); guardar(); Som.clique(); if (atual().tipo === 'config') redesenharConfig(); else mostrar(0, true); }

  const ACOES = {
    avancar, recuar, anular,
    'saltar-intro': () => fimIntro(),
    mapa: abrirMapa, ajuda: abrirAjuda, classificacao: abrirClassificacao,
    'fechar-janela': fecharJanela,
    ir(el) { const i = +el.dataset.idx, s = ROTEIRO[i]; fecharJanela(); if (s.extra && !atual().extra) { const k = E.pausa ? ROTEIRO.findIndex(x => x.id === E.pausa.id) : -1; E.voltar = k >= 0 && !ROTEIRO[k].extra ? k : E.idx; } ir(i, 0, i < E.idx ? -1 : 1); },
    'saltar-ronda'() { const i = ROTEIRO.findIndex((s, k) => k > E.idx && s.tipo === 'ronda'); if (i >= 0) { fecharJanela(); ir(i); } },
    'ir-final'() { const i = ROTEIRO.findIndex(s => s.tipo === 'final'); if (i >= 0) { fecharJanela(); ir(i); } },
    'ir-podio'() { fecharJanela(); ir(ROTEIRO.findIndex(s => s.tipo === 'podio')); },
    inicio() { if (atual().tipo === 'titulo') return; fecharJanela(); ir(ROTEIRO.findIndex(s => s.tipo === 'titulo'), 0, -1); },
    continuar() { if (!retomar()) avancar(); },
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
    'cfg-vista'(el) { cfgVista = ['ordem', 'material'].includes(el.dataset.vista) ? el.dataset.vista : 'familias'; Som.clique(); mostrar(0, true); },
    'cfg-festejo-tipo'(el) {
      const f = festejoAtual();
      E.festejo = { tipo: el.dataset.tipo === 'outro' ? 'outro' : 'ano', ano: f.ano, texto: f.texto };
      guardar(); Som.clique(); mostrar(0, true);
    },
    'cfg-festejo-ano'(el) {
      const f = festejoAtual(), a = el.dataset.ano;
      E.festejo = { tipo: 'ano', ano: a === 'auto' ? null : (Math.round(+a) || null), texto: f.texto };
      guardar(); Som.clique(); mostrar(0, true);
    },
    'ver-duelo': el => { Som.clique(); abrirDuelo(el.dataset.d, !!el.dataset.cat); },
    catalogo: el => { Som.clique(); abrirCatalogo(el.dataset.modo || 'ver', el.dataset.g); },
    'catalogo-voltar'() { Som.clique(); if (cat) abrirCatalogo(cat.modo, cat.g); else fecharJanela(); },
    mat(el) { const k = el.dataset.k; if (E.material[k]) delete E.material[k]; else E.material[k] = true; guardar(); Som.clique(); mostrar(0, true); },
    'mat-limpar'() { E.material = {}; guardar(); Som.clique(); mostrar(0, true); },
    'plano-ronda'(el) { troca(E.plano.rondas, +el.dataset.k, +el.dataset.k + +el.dataset.d); planoMudou(); },
    'plano-ronda-on'(el) { const r = E.plano.rondas[+el.dataset.k]; r.on = r.on === false; planoMudou(); },
    'plano-perg'(el) {   // sobe ou desce na ronda; na ponta da lista, passa para a ronda vizinha
      const rondas = E.plano.rondas, k = +el.dataset.k, j = +el.dataset.j, d = +el.dataset.d, l = rondas[k].perguntas;
      if (j + d >= 0 && j + d < l.length) troca(l, j, j + d);
      else if (rondas[k + d]) { const [q] = l.splice(j, 1); if (d < 0) rondas[k + d].perguntas.push(q); else rondas[k + d].perguntas.unshift(q); }
      planoMudou();
    },
    'plano-baralhar'() {
      const fora = new Set(E.plano.rondas.flatMap(pr => pr.perguntas.filter(q => !q.on).map(chaveP)));
      espalharPerguntas(E.plano.rondas, fora); planoMudou(); avisar('Perguntas baralhadas.');
    },
    'plano-perg-on'(el) { const q = E.plano.rondas[+el.dataset.k].perguntas[+el.dataset.j]; q.on = !q.on; planoMudou(); },
    'plano-anomalia'(el) { const r = E.plano.rondas[+el.dataset.k]; r.anomalia = !r.anomalia; planoMudou(); },
    'plano-duelo'(el) { const l = listaDoGrupo(el.dataset.g); if (l) troca(l, +el.dataset.j, +el.dataset.j + +el.dataset.d); planoMudou(); },
    'plano-duelo-lado'(el) {
      const grupos = gruposPlano(), g = el.dataset.g, j = +el.dataset.j, alvo = grupos[grupos.indexOf(g) + +el.dataset.d];
      const de = listaDoGrupo(g);
      if (!alvo || !de || !de[j]) return;
      listaDoGrupo(alvo).push(de.splice(j, 1)[0]);
      planoMudou();
    },
    'plano-duelo-tirar'(el) { const l = listaDoGrupo(el.dataset.g); if (l) l.splice(+el.dataset.j, 1); planoMudou(); },
    'plano-duelo-juntar'(el) {   // do catálogo para uma ronda ou para a final
      const l = listaDoGrupo(el.dataset.g), id = el.dataset.d;
      if (!l || !D.duelos[id] || !reserva().includes(id)) return;
      l.push(id);
      const onde = nomeGrupo(el.dataset.g);
      fecharJanela(); planoMudou(); avisar(`«${D.duelos[id].nome}» juntou-se ${onde}.`);
    },
    'plano-repor'() { E.plano = planoNovo(); planoMudou(); avisar('Ordem original reposta.'); },
    'escolher-avatar': el => escolherAvatar(el.dataset.fam),
    avatar(el) {
      E.familias.find(f => f.id === el.dataset.fam).avatar = el.dataset.avatar;
      fecharJanela(); Som.ding(); refazerConfig(); desenharPlacar(); humor(el.dataset.fam, 'feliz');
    },
    'cfg-tirar'(el) { E.familias.find(f => f.id === el.dataset.fam)[el.dataset.grupo].splice(+el.dataset.i, 1); Som.clique(); refazerConfig(); },
    'cfg-repor'() {
      if (!E.familias.some(temGente)) { porExemplo(); return; }
      janela(`
        <h1>${tr('Pôr as famílias de exemplo?')}</h1>
        <p class="janela-txt">${tr('Ficam quatro famílias com nomes inventados, para experimentar o jogo. As famílias e as pessoas que estão agora na configuração saem.')}</p>
        <div class="acoes"><button class="btn" data-acao="cfg-repor-sim">Pôr as de exemplo</button><button class="btn sec" data-acao="fechar-janela">Cancelar</button></div>`, 'confirmar');
    },
    'cfg-repor-sim': () => porExemplo(),
    'cfg-recuperar': () => recuperarAntigo(),
    'cfg-num': el => mudarQuantas(+el.dataset.n),
    'cfg-num-sim': el => mudarQuantas(+el.dataset.n, true),
    'cfg-pronto-sim'() { fecharJanela(); E.pronto = true; guardar(); avancar(); },
    'cfg-desig'() {
      E.desig = emEquipas() ? 'familias' : 'equipas';
      Som.clique(); refazerConfig(); desenharTopo(); avisar(emEquipas() ? 'Agora são equipas.' : 'Agora são famílias.');
    },
    'cfg-fam-tirar'(el) {
      const f = fam(el.dataset.fam);
      if (!f || E.familias.length <= MIN_EQ) return;
      janela(`
        <h1>Tirar a ${esc(f.nome)} do jogo?</h1>
        <p class="janela-txt">${tr('Saem os jogadores, os pontos e as perguntas sobre esta família.')}${idxRonda(f.id) >= 0 ? ` O ${esc(tituloRonda(idxRonda(f.id)))} continua no jogo, com os duelos e as perguntas sobre os outros. ${tr('Para a ter de volta, sobe outra vez o número de famílias.')}` : ''}</p>
        <div class="acoes"><button class="btn" data-acao="cfg-fam-tirar-sim" data-fam="${f.id}">Tirar do jogo</button><button class="btn sec" data-acao="fechar-janela">Cancelar</button></div>`, 'confirmar');
    },
    'cfg-fam-tirar-sim'(el) {
      const id = el.dataset.fam, f = fam(id);
      if (!f || E.familias.length <= MIN_EQ) return;
      tirarFamilia(id);
      familiasMudaram(); fecharJanela(); Som.clique(); refazerConfig(); avisar(`${f.nome} saiu do jogo.`);
    },
    'novo-jogo': pedirNovoJogo,
    'novo-jogo-sim'() {
      const { familias, plano, material, desig } = E; E = estadoNovo(familias, desig, true); E.plano = plano; E.material = material || {}; construirRoteiro();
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
      const s = atual(), rec = recPergunta(s), f = famDe(s.fr);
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
    sortear: () => sortear(),
    'sortear-um': el => sortear(el.dataset.fam),
    jogadores: abrirJogadores,
    jogador: el => escolherJogador(el.dataset.fam, el.dataset.nome),
    'jogador-twist': el => escolherTwist(el.dataset.fam, el.dataset.nome),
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
    'palpite-passo'(el) {   // com muitas famílias os palpites contam-se com − e +
      const rec = recDuelo(atual()), id = el.dataset.fam, d = +el.dataset.d;
      if (rec.atribuido || sorteando) return;
      rec.palpites ??= {};
      const antes = rec.palpites[id];
      rec.palpites[id] = antes === undefined ? (d > 0 ? 1 : 0) : Math.max(0, Math.min(maxPalpites(), antes + d));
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
    if (el.dataset && el.dataset.festejo === 'texto') {   // motivo do festejo escrito à mão
      E.festejo = { tipo: 'outro', ano: festejoAtual().ano, texto: el.value };
      guardar(); return;
    }
    if (!el.dataset || !el.dataset.campo) return;
    E.familias.find(f => f.id === el.dataset.fam)[el.dataset.campo] = el.value;
    placarSujo = true; guardar();
  });

  document.addEventListener('wheel', ev => {
    const g = ev.target.closest && ev.target.closest('.config-grelha.rola');
    if (!g || ev.ctrlKey || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
    const c = ev.target.closest('.config-fam');
    if (c && c.scrollHeight > c.clientHeight + 1) return;   // o cartão tem a sua própria lista para deslizar
    g.scrollLeft += ev.deltaY; ev.preventDefault();
  }, { passive: false });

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
    const m = /^Digit([0-9])$/.exec(ev.code);   // 1 a 9, e 0 para a décima família
    if (m && !janelaAberta) {
      const f = fams()[(+m[1] + 9) % 10], q = D.pontos.tecla * (ev.shiftKey ? -1 : 1);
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
    guardar();   // um jogo novo fica logo guardado, para a ordem baralhada das perguntas não mudar com um F5
    ajustar();
    mostrar(0);
    try { window.claude?.hot?.snapshot?.(() => E); } catch (e) {}
  }
  if (window.claude?.hot?.ready) window.claude.hot.ready(arrancar);
  else arrancar(window.claude?.hot?.data ?? {});

  /* Para testes e para os curiosos da consola */
  window.Jogo = { get estado() { return E; }, ROTEIRO, ir, avancar, recuar, pontuar, irPara: id => ir(ROTEIRO.findIndex(s => s.id === id)) };
})();
