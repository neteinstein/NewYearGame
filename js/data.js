/*
 * Multiverso da Loucura — conteúdo do jogo.
 * Podes mudar tudo aqui: famílias por omissão, perguntas, duelos e anomalias.
 * (Os nomes das famílias, o avatar e os jogadores também se editam no próprio jogo, em «Famílias».)
 */
window.MULTIVERSO = {

  /* Quanto vale cada coisa */
  pontos: {
    pergunta: 100,            // por cada família que acerta
    ninguemAcertou: 100,      // para a família da pergunta, se ninguém acertar
    duelo: [300, 200, 100, 0],// 1.º, 2.º, 3.º e 4.º lugar
    botao: 50,                // botões + e − do placar
    tecla: 100                // teclas 1 a 4 (Shift tira)
  },

  /* As quatro famílias. O «universo» decide o cenário, as cores e os sons. */
  familias: [
    {
      id: 'reis', nome: 'Família Reis', tema: 'Hippies', universo: 'hippie',
      cor: '#ff6ec7', avatar: 'flor',
      adultos: ['Ivo Reis', 'Joana Lima'],
      criancas: ['Benedita', 'Vito', 'Kiko']
    },
    {
      id: 'vicente', nome: 'Família Vicente', tema: 'Star Wars', universo: 'espaco',
      cor: '#4cc9f0', avatar: 'robo',
      adultos: ['Pedro Vicente', 'Maria C.F.V.'],
      criancas: ['Gui', 'Simão', 'Benji']
    },
    {
      id: 'bahia', nome: 'Família Bahia', tema: 'Hobbits', universo: 'hobbit',
      cor: '#ffd23f', avatar: 'pe',
      adultos: ['Tiago Bahia', 'Ana Sampaio'],
      criancas: ['Kiko Bahia', 'Leninha']
    },
    {
      id: 'carvalho', nome: 'Família Carvalho', tema: 'Rambo / Tropa', universo: 'tropa',
      cor: '#8fd14f', avatar: 'malagueta',
      adultos: ['Gonçalo Carvalho', 'Juliana Fernandes'],
      criancas: ['Benni', 'Samu', 'Batião']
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
      familia: 'reis',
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
      familia: 'vicente',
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
      familia: 'bahia',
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
      familia: 'carvalho',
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

  /* Os duelos da ronda final (o último vale a dobrar). Os duelos que não estão em nenhuma ronda nem na final ficam de reserva, no Mapa. */
  duelos_finais: ['pokerface', 'poseidon', 'electroboost'],

  /*
   * Os duelos. Em cada duelo, cada família escolhe (ou sorteia) UM jogador.
   * jogadores: 'adulto'   -> só adultos (a escolha só mostra os adultos)
   *            'crianca'  -> só crianças
   *            'qualquer' -> adultos e crianças
   * tempo: segundos do cronómetro (0 = sem cronómetro)
   * musica: o que toca enquanto o cronómetro corre ('tensao' por omissão, 'danca' para dançar)
   * base: o jogo original em pedrovicente.pt/games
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
        'Mini-torneio: duas meias-finais, depois o jogo do 3.º lugar e a final.',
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
        'Os quatro comandos foram capturados: enchem a boca de água e põem-se em fila, virados para o inimigo.',
        'O resto da sala tem 1 minuto para os fazer rir: caretas, piadas, danças. Só não vale tocar.',
        'Quem se rir, cuspir ou engolir cedeu ao interrogatório e está fora.',
        'Ganha o último de boca cheia. Se sobrar mais do que um, há prolongamento.'
      ]
    },
    /*
     * Desafio de Poseidon: só adultos. O texto abaixo é genérico.
     * Escreve aqui as regras e o material verdadeiros do desafio.
     */
    /*
     * Pokerface: aqui não há ordem de chegada. Ganham pontos as famílias que adivinharem quem apanhou o molho estranho.
     * pontuacao: 'palpites' faz o jogo pedir quantos palpites cada família acertou (de 0 a `palpites`),
     * e cada palpite certo vale `pontosPalpite` pontos.
     */
    pokerface: {
      nome: 'Pokerface', icone: '😐',
      base: null,
      jogadores: 'crianca', tempo: 0,
      pontuacao: 'palpites', palpites: 3, pontosPalpite: 100,
      material: ['4 tostas pequenas', 'Ketchup', 'Um molho estranho mas inofensivo: mostarda, maionese, molho de soja ou sumo de limão', 'Um copo de água por jogador'],
      regras: [
        'Às escondidas, um adulto prepara uma tosta por jogador, com um pingo de ketchup. Por baixo do pingo pode estar, ou não, um molho estranho.',
        'Cada família envia uma criança. Os quatro comem a tosta ao mesmo tempo e aguentam a pokerface: cara séria e nem uma palavra.',
        'Cada família vota nos três jogadores das outras famílias: apanhou o molho estranho ou não?',
        'No fim revela-se a verdade. Cada palpite certo vale 100 pontos para a família que acertou.'
      ],
      nota: 'Nada de picante: o molho é só esquisito, nunca mau. Só come quem quiser, e os pais dizem antes se há alergias.'
    },
    poseidon: {
      nome: 'Desafio de Poseidon, Deus dos Mares', icone: '🔱',
      base: null,
      jogadores: 'adulto', tempo: 0,
      material: ['O que Poseidon exigir (pergunta a quem trouxe o desafio)'],
      regras: [
        'Cada família envia um adulto à presença de Poseidon, deus dos mares.',
        'O Guardião do Portal explica o desafio e dá o sinal de partida.',
        'Ganha quem cumprir o desafio primeiro, ou quem aguentar mais tempo.',
        'Os outros lugares são pela ordem de chegada.'
      ],
      nota: 'Só adultos, e só quem quiser.'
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

    /* Reserva */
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
        'Mini-torneio: duas meias-finais, depois o jogo do 3.º lugar e a final.',
        'Dedos entrelaçados, polegares para cima. Todos juntos: «Um, dois, três, quatro, declaro a guerra dos polegares!»',
        'Ganha o ponto quem prender o polegar do outro enquanto conta até três.',
        'Cada duelo é à melhor de três.'
      ]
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
    { titulo: 'Perguntas', texto: 'São sobre uma família de cada vez. As outras três respondem ao mesmo tempo e a família visada conta a verdade. Cada família que acerta ganha 100 pontos. Se ninguém acertar, ganha a família da pergunta.' },
    { titulo: 'Duelos', texto: 'Em cada duelo, cada família escolhe um jogador. Pode repetir, mas primeiro joga quem ainda não jogou. O 1.º lugar vale 300 pontos, o 2.º vale 200 e o 3.º vale 100.' },
    { titulo: 'Anomalias', texto: 'De vez em quando abre-se um portal e sai uma carta de caos. Pode roubar pontos, dobrar duelos ou trocar jogadores.' },
    { titulo: 'O Guardião do Portal', texto: 'Quem tem o computador manda. Pode dar e tirar pontos quando quiser, e aceita subornos.' }
  ]
};
