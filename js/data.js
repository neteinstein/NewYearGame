/*
 * Multiverso da Loucura — conteúdo do jogo.
 * Podes mudar tudo aqui: famílias de exemplo, perguntas, duelos e anomalias.
 * (Os nomes das famílias, o avatar e os jogadores também se editam no próprio jogo, em «Configurar»,
 * onde também se juntam ou tiram famílias, de 2 a 10, e se escolhe chamar-lhes «famílias» ou «equipas».)
 */
window.MULTIVERSO = {

  /* Quanto vale cada coisa */
  pontos: {
    pergunta: 100,            // por cada família que acerta
    ninguemAcertou: 100,      // para a família da pergunta, se ninguém acertar
    duelo: [300, 200, 100, 0],// 1.º, 2.º e 3.º lugar; daí para baixo ninguém pontua (com 3 famílias: 300, 150, 0; com 2: 300, 0)
    botao: 50,                // botões + e − do placar
    tecla: 100                // teclas 1 a 9 e 0 (Shift tira)
  },

  /* Quantas famílias (ou equipas) podem jogar, e as cores das que se juntam na configuração */
  equipas: {
    min: 2, max: 10,
    cores: ['#ff8a1f', '#b388ff', '#2ee6c8', '#ff5d6c', '#7aa2ff', '#f4e3b2', '#ff9ecb', '#c6f24e', '#ffb86b', '#9be7ff']
  },

  /*
   * As famílias de exemplo: os nomes são todos inventados. O «universo» decide o cenário, as cores e os sons.
   * Na primeira vez que se abre o jogo, a configuração pergunta quantas famílias jogam e quem são: o que lá se escreve
   * fica só no browser de quem joga. Estes nomes servem de exemplo («Pôr famílias de exemplo») e de nome de cada
   * universo enquanto não se escreve outro.
   */
  familias: [
    {
      id: 'hippies', nome: 'Família Girassol', tema: 'Hippies', universo: 'hippie',
      cor: '#ff6ec7', avatar: 'flor',
      adultos: ['Alecrim', 'Aurora'],
      criancas: ['Sol', 'Lua', 'Trevo']
    },
    {
      id: 'galaxia', nome: 'Família Cometa', tema: 'Star Wars', universo: 'espaco',
      cor: '#4cc9f0', avatar: 'robo',
      adultos: ['Órion', 'Vega'],
      criancas: ['Astro', 'Nova', 'Pixel']
    },
    {
      id: 'hobbits', nome: 'Família Toca', tema: 'Hobbits', universo: 'hobbit',
      cor: '#ffd23f', avatar: 'pe',
      adultos: ['Bolota', 'Amora'],
      criancas: ['Avelã', 'Cogumelo']
    },
    {
      id: 'tropa', nome: 'Família Trovão', tema: 'Rambo / Tropa', universo: 'tropa',
      cor: '#8fd14f', avatar: 'ramboia',
      adultos: ['Sargento Pimenta', 'Capitã Faísca'],
      criancas: ['Biscoito', 'Pipoca', 'Grão']
    }
  ],

  /*
   * As rondas: uma por universo.
   * As perguntas escrevem-se aqui por família, mas no jogo saem baralhadas: cada ronda leva uma pergunta
   * sobre cada família, por ordem aleatória, para não saírem todas seguidas sobre a mesma.
   * Perguntas: escreve o texto sem «?» no fim (o jogo põe).
   *   opcoes: 'filhos'  -> cada filho, «Dois deles», «Os três» e «Nenhum»
   *           'adultos' -> os dois adultos, «Os dois» e «Nenhum dos dois» (o jogo acrescenta «: X ou Y»)
   *           'todos'   -> toda a gente da família e «Ninguém»
   *           ['A', 'B', 'C'] -> respostas escritas por ti
   *   {A1} e {A2} são trocados pelo nome do primeiro e do segundo adulto.
   * As perguntas sobre as crianças são sempre pela positiva: quem ajuda, quem é o mais corajoso, quem resiste menos ao banho.
   * No jogo, em «Configurar > Ordem do jogo», podes mudar a ordem, deixar perguntas de fora e passar duelos de uma ronda para outra.
   */
  rondas: [
    {
      familia: 'hippies',
      titulo: 'Universo Hippie',
      lema: 'Paz, amor e pontos para todos. Menos para os outros.',
      perguntas: [
        { texto: 'Qual dos filhos é o mais «paz e amor» e nunca se mete em sarilhos', opcoes: 'filhos' },
        { texto: 'Quem era capaz de largar tudo para ir viver numa carrinha pão-de-forma', opcoes: 'adultos' },
        { texto: 'Qual dos filhos é o primeiro a ir ajudar na cozinha', opcoes: 'filhos' },
        { texto: 'Quem canta mais alto no carro', opcoes: 'todos' }
      ],
      duelos: ['woodstock', 'carapedra']
    },
    {
      familia: 'galaxia',
      titulo: 'Universo Star Wars',
      lema: 'Há muito pouco tempo, numa sala muito perto daqui…',
      perguntas: [
        { texto: 'Qual dos filhos fez cocó para cima do {A1}', opcoes: 'filhos' },
        { texto: 'Quem é o Mestre Jedi lá de casa, o que tem sempre a última palavra', opcoes: 'todos' },
        { texto: 'Quem adormece primeiro no sofá a meio do filme', opcoes: 'adultos' },
        { texto: 'Qual dos jovens aprendizes resiste menos à hora do banho', opcoes: 'filhos' }
      ],
      duelos: ['forca', 'estrela']
    },
    {
      familia: 'hobbits',
      titulo: 'Universo Hobbit',
      lema: 'Primeiro o segundo pequeno-almoço. Depois logo se vê quem salva o mundo.',
      perguntas: [
        { texto: 'Quem era capaz de tomar um segundo pequeno-almoço todos os dias', opcoes: 'adultos' },
        { texto: 'Qual dos filhos anda sempre descalço pela casa', opcoes: 'filhos' },
        { texto: 'Quem põe a mesa para o banquete sem ninguém pedir', opcoes: 'todos' },
        { texto: 'Quem é o primeiro a alinhar numa aventura', opcoes: 'todos' }
      ],
      duelos: ['pequenoalmoco', 'precioso']
    },
    {
      familia: 'tropa',
      titulo: 'Universo Rambo / Tropa',
      lema: 'Fita na cabeça, lama na cara e nenhuma missão fica por cumprir.',
      perguntas: [
        { texto: 'Quem é o comandante lá de casa, o que dá as ordens todas', opcoes: 'todos' },
        { texto: 'Qual dos recrutas tem o quarto mais arrumado, pronto para a revista', opcoes: 'filhos' },
        { texto: 'Quem sobrevivia mais tempo sozinho na selva', opcoes: 'todos' },
        { texto: 'Qual dos recrutas é o mais corajoso e não tem medo de nada', opcoes: 'filhos' }
      ],
      duelos: ['campominado', 'interrogatorio']
    }
  ],

  /*
   * Perguntas para as equipas que se juntam na configuração (as que não têm ronda própria aqui em cima).
   * Cada equipa nova fica com quatro destas, uma por ronda. {familia} é trocado pelo nome da equipa.
   */
  perguntas_genericas: [
    { texto: 'Quem da {familia} vai adormecer primeiro depois da meia-noite', opcoes: 'todos' },
    { texto: 'Quem da {familia} é o primeiro a ir para a pista de dança', opcoes: 'todos' },
    { texto: 'Quem da {familia} canta mais alto no duche', opcoes: 'todos' },
    { texto: 'Quem da {familia} come mais passas à meia-noite', opcoes: 'todos' },
    { texto: 'Quem da {familia} sabe mais letras de músicas de cor', opcoes: 'todos' },
    { texto: 'Quem da {familia} tira as melhores fotografias', opcoes: 'todos' },
    { texto: 'Quem da {familia} acorda sempre mais bem-disposto', opcoes: 'todos' },
    { texto: 'Quem da {familia} sobrevivia mais tempo numa ilha deserta', opcoes: 'todos' },
    { texto: 'Quem da {familia} conta as melhores anedotas', opcoes: 'todos' },
    { texto: 'Quem da {familia} ganhava um concurso de culinária', opcoes: 'todos' },
    { texto: 'Quem da {familia} faz as melhores imitações', opcoes: 'todos' },
    { texto: 'Quem da {familia} é o maior fã de sobremesas', opcoes: 'todos' },
    { texto: 'Quem da {familia} dá os melhores abraços', opcoes: 'todos' },
    { texto: 'Quem da {familia} era capaz de correr uma maratona já amanhã', opcoes: 'todos' },
    { texto: 'Quem da {familia} leva os jogos de tabuleiro mais a sério', opcoes: 'todos' },
    { texto: 'Quem da {familia} tem o riso mais contagiante', opcoes: 'todos' },
    { texto: 'Quem da {familia} faz as melhores panquecas', opcoes: 'todos' },
    { texto: 'Quem da {familia} manda no karaoke', opcoes: 'todos' },
    { texto: 'Quem da {familia} está sempre pronto para uma aventura', opcoes: 'todos' },
    { texto: 'Quem da {familia} se lembra dos aniversários de toda a gente', opcoes: 'todos' },
    { texto: 'Quem da {familia} chega sempre primeiro quando há festa', opcoes: 'todos' },
    { texto: 'Quem da {familia} ganhava um concurso de dança', opcoes: 'todos' },
    { texto: 'Quem da {familia} é o melhor a guardar segredos', opcoes: 'todos' },
    { texto: 'Quem da {familia} vai cumprir as resoluções de Ano Novo', opcoes: 'todos' }
  ],

  /*
   * Os duelos da ronda final (o último vale a dobrar).
   * Os duelos que não estão em nenhuma ronda nem na final ficam no catálogo: na configuração, em «Ordem do jogo»,
   * juntam-se a qualquer ronda; durante o jogo, vão-se buscar ao Mapa.
   */
  duelos_finais: ['pokerface', 'poseidon', 'electroboost'],

  /*
   * Os duelos. Em cada duelo, cada família escolhe (ou sorteia) UM jogador.
   * jogadores: 'adulto'   -> só adultos (a escolha só mostra os adultos)
   *            'crianca'  -> só crianças
   *            'qualquer' -> adultos e crianças
   * tempo: segundos do cronómetro (0 = sem cronómetro)
   * musica: o que toca enquanto o cronómetro corre ('tensao' por omissão, 'danca' para dançar)
   * silencio: true -> quando se pára o cronómetro fica tudo calado (para as estátuas, as cadeiras e a batata quente)
   * As regras escrevem-se sem contar com um número certo de famílias: tanto dão para 2 como para 10.
   * base: o nome do jogo original (a ligação em cada ficha aponta para o Multiverso da Loucura no GitHub)
   */
  duelos: {
    woodstock: {
      nome: 'Woodstock Abana-Tudo', icone: '🕺',
      base: { nome: 'Shake It Off', ancora: 'shake-off-the-sticky-notes' },
      jogadores: 'qualquer', tempo: 90, musica: 'danca',
      material: ['12 post-its por jogador (dos normais, não dos extra-fortes)'],
      regras: [
        'Colem 12 post-its na roupa de cada jogador: braços, costas, pernas e cabeça.',
        'Quando a música começar, abanem-se, dancem e saltem para os fazer cair.',
        'É proibido usar as mãos ou esfregar-se em pessoas e móveis.',
        'Ganha quem ficar sem papelinhos primeiro. Aos 90 segundos, conta-se quem tem menos.'
      ]
    },
    carapedra: {
      nome: 'Paz, Amor e Cara de Pedra', icone: '🗿',
      base: { nome: 'Cara de Pedra', ancora: 'stone-face' },
      jogadores: 'qualquer', tempo: 60,
      material: ['Nada. (Chantilly em spray para a cara de quem perder, se houver coragem.)'],
      regras: [
        'Mini-torneio a eliminar, dois a dois: quem ganha segue em frente, até à final. Os outros lugares são pela ordem de saída.',
        'Frente a frente, olhos nos olhos. Vale fazer caretas, não vale tocar nem falar.',
        'O primeiro a sorrir ou a rir perde.',
        'Se ninguém se rir num minuto, o público decide com aplausos.'
      ]
    },
    forca: {
      nome: 'Usa a Força, Bolacha!', icone: '🍪',
      base: { nome: 'Bolacha da Testa à Boca', ancora: 'cookie-from-forehead-to-mouth' },
      jogadores: 'crianca', tempo: 60,
      material: ['1 bolacha redonda por jogador (tipo Oreo) e algumas de reserva'],
      regras: [
        'Cabeça para trás e bolacha pousada na testa.',
        'Ao sinal, levem a bolacha até à boca só com os músculos da cara. Mãos e ombros não entram.',
        'Se a bolacha cair, volta para a testa e recomeça.',
        'Ganha quem a meter na boca primeiro. Os outros lugares são pela ordem de chegada.'
      ]
    },
    estrela: {
      nome: 'Destruir a Estrela da Morte', icone: '🎈',
      base: { nome: 'Barrigas de Balão', ancora: 'balloon-bellies' },
      jogadores: 'adulto', tempo: 0,
      material: ['1 balão por jogador e balões de reserva', 'T-shirts largas'],
      regras: [
        'Cada jogador enche um balão e mete-o dentro da t-shirt, como uma barriga.',
        'Todos contra todos: rebentem os balões dos adversários só com encontrões de barriga. Sem mãos!',
        'Quem ficar sem balão sai do jogo.',
        'O último com a barriga inteira ganha. A ordem de saída decide os outros lugares.'
      ],
      nota: 'Atenção a quem tem medo do barulho dos balões.'
    },
    pequenoalmoco: {
      nome: 'O Segundo Pequeno-Almoço', icone: '🍩',
      base: { nome: 'Bola de Berlim Pendurada', ancora: 'donut-on-a-string' },
      jogadores: 'qualquer', tempo: 90,
      material: ['1 donut ou bola de berlim pequena por jogador', 'Fio de cozinha e um cabo de vassoura para os pendurar'],
      regras: [
        'Pendurem um donut por jogador, à altura da boca de cada um.',
        'Mãos atrás das costas. Ao sinal, comam o donut só com a boca.',
        'Não vale segurar o fio nem o donut com as mãos ou com os ombros.',
        'Ganha quem acabar primeiro. Aos 90 segundos, ganha quem comeu mais.'
      ],
      nota: 'Atenção às alergias.'
    },
    precioso: {
      nome: 'O Meu Precioso!', icone: '💍',
      base: { nome: 'Esparguete Pescador', ancora: 'spaghetti-pick-up' },
      jogadores: 'crianca', tempo: 60,
      material: ['1 fio de esparguete cru por jogador e alguns de reserva', '6 penne crus por jogador (os anéis)', '1 copo por jogador'],
      regras: [
        'Os penne ficam de pé na mesa, com um copo vazio ao lado. São os anéis do poder.',
        'Esparguete entre os dentes e mãos atrás das costas.',
        'Ao sinal, enfiem o esparguete nos anéis, um a um, e larguem-nos dentro do copo.',
        'Ganha quem guardar os 6 anéis primeiro, ou mais anéis num minuto.'
      ]
    },
    campominado: {
      nome: 'Campo Minado', icone: '💥',
      base: { nome: 'Pisa o Balão', ancora: 'balloon-stomp' },
      jogadores: 'crianca', tempo: 0,
      material: ['1 balão por jogador e balões de reserva', 'Fio ou cordel (30 cm por jogador)'],
      regras: [
        'Atem um balão cheio ao tornozelo de cada recruta.',
        'Ao sinal, tentem pisar os balões dos outros e proteger o vosso.',
        'Sem mãos e sem empurrões. Ténis calçados!',
        'Quem ficar sem balão sai. O último com o balão inteiro ganha.'
      ]
    },
    interrogatorio: {
      nome: 'Interrogatório na Selva', icone: '💦',
      base: { nome: 'Boca Cheia de Farinha', ancora: 'mouthful-of-flour' },
      jogadores: 'qualquer', tempo: 60,
      material: ['1 copo de água por jogador (farinha ou açúcar em pó para os mais duros)', 'Toalhas e um chão que se possa limpar'],
      regras: [
        'Os comandos foram capturados: enchem a boca de água e põem-se em fila, virados para o inimigo.',
        'O resto da sala tem 1 minuto para os fazer rir: caretas, piadas, danças. Só não vale tocar.',
        'Quem se rir, cuspir ou engolir cedeu ao interrogatório e está fora.',
        'Ganha o último de boca cheia. Se sobrar mais do que um, há prolongamento.'
      ]
    },
    /*
     * Pokerface: aqui não há ordem de chegada. Ganham pontos as famílias que adivinharem quem apanhou o molho estranho.
     * pontuacao: 'palpites' faz o jogo pedir quantos palpites cada família acertou (um por cada uma das outras famílias).
     * Acertar em todos vale `pontosMax` pontos; acertar em parte vale a parte que lhe cabe (com 4 famílias, 100 por palpite).
     */
    pokerface: {
      nome: 'Pokerface', icone: '😐',
      base: null,
      jogadores: 'crianca', tempo: 0,
      pontuacao: 'palpites', pontosMax: 300,
      material: ['1 tosta pequena por jogador', 'Ketchup', 'Um molho estranho mas inofensivo: mostarda, maionese, molho de soja ou sumo de limão', 'Um copo de água por jogador'],
      regras: [
        'Às escondidas, um adulto prepara uma tosta por jogador, com um pingo de ketchup. Por baixo do pingo pode estar, ou não, um molho estranho.',
        'Cada família envia uma criança. Comem todos a tosta ao mesmo tempo e aguentam a pokerface: cara séria e nem uma palavra.',
        'Cada família vota em cada jogador das outras famílias: apanhou o molho estranho ou não?',
        'No fim revela-se a verdade. Acertar em todos os palpites vale 300 pontos; acertar em parte vale a parte que lhe cabe.'
      ],
      nota: 'Nada de picante: o molho é só esquisito, nunca mau. Só come quem quiser, e os pais dizem antes se há alergias.'
    },
    /*
     * Desafio de Poseidon: joga um adulto por família. Ganha quem aguentar mais tempo com uma batata de Poseidon na boca.
     * twist: a família que aceitar manda também uma criança a jogo; se essa família ganhar, os pontos dela valem `vezes` vezes mais.
     */
    poseidon: {
      nome: 'Desafio de Poseidon, Deus dos Mares', icone: '🔱',
      base: null,
      jogadores: 'adulto', tempo: 0,
      quem: 'Adultos · twist com criança',
      twist: {
        vezes: 4,
        texto: 'A família que aceitar manda também uma criança a jogo: conta quem dos dois aguentar mais tempo. Se essa família ganhar, os pontos valem a quadruplicar.'
      },
      material: ['1 batata de Poseidon por jogador'],
      regras: [
        'Cada família envia um adulto à presença de Poseidon, deus dos mares.',
        'Ao sinal do Guardião do Portal, todos põem uma batata de Poseidon na boca ao mesmo tempo.',
        'Quem deixar de a ter na boca (cuspiu, engoliu ou desistiu) está fora.',
        'Ganha quem aguentar mais tempo. Os outros lugares são pela ordem contrária à de saída: o primeiro a ceder fica em último.'
      ],
      nota: 'Só quem quiser. A criança do twist só entra se a família aceitar e ela também quiser.'
    },
    /* Electro Boost: o jogo dos choques. Só adultos. Ajusta as regras à vossa máquina. */
    electroboost: {
      nome: 'Electro Boost', icone: '⚡',
      base: null,
      jogadores: 'adulto', tempo: 0, virtual: true,
      material: ['A máquina dos choques', 'Nervos de aço'],
      regras: [
        'Cada adulto agarra num punho da máquina.',
        'Quando a luz mudar, carreguem no botão o mais depressa possível.',
        'O mais lento leva o choque e é eliminado. Quem carregar antes do tempo também.',
        'O último sobrevivente ganha. A ordem de eliminação decide os outros lugares.'
      ],
      nota: 'Só adultos, e só quem quiser. Fica de fora quem tiver pacemaker, problemas de coração, epilepsia ou estiver grávida.'
    },

    /* Catálogo: os duelos daqui para baixo ficam de reserva até os juntares a uma ronda */
    linguasogra: {
      nome: 'Língua-da-Sogra Demolidora', icone: '🥳',
      base: { nome: 'Língua-da-Sogra Derruba Copos', ancora: 'party-blower-cup-knockdown' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 língua-da-sogra por jogador (das compridas)', '8 copos de plástico por jogador', '1 mesa comprida'],
      regras: [
        'Cada jogador tem uma fila de 8 copos virados para baixo, ao longo da mesa.',
        'Ao sinal, soprem a língua-da-sogra para derrubar os copos, um a um.',
        'Nada de mãos: só a língua-da-sogra toca nos copos.',
        'Ganha quem deixar a sua fila sem copos de pé primeiro.'
      ]
    },
    serpentinas: {
      nome: 'Corrida das Serpentinas', icone: '🎉',
      base: { nome: 'Corrida das Serpentinas', ancora: 'streamer-race' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 rolo de serpentina por jogador, todos iguais'],
      regras: [
        'Cada jogador segura o seu rolo com as duas mãos.',
        'Ao sinal, desenrolem o rolo inteiro o mais depressa possível, só com os dedos.',
        'Se a fita partir, continuem a partir do que ficou no rolo.',
        'Ganha quem chegar ao fim do rolo primeiro.'
      ]
    },
    mumia: {
      nome: 'Na Teia da Aranha Gigante', icone: '🕸️',
      base: { nome: 'Múmia de Papel Higiénico', ancora: 'mummify-me' },
      jogadores: 'qualquer', tempo: 60,
      material: ['1 rolo de papel higiénico por família'],
      regras: [
        'O jogador escolhido é o apanhado pela aranha: fica de pé, com os braços colados ao corpo.',
        'Ao sinal, o resto da família enrola-o na teia de papel, dos pés à cabeça. A cara fica sempre destapada.',
        'Se o papel rasgar, continua-se a partir da ponta solta.',
        'Ao fim de 1 minuto, cada família vota no mais bem embrulhado. Não vale votar no seu.'
      ]
    },
    tromba: {
      nome: 'Tromba Demolidora', icone: '🐘',
      base: { nome: 'Marcha do Elefante', ancora: 'elephant-march' },
      jogadores: 'qualquer', tempo: 60,
      material: ['1 meia-calça velha e 1 bola de ténis por jogador', '6 garrafas de plástico vazias por jogador'],
      regras: [
        'Bola dentro de uma perna da meia-calça e a cintura da meia enfiada na cabeça: é a tromba.',
        'Mãos atrás das costas. Ao sinal, abanem a cabeça para a tromba derrubar as garrafas.',
        'Não vale usar as mãos nem os pés.',
        'Ganha quem derrubar as 6 garrafas primeiro, ou mais garrafas num minuto.'
      ],
      nota: 'Afastem os jogadores uns dos outros, para a bola não acertar em ninguém.'
    },
    polegares: {
      nome: 'Guerra dos Polegares', icone: '👍',
      base: { nome: 'Torneio de Luta de Polegares', ancora: 'thumb-wrestling' },
      jogadores: 'qualquer', tempo: 0,
      material: ['Nada'],
      regras: [
        'Mini-torneio a eliminar, dois a dois: quem ganha segue em frente, até à final. Os outros lugares são pela ordem de saída.',
        'Dedos entrelaçados, polegares para cima. Todos juntos: «Um, dois, três, quatro, declaro a guerra dos polegares!»',
        'Ganha o ponto quem prender o polegar do outro enquanto conta até três.',
        'Cada duelo é à melhor de três.'
      ]
    },

    /* Mais jogos de festa clássicos: pouco material, muita palhaçada, e todos dão para muitas famílias ao mesmo tempo */
    gravidade: {
      nome: 'Gravidade Zero', icone: '🎈',
      base: { nome: 'Desafiar a Gravidade', ancora: 'defy-gravity' },
      jogadores: 'qualquer', tempo: 60,
      material: ['2 balões cheios por jogador e alguns de reserva'],
      regras: [
        'Cada jogador fica com 2 balões e põe uma mão atrás das costas.',
        'Ao sinal, atirem os balões ao ar e mantenham-nos lá em cima, só com toques da mão livre.',
        'Balão que toque no chão, ou jogador que use outra parte do corpo, está fora.',
        'Ganha o último com os balões no ar. Se ao fim de 1 minuto sobrar mais do que um, cada um recebe mais um balão.'
      ]
    },
    garrafa: {
      nome: 'Garrafa Acrobata', icone: '🍾',
      base: { nome: 'Garrafa Acrobata', ancora: 'water-bottle-flip' },
      jogadores: 'qualquer', tempo: 60,
      material: ['1 garrafa de plástico de meio litro por jogador, com um terço de água e bem fechada', '1 mesa'],
      regras: [
        'Segurem a garrafa pelo gargalo e atirem-na ao ar, para dar uma volta completa.',
        'Conta 1 ponto sempre que ela aterra de pé na mesa e fica parada.',
        'Depois de cada tentativa, apanhem a garrafa e lancem outra vez. Alguém da família conta os pontos em voz alta.',
        'Ganha quem tiver mais aterragens perfeitas num minuto.'
      ]
    },
    rolo: {
      nome: 'Desenrola o Rolo', icone: '🧻',
      base: { nome: 'Desenrola o Rolo', ancora: 'toilet-paper-unroll' },
      jogadores: 'qualquer', tempo: 60,
      material: ['1 rolo de papel higiénico por jogador (dos baratos)'],
      regras: [
        'Rolo numa mão, a outra atrás das costas.',
        'Ao sinal, desenrolem o rolo inteiro só com essa mão.',
        'Não vale usar a outra mão, os dentes nem pousar o rolo. Se o papel rasgar, continuem.',
        'Ganha o primeiro a chegar ao tubo de cartão. Ao fim de 1 minuto, ganha quem tiver o rolo mais magro.'
      ]
    },
    colhernariz: {
      nome: 'Colher no Nariz', icone: '🥄',
      base: { nome: 'Colher no Nariz', ancora: 'spoon-balance' },
      jogadores: 'qualquer', tempo: 60,
      material: ['1 colher de metal por jogador'],
      regras: [
        'Aqueçam a colher com o bafo e pendurem-na na ponta do nariz, com a parte côncava virada para a cara.',
        'Quando ficar presa, tirem as mãos. A partir daí ninguém lhe toca.',
        'Se a colher cair, o jogador sai.',
        'Ganha o último com a colher no nariz. Se ao fim de 1 minuto houver vários, o desempate é a andar pela sala.'
      ],
      nota: 'Nariz sem creme e colher sem gordura colam melhor.'
    },
    ovocolher: {
      nome: 'Corrida do Ovo na Colher', icone: '🥚',
      base: { nome: 'Corrida do Ovo na Colher', ancora: 'egg-and-spoon-race' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 colher de sopa por jogador', '1 ovo cozido por jogador (ou uma bola de pingue-pongue)', 'Fita-cola para marcar a partida e a meta'],
      regras: [
        'Marquem a partida e a meta, a uns 6 metros uma da outra.',
        'Colher numa mão, ovo em cima da colher e a outra mão atrás das costas.',
        'Ao sinal, vão até à meta e voltem. Se o ovo cair, recomeçam da partida.',
        'Os lugares são pela ordem de chegada.'
      ]
    },
    pinguim: {
      nome: 'Marcha do Pinguim', icone: '🐧',
      base: { nome: 'Balão entre os Joelhos', ancora: 'balloon-waddle' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 balão cheio por jogador e alguns de reserva', 'Fita-cola para marcar a partida e a meta'],
      regras: [
        'Balão preso entre os joelhos e mãos atrás das costas.',
        'Ao sinal, avancem aos saltinhos até à meta, como pinguins.',
        'Se o balão cair ou rebentar, voltam à partida.',
        'Os lugares são pela ordem de chegada.'
      ]
    },
    gelo: {
      nome: 'Degelo Global', icone: '🧊',
      base: { nome: 'Corrida do Cubo de Gelo', ancora: 'ice-cube-race' },
      jogadores: 'qualquer', tempo: 180,
      material: ['1 cubo de gelo por jogador, todos do mesmo tamanho', 'Papel de cozinha ou toalhas'],
      regras: [
        'Cada jogador recebe um cubo de gelo, todos ao mesmo tempo.',
        'Ao sinal, derretam o cubo o mais depressa possível: mãos, bafo e calor do corpo.',
        'Não vale pôr na boca, usar água quente nem parti-lo.',
        'Ganha o primeiro a ficar sem gelo. Aos 3 minutos, ganha quem tiver o cubo mais pequeno.'
      ]
    },
    moedas: {
      nome: 'Moedas no Cotovelo', icone: '🪙',
      base: { nome: 'Moedas no Cotovelo', ancora: 'elbow-coin-catch' },
      jogadores: 'qualquer', tempo: 0,
      material: ['10 moedas (ou caricas) por jogador'],
      regras: [
        'Dobrem o braço para trás, com a mão junto ao ombro e o cotovelo apontado para a frente.',
        'Empilhem as moedas no antebraço. Num gesto rápido, baixem o cotovelo e apanhem-nas no ar com a mesma mão.',
        'A primeira ronda é com 2 moedas e em cada ronda junta-se mais uma. Há duas tentativas por ronda.',
        'Quem deixar cair moedas nas duas tentativas sai. Ganha o último em jogo.'
      ]
    },
    copocabeca: {
      nome: 'Não Deixes Cair o Copo', icone: '🥤',
      base: { nome: 'Não Deixes Cair o Copo', ancora: 'dont-drop-your-cup' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 copo de plástico por jogador'],
      regras: [
        'Cada jogador equilibra um copo de plástico virado ao contrário na cabeça.',
        'Ao sinal, tentem deitar abaixo os copos dos outros. Só se toca nos copos: nada de empurrar nem agarrar ninguém.',
        'É proibido tocar no próprio copo, nem que seja para o endireitar.',
        'Copo no chão, jogador fora. Ganha o último com o copo na cabeça.'
      ],
      nota: 'Abram espaço no meio da sala, longe de tudo o que parta.'
    },
    levantar: {
      nome: 'Levanta-te e Anda', icone: '🙃',
      base: { nome: 'Levantar com o Copo', ancora: 'stand-up-cup-challenge' },
      jogadores: 'qualquer', tempo: 60,
      material: ['1 copo de plástico por jogador'],
      regras: [
        'Os jogadores deitam-se de costas no chão, lado a lado, com um copo virado ao contrário na testa.',
        'Ao sinal, têm de se pôr de pé sem deixar cair o copo.',
        'As mãos podem apoiar-se no chão, mas nunca tocar no copo. Se cair, deitam-se e recomeçam.',
        'Ganha o primeiro de pé com o copo na testa. Os outros lugares são pela ordem de chegada.'
      ]
    },
    dentrofora: {
      nome: 'Dentro ou Fora', icone: '⭕',
      base: { nome: 'Dentro, Fora ou Prenda', ancora: 'in-out-or-belt' },
      jogadores: 'qualquer', tempo: 0,
      material: ['Uma corda, um fio ou fita-cola para marcar um círculo no chão'],
      regras: [
        'Marquem um círculo grande no chão. Os jogadores ficam à volta, do lado de fora.',
        'O Guardião do Portal grita «dentro!» ou «fora!» e todos saltam para esse lado.',
        'As ordens vão ficando mais rápidas e podem repetir-se, para apanhar os distraídos.',
        'Quem saltar para o lado errado, ou se mexer quando a ordem não mudou, sai. Ganha o último.'
      ]
    },
    bombons: {
      nome: 'Desembrulha com Uma Mão', icone: '🍬',
      base: { nome: 'Desembrulhar com Uma Mão', ancora: 'candy-hands' },
      jogadores: 'qualquer', tempo: 60,
      material: ['10 rebuçados ou bombons embrulhados por jogador'],
      regras: [
        'Um monte de doces embrulhados à frente de cada jogador. Uma mão atrás das costas.',
        'Ao sinal, desembrulhem os doces com uma mão só, um de cada vez.',
        'Só conta o doce que estiver completamente fora do papel. Não vale usar a boca.',
        'Ganha quem desembrulhar mais num minuto. E sim, no fim podem comê-los.'
      ]
    },
    meias: {
      nome: 'Luta das Meias', icone: '🧦',
      base: { nome: 'Luta das Meias', ancora: 'sock-wrestling' },
      jogadores: 'crianca', tempo: 0,
      material: ['1 par de meias calçado por jogador', 'Um tapete ou uma zona macia'],
      regras: [
        'Os jogadores ficam de joelhos no tapete, só com as meias nos pés.',
        'Ao sinal, tentem tirar as meias aos outros e proteger as vossas.',
        'Sempre de joelhos. Nada de bater, arranhar ou puxar cabelos.',
        'Quem perder as duas meias sai. Ganha o último com uma meia calçada.'
      ]
    },
    sopro: {
      nome: 'Bola ao Sopro', icone: '🌬️',
      base: { nome: 'Bola ao Sopro', ancora: 'blow-the-ball' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 bola de pingue-pongue por jogador', '1 palhinha por jogador', '1 mesa comprida'],
      regras: [
        'Cada bola começa numa ponta da mesa. A meta é a ponta do outro lado.',
        'Ao sinal, soprem pela palhinha para levar a bola até à meta.',
        'Sem mãos e sem tocar na bola com a palhinha. Se cair pelo lado, volta ao início.',
        'Os lugares são pela ordem de chegada à beira da mesa.'
      ]
    },
    coposvirados: {
      nome: 'Copos às Cambalhotas', icone: '🤸',
      base: { nome: 'Corrida de Copos Virados', ancora: 'cup-flip-race' },
      jogadores: 'qualquer', tempo: 0,
      material: ['5 copos de plástico por jogador', '1 mesa comprida'],
      regras: [
        'Alinhem os 5 copos de boca para cima, com a borda um pouco fora da mesa.',
        'Com um toque por baixo, façam o primeiro copo dar uma cambalhota e aterrar de boca para baixo.',
        'Só passam ao copo seguinte quando o anterior ficar virado. Se cair ao chão, voltam a pô-lo no sítio.',
        'Ganha o primeiro a virar os 5 copos.'
      ]
    },
    pescagarrafa: {
      nome: 'Pesca da Garrafa', icone: '🎣',
      base: { nome: 'A Garrafa na Palhinha', ancora: 'bottle-on-a-straw' },
      jogadores: 'qualquer', tempo: 60,
      material: ['1 garrafa de plástico vazia por jogador', '1 palhinha por jogador'],
      regras: [
        'Dobrem a ponta da palhinha em forma de gancho. A garrafa fica de pé na mesa.',
        'Palhinha na boca e mãos atrás das costas. Ao sinal, enganchem a palhinha no anel do gargalo.',
        'Levantem a garrafa da mesa e aguentem-na no ar três segundos.',
        'Os lugares são pela ordem em que conseguirem. Quem a deixar cair pode tentar outra vez.'
      ]
    },
    papelparede: {
      nome: 'Sopro na Parede', icone: '📄',
      base: { nome: 'Segura o Papel na Parede', ancora: 'keep-the-paper-up' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 folha A4 por jogador', 'Um bocado de parede lisa', 'Um telemóvel para cronometrar'],
      regras: [
        'Um jogador de cada vez encosta a folha à parede com uma mão.',
        'Começa a soprar contra o papel e tira a mão: o cronómetro arranca aí.',
        'Só o sopro pode segurar a folha. Sem mãos, sem nariz e sem encostar o corpo.',
        'O tempo pára quando a folha descola. Ganha quem aguentar mais tempo.'
      ]
    },
    camisola: {
      nome: 'Veste a Camisola', icone: '👕',
      base: { nome: 'Camisola sem Deixar Cair o Balão', ancora: 'sweater-without-dropping-the-balloon' },
      jogadores: 'qualquer', tempo: 90,
      material: ['1 camisola larga por jogador', '1 balão cheio por jogador'],
      regras: [
        'Cada jogador começa com o balão na mão e a camisola no chão.',
        'Ao sinal, atirem o balão ao ar e vistam a camisola sem o deixar cair.',
        'Vale dar toques no balão com as mãos, a cabeça ou os cotovelos. Se tocar no chão, tirem a camisola e recomecem.',
        'Ganha o primeiro com a cabeça e os dois braços lá dentro. Os outros lugares são pela ordem de chegada.'
      ]
    },
    cereais: {
      nome: 'A Caixa Encolhe', icone: '🥣',
      base: { nome: 'Desafio da Caixa de Cereais', ancora: 'cereal-box-challenge' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 caixa de cereais vazia', 'Tesoura'],
      regras: [
        'A caixa fica de pé no chão. À vez, cada jogador apanha-a com a boca.',
        'Só os pés podem tocar no chão: nem mãos, nem joelhos.',
        'Depois de cada volta, corta-se um bocado ao cimo da caixa.',
        'Quem falhar ou cair sai. Ganha o último, o campeão da flexibilidade.'
      ]
    },
    parmeias: {
      nome: 'Caça ao Par', icone: '🧺',
      base: { nome: 'Par de Meias', ancora: 'sock-match' },
      jogadores: 'qualquer', tempo: 60,
      material: ['Um cesto com muitas meias desemparelhadas (uns 8 pares por jogador)'],
      regras: [
        'Despejem as meias todas num monte, no meio do chão.',
        'Ao sinal, cada jogador procura meias iguais e junta-as em pares.',
        'Só contam os pares certos. Um par trocado tira um ponto.',
        'Ganha quem tiver mais pares ao fim de 1 minuto.'
      ]
    },
    livro: {
      nome: 'Livro na Cabeça', icone: '📚',
      base: { nome: 'Livro na Cabeça', ancora: 'book-on-head' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 livro de capa dura por jogador', 'Fita-cola para marcar a partida e a volta'],
      regras: [
        'Cada jogador equilibra um livro em cima da cabeça, sem lhe tocar.',
        'Ao sinal, vão até à marca do outro lado, dêem a volta e regressem.',
        'Se o livro cair, voltam à partida.',
        'Os lugares são pela ordem de chegada.'
      ]
    },
    limbo: {
      nome: 'Limbo Interdimensional', icone: '🌴',
      base: { nome: 'Limbo', ancora: 'limbo' },
      jogadores: 'qualquer', tempo: 180, musica: 'danca',
      material: ['1 cabo de vassoura (ou uma corda)', 'Duas pessoas para o segurar'],
      regras: [
        'Duas pessoas seguram o pau à altura do peito. O cronómetro só serve para pôr a música a tocar.',
        'Um de cada vez, os jogadores passam por baixo, inclinados para trás e de cara para cima.',
        'Só os pés tocam no chão. Quem tocar no pau ou cair sai.',
        'Depois de cada volta, o pau desce um palmo. Ganha o último a passar.'
      ]
    },
    estatuas: {
      nome: 'Estátuas do Multiverso', icone: '🗽',
      base: { nome: 'Estátuas', ancora: 'musical-statues' },
      jogadores: 'qualquer', tempo: 180, musica: 'danca', silencio: true,
      material: ['Nada: a música é a do jogo'],
      regras: [
        'Enquanto a música toca, todos dançam. O Guardião do Portal pára-a quando quiser (tecla T ou o botão do cronómetro).',
        'Quando a música pára, ficam todos imóveis como estátuas.',
        'Quem se mexer, oscilar ou rir sai. O público pode fazer caretas, mas não pode tocar.',
        'Ganha a última estátua.'
      ]
    },
    cadeiras: {
      nome: 'Dança das Cadeiras', icone: '🪑',
      base: { nome: 'Dança das Cadeiras', ancora: 'musical-chairs' },
      jogadores: 'qualquer', tempo: 180, musica: 'danca', silencio: true,
      material: ['Cadeiras: uma a menos do que os jogadores'],
      regras: [
        'Cadeiras em roda, viradas para fora: uma a menos do que os jogadores.',
        'Enquanto a música toca, todos andam à volta. O Guardião do Portal pára-a quando quiser (tecla T ou o botão do cronómetro).',
        'Quando a música pára, cada um senta-se numa cadeira livre. Quem ficar de pé sai, e tira-se uma cadeira.',
        'Ganha quem se sentar na última cadeira.'
      ]
    },
    reimanda: {
      nome: 'O Rei Manda', icone: '👑',
      base: { nome: 'O Rei Manda', ancora: 'simon-says' },
      jogadores: 'crianca', tempo: 0,
      material: ['Nada'],
      regras: [
        'O Guardião do Portal é o rei e dá ordens: «O rei manda tocar no nariz», «O rei manda saltar ao pé-coxinho».',
        'Só se obedece às ordens que começam por «O rei manda».',
        'Quem obedecer a uma ordem sem «O rei manda», ou fizer outra coisa, sai.',
        'As ordens vão ficando mais rápidas. Ganha o último em jogo.'
      ]
    },
    batata: {
      nome: 'Batata Quente', icone: '🥔',
      base: { nome: 'Batata Quente', ancora: 'hot-potato' },
      jogadores: 'qualquer', tempo: 180, musica: 'danca', silencio: true,
      material: ['1 batata (ou uma bola pequena)'],
      regras: [
        'Os jogadores ficam em roda. Enquanto a música toca, a batata passa de mão em mão, como se queimasse.',
        'O Guardião do Portal pára a música quando quiser (tecla T ou o botão do cronómetro), sem olhar para a roda.',
        'Quem tiver a batata na mão quando a música pára sai.',
        'Ganha o último em jogo.'
      ]
    },
    ninja: {
      nome: 'Ninja', icone: '🥷',
      base: { nome: 'Ninja', ancora: 'ninja' },
      jogadores: 'qualquer', tempo: 0,
      material: ['Nada'],
      regras: [
        'Todos em roda. Vénia, grito de «Ninja!» e cada um salta para uma pose de ninja.',
        'À vez, cada jogador faz um só gesto rápido para tocar na mão de outro, que se pode desviar também com um só gesto. Depois ficam parados.',
        'Mão tocada vai para trás das costas. Quem perder as duas mãos sai.',
        'Ganha o último ninja. Os toques são toques, nunca palmadas.'
      ]
    },
    ppt: {
      nome: 'Pedra, Papel, Multiverso', icone: '✊',
      base: { nome: 'Torneio de Pedra, Papel, Tesoura', ancora: 'rock-paper-scissors-tournament' },
      jogadores: 'qualquer', tempo: 0,
      material: ['Nada'],
      regras: [
        'Mini-torneio de pedra, papel, tesoura: a eliminar, dois a dois, à melhor de três.',
        'Quem perde não vai para casa: passa a ser claque de quem o venceu e grita o nome dele.',
        'O vencedor procura outro vencedor e volta a jogar, com a claque atrás.',
        'Na final, cada jogador tem meia sala a apoiá-lo. Os outros lugares são pela ordem de saída.'
      ]
    },
    maoscruzadas: {
      nome: 'Mãos Cruzadas', icone: '🙌',
      base: { nome: 'Mãos Cruzadas na Mesa', ancora: 'crossed-hands-on-the-table' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 mesa à volta da qual todos cheguem'],
      regras: [
        'Todos à volta da mesa, de mãos espalmadas e braços cruzados com os dos vizinhos, para as mãos ficarem intercaladas.',
        'Um jogador bate uma vez na mesa. A seguir bate a mão ao lado, e assim sucessivamente.',
        'Duas batidas seguidas invertem o sentido.',
        'Quem bater fora de vez, ou hesitar, tira essa mão do jogo. Ganha o último com uma mão na mesa.'
      ]
    },
    cem: {
      nome: 'Corrida até 50', icone: '🎲',
      base: { nome: 'Corrida até 100', ancora: 'race-to-100' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 folha de papel por jogador', '1 caneta (só uma, para todos)', '2 dados'],
      regras: [
        'Todos à mesa, cada um com a sua folha. A caneta fica no meio.',
        'À vez e o mais depressa possível, lançam-se os dois dados. Quem tirar um par agarra na caneta e escreve 1, 2, 3…',
        'Os outros continuam a lançar. Quando sair outro par, a caneta muda de mãos, mesmo a meio de um número.',
        'Quem volta a ter a caneta continua onde ficou. Ganha o primeiro a chegar a 50.'
      ]
    },
    colheres: {
      nome: 'Colheres', icone: '🃏',
      base: { nome: 'Colheres', ancora: 'spoons' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 baralho de cartas', 'Colheres: uma a menos do que os jogadores'],
      regras: [
        'Colheres no meio da mesa e 4 cartas para cada jogador.',
        'Quem dá tira uma carta do baralho e passa uma ao jogador da esquerda. Todos fazem o mesmo, sem parar, sempre com 4 cartas na mão.',
        'Quem juntar quatro cartas iguais tira uma colher. Assim que alguém repara, todos tiram.',
        'Quem ficar sem colher sai, e tira-se uma colher. Ganha o último.'
      ]
    },
    mala: {
      nome: 'Mala para o Multiverso', icone: '🧳',
      base: { nome: 'Vou de Viagem e Levo na Mala', ancora: 'suitcase-packing' },
      jogadores: 'qualquer', tempo: 0,
      material: ['Nada'],
      regras: [
        'O primeiro jogador diz «Vou viajar pelo multiverso e levo na mala…» e junta um objeto.',
        'O seguinte repete a frase com todos os objetos anteriores, pela ordem, e junta mais um.',
        'Quem se esquecer de um objeto ou trocar a ordem sai.',
        'Ganha o último em jogo.'
      ]
    },
    quemsou: {
      nome: 'Quem Sou Eu?', icone: '🤔',
      base: { nome: 'Quem Sou Eu?', ancora: 'who-am-i' },
      jogadores: 'qualquer', tempo: 0,
      material: ['Post-its e uma caneta'],
      regras: [
        'O Guardião do Portal escreve uma personagem conhecida em cada post-it e cola-o na testa de cada jogador, sem ele ver.',
        'À vez, cada jogador faz uma pergunta de sim ou não: «Sou mulher?», «Sou um desenho animado?»',
        'Se a resposta for sim, pergunta outra vez. Se for não, passa a vez.',
        'Os lugares são pela ordem em que adivinharem quem são.'
      ]
    },
    musica: {
      nome: 'Adivinha a Música', icone: '🎵',
      base: { nome: 'Adivinha a Música', ancora: 'name-that-tune' },
      jogadores: 'qualquer', tempo: 0,
      material: ['Um telemóvel com música e uma coluna'],
      regras: [
        'O Guardião do Portal põe a tocar 5 segundos de uma música conhecida.',
        'O primeiro jogador a dizer o título ou o artista ganha 1 ponto. Quem responder mal fica calado até à música seguinte.',
        'Tocam-se 10 músicas, de todas as idades.',
        'Ganha quem tiver mais pontos. Em caso de empate, mais uma música.'
      ]
    },

    /* Mais jogos de 4+ de pedrovicente.pt/games: jogam-se todos ao mesmo tempo (ou em roda), com um por jogador, para dar de 2 a 10 famílias */
    pauscair: {
      nome: 'Paus a Cair', icone: '🥢',
      base: { nome: 'Pau que Cai', ancora: 'falling-stick' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 pau comprido por jogador (cabo de vassoura, régua grande ou tubo de cartão)'],
      regras: [
        'Todos em roda, cada um de pé com o seu pau em equilíbrio no chão, um dedo em cima da ponta.',
        'Ao sinal do Guardião do Portal, toda a gente larga o seu pau e corre a agarrar o do vizinho do lado combinado, antes de ele cair.',
        'Quem deixar cair o pau sai. A cada ronda, chegam-se mais para trás, para ficar mais difícil.',
        'Ganha o último em jogo.'
      ],
      nota: 'É um jogo de roda: com duas famílias, joga-se a passar de uma para a outra.'
    },
    roubalacos: {
      nome: 'Rouba-Laços', icone: '🎀',
      base: { nome: 'Rouba-Laços', ancora: 'bow-snatch' },
      jogadores: 'qualquer', tempo: 180, musica: 'danca',
      material: ['5 laços de presente (ou molas da roupa) por jogador, presos na roupa'],
      regras: [
        'Cada jogador prende 5 laços na roupa: braços, costas e pernas.',
        'Enquanto a música toca, todos tentam arrancar os laços dos outros e proteger os seus.',
        'Laço arrancado fica na mão de quem o apanhou. Não vale agarrar nem empurrar ninguém.',
        'Quando a música pára, ganha quem tiver mais laços na mão (os que ainda estão presos à própria roupa não contam).'
      ]
    },
    bengalas: {
      nome: 'Bengalas Musicais', icone: '🍭',
      base: { nome: 'Bengalas Musicais', ancora: 'musical-candy-canes' },
      jogadores: 'qualquer', tempo: 180, musica: 'danca', silencio: true,
      material: ['Bengalas de rebuçado ou lápis: uma a menos do que os jogadores', '1 mesa no meio'],
      regras: [
        'As bengalas ficam no meio da mesa: uma a menos do que os jogadores.',
        'Enquanto a música toca, todos andam à volta da mesa. O Guardião do Portal pára-a quando quiser (tecla T ou o botão do cronómetro).',
        'Quando a música pára, cada um agarra uma bengala. Quem ficar sem bengala sai, e tira-se mais uma.',
        'Ganha quem agarrar a última bengala.'
      ]
    },
    presenteluvas: {
      nome: 'O Presente das Luvas', icone: '🧤',
      base: { nome: 'Presente com Luvas de Forno', ancora: 'oven-glove-present' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 presente com muitas camadas de papel de embrulho', '1 par de luvas de forno', '1 dado'],
      regras: [
        'Todos em roda. O presente e as luvas de forno andam à volta num sentido; o dado anda no outro.',
        'Cada jogador lança o dado à vez. Quem tirar 6 veste as luvas e desembrulha o presente enquanto puder.',
        'Assim que outro jogador tirar 6, as luvas passam para ele, mesmo a meio de uma camada.',
        'Ganha quem abrir a última camada e ficar com o presente.'
      ]
    },
    marshmallows: {
      nome: 'Marshmallows à Palhinha', icone: '🍡',
      base: { nome: 'Marshmallows com Palhinha', ancora: 'marshmallows-with-a-straw' },
      jogadores: 'qualquer', tempo: 60,
      material: ['1 palhinha grossa por jogador', 'Uma taça de mini-marshmallows', '1 copo vazio por jogador'],
      regras: [
        'Cada jogador tem uma palhinha, um copo vazio e os marshmallows à frente.',
        'Ao sinal, aspirem um marshmallow com a palhinha, sem mãos, e levem-no até ao copo.',
        'Só conta o marshmallow que fica dentro do copo. Mãos atrás das costas.',
        'Ganha quem tiver mais marshmallows no copo ao fim de 1 minuto.'
      ],
      nota: 'Atenção a quem se engasga com facilidade.'
    },
    torredados: {
      nome: 'Torre de Dados', icone: '🎲',
      base: { nome: 'Torre de Dados com Pauzinhos', ancora: 'chopstick-dice-tower' },
      jogadores: 'qualquer', tempo: 60,
      material: ['1 par de pauzinhos (hashi) por jogador', '6 a 10 dados por jogador'],
      regras: [
        'Cada jogador tem os seus dados espalhados e um par de pauzinhos.',
        'Ao sinal, peguem nos dados só com os pauzinhos e empilhem-nos numa torre.',
        'Se a torre cair, recomeça-se. Só conta a torre de pé no fim.',
        'Ganha quem tiver a torre mais alta ao fim de 1 minuto.'
      ]
    },
    ataquecopos: {
      nome: 'Ataque dos Copos', icone: '🥤',
      base: { nome: 'Ataque de Copos', ancora: 'stack-attack' },
      jogadores: 'qualquer', tempo: 0,
      material: ['10 copos de plástico por jogador', '1 mesa'],
      regras: [
        'Cada jogador começa com 10 copos numa só pilha.',
        'Ao sinal, montem uma pirâmide (4-3-2-1) e, a seguir, voltem a juntar tudo numa pilha só.',
        'Se algum copo cair da mesa, apanha-se e continua-se.',
        'Os lugares são pela ordem em que acabam, com a pilha outra vez feita.'
      ]
    },
    sentarebenta: {
      nome: 'Senta e Rebenta', icone: '🎈',
      base: { nome: 'Rebentar Balões Sentado', ancora: 'sitting-pop' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 balão cheio por jogador', '1 cadeira por jogador'],
      regras: [
        'Cada jogador tem uma cadeira a uns metros e um balão no chão à sua frente.',
        'Ao sinal, levem o balão até à cadeira e rebentem-no sentando-se em cima dele. Sem mãos para rebentar.',
        'Se o balão fugir, vão buscá-lo e voltam.',
        'Os lugares são pela ordem em que rebentam o balão.'
      ],
      nota: 'Atenção a quem tem medo do barulho dos balões.'
    },
    balaocabeca: {
      nome: 'Balão na Testa', icone: '🎈',
      base: { nome: 'Balão na Cabeça', ancora: 'balloon-balance' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 balão cheio por jogador', 'Fita-cola para marcar a partida e a meta'],
      regras: [
        'Cada jogador equilibra um balão em cima da cabeça, sem lhe tocar, e põe as mãos atrás das costas.',
        'Ao sinal, caminhem até à meta, a uns 5 metros.',
        'Se o balão cair, voltam à partida.',
        'Os lugares são pela ordem de chegada com o balão na cabeça.'
      ]
    },
    puzzlecereais: {
      nome: 'Puzzle da Caixa de Cereais', icone: '🧩',
      base: { nome: 'Puzzle da Caixa de Cereais', ancora: 'cereal-scramble' },
      jogadores: 'qualquer', tempo: 60,
      material: ['1 frente de caixa de cereais por jogador, cortada em bocados e baralhada'],
      regras: [
        'Cada jogador recebe, virados para baixo, os bocados da sua caixa de cereais baralhados.',
        'Ao sinal, montem a imagem da caixa o mais depressa possível.',
        'Não vale espreitar os bocados de outro jogador.',
        'Ganha o primeiro a montar a caixa inteira. Ao fim de 1 minuto, ganha quem tiver mais montado.'
      ]
    },
    agulhas: {
      nome: 'Enfia as Agulhas', icone: '🧵',
      base: { nome: 'Enfiar as Agulhas', ancora: 'thread-it' },
      jogadores: 'qualquer', tempo: 60,
      material: ['10 agulhas de buraco grande por jogador, espetadas numa esponja', '1 fio de 30 cm por jogador'],
      regras: [
        'Cada jogador tem 10 agulhas espetadas de pé numa esponja e um fio na mão.',
        'Ao sinal, enfiem o mesmo fio por todas as agulhas, uma a uma.',
        'Se o fio sair, continua-se de onde ficou.',
        'Ganha o primeiro a passar o fio pelas 10 agulhas, ou quem enfiar mais num minuto.'
      ],
      nota: 'Agulhas de ponta romba e buraco grande, para não picar ninguém.'
    },
    bolascolher: {
      nome: 'Bolas na Colher', icone: '🥄',
      base: { nome: 'Bolas na Colher', ancora: 'scoop-it-up' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 colher por jogador', '6 bolas de pingue-pongue por jogador', '2 taças por jogador'],
      regras: [
        'Cada jogador tem duas taças: uma com 6 bolas, a outra vazia.',
        'Ao sinal, passem as bolas de uma taça para a outra, uma a uma, só com a colher numa mão.',
        'Bola que caia no chão volta para a taça de partida.',
        'Ganha o primeiro a passar as 6 bolas.'
      ]
    },
    arroz: {
      nome: 'Arroz com Pauzinhos', icone: '🍚',
      base: { nome: 'Arroz com Pauzinhos', ancora: 'rice-bowl' },
      jogadores: 'qualquer', tempo: 60,
      material: ['1 par de pauzinhos (hashi) por jogador', '2 taças por jogador, uma com arroz'],
      regras: [
        'Cada jogador tem uma taça com arroz e uma taça vazia ao lado.',
        'Ao sinal, passem o máximo de arroz de uma taça para a outra, só com os pauzinhos numa mão.',
        'Arroz que caia na mesa não conta.',
        'Ganha quem tiver mais arroz na taça de chegada ao fim de 1 minuto.'
      ]
    },
    torremacas: {
      nome: 'Torre de Maçãs', icone: '🍎',
      base: { nome: 'Torre de Maçãs', ancora: 'apple-stacks' },
      jogadores: 'qualquer', tempo: 60,
      material: ['5 maçãs por jogador', '1 mesa'],
      regras: [
        'Cada jogador tem 5 maçãs à frente, na mesa.',
        'Ao sinal, empilhem as maçãs numa torre o mais alta possível.',
        'A torre tem de ficar de pé três segundos para contar. Se cair, recomeça-se.',
        'Ganha quem empilhar as 5 primeiro, ou a torre mais alta ao fim de 1 minuto.'
      ]
    },
    coposalta: {
      nome: 'Copo Saltitão', icone: '🥤',
      base: { nome: 'Copo Saltitão', ancora: 'leapfrog-cup' },
      jogadores: 'qualquer', tempo: 60,
      material: ['10 copos de plástico por jogador', '1 mesa comprida'],
      regras: [
        'Cada jogador tem uma fila de copos virados para baixo e um copo na mão, na ponta da fila.',
        'Ao sinal, soprem por baixo do copo da mão para ele dar um salto e pousar em cima do seguinte.',
        'Continua-se de copo em copo até ao fim da fila. Sem mãos.',
        'Ganha o primeiro a levar o copo até ao fim da fila.'
      ]
    },
    sopracopos: {
      nome: 'Sopra de Copo em Copo', icone: '🏓',
      base: { nome: 'Sopra a Bola de Copo em Copo', ancora: 'blow-the-ball-from-cup-to-cup' },
      jogadores: 'qualquer', tempo: 0,
      material: ['8 a 10 copos com um dedo de água por jogador, em fila', '1 bola de pingue-pongue por jogador'],
      regras: [
        'Cada jogador tem uma fila de copos com água e a bola no primeiro copo.',
        'Ao sinal, soprem a bola para ela saltar de um copo para o seguinte.',
        'Se a bola cair fora, volta ao primeiro copo. Sem mãos.',
        'Os lugares são pela ordem em que levam a bola ao último copo.'
      ]
    },
    pescabengala: {
      nome: 'Pesca com Bengala', icone: '🎣',
      base: { nome: 'Pesca da Garrafa com Bengala', ancora: 'candy-cane-bottle-fishing' },
      jogadores: 'qualquer', tempo: 60,
      material: ['1 garrafa de plástico vazia por jogador', '1 bengala de rebuçado (ou um gancho) com um fio atado, por jogador'],
      regras: [
        'Cada jogador segura uma bengala com um fio preso na ponta, como uma cana de pesca.',
        'A garrafa está de pé no chão. Ao sinal, enganchem o fio no gargalo e arrastem a garrafa até à meta.',
        'Só o fio pode tocar na garrafa: nada de mãos nem pés.',
        'Os lugares são pela ordem de chegada à meta.'
      ]
    },
    papelembrulho: {
      nome: 'Corrida no Papel de Embrulho', icone: '🎁',
      base: { nome: 'Corrida em Papel de Embrulho', ancora: 'wrapping-paper-race' },
      jogadores: 'qualquer', tempo: 0,
      material: ['1 rolo de papel de embrulho por jogador', '1 cadeira por jogador'],
      regras: [
        'Cada jogador desenrola uma faixa comprida de papel de embrulho no chão e senta-se numa cadeira na ponta.',
        'Ao sinal, avancem puxando o papel só com os pés, sem tocar no chão com as mãos, até à meta.',
        'Se o papel rasgar, continua-se no bocado que sobrar.',
        'Os lugares são pela ordem de chegada.'
      ],
      nota: 'Cadeiras estáveis e chão livre à volta.'
    }
  },

  /*
   * Anomalias: cartas de caos tiradas à sorte entre as perguntas e os duelos.
   * efeito: 'robin' | 'imposto' | 'ajuda' | 'dobro' | 'sorte' são aplicados pelo jogo;
   *         sem efeito, o Guardião do Portal aplica à mão com os botões do placar.
   * sempre: true garante que a carta sai numa das rondas (as outras saem à sorte).
   * material: o que a carta pede; aparece em «Configurar > Material» se a carta sair de certeza.
   */
  anomalias: [
    { titulo: 'Robin dos Bosques Interdimensional', texto: 'A família em último lugar rouba 100 pontos à que vai à frente.', efeito: 'robin' },
    { titulo: 'Imposto do Multiverso', texto: 'Quem vai à frente paga 50 pontos a cada uma das outras famílias.', efeito: 'imposto' },
    { titulo: 'Ajuda Humanitária Intergaláctica', texto: 'A família em último lugar recebe 150 pontos caídos do céu.', efeito: 'ajuda' },
    { titulo: 'Realidade a Dobrar', texto: 'O próximo duelo vale o dobro dos pontos.', efeito: 'dobro' },
    { titulo: 'Portal da Sorte', texto: 'O portal cospe 100 pontos para uma família escolhida ao acaso.', efeito: 'sorte' },
    { titulo: 'Troca de Universos', texto: 'No próximo duelo, cada família joga com um jogador emprestado pela família à sua direita no placar.' },
    { titulo: 'Salmão Feliz', texto: 'Tirem o Salmão Feliz da caixa! Cada família envia um jogador e joga-se uma ronda. A primeira família a ficar sem cartas ganha 100 pontos.', sempre: true, material: ['O jogo de cartas Salmão Feliz'] },
    { titulo: 'Mão Trocada', texto: 'No próximo duelo, toda a gente joga com a mão má atrás das costas ou com um olho tapado. O Guardião do Portal decide.' },
    { titulo: 'Crianças ao Poder', texto: 'No próximo duelo, são as crianças que escolhem quem joga pelas famílias adversárias.' },
    { titulo: 'Suborno ao Guardião', texto: 'A primeira família a trazer uma bebida ou um petisco ao Guardião do Portal ganha 50 pontos.' }
  ],

  /* Regras mostradas antes de começar */
  regras: [
    { titulo: 'Perguntas', texto: 'São sobre uma família de cada vez. As outras respondem ao mesmo tempo e a família visada conta a verdade. Cada família que acerta ganha 100 pontos. Se ninguém acertar, ganha a família da pergunta.' },
    { titulo: 'Duelos', texto: 'Em cada duelo, cada família escolhe um jogador. Pode repetir, mas primeiro joga quem ainda não jogou. {pontos}' },   // {pontos} é trocado pelos pontos de cada lugar
    { titulo: 'Anomalias', texto: 'De vez em quando abre-se um portal e sai uma carta de caos. Pode roubar pontos, dobrar duelos ou trocar jogadores.' },
    { titulo: 'O Guardião do Portal', texto: 'Quem tem o computador manda. Pode dar e tirar pontos quando quiser, e aceita subornos.' }
  ]
};
