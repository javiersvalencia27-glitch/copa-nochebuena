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
        title: 'Lotería Ilustrada Anti-Tramposos',
        teaser: '54 cartas con ilustraciones, voz de cantor, VAR y Mezcalímetro.',
        emoji: '🃏'
      },
      {
        id: 'serpientes',
        viewId: 'view-serpientes',
        actLabel: 'Acto II · Caos en la Mesa',
        title: 'Serpientes Caos Total',
        teaser: 'Dado animado, pisotón, pisos invisibles, 24 retos, quiz y acertijos.',
        emoji: '🎲'
      },
      {
        id: 'impostor',
        viewId: 'view-extras',
        actLabel: 'Acto III · Sospechosos',
        title: 'El Impostor Navideño',
        teaser: '2 impostores entre 11, reglas claras y palabras muy de la casa.',
        emoji: '🕵️'
      },
      {
        id: 'probable',
        viewId: 'view-extras',
        actLabel: 'Acto IV · Confesionario',
        title: 'Más Probable & Bóveda de Secretos',
        teaser: 'Votación familiar separada de la bóveda de confesiones anónimas.',
        emoji: '🤫'
      }
    ],
    fallbackSheetData: {
      secrets: [
        { author: 'Lalo', type: 'Confesión', text: 'Un día entró al baño de damas por error.' },
        { author: 'Javier', type: 'Confesión', text: 'Una vez dejó el coche en neutral y atropelló a su suegro.' },
        { author: 'Giovanna', type: 'Confesión', text: 'En realidad no le gustan los abrazos.' },
        { author: 'Mayo', type: 'Confesión', text: 'Beco se aventó a la alberca cuando ya se despedían del hotel y ni cuenta se dio.' },
        { author: 'Beco / Chino', type: 'Confesión', text: 'Sabe imitar a Chabelo diciendo "yo lo agarro a golpes", escribe poemas y tiene una canción secreta de secundaria.' },
        { author: 'Mirna', type: 'Confesión', text: 'Estaba pintando y en lugar de agarrar la brocha movió la lata y se la tiró en la cabeza.' },
        { author: 'Susana', type: 'Confesión', text: 'En su primera comunión estornudó justo al recibir la hostia y se le salió el moco... y nadie supo.' },
        { author: 'Churpiana', type: 'Confesión', text: 'Tiene una relación tóxica con los horarios: arma agendas milimétricas y aun así se pierde en sus propios tiempos.' },
        { author: 'Eli', type: 'Confesión', text: 'Confiesa sin filtro que es bien pedorra.' },
        { author: 'Mirna', type: 'Anécdota', text: 'Una Navidad dejó las ensaladas en el piso del carro, su hijo las pisó, quitó lo de encima y así se las comió toda la familia.' },
        { author: 'Susana', type: 'Anécdota', text: 'En un viaje quiso cargar de más, se cayó, al levantarse rebotó con el extintor y volvió a caer mientras todos se morían de risa.' },
        { author: 'Beco / Chino', type: 'Anécdota', text: 'En secundaria una amiga lo invitó para ligarlo y él solo comió pozole; entendió las indirectas un año después.' },
        { author: 'Beco / Chino', type: 'Anécdota', text: 'En Chapultepec le aventaron un limón a un brujo haciendo ritual, se espantó y corrieron.' },
        { author: 'Churpiana', type: 'Anécdota', text: 'En Frankfurt casi pierde el vuelo a Milán y corrió con maleta de mano como carrera de obstáculos.' },
        { author: 'Mayo', type: 'Anécdota', text: 'Estaba segurísimo de ganar el moño de la boda de su hermano sin problema... y sí lo ganó.' },
        { author: 'Eli', type: 'Anécdota', text: 'Pasó un 25 de diciembre en urgencias.' },
        { author: 'Javier', type: 'Anécdota', text: 'En el último viaje familiar casi termina odiando a todos.' },
        { author: 'Lalo', type: 'Manía', text: 'Su gusto culposo / manía secreta es comerse las uñas.' },
        { author: 'Javier', type: 'Manía', text: 'Se come las pepitas con todo y cáscara.' },
        { author: 'Giovanna', type: 'Manía', text: 'Tiende la ropa estrictamente ordenada por tamaño.' },
        { author: 'Mayo', type: 'Manía', text: 'Su manía secreta es tronarse el esternón.' },
        { author: 'Beco / Chino', type: 'Manía', text: 'Analiza en exceso cualquier objeto en miniatura y ve animes de romance.' },
        { author: 'Mirna', type: 'Manía', text: 'Baila cuando hace limpieza... y después ya no limpia nada.' },
        { author: 'Churpiana', type: 'Manía', text: 'Se pone perfume antes de dormir.' },
        { author: 'Eli', type: 'Manía', text: 'Le huele las patas a sus perros.' },
        { author: 'Lalo', type: 'Propósito', text: 'Propósito 2026 que ni intentó: bajar de peso.' },
        { author: 'Javier', type: 'Propósito', text: 'Propósito 2026 que ni intentó: estudiar otro lenguaje de programación.' },
        { author: 'Giovanna', type: 'Propósito', text: 'Propósito 2026 que ni intentó: vender su casa.' },
        { author: 'Mayo', type: 'Propósito', text: 'Propósito 2026 que ni intentó: hacer ejercicio ininterrumpido.' },
        { author: 'Churpiana', type: 'Propósito', text: 'Propósito 2026 que ni intentó: aprender a cocinar algo más elaborado.' },
        { author: 'Eli', type: 'Propósito', text: 'Propósito 2026 que ni intentó: no enojarse.' }
      ],
      probable: [
        '¿Quién es más probable que se tome la primera cerveza antes de cenar?',
        '¿Quién es más probable que regañe a Lalo esta noche?',
        '¿Quién es más probable que azote las puertas cuando se enoja?',
        '¿Quién es más probable que diga cosas sin sentido en la sobremesa?',
        '¿Quién es más probable que suelte groserías sin filtro?',
        '¿Quién es más probable que se quede dormido en la mesa antes del brindis?',
        '¿Quién es más probable que se haga viral en TikTok por accidente?',
        '¿Quién es más probable que se ría en un momento súper serio o incómodo?',
        '¿Quién es más probable que hable solo en voz alta mientras hace sus cosas?',
        '¿Quién es más probable que tire algo en la mesa durante la cena?',
        '¿Quién es más probable que grite de alegría o sea el más enojón?',
        '¿Quién es más probable que sea interrumpido todo el tiempo cuando cuenta algo?',
        '¿Quién es más probable que se ría como bruja a mitad de la noche?',
        '¿Quién es más probable que no se haya bañado en todo el día?',
        '¿Quién es más probable que mande a la chinita poblana a todos?',
        '¿Quién es más probable que se coma la comida de otros sin avisar?',
        '¿Quién es más probable que se duerma en cualquier silla o sillón?',
        '¿Quién es más probable que diga "1500" en el peor momento?',
        '¿Quién es más probable que empiece con el "¿Qué pelea, qué pelea?"?',
        '¿Quién es más probable que se lleve más tuppers de recalentado?'
      ],
      impostorWords: [
        'Mil quinientos', 'Encajoso', 'Regalonas', 'El Formato 60x60', 'Nala',
        'Selim', 'Pinky', 'Huatulco', 'Qué pelea', 'Cafecito', 'Innombrables',
        'Tecojote', 'Jijiripi', 'Nico Ulkenbeg', 'Tacos', 'Carnita asada',
        'Ripinga', 'Tuano', 'Tlayudas', 'Maracuyá', 'Fuetazo', 'Ponche',
        'Recalentado', 'Pasaporte', 'Yeso y muletas'
      ],
      retos: [
        'Baila "El Gallinazo" 10 segundos en medio de la sala (o paga 1 mini mezcal).',
        'Da 5 vueltas rápidas alrededor de la mesa sin tirar nada (o 1 mini mezcal).',
        'Imita a Chabelo gritando "yo lo agarro a golpes" con toda la actitud.',
        'Camina de ida y vuelta como Selim con la patita deschavetada.',
        'Canta 10 segundos de una canción de Dani Flow o un villancico en versión reggaetón.',
        'Haz una llamada falsa (actuada) pidiendo un consejo navideño ridículo.',
        'Gira 5 veces en tu lugar con un mini trago de mezcal al terminar.',
        'Duelo de miradas con quien tienes enfrente: el primero que se ría toma 1 mini mezcal.',
        'Cuenta una mentira y una verdad de tu año; si la mesa adivina la mentira, retrocedes 3 casillas.',
        'Imita la frase típica de alguien de la mesa; si nadie adivina quién es, pagas 1 mini mezcal.',
        'Haz un brindis súper dramático de telenovela por "los 1500" sin reírte.',
        'Habla como "No Sabo" durante tus próximos dos turnos (o 1 mini mezcal).',
        'Di 5 cosas que NO se pueden comer según La Nutrióloga en 8 segundos.',
        'Actúa durante 10 segundos que eres un T-Rex intentando abrir un regalo de Navidad.',
        'Haz tu mejor risa de bruja a todo pulmón (califica la mesa).',
        'Si perdonas el mini trago de mezcal, retrocedes 3 casillas automáticamente.',
        'Canta "Feliz Navidad" tapándote la nariz.',
        'Elige a alguien de la mesa para que te haga una pregunta incómoda: contestas o mezcal.',
        'Di un trabalenguas rápido; si te trabas, retrocedes 2 casillas.',
        'Haz 5 sentadillas diciendo "¡Fuetazo!" en cada una.',
        'Recomienda un destino como Churpiana con pasaporte en mano en 10 segundos.',
        'Pide perdón en voz alta por un propósito que NO cumpliste este año.',
        'Mantente serio durante 20 segundos mientras la persona de tu derecha intenta hacerte reír.',
        'Toma un sorbo de ponche o mezcal sin usar las manos (o retrocede 3 casillas).'
      ],
      quizzes: [
        { q: '¿Cuánto cuestas según el chiste clásico de la familia?', a: '1500' },
        { q: '¿Quién de la familia no come nada de sal?', a: 'Ariana (Churpiana)' },
        { q: '¿Quién de la familia es el más serio según la encuesta?', a: 'Víctor (Beco / Chino)' },
        { q: '¿Dónde fue el primer viaje en familia que recordó Mirna?', a: 'Acapulco' },
        { q: '¿Quién es el primero en caer dormido en las reuniones?', a: 'Lalo' },
        { q: '¿Qué similitud hay entre Susana y Selim?', a: 'Siempre andan con una patita deschavetada' },
        { q: '¿Quién se metió al baño de damas por error?', a: 'Lalo' },
        { q: '¿Quién dejó un coche en neutral y atropelló a su suegro?', a: 'Javier' },
        { q: '¿Quién se tiró una lata de pintura en la cabeza en lugar de agarrar la brocha?', a: 'Mirna' },
        { q: '¿Quién tiende la ropa estrictamente por tamaño?', a: 'Giovanna' },
        { q: '¿Quién lleva "pasaporte en mano" y corrió en Frankfurt para no perder su vuelo?', a: 'Ariana (Churpiana)' },
        { q: '¿Quién se come las pepitas con todo y cáscara?', a: 'Javier' },
        { q: '¿Quién tiene el apodo de "La Nutrióloga" y dice "Eso no se puede comer"?', a: 'Abril' },
        { q: '¿Qué objeto icónico siempre carga Mayo en esta app?', a: 'El formato (loseta 60x60)' }
      ],
      riddles: [
        { q: 'Acertijo: Blanquita por dentro, verde por fuera; si quieres que te lo diga, espera.', a: 'La pera' },
        { q: 'Acertijo: Tengo agujas pero no sé coser, tengo números pero no sé leer.', a: 'El reloj' },
        { q: 'Acertijo: Entre más le quitas, más grande se vuelve. ¿Qué es?', a: 'Un hoyo' },
        { q: 'Acertijo: Tiene patas pero no camina, se llena de comida cada 24 de diciembre.', a: 'La mesa' },
        { q: 'Acertijo: Sube llena y baja vacía, y si no se apura se enfría el recalentado.', a: 'La cuchara' },
        { q: 'Acertijo: Qué pesa más, ¿un kilo de pavo o un kilo de buñuelos?', a: 'Pesan igual (1 kilo)' },
        { q: 'Acertijo: Solo se rompe con nombrarlo. ¿Qué es?', a: 'El silencio' },
        { q: 'Acertijo: Tiene ciudades pero no casas, montañas pero no árboles y agua pero no peces.', a: 'Un mapa' }
      ],
      tweaks: []
    }
  };
})(window);
