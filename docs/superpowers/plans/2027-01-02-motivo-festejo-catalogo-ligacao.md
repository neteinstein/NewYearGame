# Motivo do festejo, duelos 4+ e nova ligação — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deixar o motivo do festejo configurável (passagem de ano com ano à escolha, ou motivo livre), juntar ~20 duelos de 4+ ao catálogo e apontar as ligações "Jogo original" para o novo GitHub Pages.

**Architecture:** Jogo de página única em JS baunilha (IIFE em `js/game.js`, conteúdo em `js/data.js`, estado em `localStorage`). O motivo passa a ser um campo no estado (`E.festejo`) lido nos diapositivos que hoje têm texto fixo de Ano Novo. Os duelos novos são entradas de dados que caem sozinhas no catálogo de reserva. A ligação é uma troca de URL.

**Tech Stack:** HTML/CSS/JS baunilha, sem build. Verificação com Node e Playwright (pré-instalado) a partir do scratchpad; nada de testes é comprometido no repositório.

**Spec:** `docs/superpowers/specs/2027-01-02-motivo-festejo-catalogo-ligacao-design.md`

## Global Constraints

- Tudo em português de Portugal (pt-PT).
- JS baunilha, sem passo de build e sem dependências novas no repositório.
- Estado guardado em `localStorage` sob `CHAVE = 'multiverso-da-loucura:v3'`; **retrocompatível**: um estado guardado sem `E.festejo` abre como passagem de ano automática (comportamento atual).
- Textos com partes fixas passam por `tr()` (família↔equipa); valores livres do utilizador por `esc()`.
- Link novo, exato: `https://neteinstein.github.io/MultiversoDaLoucura/`.
- Sem testes comprometidos: scripts de verificação ficam no scratchpad.

## Review Focus

- **Estado antigo sem `E.festejo`** → abre com passagem de ano automática, sem rebentar (coberto na Task 1, Step test de retrocompat).
- **Motivo livre vazio ou só espaços** → trata-se como não preenchido e mostra a passagem de ano automática (Task 1).
- **Motivo livre comprido ou com `<`/`&`** → limitado a 40 caracteres e escapado com `esc()` no ecrã (Task 2).
- **Passagem de ano com ano já passado** (ex. escolher 2026 em 2027) → a contagem decrescente mostra a linha de festa em vez de tempo negativo (Task 2).
- **Catálogo maior** → os duelos novos aparecem no catálogo de reserva e o jogo constrói o roteiro à mesma (Task 3).

---

## File Structure

- `js/game.js` — estado (`estadoNovo`, `carregar`), render do separador de configuração e respetivos `ACOES`, `RENDER.titulo`, `RENDER.fim`, `rotulo`, `NOME_PARAGEM`, `relogioFim`, e as duas ligações "Jogo original".
- `js/data.js` — novas entradas no objeto `duelos`; comentários que referem pedrovicente.pt.
- `css/style.css` — regras mínimas para o bloco "Motivo do festejo" (reutiliza estilos de `.dica`/`.mini` onde der).
- `README.md` — link de Jogar, contagens do catálogo, menção ao jogo original.

---

### Task 1: Estado e configuração do motivo do festejo

**Files:**
- Modify: `js/game.js` (`estadoNovo`, `carregar`, helper `festejoAtual`, `RENDER.config`, `ACOES`)
- Modify: `css/style.css` (bloco do motivo)
- Verify: script Playwright no scratchpad

**Interfaces:**
- Produces:
  - `E.festejo` no estado: `{ tipo: 'ano', ano: number|null }` ou `{ tipo: 'outro', texto: string }`.
  - `festejoAtual()` → objeto normalizado `{ tipo, ano, texto }` com omissões resolvidas (`tipo:'ano', ano:null` por omissão).
  - `anosFestejo()` → `[a, b]` a mostrar: se `tipo==='ano'` e `ano` definido, `[ano-1, ano]`; senão o resultado de `anos()` (como hoje).
  - Ações novas em `ACOES`: `cfg-festejo-tipo` (data-tipo `ano`/`outro`), `cfg-festejo-ano` (data-ano number, ou `auto`), e input `data-festejo="texto"` tratado no handler de `input`.

- [ ] **Step 1: Escrever o teste Playwright (falha)**

Script no scratchpad `/tmp/claude-0/s/796564145920/scratchpad/t-festejo-config.mjs` que: arranca `python3 -m http.server` na pasta do repo, abre a página com `localStorage` limpo, carrega em "Configurar", e afirma:
- existe um bloco com o texto "Motivo do festejo" e dois botões "Passagem de ano" e "Outro motivo";
- clicar "Outro motivo" mostra uma caixa de texto; escrever "Festa do Zé" e recarregar mantém o valor (persistência);
- clicar "Passagem de ano" e depois o ano "2028" deixa "2028" marcado.

- [ ] **Step 2: Correr e ver falhar**

Run: `node /tmp/claude-0/s/796564145920/scratchpad/t-festejo-config.mjs`
Expected: FALHA (não existe o bloco "Motivo do festejo").

- [ ] **Step 3: Estado**

Em `estadoNovo(...)` acrescentar `festejo: { tipo: 'ano', ano: null }`. Em `carregar`, depois do `Object.assign(E, s)`, normalizar: se `E.festejo` não for objeto válido, repor `{ tipo:'ano', ano:null }`; se `tipo==='outro'`, `texto` é string aparada a 40 caracteres, e cai para `{tipo:'ano',ano:null}` se ficar vazia; se `tipo==='ano'`, `ano` é inteiro plausível (ex. 2000–2100) ou `null`.

- [ ] **Step 4: Helpers**

Adicionar `festejoAtual()` e `anosFestejo()` com as assinaturas do bloco Interfaces. `anos()` fica como está e passa a ser usado por `anosFestejo()` no caso automático.

- [ ] **Step 5: Render da configuração**

Em `RENDER.config`, no separador `familias`, acrescentar ao cabeçalho (a seguir a "Quantas famílias jogam?") um bloco "Motivo do festejo": dois botões de tipo (aria-pressed conforme `festejoAtual().tipo`); se `ano`, uma fila com "Automático" e cinco anos (do resultado de `anos()[1]` a +4) marcando o escolhido; se `outro`, um `<input data-festejo="texto" maxlength="40">` com o texto atual. Reutilizar classes `.dica`, `.cfg-num`, `.mini`.

- [ ] **Step 6: Ações**

Em `ACOES`: `cfg-festejo-tipo` define `E.festejo.tipo` (preservando `ano`/`texto` já postos), `cfg-festejo-ano` define `ano` (number ou `null` para "Automático"); no handler de `input` (onde já se trata `data-campo`), tratar `data-festejo === 'texto'` guardando `E.festejo = { tipo:'outro', texto: el.value }`. Todos com `guardar()` e `mostrar(0, true)` (o input sem redesenhar, como os outros campos).

- [ ] **Step 7: CSS mínimo**

Em `css/style.css`, regras para o bloco do motivo (espaçamento/alinhamento), reaproveitando o visual de `.cfg-quantas`.

- [ ] **Step 8: Correr e ver passar**

Run: `node /tmp/claude-0/s/796564145920/scratchpad/t-festejo-config.mjs`
Expected: PASSA.

- [ ] **Step 9: Commit**

```bash
git add js/game.js css/style.css
git commit -m "Motivo do festejo configurável: estado e configuração"
```

---

### Task 2: Mostrar o motivo no jogo

**Files:**
- Modify: `js/game.js` (`RENDER.titulo`, `RENDER.fim`, `rotulo`, `NOME_PARAGEM`, `relogioFim`)
- Verify: script Playwright no scratchpad

**Interfaces:**
- Consumes: `festejoAtual()`, `anosFestejo()` da Task 1.

- [ ] **Step 1: Escrever o teste Playwright (falha)**

Script `/tmp/claude-0/s/796564145920/scratchpad/t-festejo-slides.mjs` que, injetando `E.festejo` via `localStorage` antes de carregar:
- `tipo:'ano', ano:2028` → o ecrã inicial mostra "Passagem de Ano 2027 → 2028" e o rótulo do topo é "Passagem de Ano";
- `tipo:'outro', texto:'Festa do Zé'` → o ecrã inicial mostra "Festa do Zé" e, no ecrã final (`fim`), **não** existe `#fim-relogio` com contagem para a meia-noite (há uma linha de festa neutra);
- `tipo:'outro', texto:'<b>&'` → o texto aparece escapado, sem HTML injetado.

- [ ] **Step 2: Correr e ver falhar**

Run: `node .../t-festejo-slides.mjs` — Expected: FALHA (mostra sempre "Passagem de Ano" automática).

- [ ] **Step 3: Ecrã inicial**

Em `RENDER.titulo`, no caso sem pausa, trocar a linha `.sobre`: se `festejoAtual().tipo==='ano'`, usar `anosFestejo()` → `Passagem de Ano ${a} → ${b}`; se `'outro'`, `esc(texto)`.

- [ ] **Step 4: Ecrã final**

Em `RENDER.fim`: se `'ano'`, manter "Feliz ${b}" com `b = anosFestejo()[1]` e o `#fim-relogio`; se `'outro'`, mostrar o motivo (`esc`) como título e **sem** `#fim-relogio` (linha de festa neutra no lugar, ex. "Que festa!"). `#fim-ano` só existe no caso de ano.

- [ ] **Step 5: Contagem decrescente**

Em `relogioFim`: só arranca quando `festejoAtual().tipo==='ano'`. O alvo passa a 1 de Janeiro do ano de `anosFestejo()[1]`; se esse instante já passou, mostra a linha "Já é festa!/Já é Ano Novo" (como hoje a 1 de Janeiro), sem tempo negativo. Sair cedo sem efeitos quando não há `#fim-relogio`.

- [ ] **Step 6: Rótulos**

Em `rotulo`, `case 'titulo'` e `default`: usar o motivo — ano → "Passagem de Ano" / "Feliz Ano Novo"; outro → o texto do motivo. Em `NOME_PARAGEM.fim`, idem (valor calculado onde é usado, já que é um objeto fixo).

- [ ] **Step 7: Correr e ver passar**

Run: `node .../t-festejo-slides.mjs` — Expected: PASSA.

- [ ] **Step 8: Commit**

```bash
git add js/game.js
git commit -m "Usar o motivo do festejo no ecrã inicial, final, rótulos e mapa"
```

---

### Task 3: Duelos de 4+ no catálogo

**Files:**
- Modify: `js/data.js` (objeto `duelos`)
- Modify: `README.md` (contagens e lista do catálogo)
- Verify: script Node estrutural + Playwright no scratchpad

**Interfaces:**
- Consumes: formato de duelo existente (`nome`, `icone`, `base?`, `jogadores`, `tempo`, `material[]`, `regras[]`, `nota?`).
- Produces: ~20 chaves novas em `D.duelos`, todas `jogadores:'qualquer'` (ou `'crianca'` quando faz sentido), fora das rondas e da final.

- [ ] **Step 1: Recon do catálogo**

Ler mais categorias de `pedrovicente.pt/games` (há 8; a amostra só cobriu 44 da "Família") para fixar a lista final de ~20 jogos de 4+ ainda não presentes e os nomes originais (`base.nome`). Evitar os já existentes (ex. serpentinas=streamer-race, camisola, coposvirados, gravidade). Candidatos base já validados: Pau que Cai, Rouba-Laços, Bengalas Musicais, Presente com Luvas de Forno, Marshmallows com Palhinha, Torre de Dados com Pauzinhos, Ataque de Copos, Rebentar Balões Sentado, Balão na Cabeça, Puzzle da Caixa de Cereais, Enfiar as Agulhas, Bolas na Colher, Arroz com Pauzinhos, Torre de Maçãs, Copo Saltitão, Sopra a Bola de Copo em Copo, Pesca da Garrafa com Bengala.

- [ ] **Step 2: Escrever o teste estrutural (falha)**

Script `/tmp/claude-0/s/796564145920/scratchpad/t-duelos.mjs`: faz `global.window={}`, carrega `js/data.js`, lê `window.MULTIVERSO.duelos` e afirma: cada duelo tem `nome` (string), `icone`, `jogadores ∈ {adulto,crianca,qualquer}`, `regras` (array não vazio) e `material` (array); o número total de duelos ≥ 60 (eram ~50); cada chave nova esperada está presente; nenhuma chave nova colide com uma existente.

- [ ] **Step 3: Correr e ver falhar**

Run: `node .../t-duelos.mjs` — Expected: FALHA (faltam as chaves novas / total < 60).

- [ ] **Step 4: Escrever os duelos**

Acrescentar as ~20 entradas no fim do objeto `duelos` (a seguir a `musica`), no mesmo estilo pt-PT das existentes: regras passo-a-passo, material por jogador, `tempo` adequado, `icone`, `base:{nome, ancora}` (âncora do jogo original, informativa). Todos de "todos ao mesmo tempo" e 4+.

- [ ] **Step 5: README**

Atualizar a secção do catálogo: a contagem ("mais 39 duelos"→novo número, "há 50 ao todo"→novo total) e acrescentar os jogos novos à lista de material, nas rubricas certas (sem material / com o que há em casa / ida à despensa).

- [ ] **Step 6: Correr e ver passar + verificação no jogo**

Run: `node .../t-duelos.mjs` — Expected: PASSA.
Playwright `/tmp/.../t-catalogo.mjs`: abre o jogo, vai a "Configurar → Ordem do jogo → Ver o catálogo" e afirma que o catálogo lista mais duelos do que antes (≥ número novo de reserva).

- [ ] **Step 7: Commit**

```bash
git add js/data.js README.md
git commit -m "Juntar ~20 duelos de 4+ ao catálogo de reserva"
```

---

### Task 4: Nova ligação para o GitHub Pages

**Files:**
- Modify: `js/game.js` (duas ligações "Jogo original")
- Modify: `js/data.js` (comentários)
- Modify: `README.md` (link de Jogar e menção ao jogo original)
- Verify: grep + Playwright no scratchpad

**Interfaces:**
- Consumes: nada.

- [ ] **Step 1: Escrever a verificação (falha)**

Script `/tmp/.../t-ligacao.mjs`: abre um diapositivo de duelo no jogo e afirma que o `href` da ligação "Jogo original" é exatamente `https://neteinstein.github.io/MultiversoDaLoucura/`; e `grep` que já não há `pedrovicente.pt` em `js/game.js`.

- [ ] **Step 2: Correr e ver falhar**

Run: `node .../t-ligacao.mjs` — Expected: FALHA (href ainda é pedrovicente.pt).

- [ ] **Step 3: Trocar as ligações**

Nos dois sítios de `js/game.js` (render do duelo e ficha do duelo), trocar `href="https://www.pedrovicente.pt/pt/games#${d.base.ancora}"` por `href="https://neteinstein.github.io/MultiversoDaLoucura/"`. Manter o texto `d.base.nome` e o rótulo "Jogo original:".

- [ ] **Step 4: README e comentários**

README: linha 7 `neteinstein.github.io/NewYearGame/` → `.../MultiversoDaLoucura/`; linha 131, ajustar a menção (o "jogo original" passa a ligar ao MultiversoDaLoucura). `js/data.js`: atualizar os comentários que referem pedrovicente.pt (linhas ~168 e ~388) para o novo destino.

- [ ] **Step 5: Correr e ver passar**

Run: `node .../t-ligacao.mjs` — Expected: PASSA.

- [ ] **Step 6: Commit**

```bash
git add js/game.js js/data.js README.md
git commit -m "Ligações 'Jogo original' para o novo GitHub Pages"
```

---

## Notas de verificação

- Arranque do servidor para Playwright: `python3 -m http.server 8099` na raiz do repo; abrir `http://localhost:8099/`. Playwright pré-instalado: `require('playwright').chromium.launch()` sem opções.
- Para injetar estado, escrever em `localStorage` a chave `multiverso-da-loucura:v3` antes de recarregar.
- Os scripts de verificação são descartáveis (scratchpad) e não entram no repositório.
