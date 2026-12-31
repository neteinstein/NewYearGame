/*
 * Avatares: bonecos originais desenhados em SVG (120×120).
 * As animações vivem em css/style.css, na secção «Avatares».
 * Cada boneco tem três bocas no mesmo sítio (normal, feliz, triste); o CSS mostra a que corresponde ao humor.
 */
window.Avatares = (() => {
  'use strict';
  const T = '#1b1026'; // tinta dos contornos
  const c = `stroke="${T}" stroke-width="2.5" stroke-linejoin="round"`;

  const olho = (x, y, r = 9, p = r * 0.5) => `
    <g class="av-pisca">
      <circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${c}/>
      <g class="av-pupila"><circle cx="${x}" cy="${y}" r="${p}" fill="${T}"/><circle cx="${x - p * 0.3}" cy="${y - p * 0.35}" r="${p * 0.32}" fill="#fff"/></g>
    </g>`;

  const boca = (x, y, s = 1, normal) => `
    <g transform="translate(${x} ${y}) scale(${s})">
      <g class="b-normal">${normal || `<path d="M-10 0 Q0 9 10 0" fill="none" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/>`}</g>
      <g class="b-feliz"><path d="M-13 -3 Q0 21 13 -3 Z" fill="${T}"/><path d="M-6 7 Q0 13 6 7 Q0 3 -6 7Z" fill="#ff5d7a"/></g>
      <g class="b-triste"><path d="M-10 6 Q0 -6 10 6" fill="none" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/></g>
    </g>`;

  const lagrima = (x, y) => `<path class="av-lagrima" d="M${x} ${y} q-5 9 0 12 q5 -3 0 -12Z" fill="#6fd3ff" stroke="${T}" stroke-width="1.5"/>`;

  const petalas = () => {
    let s = '';
    for (let i = 0; i < 8; i++) s += `<ellipse cx="60" cy="18" rx="12" ry="19" fill="${i % 2 ? '#ffa94d' : '#ff6ec7'}" ${c} transform="rotate(${i * 45} 60 48)"/>`;
    return s;
  };

  const LISTA = [
    {
      id: 'flor', nome: 'Flor Zen',
      svg: () => `
        <g class="av-corpo av-balanca">
          <path d="M60 118 Q55 96 60 76" stroke="#3fa34d" stroke-width="7" fill="none" stroke-linecap="round"/>
          <path d="M59 102 Q42 92 36 104 Q50 112 59 102Z" fill="#3fa34d" ${c}/>
          <g class="av-roda-lenta" style="transform-origin:60px 48px">${petalas()}</g>
          <circle cx="60" cy="48" r="26" fill="#ffd84d" ${c}/>
          <path d="M40 43 H80" stroke="${T}" stroke-width="3"/>
          <circle cx="49" cy="45" r="10" fill="#7b2cbf" ${c}/><circle cx="71" cy="45" r="10" fill="#7b2cbf" ${c}/>
          <path class="av-brilho" d="M44 42 l5 -4 M66 42 l5 -4" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
          ${boca(60, 60, 0.85)}
          ${lagrima(42, 56)}
        </g>`
    },
    {
      id: 'carrinha', nome: 'Pão-de-Forma',
      svg: () => `
        <g class="av-fumo"><circle cx="8" cy="88" r="5" fill="#cfc6dd"/><circle cx="3" cy="78" r="3.5" fill="#cfc6dd"/></g>
        <g class="av-corpo av-saltita">
          <rect x="14" y="30" width="92" height="64" rx="18" fill="#ff8c42" ${c}/>
          <path d="M14 64 H106 V78 Q106 94 90 94 H30 Q14 94 14 78Z" fill="#fff3d6" ${c}/>
          <path d="M60 30 V64" stroke="${T}" stroke-width="2.5"/>
          <rect x="23" y="38" width="31" height="23" rx="8" fill="#bdeaff" ${c}/>
          <rect x="66" y="38" width="31" height="23" rx="8" fill="#bdeaff" ${c}/>
          <g class="av-pupila"><circle cx="40" cy="51" r="5.5" fill="${T}"/><circle cx="80" cy="51" r="5.5" fill="${T}"/></g>
          <circle cx="25" cy="78" r="5" fill="#ffe14d" ${c}/><circle cx="95" cy="78" r="5" fill="#ffe14d" ${c}/>
          ${boca(60, 76, 0.8)}
          <g class="av-roda" style="transform-origin:35px 97px"><circle cx="35" cy="97" r="11" fill="${T}"/><circle cx="35" cy="97" r="4.5" fill="#e6e0f0"/><path d="M35 87 V107 M25 97 H45" stroke="#8d86a0" stroke-width="2"/></g>
          <g class="av-roda" style="transform-origin:85px 97px"><circle cx="85" cy="97" r="11" fill="${T}"/><circle cx="85" cy="97" r="4.5" fill="#e6e0f0"/><path d="M85 87 V107 M75 97 H95" stroke="#8d86a0" stroke-width="2"/></g>
          <g class="av-balanca" style="transform-origin:60px 30px"><circle cx="60" cy="20" r="6" fill="#ffd84d" ${c}/><circle cx="60" cy="10" r="5" fill="#ff6ec7" ${c}/><circle cx="50" cy="20" r="5" fill="#ff6ec7" ${c}/><circle cx="70" cy="20" r="5" fill="#ff6ec7" ${c}/><circle cx="60" cy="20" r="4" fill="#ffd84d"/></g>
          ${lagrima(28, 62)}
        </g>`
    },
    {
      id: 'robo', nome: 'Robô Bip',
      svg: () => `
        <g class="av-corpo av-flutua">
          <path d="M60 26 V12" stroke="${T}" stroke-width="3.5"/>
          <circle class="av-luz" cx="60" cy="9" r="6.5" fill="#ff3d3d" ${c}/>
          <rect x="11" y="42" width="13" height="22" rx="5" fill="#9aa5b1" ${c}/><rect x="96" y="42" width="13" height="22" rx="5" fill="#9aa5b1" ${c}/>
          <rect x="22" y="24" width="76" height="58" rx="16" fill="#4cc9f0" ${c}/>
          <rect x="30" y="31" width="60" height="32" rx="12" fill="#12314a" ${c}/>
          ${olho(60, 47, 13, 6.5)}
          ${boca(60, 72, 0.8, `<rect x="-15" y="-5" width="30" height="10" rx="3" fill="${T}"/><path d="M-9 -5 V5 M-3 -5 V5 M3 -5 V5 M9 -5 V5" stroke="#4cc9f0" stroke-width="1.6"/>`)}
          <rect x="38" y="84" width="44" height="26" rx="9" fill="#9aa5b1" ${c}/>
          <circle class="av-luz" cx="60" cy="97" r="5" fill="#ffe14d" ${c}/>
          <path class="av-acena" style="transform-origin:82px 92px" d="M82 92 q16 -3 19 -20" stroke="${T}" stroke-width="6" fill="none" stroke-linecap="round"/>
          <path class="av-acena2" style="transform-origin:38px 92px" d="M38 92 q-14 4 -18 14" stroke="${T}" stroke-width="6" fill="none" stroke-linecap="round"/>
          ${lagrima(40, 60)}
        </g>`
    },
    {
      id: 'alien', nome: 'Zorg, o Zarolho',
      svg: () => `
        <g class="av-corpo av-balanca">
          <path d="M40 46 Q34 34 36 24 M60 40 V16 M80 46 Q86 34 84 24" stroke="#4bb030" stroke-width="6" fill="none" stroke-linecap="round"/>
          <path d="M20 74 Q20 40 60 38 Q100 40 100 74 Q100 106 60 110 Q20 106 20 74Z" fill="#7ae04c" ${c}/>
          <ellipse cx="36" cy="84" rx="7" ry="4.5" fill="#5cc433"/><ellipse cx="86" cy="62" rx="5" ry="3.5" fill="#5cc433"/><ellipse cx="78" cy="96" rx="4" ry="3" fill="#5cc433"/>
          ${olho(36, 22, 10)}${olho(60, 14, 11.5)}${olho(84, 22, 10)}
          ${boca(60, 78, 1.25, `<path d="M-13 0 Q0 11 13 0" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round"/><path d="M1 5 q3 13 9 2Z" fill="#ff5d7a" stroke="${T}" stroke-width="2"/>`)}
          ${lagrima(30, 66)}
        </g>`
    },
    {
      id: 'pe', nome: 'Pé Peludo',
      svg: () => `
        <g class="av-corpo av-saltita">
          <circle cx="36" cy="34" r="13.5" fill="#f2b48a" ${c}/><circle cx="55" cy="27" r="10.5" fill="#f2b48a" ${c}/>
          <circle cx="70" cy="28" r="9.5" fill="#f2b48a" ${c}/><circle cx="82" cy="33" r="8.5" fill="#f2b48a" ${c}/><circle cx="92" cy="41" r="7.5" fill="#f2b48a" ${c}/>
          <path d="M22 60 Q18 38 60 38 Q100 38 99 60 Q100 96 83 111 Q60 123 40 112 Q22 98 22 60Z" fill="#f2b48a" ${c}/>
          <path d="M29 30 q7 -7 14 0 M49 22 q6 -5 12 0 M65 24 q5 -5 10 0" stroke="#ffe3cf" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path class="av-fita" style="transform-origin:60px 56px" d="M36 56 q3 -13 7 -1 q3 -15 8 -1 q3 -14 8 -1 q3 -15 8 -1 q3 -13 7 0" stroke="#6b3e1f" stroke-width="4" fill="none" stroke-linecap="round"/>
          <circle cx="38" cy="88" r="6" fill="#ff9d8a" opacity=".7"/><circle cx="82" cy="88" r="6" fill="#ff9d8a" opacity=".7"/>
          ${olho(48, 74, 9)}${olho(72, 74, 9)}
          ${boca(60, 94, 1)}
          ${lagrima(34, 80)}
        </g>`
    },
    {
      id: 'porta', nome: 'Porta Redonda',
      svg: () => `
        <path d="M8 112 q8 -14 14 0 q6 -16 12 0 M88 112 q6 -15 12 0 q5 -12 10 0" stroke="#3fa34d" stroke-width="4" fill="none" stroke-linecap="round"/>
        <g class="av-corpo av-balanca">
          <circle cx="60" cy="62" r="51" fill="#b08968" ${c}/>
          <path d="M60 11 V20 M24 26 l6 7 M96 26 l-6 7 M9 62 h9 M111 62 h-9" stroke="${T}" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="60" cy="62" r="42" fill="#3f9d4f" ${c}/>
          <path d="M39 26 V98 M60 20 V104 M81 26 V98" stroke="#2c7a3b" stroke-width="2.5"/>
          <path d="M19 48 h17 M19 78 h17" stroke="${T}" stroke-width="5.5" stroke-linecap="round"/>
          ${olho(46, 50, 8.5)}${olho(74, 50, 8.5)}
          <g class="av-pulsa"><circle cx="60" cy="67" r="8" fill="#ffc94a" ${c}/><circle cx="57.5" cy="64.5" r="2.5" fill="#fff6d6"/></g>
          ${boca(60, 86, 0.9)}
          ${lagrima(34, 58)}
        </g>`
    },
    {
      id: 'nuvem', nome: 'Nuvem Furiosa',
      svg: () => `
        <path class="av-raio" d="M58 84 L43 104 H56 L49 119 L75 96 H62 L69 84Z" fill="#ffe14d" ${c}/>
        <g class="av-corpo av-treme-leve">
          <path d="M28 84 Q8 84 10 64 Q12 48 28 47 Q30 27 52 26 Q70 19 81 36 Q102 32 107 52 Q119 62 109 77 Q102 86 90 84Z" fill="#5c6784" ${c}/>
          <path d="M30 76 Q20 74 21 64" stroke="#7d89a8" stroke-width="4" fill="none" stroke-linecap="round"/>
          ${olho(44, 60, 8.5)}${olho(76, 60, 8.5)}
          <path d="M31 45 L53 54 M89 45 L67 54" stroke="${T}" stroke-width="5.5" stroke-linecap="round"/>
          ${boca(60, 75, 0.9, `<rect x="-23" y="-8" width="46" height="15" rx="3" fill="${T}"/><text x="0" y="4" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="11" fill="#ffe14d">#$@!</text>`)}
          ${lagrima(34, 68)}
        </g>`
    },
    {
      id: 'galinha', nome: 'Galinha em Pânico',
      svg: () => `
        <g class="av-gota"><path d="M14 30 q-4 8 0 10 q4 -2 0 -10Z M106 26 q-4 8 0 10 q4 -2 0 -10Z" fill="#6fd3ff" stroke="${T}" stroke-width="1.5"/></g>
        <g class="av-corpo av-treme">
          <path d="M50 110 V119 M70 110 V119 M44 119 H56 M64 119 H76" stroke="#ffa62b" stroke-width="4" stroke-linecap="round"/>
          <path d="M46 30 q-6 -14 6 -13 q2 -10 10 -4 q9 -5 10 6 q8 4 -1 12Z" fill="#ff3d3d" ${c}/>
          <path class="av-acena2" style="transform-origin:26px 72px" d="M26 72 q-20 -4 -17 -24 q9 8 17 6Z" fill="#fff8ee" ${c}/>
          <path class="av-acena" style="transform-origin:94px 72px" d="M94 72 q20 -4 17 -24 q-9 8 -17 6Z" fill="#fff8ee" ${c}/>
          <ellipse cx="60" cy="70" rx="36" ry="41" fill="#fff8ee" ${c}/>
          ${olho(46, 54, 11.5, 3.5)}${olho(74, 54, 11.5, 3.5)}
          <path d="M53 84 q7 12 14 0Z" fill="#ff3d3d" ${c}/>
          ${boca(60, 72, 1, `<path d="M-10 -3 L0 -11 L10 -3Z" fill="#ffa62b" stroke="${T}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-9 -1 L0 14 L9 -1Z" fill="#ff7b1c" stroke="${T}" stroke-width="2.5" stroke-linejoin="round"/>`)}
          ${lagrima(32, 60)}
        </g>`
    },
    {
      id: 'cato', nome: 'Sargento Cato',
      svg: () => `
        <g class="av-corpo av-marcha">
          <path d="M38 98 H82 L78 118 H42Z" fill="#c2703d" ${c}/>
          <path d="M42 74 H30 Q21 74 21 64 V54" stroke="${T}" stroke-width="16" fill="none" stroke-linecap="round"/>
          <path d="M42 74 H30 Q21 74 21 64 V54" stroke="#4f9d4a" stroke-width="11" fill="none" stroke-linecap="round"/>
          <g class="av-continencia" style="transform-origin:80px 66px">
            <path d="M78 66 H92 Q99 66 99 58 V44" stroke="${T}" stroke-width="16" fill="none" stroke-linecap="round"/>
            <path d="M78 66 H92 Q99 66 99 58 V44" stroke="#4f9d4a" stroke-width="11" fill="none" stroke-linecap="round"/>
          </g>
          <rect x="40" y="30" width="40" height="72" rx="20" fill="#4f9d4a" ${c}/>
          <path d="M48 64 v6 M72 88 v6 M52 92 v5 M70 60 v5" stroke="#2f6b2b" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M34 42 Q34 14 60 14 Q86 14 86 42Z" fill="#6b7a3f" ${c}/>
          <rect x="29" y="39" width="62" height="8" rx="4" fill="#55632f" ${c}/>
          <path d="M60 20 l2.6 5.4 6 .8 -4.4 4.2 1 6 -5.2 -2.9 -5.2 2.9 1 -6 -4.4 -4.2 6 -.8Z" fill="#ffc94a" stroke="${T}" stroke-width="1.5"/>
          ${olho(51, 57, 6.5)}${olho(69, 57, 6.5)}
          <path d="M43 49 H57 M63 49 H77" stroke="${T}" stroke-width="4" stroke-linecap="round"/>
          <path d="M43 74 Q52 65 60 71 Q68 65 77 74 Q68 80 60 75 Q52 80 43 74Z" fill="${T}"/>
          ${boca(60, 85, 0.65)}
          ${lagrima(44, 64)}
        </g>`
    },
    {
      id: 'malagueta', nome: 'Malagueta Comando',
      svg: () => `
        <g class="av-corpo av-balanca">
          <path d="M61 24 q-3 -13 9 -16" stroke="#3fa34d" stroke-width="7" fill="none" stroke-linecap="round"/>
          <path d="M38 32 Q60 16 82 32 Q94 62 78 92 Q66 113 42 115 Q57 99 49 84 Q28 60 38 32Z" fill="#e5262a" ${c}/>
          <path d="M46 40 Q42 54 47 66" stroke="#ff7a70" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path class="av-fita" style="transform-origin:86px 46px" d="M85 44 q15 -3 21 8 M85 48 q13 6 15 19" stroke="${T}" stroke-width="5" fill="none" stroke-linecap="round"/>
          <path d="M35 41 Q60 29 86 41 L87 52 Q60 41 36 52Z" fill="${T}"/>
          ${olho(52, 62, 7.5)}${olho(73, 62, 7.5)}
          <path d="M43 53 L58 58 M82 53 L67 58" stroke="${T}" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M44 72 h8 M72 73 h8" stroke="${T}" stroke-width="3" stroke-linecap="round"/>
          ${boca(62, 80, 0.8, `<path d="M-11 -3 Q0 10 11 -3Z" fill="#fff" stroke="${T}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-4 -2 V3 M3 -2 V3" stroke="${T}" stroke-width="1.5"/>`)}
          ${lagrima(42, 68)}
        </g>`
    },
    {
      id: 'lhama', nome: 'Lhama Mística',
      svg: () => `
        <g class="av-corpo av-flutua">
          <path d="M42 120 V72 H78 V120Z" fill="#f3e3c3" ${c}/>
          <path d="M42 94 H78 V104 H42Z" fill="#ff6ec7" ${c}/><path d="M42 99 H78" stroke="#ffe14d" stroke-width="3"/>
          <path d="M40 32 L33 5 L53 25Z" fill="#f3e3c3" ${c}/><path d="M80 32 L87 5 L67 25Z" fill="#f3e3c3" ${c}/>
          <ellipse cx="60" cy="52" rx="29" ry="31" fill="#f3e3c3" ${c}/>
          <path d="M44 27 q5 -13 16 -4 q11 -9 16 4 q-16 9 -32 0Z" fill="#fff" ${c}/>
          <g class="av-pulsa"><ellipse cx="60" cy="37" rx="8.5" ry="5.5" fill="#ffc94a" ${c}/><circle cx="60" cy="37" r="2.8" fill="#8a4dff"/></g>
          ${olho(47, 51, 7.5)}${olho(73, 51, 7.5)}
          <path d="M39 47 Q47 42 55 47 M65 47 Q73 42 81 47" stroke="${T}" stroke-width="3" fill="none" stroke-linecap="round"/>
          <ellipse cx="60" cy="69" rx="17" ry="12.5" fill="#fff8ee" ${c}/>
          <path d="M56 63 L60 67 L64 63 M60 67 V70" stroke="${T}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <g class="av-masca">${boca(60, 74, 0.6)}</g>
          ${lagrima(40, 58)}
        </g>`
    },
    {
      id: 'polvo', nome: 'Polvo do Portal',
      svg: () => `
        <ellipse cx="60" cy="98" rx="47" ry="13" fill="#1b0a2e"/>
        <path class="av-traco" d="M13 98 A47 13 0 0 1 107 98" fill="none" stroke="#ff8a1f" stroke-width="5" stroke-dasharray="5 7" stroke-linecap="round"/>
        <g class="av-corpo av-sobe">
          <path class="av-acena2" style="transform-origin:34px 92px" d="M34 92 q-20 -8 -18 -30 q2 -9 9 -4" stroke="${T}" stroke-width="13" fill="none" stroke-linecap="round"/>
          <path class="av-acena2" style="transform-origin:34px 92px" d="M34 92 q-20 -8 -18 -30 q2 -9 9 -4" stroke="#9b5de5" stroke-width="8.5" fill="none" stroke-linecap="round"/>
          <path class="av-acena" style="transform-origin:86px 92px" d="M86 92 q20 -8 18 -30 q-2 -9 -9 -4" stroke="${T}" stroke-width="13" fill="none" stroke-linecap="round"/>
          <path class="av-acena" style="transform-origin:86px 92px" d="M86 92 q20 -8 18 -30 q-2 -9 -9 -4" stroke="#9b5de5" stroke-width="8.5" fill="none" stroke-linecap="round"/>
          <path d="M30 96 Q24 32 60 28 Q96 32 90 96Z" fill="#9b5de5" ${c}/>
          <circle cx="44" cy="42" r="4" fill="#c39bff"/><circle cx="78" cy="38" r="3" fill="#c39bff"/><circle cx="70" cy="46" r="2" fill="#c39bff"/>
          ${olho(48, 62, 9.5)}${olho(72, 62, 9.5)}
          ${boca(60, 80, 0.8, `<circle r="5.5" fill="${T}"/>`)}
          ${lagrima(36, 70)}
        </g>
        <path class="av-traco" d="M13 98 A47 13 0 0 0 107 98" fill="none" stroke="#ffc94a" stroke-width="5" stroke-dasharray="5 7" stroke-linecap="round"/>`
    },
    {
      id: 'tosta', nome: 'Tosta Feiticeira',
      svg: () => `
        <g class="av-corpo av-saltita">
          <path d="M26 56 Q16 40 34 35 Q60 26 86 35 Q104 40 94 56 V106 Q94 114 86 114 H34 Q26 114 26 106Z" fill="#f6d190" stroke="#8a5a2b" stroke-width="6" stroke-linejoin="round"/>
          <rect x="66" y="90" width="19" height="13" rx="3" fill="#fff3a6" stroke="${T}" stroke-width="2" transform="rotate(-10 75 96)"/>
          <circle cx="40" cy="82" r="6" fill="#ff9db0" opacity=".8"/><circle cx="80" cy="82" r="6" fill="#ff9db0" opacity=".8"/>
          ${olho(46, 68, 8.5)}${olho(74, 68, 8.5)}
          ${boca(60, 84, 0.9)}
          <g class="av-balanca" style="transform-origin:60px 38px">
            <path d="M34 38 L64 0 L71 14 L88 38Z" fill="#5a2ea6" ${c}/>
            <ellipse cx="60" cy="38" rx="39" ry="7.5" fill="#6b3cc4" ${c}/>
            <path d="M58 16 l2 4 4.4 .6 -3.2 3.1 .8 4.4 -4 -2.1 -4 2.1 .8 -4.4 -3.2 -3.1 4.4 -.6Z" fill="#ffc94a" stroke="${T}" stroke-width="1.2"/>
            <circle cx="72" cy="27" r="2.4" fill="#ffc94a"/><circle cx="48" cy="30" r="1.8" fill="#ffc94a"/>
          </g>
          ${lagrima(34, 76)}
        </g>`
    },
    {
      id: 'fantasma', nome: 'Fantasma Glitch',
      svg: () => {
        const corpo = 'M24 110 V54 Q24 16 60 16 Q96 16 96 54 V110 L84 99 L72 110 L60 99 L48 110 L36 99Z';
        return `
        <g class="av-corpo av-flutua">
          <path class="av-glitch1" d="${corpo}" fill="#2de2e6" opacity=".75"/>
          <path class="av-glitch2" d="${corpo}" fill="#ff3d9a" opacity=".75"/>
          <path d="${corpo}" fill="#f4f0ff" ${c}/>
          <circle cx="38" cy="70" r="6" fill="#ffb3c7" opacity=".8"/><circle cx="82" cy="70" r="6" fill="#ffb3c7" opacity=".8"/>
          ${olho(46, 52, 10)}${olho(74, 52, 10)}
          ${boca(60, 74, 1, `<ellipse rx="7" ry="9" fill="${T}"/>`)}
          ${lagrima(34, 62)}
        </g>`;
      }
    },
    {
      id: 'capivara', nome: 'Capivara Sem Stress',
      svg: () => `
        <ellipse cx="60" cy="108" rx="54" ry="11" fill="#2a7fb5" ${c}/>
        <g class="av-fumo"><circle cx="13" cy="86" r="5" fill="#d9f1ff" opacity=".85"/><circle cx="21" cy="76" r="3.5" fill="#d9f1ff" opacity=".85"/></g>
        <g class="av-corpo av-flutua">
          <g class="av-continencia" style="transform-origin:35px 42px"><ellipse cx="29" cy="38" rx="7" ry="8" fill="#8a5a33" ${c}/><ellipse cx="29" cy="39" rx="3" ry="4" fill="#e8a98a"/></g>
          <ellipse cx="91" cy="38" rx="7" ry="8" fill="#8a5a33" ${c}/><ellipse cx="91" cy="39" rx="3" ry="4" fill="#e8a98a"/>
          <path d="M20 66 Q20 30 60 30 Q100 30 100 66 V96 Q100 114 60 114 Q20 114 20 96Z" fill="#b98a5a" ${c}/>
          <path d="M33 84 Q33 64 60 64 Q87 64 87 84 V96 Q87 110 60 110 Q33 110 33 96Z" fill="#d3aa7c" ${c}/>
          <path d="M47 72 Q60 65 73 72 Q73 82 60 82 Q47 82 47 72Z" fill="#5b3a22" ${c}/>
          <ellipse cx="54.5" cy="74" rx="2.4" ry="3" fill="${T}"/><ellipse cx="65.5" cy="74" rx="2.4" ry="3" fill="${T}"/>
          ${olho(36, 56, 7)}${olho(84, 56, 7)}
          <path d="M27.5 55 A8.5 8.5 0 0 1 44.5 55Z" fill="#9c7046" ${c}/><path d="M75.5 55 A8.5 8.5 0 0 1 92.5 55Z" fill="#9c7046" ${c}/>
          <g class="av-masca">${boca(60, 93, 0.75, `<path d="M-10 -3 Q-5 4 0 -2 Q5 4 10 -3" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round"/><rect x="-4.5" y="0" width="9" height="8" rx="1.5" fill="#fff" stroke="${T}" stroke-width="2"/><path d="M0 0 V8" stroke="${T}" stroke-width="1.5"/>`)}</g>
          <g class="av-balanca" style="transform-origin:60px 31px">
            <circle cx="60" cy="20" r="12" fill="#ff9f1c" ${c}/>
            <path d="M60 9 q7 -9 15 -3 q-7 7 -15 3Z" fill="#3fa34d" ${c}/>
            <path d="M53 15 q3 -4 7 -4" stroke="#ffd08a" stroke-width="3" fill="none" stroke-linecap="round"/>
          </g>
          ${lagrima(28, 64)}
        </g>
        <path d="M6 108 Q60 97 114 108 Q114 120 60 120 Q6 120 6 108Z" fill="#4db4e8" opacity=".9"/>
        <path class="av-traco" d="M10 108 Q60 98 110 108" fill="none" stroke="#d9f1ff" stroke-width="3" stroke-dasharray="5 7" stroke-linecap="round"/>`
    },
    {
      /* Vilão espacial de capacete, capa e respiração pesada: desenho original, só a piscar o olho ao género */
      id: 'lorde', nome: 'Lorde Asmático',
      svg: () => `
        <circle class="av-pulsa" cx="60" cy="64" r="46" fill="#e0123c" opacity=".3"/>
        <g class="av-balanca" style="transform-origin:60px 70px"><path d="M32 72 Q12 96 14 118 H106 Q108 96 88 72Z" fill="#8a1730" ${c}/></g>
        <g class="av-corpo">
          <path d="M41 118 V90 Q41 80 60 80 Q79 80 79 90 V118Z" fill="#3b3557" ${c}/>
          <rect x="49" y="93" width="22" height="14" rx="3" fill="#15101f" stroke="#a9a2cf" stroke-width="1.5"/>
          <circle class="av-luz" cx="54.5" cy="98" r="2.4" fill="#ff3d3d"/><circle class="av-brilho" cx="60" cy="98" r="2.4" fill="#3ddc84"/><rect x="63.5" y="96" width="5" height="4" rx="1" fill="#4cc9f0"/>
          <path d="M52 103.5 H68" stroke="#a9a2cf" stroke-width="1.5"/>
          <path d="M24 58 Q24 12 60 12 Q96 12 96 58 L104 80 Q60 94 16 80Z" fill="#3b3557" ${c}/>
          <path d="M36 30 Q44 19 57 18" stroke="#a9a2cf" stroke-width="4.5" fill="none" stroke-linecap="round"/>
          <path d="M60 12 V30" stroke="${T}" stroke-width="2.5"/>
          <path d="M32 52 Q60 38 88 52 V70 Q60 86 32 70Z" fill="#6a6388" ${c}/>
          ${olho(46, 59, 9)}${olho(74, 59, 9)}
          <path d="M33 46 L55 53 M87 46 L65 53" stroke="${T}" stroke-width="5.5" stroke-linecap="round"/>
          <circle cx="33" cy="73" r="4.5" fill="#a9a2cf" ${c}/><circle cx="87" cy="73" r="4.5" fill="#a9a2cf" ${c}/>
          ${boca(60, 76, 0.8, `<path d="M-9 -5 H9 L13 7 H-13Z" fill="#15101f" stroke="#cfc9ea" stroke-width="1.8" stroke-linejoin="round"/><path d="M-4.5 -5 L-6.5 7 M0 -5 V7 M4.5 -5 L6.5 7" stroke="#cfc9ea" stroke-width="1.6"/>`)}
          ${lagrima(34, 68)}
        </g>
        <g class="av-acena" style="transform-origin:95px 102px">
          <path d="M95 100 L112 42" stroke="#ff2d2d" stroke-width="8" stroke-linecap="round"/>
          <path d="M95 100 L112 42" stroke="#ffe1e1" stroke-width="3" stroke-linecap="round"/>
          <path d="M92.5 110 L96 97" stroke="#a9a2cf" stroke-width="8" stroke-linecap="round"/>
          <circle cx="93" cy="106" r="6" fill="#3b3557" ${c}/>
        </g>
        <g class="av-fumo"><circle cx="40" cy="88" r="4.5" fill="#e6e0f7"/><circle cx="33" cy="82" r="3" fill="#e6e0f7"/></g>
        <g transform="translate(120 0) scale(-1 1)"><g class="av-fumo" style="animation-delay:-.7s"><circle cx="40" cy="88" r="4.5" fill="#e6e0f7"/><circle cx="33" cy="82" r="3" fill="#e6e0f7"/></g></g>`
    },
    {
      /* Herói de filme de acção dos anos 80: fita vermelha na testa, cabeleira, pinturas de guerra e bíceps a dar a dar. Desenho original, só a piscar o olho ao género */
      id: 'ramboia', nome: 'Zé Ramboia',
      svg: () => `
        <g class="av-corpo av-treme-leve">
          <path d="M27 96 Q10 98 13 117" stroke="${T}" stroke-width="17" fill="none" stroke-linecap="round"/>
          <path d="M27 96 Q10 98 13 117" stroke="#d99a66" stroke-width="12" fill="none" stroke-linecap="round"/>
          <path d="M20 120 V100 Q20 84 40 82 H80 Q100 84 100 100 V120Z" fill="#d99a66" ${c}/>
          <path d="M43 101 Q51 108 59 101 M61 101 Q69 108 77 101 M60 108 V120" stroke="#a86a3c" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <path d="M33 87 L88 119" stroke="${T}" stroke-width="13" stroke-linecap="round"/>
          <path d="M33 87 L88 119" stroke="#6b4a2b" stroke-width="8.5" stroke-linecap="round"/>
          <path d="M45.5 91 l-3 5.2 M56.5 97.4 l-3 5.2 M67.5 103.8 l-3 5.2 M78.5 110.2 l-3 5.2" stroke="#ffc94a" stroke-width="4" stroke-linecap="round"/>
          <path d="M28 46 Q22 12 60 11 Q98 12 92 46 Q99 68 91 88 Q83 82 82 64 H38 Q37 82 29 88 Q21 68 28 46Z" fill="#4a2c19" ${c}/>
          <path d="M50 70 H70 V88 H50Z" fill="#c98a58"/>
          <g class="av-continencia" style="transform-origin:95px 97px">
            <path d="M93 97 Q113 101 109 82 V76" stroke="${T}" stroke-width="18" fill="none" stroke-linecap="round"/>
            <path d="M93 97 Q113 101 109 82 V76" stroke="#d99a66" stroke-width="13" fill="none" stroke-linecap="round"/>
            <path d="M99 92 Q105 86 111 91" stroke="#a86a3c" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            <circle cx="109" cy="70" r="8.5" fill="#d99a66" ${c}/>
            <path d="M104 68 h10 M104.5 72.5 h9" stroke="#a86a3c" stroke-width="2" stroke-linecap="round"/>
          </g>
          <path d="M35 44 Q35 21 60 21 Q85 21 85 44 V62 Q85 81 60 81 Q35 81 35 62Z" fill="#e3a673" ${c}/>
          <path d="M39 66 Q60 86 81 66 Q81 79 60 80 Q39 79 39 66Z" fill="#b97f52" opacity=".6"/>
          <path d="M34 43 Q31 14 60 14 Q89 14 86 43 Q73 27 60 30 Q47 27 34 43Z" fill="#4a2c19"/>
          <path d="M36 26 Q44 15 57 14.5 M30 60 Q28 72 31 80 M90 60 Q92 72 89 80" stroke="#7a4d2e" stroke-width="3" fill="none" stroke-linecap="round"/>
          <g class="av-fita" style="transform-origin:33px 42px">
            <path d="M33 41 q-14 -5 -22 4 M33 45 q-12 4 -15 17" stroke="${T}" stroke-width="9" fill="none" stroke-linecap="round"/>
            <path d="M33 41 q-14 -5 -22 4 M33 45 q-12 4 -15 17" stroke="#e5262a" stroke-width="5" fill="none" stroke-linecap="round"/>
          </g>
          <path d="M33 37 Q60 27 87 37 V47 Q60 37 33 47Z" fill="#e5262a" ${c}/>
          <path d="M40 38.5 Q60 31 80 38.5" stroke="#ff7a70" stroke-width="2" fill="none" stroke-linecap="round"/>
          <circle cx="33" cy="42" r="5" fill="#e5262a" ${c}/>
          ${olho(49, 56, 6.5)}${olho(71, 56, 6.5)}
          <path d="M40 47 L56 52.5 M80 47 L64 52.5" stroke="${T}" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M38 63 l7 2.5 M38 68 l7 2.5 M82 63 l-7 2.5 M82 68 l-7 2.5" stroke="#2f4a26" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M60 58 q-4 6 1 7.5" stroke="#a86a3c" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          ${boca(60, 72, 0.7, `<path d="M-11 -3 Q0 -7 12 -1 L9 6 Q0 3 -9 5Z" fill="#fff" stroke="${T}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-4 -4 V4 M3 -4 V4" stroke="${T}" stroke-width="1.5"/>`)}
          ${lagrima(40, 62)}
        </g>
        <g class="av-gota"><path d="M101 52 q-3.5 7 0 9 q3.5 -2 0 -9Z" fill="#6fd3ff" stroke="${T}" stroke-width="1.5"/></g>`
    }
  ];

  const porId = id => LISTA.find(a => a.id === id) || LISTA[0];

  /* Devolve o SVG do avatar. O atraso negativo dessincroniza as animações de bonecos iguais. */
  function svg(id) {
    const a = porId(id);
    const d = -(Math.random() * 3).toFixed(2);
    return `<svg class="avatar" viewBox="0 0 120 120" role="img" aria-label="${a.nome}" style="--d:${d}s">${a.svg()}</svg>`;
  }

  return { LISTA, porId, svg };
})();
