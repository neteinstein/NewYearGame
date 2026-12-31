# Multiverso da Loucura

Jogo de passagem de ano para quatro famílias, feito para ser mostrado na televisão a partir do computador, como uma apresentação. Quem tem o computador é o Guardião do Portal: passa os diapositivos, dá os pontos e manda em tudo.

**Jogar:** https://neteinstein.github.io/NewYearGame/

Também funciona sem internet: basta abrir o `index.html` num browser (Chrome, Edge ou Firefox). Sem internet, só as letras decorativas é que mudam.

## Como corre a noite

1. **Abertura** e **Configuração**: confirma as famílias, escolhe o avatar de cada uma, diz quem são os adultos e as crianças e, se quiseres, afina a ordem do jogo.
2. **Quatro rondas**, uma por universo (Hippies, Star Wars, Hobbits e Rambo / Tropa). Cada ronda tem:
   - 4 perguntas, uma sobre cada família e por ordem aleatória, para não saírem todas seguidas sobre a mesma. As outras três famílias respondem, a família visada conta a verdade e o Guardião carrega na resposta certa e em quem acertou. Enquanto dura a pergunta, a família visada sai do placar, porque não responde;
   - 1 anomalia: uma carta de caos tirada à sorte;
   - 2 duelos entre as quatro famílias;
   - a classificação.
3. **Ronda final**: o Pokerface (para as crianças) e, só para adultos, o Desafio de Poseidon e o Electro Boost, que vale a dobrar.
4. **Pódio** e contagem decrescente para a meia-noite.

Os pontos, as famílias, a ordem do jogo e o sítio onde o jogo vai ficam guardados no browser. Se a página fechar a meio, volta ao mesmo ponto.

## Configurar antes de começar (ou a meio)

O botão **Configurar**, no topo, abre a configuração em qualquer altura. Tem três separadores.

**Famílias e pontos**

- Nome, tema e avatar de cada família, e quem são os adultos e as crianças.
- **Pontos**: a pontuação de cada família. Serve para começar com pontos já definidos, por exemplo se o jogo teve de ser recomeçado noutro computador ou noutro browser. Escreve os pontos que cada família tinha e segue.

**Ordem do jogo**

- Uma coluna por ronda. As setas no cimo da coluna mudam a ordem das rondas, e **Esta ronda entra no jogo** deixa a ronda de fora: é assim que se escolhe quantas rondas se jogam.
- Em cada ronda: a ordem das perguntas, quais entram e quais ficam de fora, e se há anomalia. Cada pergunta mostra a família sobre quem é. As setas para cima e para baixo mudam a ordem e, na ponta da lista, passam a pergunta para a ronda vizinha.
- **Baralhar as perguntas** volta a misturá-las: uma sobre cada família em cada ronda, por ordem aleatória.
- Os duelos sobem e descem dentro da ronda e passam para a coluna vizinha com as setas para os lados: outra ronda, a ronda final ou a reserva.
- **Repor a ordem original** volta às rondas e aos duelos de `js/data.js`, com as perguntas outra vez baralhadas.

- Carregar no nome de um duelo abre a ficha dele: como se joga, quem joga, material e pontos.

Mudar a ordem não mexe nos pontos nem nos resultados já dados.

**Material**

- Um cartão por cada duelo que está no jogo (rondas e ronda final), pela ordem em que se jogam, com o que é preciso ter à mão. A lista muda sozinha quando mexes na «Ordem do jogo».
- Carrega num material para o marcares como pronto. O material dos duelos de reserva aparece à parte, em baixo.

## Adaptar durante o jogo

O **Mapa** (tecla `M`) mostra o jogo todo como um caminho às curvas: cada paragem é um diapositivo, cada universo é uma região com a sua cor, e vê-se onde o jogo vai e o que já foi jogado. Carregar numa paragem leva o jogo para lá.

No Mapa há também três atalhos para quem gere o jogo, todos sem perder os pontos:

- **Saltar para a ronda seguinte**, se uma ronda estiver a demorar;
- **Ir para a ronda final**;
- **Acabar já: ir para o pódio**, se a meia-noite estiver à porta.

Os duelos de reserva ficam «fora do caminho», por baixo do mapa.

## Duelos e jogadores

Em cada duelo, cada família escolhe **um** jogador. No diapositivo do duelo, o botão **Jogadores** (tecla `J`) abre a janela «Quem vai a jogo?», onde cada família escolhe o seu. **Sortear** (tecla `R`) escolhe por quem ainda não escolheu. Se quem saiu não puder jogar, o botão redondo com as duas setas, no canto do avatar da família, sorteia outra pessoa só para essa família, sem mexer nas restantes (na janela dos jogadores é o botão **Outro**).

- As famílias não têm todas o mesmo tamanho, por isso os jogadores podem repetir. O jogo mostra quem já jogou e o sorteio dá sempre prioridade a quem jogou menos vezes.
- Nos duelos só para adultos (Destruir a Estrela da Morte, Desafio de Poseidon e Electro Boost) só aparecem os adultos de cada família. No Pokerface só aparecem as crianças.
- Quando um duelo aparece, toca a música assustadora. Depois de jogarem, carrega nas famílias pela ordem de chegada e em **Dar os pontos**: 300, 200, 100 e 0.
- O **Pokerface** pontua de outra maneira: cada família vota nos três jogadores das outras (apanhou o molho estranho ou não?) e o Guardião marca quantos palpites cada família acertou, de 0 a 3. Cada palpite certo vale 100 pontos.

## Teclas

| Tecla | O que faz |
| --- | --- |
| `→` `Espaço` `Enter` | Avançar |
| `←` | Recuar |
| `1` `2` `3` `4` | Dar 100 pontos à família 1, 2, 3 ou 4 |
| `Shift` + `1` `2` `3` `4` | Tirar 100 pontos |
| `Z` | Anular a última pontuação |
| `T` | Começar ou parar o cronómetro |
| `J` | Escolher os jogadores de um duelo |
| `R` | Sortear os jogadores que faltam |
| `M` | Mapa do jogo: ir a qualquer diapositivo, saltar rondas, acabar mais cedo, duelos de reserva |
| `C` | Classificação |
| `F` | Ecrã inteiro |
| `N` / `S` | Ligar ou desligar a música / todo o som |
| `Esc` | Fechar janelas |

O placar também tem botões `−50` e `+50` por família. Numa pergunta, a tecla da família visada não faz nada.

## Material para os duelos

| Duelo | Quem joga | Material |
| --- | --- | --- |
| Woodstock Abana-Tudo | adultos e crianças | 12 post-its por jogador |
| Paz, Amor e Cara de Pedra | adultos e crianças | nada (chantilly, se houver coragem) |
| Usa a Força, Bolacha! | crianças | bolachas redondas |
| Destruir a Estrela da Morte | só adultos | balões e t-shirts largas |
| O Segundo Pequeno-Almoço | adultos e crianças | 4 donuts, fio de cozinha, cabo de vassoura |
| O Meu Precioso! | crianças | esparguete cru, 24 penne crus, 4 copos |
| Campo Minado | crianças | balões e cordel |
| Interrogatório na Selva | adultos e crianças | 4 copos de água e toalhas |
| Pokerface | só crianças | 4 tostas pequenas, ketchup, um molho estranho mas inofensivo (nada picante), água |
| Desafio de Poseidon, Deus dos Mares | só adultos | o que o desafio pedir |
| Electro Boost | só adultos | a máquina dos choques |

Duelos de reserva (no Mapa): línguas-da-sogra e copos de plástico, serpentinas, papel higiénico, meias-calças com bolas de ténis e garrafas vazias.

Vários duelos vêm de [pedrovicente.pt/games](https://www.pedrovicente.pt/pt/games); cada diapositivo tem a ligação para o jogo original.

## Mudar o conteúdo

Está tudo em [`js/data.js`](js/data.js): famílias por omissão, perguntas, duelos (regras, material, quem pode jogar, tempo), anomalias e pontos. As regras do **Desafio de Poseidon** e do **Electro Boost** são um texto genérico: escreve lá as verdadeiras.

Os duelos que não estão em nenhuma ronda nem na ronda final ficam de reserva, no Mapa.

Os nomes das famílias, os temas, os avatares, os jogadores, os pontos e a ordem do jogo também se mudam no próprio jogo, em «Configurar».

## Ficheiros

- `index.html`: a página.
- `css/style.css`: o aspecto (um palco de 1920×1080 que se ajusta à janela).
- `js/data.js`: o conteúdo do jogo.
- `js/game.js`: o motor (diapositivos, pontuação, duelos, janelas).
- `js/avatares.js`: os avatares, desenhados em SVG.
- `js/fundo.js`: cenários animados, confetes e fogo de artifício.
- `js/audio.js`: música e efeitos, todos gerados no browser (não há ficheiros de som).

## Publicação

O ficheiro `.github/workflows/pages.yml` publica o jogo no GitHub Pages sempre que o ramo `main` muda. Em **Settings > Pages**, a opção **Source** tem de estar em **GitHub Actions**.
