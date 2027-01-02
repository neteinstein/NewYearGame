# Multiverso da Loucura

Jogo de passagem de ano para famílias ou equipas (de 2 a 10), feito para ser mostrado na televisão a partir do computador, como uma apresentação. Quem tem o computador é o Guardião do Portal: passa os diapositivos, dá os pontos e manda em tudo.

Na primeira vez que se abre, o jogo começa pela configuração e pergunta quantas famílias jogam e quem são os adultos e as crianças de cada uma. O que lá se escreve fica só no browser de quem joga: o repositório só tem nomes inventados, que servem de exemplo.

**Jogar:** https://neteinstein.github.io/MultiversoDaLoucura/

Também funciona sem internet: basta abrir o `index.html` num browser (Chrome, Edge ou Firefox). Sem internet, só as letras decorativas é que mudam.

## Como corre a noite

1. **Configuração** e **Abertura**: na primeira vez, o jogo abre na configuração e pergunta quantas famílias (ou equipas) jogam e quem são os adultos e as crianças de cada uma. Escolhe também o avatar de cada uma e, se quiseres, afina a ordem do jogo. «Está pronto: abrir o jogo» leva ao ecrã inicial, e daí o espectáculo segue.
2. **Quatro rondas**, uma por universo (Hippies, Star Wars, Hobbits e Rambo / Tropa). Cada ronda tem:
   - uma pergunta sobre cada família (4 perguntas com as quatro famílias de origem), por ordem aleatória, para não saírem todas seguidas sobre a mesma. As outras famílias respondem, a família visada conta a verdade e o Guardião carrega na resposta certa e em quem acertou. Enquanto dura a pergunta, a família visada sai do placar, porque não responde;
   - 1 anomalia: uma carta de caos tirada à sorte;
   - 2 duelos entre todas as famílias;
   - a classificação.
3. **Ronda final**: o Pokerface (para as crianças) e, só para adultos, o Desafio de Poseidon e o Electro Boost, que vale a dobrar.
4. **Pódio** e contagem decrescente para a meia-noite.

Os pontos, as famílias, a ordem do jogo e o sítio onde o jogo vai ficam guardados no browser. Se a página fechar a meio, volta ao mesmo ponto.

**Pausa:** carregar no logótipo «Multiverso da Loucura», no canto de cima à esquerda, volta ao ecrã inicial. A meio do jogo, o jogo fica em pausa: o ecrã mostra onde ficou e os pontos de cada família, com «Continuar» (volta ao mesmo sítio, com os pontos todos) e «Recomeçar» (pede confirmação, põe os pontos a zero e começa do início). Abrir «Configurar» a meio do jogo também o deixa em pausa, e o botão da configuração passa a «Voltar ao jogo».

## Configurar antes de começar (ou a meio)

O botão **Configurar**, no topo, abre a configuração em qualquer altura. Tem três separadores.

**Famílias e pontos**

- Nome, tema e avatar de cada família, e quem são os adultos e as crianças.
- **Quantas famílias jogam?**: os números de 2 a 10, no cimo. Subir o número junta famílias (as novas ficam «Família 5», «Família 6»… até lhes dares outro nome) e descer tira as últimas; **Tirar do jogo**, em cada cartão, tira só essa. Com mais de quatro, a lista desliza para o lado. **Pôr famílias de exemplo** enche o jogo com as quatro de `js/data.js`, de nomes inventados, para experimentar. Na primeira configuração, se o browser tiver um jogo guardado pela versão anterior, **Recuperar as famílias do jogo anterior** vai lá buscar as famílias e as pessoas.
- **Chamar-lhes equipas** troca a palavra «família» por «equipa» em todo o jogo (e **Chamar-lhes famílias** volta atrás). Os nomes que escreveste ficam como estão.
- **Pontos**: a pontuação de cada família. Serve para começar com pontos já definidos, por exemplo se o jogo teve de ser recomeçado noutro computador ou noutro browser. Escreve os pontos que cada família tinha e segue.

**Ordem do jogo**

- Uma coluna por ronda. As setas no cimo da coluna mudam a ordem das rondas, e **Esta ronda entra no jogo** deixa a ronda de fora: é assim que se escolhe quantas rondas se jogam.
- Em cada ronda: a ordem das perguntas, quais entram e quais ficam de fora, e se há anomalia. Cada pergunta mostra a família sobre quem é. As setas para cima e para baixo mudam a ordem e, na ponta da lista, passam a pergunta para a ronda vizinha.
- **Baralhar as perguntas** volta a misturá-las: uma sobre cada família em cada ronda, por ordem aleatória.
- Os duelos sobem e descem dentro da ronda e passam para a coluna vizinha com as setas para os lados: outra ronda ou a ronda final.
- **+ Juntar duelo** abre o **catálogo**: os duelos que não estão em nenhuma coluna (há 68 ao todo). Carrega num para o juntar a essa coluna; o `?` mostra como se joga e o material. O `×` ao lado de um duelo devolve-o ao catálogo.
- **Repor a ordem original** volta às rondas e aos duelos de `js/data.js`, com as perguntas outra vez baralhadas.

- Carregar no nome de um duelo abre a ficha dele: como se joga, quem joga, material e pontos.

Mudar a ordem não mexe nos pontos nem nos resultados já dados.

**Material**

- Um cartão por cada duelo que está no jogo (rondas e ronda final), pela ordem em que se jogam, com o que é preciso ter à mão. A lista muda sozinha quando mexes na «Ordem do jogo».
- Carrega num material para o marcares como pronto. O material dos duelos do catálogo está na ficha de cada um (**Abrir o catálogo**, em baixo).

### Com mais ou menos de quatro famílias

- As quatro rondas ficam sempre, com os seus universos. Se tirares uma das famílias de origem, a ronda dela continua no jogo (só com o tema) e as perguntas sobre ela saem.
- Uma família nova traz quatro perguntas próprias, das que servem para qualquer grupo («Quem da Família 5 vai adormecer primeiro depois da meia-noite?»), uma por ronda. As respostas são os jogadores dela, por isso junta-lhe os nomes: sem jogadores, as perguntas não saem.
- **Pontos dos duelos**: com 4 ou mais, 300, 200 e 100 para os três primeiros; com 3, 300 e 150; com 2, 300 para quem ganha.
- O placar encolhe sozinho: cartões grandes até 4, mais estreitos com 5 e 6, e duas filas de 7 a 10. No pódio, com mais de quatro, o primeiro passo mostra do 4.º lugar para baixo de uma vez.

## Adaptar durante o jogo

O **Mapa** (tecla `M`) mostra o jogo todo como um caminho às curvas: cada paragem é um diapositivo, cada universo é uma região com a sua cor, e vê-se onde o jogo vai e o que já foi jogado. Carregar numa paragem leva o jogo para lá.

No Mapa há também três atalhos para quem gere o jogo, todos sem perder os pontos:

- **Saltar para a ronda seguinte**, se uma ronda estiver a demorar;
- **Ir para a ronda final**;
- **Acabar já: ir para o pódio**, se a meia-noite estiver à porta.

Os duelos de reserva ficam «fora do caminho»: por baixo do mapa, **Abrir o catálogo de duelos** mostra-os todos. Carrega num para o jogar já; quando acabar, o jogo volta ao sítio onde estava.

## Duelos e jogadores

Em cada duelo, cada família escolhe **um** jogador. No diapositivo do duelo, o botão **Jogadores** (tecla `J`) abre a janela «Quem vai a jogo?», onde cada família escolhe o seu. **Sortear** (tecla `R`) escolhe por quem ainda não escolheu. Se quem saiu não puder jogar, o botão redondo com as duas setas, no canto do avatar da família, sorteia outra pessoa só para essa família, sem mexer nas restantes (na janela dos jogadores é o botão **Outro**).

- As famílias não têm todas o mesmo tamanho, por isso os jogadores podem repetir. O jogo mostra quem já jogou e o sorteio dá sempre prioridade a quem jogou menos vezes.
- Nos duelos só para adultos (Destruir a Estrela da Morte, Desafio de Poseidon e Electro Boost) só aparecem os adultos de cada família. No Pokerface só aparecem as crianças.
- **Twist do Desafio de Poseidon:** a família que aceitar manda também uma criança a jogo (escolhe-se em «Jogadores», por baixo dos adultos) e conta quem dos dois aguentar mais tempo. Se essa família ganhar, os pontos valem a quadruplicar: 1200 em vez de 300.
- Quando um duelo aparece, toca a música assustadora. Depois de jogarem, carrega nas famílias pela ordem de chegada e em **Dar os pontos**: 300, 200, 100 e 0 (com 2 ou 3 famílias, vê «Com mais ou menos de quatro famílias»).
- O **Pokerface** pontua de outra maneira: cada família vota nos jogadores das outras (apanhou o molho estranho ou não?) e o Guardião marca quantos palpites cada família acertou. Acertar em todos vale 300 pontos; acertar em parte vale a parte que lhe cabe (com quatro famílias são 3 palpites, 100 pontos cada).
- Nas Estátuas do Multiverso, na Dança das Cadeiras e na Batata Quente, o botão do cronómetro (tecla `T`) também manda na música: pára-a e volta a pô-la a tocar.

## Teclas

| Tecla | O que faz |
| --- | --- |
| `→` `Espaço` `Enter` | Avançar |
| `←` | Recuar |
| `1` `2` `3` `4` … | Dar 100 pontos à família com esse número no placar (`0` é a décima) |
| `Shift` + número | Tirar 100 pontos |
| `Z` | Anular a última pontuação |
| `T` | Começar ou parar o cronómetro |
| `J` | Escolher os jogadores de um duelo |
| `R` | Sortear os jogadores que faltam |
| `M` | Mapa do jogo: ir a qualquer diapositivo, saltar rondas, acabar mais cedo, catálogo de duelos |
| `C` | Classificação |
| `F` | Ecrã inteiro |
| `N` / `S` | Ligar ou desligar a música / todo o som |
| `Esc` | Fechar janelas |

O placar também tem botões `−50` e `+50` por família. Numa pergunta, a tecla da família visada não faz nada. No Choque Virtual as teclas são `Q` `C` `M` `P` e, para as famílias seguintes, `Z` `T` `L` `A` `U` `X`.

## Material para os duelos

As quantidades são para quatro famílias; com mais ou menos, conta um por jogador.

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
| Desafio de Poseidon, Deus dos Mares | adultos, e uma criança no twist | 1 batata de Poseidon por jogador (ganha quem aguentar mais tempo com uma na boca) |
| Electro Boost | só adultos | a máquina dos choques |

### O catálogo: mais 57 duelos de reserva

Escolhidos por pedirem pouco material, darem para quatro ou mais jogadores e serem de rir. Entram no jogo pela «Ordem do jogo» (**+ Juntar duelo**) ou jogam-se a meio, pelo Mapa.

- **Sem material nenhum:** Guerra dos Polegares, O Rei Manda (crianças), Ninja, Pedra, Papel, Multiverso, Mala para o Multiverso, Estátuas do Multiverso.
- **Com o que há em casa:** Colher no Nariz, Não Deixes Cair o Copo, Levanta-te e Anda, Copos às Cambalhotas (copos de plástico), Moedas no Cotovelo, Dentro ou Fora (uma corda ou fita-cola), Luta das Meias (crianças), Caça ao Par (meias), Livro na Cabeça, Mãos Cruzadas (uma mesa), Dança das Cadeiras, Batata Quente, Limbo Interdimensional (cabo de vassoura), Sopro na Parede (folhas A4), A Caixa Encolhe (caixa de cereais), Veste a Camisola (camisola larga e balão), Quem Sou Eu? (post-its), Adivinha a Música (telemóvel e coluna), Colheres (baralho de cartas e colheres), Corrida até 50 (2 dados, papel e caneta), Paus a Cair (um pau por jogador), Ataque dos Copos e Copo Saltitão (copos de plástico), Senta e Rebenta e Balão na Testa (balões e cadeiras), Sopra de Copo em Copo e Bolas na Colher (copos, palhinhas e bolas de pingue-pongue), Torre de Dados e Arroz com Pauzinhos (pauzinhos, dados e arroz), Torre de Maçãs (maçãs), Puzzle da Caixa de Cereais (uma caixa de cereais), Enfia as Agulhas (agulhas e uma esponja), O Presente das Luvas (luvas de forno, um dado e um presente embrulhado).
- **Com uma ida à despensa:** Gravidade Zero e Marcha do Pinguim (balões), Garrafa Acrobata e Pesca da Garrafa (garrafas de plástico e palhinhas), Bola ao Sopro (bolas de pingue-pongue e palhinhas), Desenrola o Rolo e Na Teia da Aranha Gigante (papel higiénico), Corrida do Ovo na Colher (ovos cozidos), Degelo Global (cubos de gelo), Desembrulha com Uma Mão (rebuçados), Corrida das Serpentinas, Língua-da-Sogra Demolidora, Tromba Demolidora (meias-calças, bolas de ténis e garrafas vazias), Rouba-Laços (laços ou molas da roupa), Bengalas Musicais (bengalas de rebuçado), Marshmallows à Palhinha (marshmallows e palhinhas), Pesca com Bengala (garrafas e uma bengala com fio), Corrida no Papel de Embrulho (rolos de papel de embrulho).

Quase todos os duelos são jogos de festa clássicos; em cada diapositivo e em cada ficha, «Jogo original» liga ao [Multiverso da Loucura no GitHub](https://neteinstein.github.io/MultiversoDaLoucura/).

## Mudar o conteúdo

Está tudo em [`js/data.js`](js/data.js): famílias de exemplo (nomes inventados), perguntas (as de cada universo e as que servem para as famílias novas), duelos (regras, material, quem pode jogar, tempo), anomalias e pontos. As regras do **Electro Boost** são um texto genérico: escreve lá as verdadeiras.

Os duelos que não estão em nenhuma ronda nem na ronda final ficam de reserva, no catálogo.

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
