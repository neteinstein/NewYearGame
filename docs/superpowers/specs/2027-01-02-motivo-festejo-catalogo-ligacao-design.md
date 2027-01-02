# Motivo do festejo, catálogo de duelos 4+ e nova ligação

Data: 2027-01-02
Estado: à espera de aprovação

## Intenção e porquê

O "Multiverso da Loucura" está neste momento preso a *passagem de ano*: o
motivo da festa aparece fixo no ecrã inicial, no ecrã final e nos rótulos.
O utilizador quer poder usar o jogo noutras ocasiões (um aniversário, uma
festa qualquer) e ter mais variedade de duelos. Pediu também que as
ligações para o site dos jogos originais passem a apontar para um novo
sítio no GitHub.

Três mudanças independentes:

1. **Motivo do festejo configurável** — o Guardião do Portal escolhe, na
   configuração, se o festejo é uma *passagem de ano* (com o ano à escolha)
   ou *outro motivo* escrito à mão.
2. **Mais duelos de 4+** — juntar ao catálogo de reserva uma seleção curada
   (~15-25) de jogos do pedrovicente.pt/games que dão para 4 ou mais pessoas
   ao mesmo tempo e que ainda não estão no jogo.
3. **Nova ligação** — as ligações "Jogo original" deixam de apontar para
   pedrovicente.pt e passam a apontar para o novo link do GitHub.

## Objetivos

- Escolher o motivo do festejo sem tocar em código, e ele aparece em todo
  o lado onde hoje está "passagem de ano".
- Jogos guardados de antes continuam a funcionar (por omissão, passagem de
  ano calculada pela data, como hoje).
- Mais duelos 4+ no catálogo, escritos em pt-PT no mesmo formato dos que já
  existem (regras, material, quem joga, tempo, ícone).
- As ligações "Jogo original" apontam para o novo sítio.

## Não-objetivos

- Não reescrever as perguntas genéricas de tema de Ano Novo (passas à
  meia-noite, resoluções). Ficam como exemplo, editáveis em `js/data.js`.
- Não mexer na mecânica de pontuação, rondas, anomalias.
- Não juntar "todos" os jogos 4+ do catálogo externo (seriam 150-200+):
  decidido com o utilizador ficar por uma seleção curada.

## Anti-objetivos (o que seria falhar)

- Um jogo guardado a meio deixar de abrir por falta do novo campo.
- O catálogo de duelos ficar tão grande que deixa de ser navegável.
- Texto de "passagem de ano" escapar num sítio qualquer quando o motivo é
  outro.

## Restrições

- Stack: HTML/CSS/JS baunilha, sem build. Estado guardado em
  `localStorage` (`CHAVE = 'multiverso-da-loucura:v3'`).
- Os textos do jogo passam por `tr()` (família↔equipa); manter isso.
- pt-PT em todo o conteúdo.

## Abordagens consideradas

**Motivo do festejo** (só uma faz sentido): guardar o motivo no estado
(`E.festejo`) e usá-lo nos sítios que hoje têm texto fixo. Uma alternativa
— calcular sempre pela data e só deixar trocar o ano — não serve, porque o
pedido inclui motivo livre. Outra — um campo global fora do estado do jogo
— partiria a regra de que tudo o que é do jogo fica no `localStorage`.
Escolhida: campo no estado.

**Duelos 4+**: (a) seleção curada ~15-25 *[escolhida]*; (b) uma categoria
inteira do site; (c) todos os 4+. (b) e (c) tornam o catálogo no jogo
pesado e são muito conteúdo; (a) mantém o catálogo útil e o conteúdo com
qualidade. Escolhida pelo utilizador: (a).

**Ligação**: troca direta do domínio/base das ligações "Jogo original".
Depende do formato do novo link (ver pergunta em aberto).

## Como fica (o desenho)

### 1. Motivo do festejo

Estado novo: `E.festejo = { tipo: 'ano', ano: null }`.
- `tipo: 'ano'` → passagem de ano. `ano: null` = automático (como hoje,
  pela data em `anos()`); `ano: 2028` = passagem fixada para esse ano
  ("Passagem de Ano 2027 → 2028").
- `tipo: 'outro', texto: '...'` → motivo livre (máx. ~40 caracteres).

Retrocompatível: em `carregar()`, se não houver `E.festejo`, assume
`{ tipo:'ano', ano:null }`. Não é preciso subir a versão do estado.

Na **configuração**, separador "Famílias e pontos", no topo (ao pé de
"Quantas famílias jogam?"): um bloco "Motivo do festejo" com dois botões —
*Passagem de ano* e *Outro motivo*. Em "Passagem de ano", uma fila de anos
à volta do atual (ex. 2026, 2027, 2028, 2029, 2030) mais "Automático". Em
"Outro motivo", uma caixa de texto.

```
Motivo do festejo:  [ Passagem de ano ]  [ Outro motivo ]
Passagem de ano →   [Automático] [2027] [2028] [2029] [2030]
(ou)  Outro motivo → [ Festa de anos do Zé_____________ ]
```

Onde é usado (hoje fixo em "passagem de ano"):
- **Ecrã inicial** (`RENDER.titulo`): a linha `.sobre`. Ano →
  "Passagem de Ano 2027 → 2028"; outro → o texto do motivo.
- **Ecrã final** (`RENDER.fim`): hoje "Feliz {ano}" + contagem decrescente
  para a meia-noite. Ano → igual, com o ano escolhido; a contagem
  (`relogioFim`) aponta para 1 de Janeiro desse ano (se já passou, mostra a
  linha de festa, como hoje a 1 de Janeiro). Outro motivo → título "Feliz
  {motivo}" se couber bem, senão o motivo em destaque; **sem** contagem
  para a meia-noite (é só de Ano Novo) — no lugar, uma linha de festa
  neutra.
- **Rótulos** (`rotulo`: `case 'titulo'`, `default`): "Passagem de Ano" /
  "Feliz Ano Novo" passam a usar o motivo.
- **`NOME_PARAGEM.fim`** no mapa: idem.

Texto do motivo passa por `esc()`; partes fixas por `tr()` quando as há.

### 2. Duelos 4+ (catálogo)

Juntar ~15-25 entradas novas ao objeto `duelos` em `js/data.js`, no mesmo
formato das que lá estão, todas "todos ao mesmo tempo" e 4+, sem
sobrepor as ~40 já existentes. Ficam fora das rondas e da final, por isso
caem automaticamente no catálogo de reserva (a função `reserva()` já trata
disso). Cada uma com: `nome`, `icone`, `base` (nome + âncora do jogo
original, a confirmar no site), `jogadores`, `tempo`, `material`, `regras`
e, quando faz sentido, `nota`.

Candidatos iniciais (da categoria "Família", confirmados 4+ e ainda não no
jogo): Pau que Cai, Rouba-Laços, Bengalas Musicais, Presente com Luvas de
Forno, Marshmallows com Palhinha, Torre de Dados com Pauzinhos, Ataque de
Copos, Rebentar Balões Sentado, Balão na Cabeça, Puzzle da Caixa de
Cereais, Enfiar as Agulhas, Bolas na Colher, Arroz com Pauzinhos, Torre de
Maçãs, Copo Saltitão, Sopra a Bola de Copo em Copo, Pesca da Garrafa com
Bengala. Durante a implementação leio mais do catálogo (há 8 categorias) e
afino a lista para ~20, trocando por melhores encaixes de "grupos grandes"
/ "movimento e equipas" se os houver, e confirmo as âncoras.

Atualizar o README: a contagem de duelos de reserva ("mais 39"/"há 50 ao
todo") e a lista de material do catálogo.

### 3. Nova ligação

Trocar, nos dois sítios de `js/game.js` (linhas ~823 e ~1139), a base
`https://www.pedrovicente.pt/pt/games#<ancora>` pela nova base do GitHub.
Atualizar também a menção no README (linha 131) e o comentário em
`js/data.js` (linhas 168, 388). Formato exato depende da pergunta em
aberto.

## Em aberto (decisão do utilizador)

- **Qual é o novo link do GitHub?** E as âncoras por jogo (`#<ancora>`)
  continuam a valer lá (ex.: é um GitHub Pages com os mesmos `#`), ou passa
  a ser uma ligação única igual para todos os duelos? Sem isto não dá para
  fazer o ponto 3.

## Deixado ao implementador

- Lista final e âncoras dos duelos novos (recon no site durante a build).
- Intervalo exato de anos mostrado no seletor.
- Pormenor visual do bloco "Motivo do festejo" e da linha de festa neutra
  no ecrã final quando o motivo é livre.
