(function (global) {
  'use strict';
  const CN = (global.CN = global.CN || {});

  CN.Config = {
    appName: 'Copa Nochebuena 2026',
    hostPin: '2412',
    defaultRoom: 'NOCH',
    sheetExecUrl: 'https://script.google.com/macros/s/AKfycbwR1WccFROQeKmSZFwiWdB0dhruwHfEWSqrRV-sGp2DY6rDUXe47gm8mwd0vZkQtERJtA/exec',
    defaultUnlockedGames: ['loteria'],
    acts: [
      {
        id: 'loteria',
        viewId: 'view-loteria',
        actLabel: 'Acto I · Calentamiento',
        title: 'Lotería Anti-Tramposos',
        teaser: '54 cartas, secretos, VAR y Mezcalímetro.',
        emoji: '🃏'
      },
      {
        id: 'serpientes',
        viewId: 'view-serpientes',
        actLabel: 'Acto II · Caos en la Mesa',
        title: 'Serpientes Caos Total',
        teaser: '11 fichas, pisos invisibles, pisotón y quiz.',
        emoji: '🎲'
      },
      {
        id: 'impostor',
        viewId: 'view-extras',
        actLabel: 'Acto III · Sospechosos',
        title: 'El Impostor Navideño',
        teaser: '2 impostores entre 11 y palabras de la casa.',
        emoji: '🕵️'
      },
      {
        id: 'probable',
        viewId: 'view-extras',
        actLabel: 'Acto IV · Confesionario',
        title: 'Más Probable & Secretos',
        teaser: 'Votos sin filtro y la bóveda del Sheet.',
        emoji: '🤫'
      }
    ],
    fallbackSheetData: {
      secrets: [
        { author: 'Lalo', type: 'Confesión', text: 'Entró al baño de damas por error.' },
        { author: 'Javier', type: 'Confesión', text: 'Dejó el coche en neutral y atropelló a su suegro.' },
        { author: 'Giovanna', type: 'Manía', text: 'No le gustan los abrazos y tiende la ropa por tamaño.' },
        { author: 'Mayo', type: 'Anécdota', text: 'No notó cuando Beco se aventó a la alberca en la despedida.' },
        { author: 'Beco / Chino', type: 'Secreto', text: 'Tiene una canción de secundaria y analiza miniaturas.' },
        { author: 'Mirna', type: 'Anécdota', text: 'Se tiró una lata de pintura encima por agarrar mal la brocha.' },
        { author: 'Susana', type: 'Anécdota', text: 'Le ganó el peso en un viaje y rebotó con el extintor.' },
        { author: 'Churpiana', type: 'Secreto', text: 'Arma agendas milimétricas pero se pierde en sus propios tiempos.' },
        { author: 'Eli', type: 'Confesión', text: 'Le huele las patas a los perros y pasó un 25 en urgencias.' }
      ],
      probable: [
        '¿Quién es más probable que se meta al baño equivocado?',
        '¿Quién es más probable que se duerma antes del brindis?',
        '¿Quién es más probable que se ría en un momento súper serio?',
        '¿Quién es más probable que azote las puertas?',
        '¿Quién es más probable que diga "¿y cuánto cuesta?"?'
      ],
      impostorWords: [
        'Mil quinientos', 'Encajoso', 'Tecojote', 'Jijiripi', 'Huatulco',
        'Pinky', 'Nala', 'Selim', 'Cafecito', 'El formato', 'Fuetazo'
      ],
      retos: [
        '5 vueltas alrededor de la mesa (o mini mezcal).',
        'Bailar el gallinazo 10 segundos.',
        'Imitar a Chabelo: "yo lo agarro a golpes".',
        'Caminar como Selim con patita deschavetada.',
        'Retrocede 3 casillas si perdonas el mini trago de mezcal.'
      ],
      quizzes: [
        { q: '¿Quién se metió al baño de damas por error?', a: 'Lalo' },
        { q: '¿Quién no come nada de sal?', a: 'Ariana / Churpiana' },
        { q: '¿Quién es el más serio según la encuesta?', a: 'Beco / Chino' },
        { q: '¿Qué similitud hay entre Susi y Selim?', a: 'Siempre andan con una patita deschavetada' }
      ],
      tweaks: []
    }
  };
})(window);
