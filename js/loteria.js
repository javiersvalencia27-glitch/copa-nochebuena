(function (global) {
  'use strict';
  const CN = (global.CN = global.CN || {});

  const CARDS = [
    { id: 1, name: 'El Brazos Cortos', playerId: 'mayo', rhyme: 'Con su loseta en la mano, ¡usen el formato hermano!' },
    { id: 2, name: 'La Enfermera', playerId: 'giovanna', rhyme: 'Con cofia y paciencia, solo hace antigüedad.' },
    { id: 3, name: 'El Beco / Chino', playerId: 'victor', rhyme: 'Calladito en su esquina, te da jaque mate sin hablar.' },
    { id: 4, name: 'La Nutrióloga', playerId: 'abril', rhyme: 'Te revisa el plato: eso no se puede comer.' },
    { id: 5, name: 'La No Sabo Queen', playerId: 'alexis', rhyme: 'Verde, rosa y altísima: ¿qué pelea, qué pelea?' },
    { id: 6, name: 'La Churpiana', playerId: 'ariana', rhyme: 'Con pasaporte en mano y agenda lista: ¡Enough!' },
    { id: 7, name: 'María con Muletas', playerId: 'susana', rhyme: 'Cuídenla del extintor, no se vaya a quebrar el pie.' },
    { id: 8, name: 'Benito Bodoque', playerId: 'lalo', rhyme: 'Ya no va a decir nada... hasta que digan 1500.' },
    { id: 9, name: 'La Mina Fuetazo', playerId: 'mirna', rhyme: 'Risa de bruja y carácter: ¡ahí viene el fuetazo!' },
    { id: 10, name: 'El Chaneke', playerId: 'eli', rhyme: '¡A no ma! Siempre lista para el chisme y los perritos.' },
    { id: 11, name: 'El Javi Matemático', playerId: 'javier', rhyme: 'Pide cinco minutos de silencio y saca una ecuación.' },
    { id: 12, name: 'El Formato 60x60', icon: '🧱', bg: '#1e3a8a', rhyme: 'Porcelanato fino, si no cuadra no se instala.' },
    { id: 13, name: 'El Mil Quinientos', icon: '💵', bg: '#14532d', rhyme: '¿Cuánto cuestas? La cifra prohibida de la familia.' },
    { id: 14, name: 'El Baño Equivocado', icon: '🚺', bg: '#831843', rhyme: 'Entró con fe intacta... y salió pidiendo perdón.' },
    { id: 15, name: 'El Auto en Neutral', icon: '🚗', bg: '#7f1d1d', rhyme: 'Ponle el freno de mano o corre el suegro.' },
    { id: 16, name: 'La Lata de Pintura', icon: '🪣', bg: '#9a3412', rhyme: 'Iba por la brocha y terminó bañada en vinílica.' },
    { id: 17, name: 'El Extintor', icon: '🧯', bg: '#991b1b', rhyme: 'Rebote doble en pleno viaje familiar.' },
    { id: 18, name: 'El Pasaporte', icon: '🛂', bg: '#1e40af', rhyme: 'Corriendo por Frankfurt para no perder el vuelo.' },
    { id: 19, name: 'Selim Dramático', icon: '🐕', bg: '#78350f', rhyme: 'Diez años de drama y la patita deschavetada.' },
    { id: 20, name: 'Nala Cohete', icon: '🐾', bg: '#3f6212', rhyme: 'Brinca más alto que el árbol de Navidad.' },
    { id: 21, name: 'Rutila Loca', icon: '🐶', bg: '#6b21a8', rhyme: 'La más chiquita y la que arma más relajo.' },
    { id: 22, name: 'Pinky Viejita', icon: '🦴', bg: '#9d174d', rhyme: 'Reina consentida de la casa.' },
    { id: 23, name: 'El Brujo del Limón', icon: '🍋', bg: '#365314', rhyme: 'En Chapultepec le voló el limón y salió corriendo.' },
    { id: 24, name: 'El Moño de Boda', icon: '🎀', bg: '#881337', rhyme: 'Dijo que lo ganaba fácil y cumplió.' },
    { id: 25, name: 'La Ensalada Pisada', icon: '🥗', bg: '#166534', rhyme: 'Le quitaron lo de encima y nadie notó la diferencia.' },
    { id: 26, name: 'Las Pepitas', icon: '🌻', bg: '#854d0e', rhyme: 'Con todo y cáscara para agarrar fibra.' },
    { id: 27, name: 'El Chabelo', icon: '🥊', bg: '#b91c1c', rhyme: '¡Yo lo agarro a golpes, cuate!' },
    { id: 28, name: 'El Gallinazo', icon: '🐓', bg: '#c2410c', rhyme: 'Al suelo todos que empezó el baile.' },
    { id: 29, name: 'La Cero Sal', icon: '🧂', bg: '#0f766e', rhyme: 'Ni un granito toca su plato.' },
    { id: 30, name: 'El Mezcalito', icon: '🥃', bg: '#713f12', rhyme: 'Para todo mal mezcal, y si te faltan frijoles también.' },
    { id: 31, name: 'El Tecojote', icon: '🍊', bg: '#b45309', rhyme: 'Palabra secreta que sabe a ponche caliente.' },
    { id: 32, name: 'El Jijiripi', icon: '🤪', bg: '#581c87', rhyme: 'Nadie sabe qué significa pero da risa.' },
    { id: 33, name: 'El Cafecito', icon: '☕', bg: '#451a03', rhyme: 'Indispensable para aguantar hasta el brindis.' },
    { id: 34, name: 'Las 5 Vueltas', icon: '🌀', bg: '#155e75', rhyme: 'Alrededor de la mesa hasta perder el norte.' },
    { id: 35, name: 'El Ajedrez', icon: '♞', bg: '#1e293b', rhyme: 'Pura estrategia silenciosa en la mesa.' },
    { id: 36, name: 'Las Tlayudas', icon: '🌮', bg: '#92400e', rhyme: 'Directo desde Oaxaca con buen asiento.' },
    { id: 37, name: 'Huatulco', icon: '🏖️', bg: '#0369a1', rhyme: 'Sol, playa y drama en el viaje familiar.' },
    { id: 38, name: 'El Ponche', icon: '🍷', bg: '#7f1d1d', rhyme: 'Con piquete o sin piquete, pero bien calientito.' },
    { id: 39, name: 'El Pavo Seco', icon: '🦃', bg: '#7c2d12', rhyme: 'Échale gravy para que pase sin atorarse.' },
    { id: 40, name: 'El Recalentado', icon: '🍲', bg: '#14532d', rhyme: 'El verdadero motivo de la Navidad.' },
    { id: 41, name: 'Los Romeritos', icon: '🌿', bg: '#065f46', rhyme: 'O los amas o los dejas en la orilla.' },
    { id: 42, name: 'El Bacalao', icon: '🐟', bg: '#1e3a8a', rhyme: 'Con aceitunas, chilitos y bolillo caliente.' },
    { id: 43, name: 'La Piñata', icon: '🪅', bg: '#a21caf', rhyme: 'Dale, dale, dale y cuidado con el palo.' },
    { id: 44, name: 'El Brindis', icon: '🥂', bg: '#a16207', rhyme: '¡Salud por la familia y que siga el juego!' },
    { id: 45, name: 'La Nochebuena', icon: '🌺', bg: '#991b1b', rhyme: 'Flor roja que anuncia la cena.' },
    { id: 46, name: 'El Tupper Perdido', icon: '🥡', bg: '#0e7490', rhyme: 'Sale lleno y nunca vuelve a su casa.' },
    { id: 47, name: 'El Intercambio', icon: '🎁', bg: '#9f1239', rhyme: 'Sonrisa fingida cuando te tocan calcetines.' },
    { id: 48, name: 'El Aguinaldo', icon: '💸', bg: '#166534', rhyme: 'Llegó el lunes y el martes ya voló.' },
    { id: 49, name: 'La Posada', icon: '🕯️', bg: '#854d0e', rhyme: 'En el nombre del cielo... ¡ábranle que hace frío!' },
    { id: 50, name: 'Las Doce Uvas', icon: '🍇', bg: '#4c1d95', rhyme: 'Doce deseos que se olvidan en enero.' },
    { id: 51, name: 'El Suegro Gruñón', icon: '😠', bg: '#334155', rhyme: 'Ponle atención o se enoja en el acto.' },
    { id: 52, name: 'La Suegra Cristal', icon: '💎', bg: '#0369a1', rhyme: 'Trátenla con cuidado de museo.' },
    { id: 53, name: 'La Sobremesa', icon: '🪑', bg: '#78350f', rhyme: 'Donde salen los mejores chismes del año.' },
    { id: 54, name: 'El Maracuyá', icon: '🥭', bg: '#ca8a04', rhyme: 'Dulce, ácido y muy de la familia.' }
  ];

  let claimCooldownUntil = 0;
  let autoTimer = null;

  function cardById(id) {
    return CARDS.find(function (c) { return c.id === id; }) || CARDS[0];
  }

  function cardArtSVG(card) {
    if (card.playerId) return CN.Players.getSVG(card.playerId);
    const bg = card.bg || '#14532d';
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="g${card.id}" cx="50%" cy="40%" r="65%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="${bg}" stop-opacity="1"/>
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill="${bg}"/>
      <rect width="100" height="100" fill="url(#g${card.id})"/>
      <rect x="6" y="6" width="88" height="88" rx="10" fill="none" stroke="#ffe494" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="50" y="62" text-anchor="middle" font-size="44">${card.icon || '🎄'}</text>
    </svg>`;
  }

  function ensureState() {
    const r = CN.Network.room;
    // Migrar si había un estado viejo con strings en lugar de IDs numéricos
    if (!r.loteria || !r.loteria.deck || typeof r.loteria.deck[0] !== 'number') {
      r.loteria = {
        deck: CARDS.map(function (c) { return c.id; }),
        called: [],
        pattern: 'line',
        boards: {},
        marks: {},
        roundWinner: null,
        mezcalCharged: {}
      };
    }
    const pid = CN.Network.session.playerId || 'guest';
    if (!r.loteria.boards[pid]) {
      const pool = r.loteria.deck.slice().sort(function () { return Math.random() - 0.5; });
      r.loteria.boards[pid] = pool.slice(0, 16);
      r.loteria.marks[pid] = Array(16).fill(false);
      CN.Network.persist();
    }
    return r.loteria;
  }

  function checkPattern(marks, pattern) {
    if (pattern === 'corners') return marks[0] && marks[3] && marks[12] && marks[15];
    if (pattern === 'full') return marks.every(Boolean);
    const lines = [
      [0,1,2,3],[4,5,6,7],[8,9,10,11],[12,13,14,15],
      [0,4,8,12],[1,5,9,13],[2,6,10,14],[3,7,11,15]
    ];
    return lines.some(function (ln) { return ln.every(function (i) { return marks[i]; }); });
  }

  function announce(card) {
    if (!card) return;
    CN.Audio.speak('¡' + card.name + '! ' + card.rhyme, true);
  }

  CN.Loteria = {
    draw: function () {
      const l = ensureState();
      const rem = l.deck.filter(function (id) { return l.called.indexOf(id) === -1; });
      if (!rem.length) {
        this.stopAuto();
        return null;
      }
      const id = rem[Math.floor(Math.random() * rem.length)];
      l.called.push(id);
      const card = cardById(id);
      CN.Audio.pop();
      announce(card);
      CN.Network.persist();
      return card;
    },

    repeatCurrent: function () {
      const l = ensureState();
      if (!l.called.length) return null;
      const card = cardById(l.called[l.called.length - 1]);
      announce(card);
      return card;
    },

    toggleAuto: function (onTick) {
      if (autoTimer) {
        this.stopAuto();
        return false;
      }
      const first = this.draw();
      if (onTick) onTick(first);
      autoTimer = global.setInterval(() => {
        const c = this.draw();
        if (onTick) onTick(c);
        if (!c) this.stopAuto();
      }, 6000);
      return true;
    },

    stopAuto: function () {
      if (autoTimer) { global.clearInterval(autoTimer); autoTimer = null; }
    },

    isAutoRunning: function () { return !!autoTimer; },

    newRound: function () {
      this.stopAuto();
      CN.Network.room.loteria = null;
      CN.Network.persist();
      ensureState();
    },

    toggleMark: function (idx) {
      const l = ensureState();
      const pid = CN.Network.session.playerId;
      if (!pid) return { ok: false, msg: 'Elige tu personaje primero en 🧑‍🎄 11.' };
      const cardId = l.boards[pid][idx];
      const card = cardById(cardId);
      const marks = l.marks[pid];
      const strictVar = l.called.length > 0;

      if (!marks[idx] && strictVar && l.called.indexOf(cardId) === -1) {
        CN.Audio.error();
        CN.Network.logVAR('🚨 ' + pid + ' intentó poner frijol en "' + card.name + '" antes de salir.');
        return { ok: false, msg: '🚨 ¡VAR! "' + card.name + '" aún no sale.' };
      }
      marks[idx] = !marks[idx];
      CN.Audio.pop();
      CN.Network.persist();
      return { ok: true };
    },

    claimLoteria: function () {
      const now = Date.now();
      if (now < claimCooldownUntil) return { ok: false, msg: '⏳ Espera el bloqueo anti-spam.' };
      const l = ensureState();
      const pid = CN.Network.session.playerId;
      if (!pid) return { ok: false, msg: 'Elige tu personaje primero.' };
      if (l.roundWinner) return { ok: false, msg: 'Esta ronda ya la ganó ' + l.roundWinner + '. Abre nueva ronda.' };

      const board = l.boards[pid], marks = l.marks[pid];
      const strictVar = l.called.length > 0;
      const patternOk = checkPattern(marks, l.pattern);
      const cardsOk = !strictVar || marks.every(function (m, i) { return !m || l.called.indexOf(board[i]) !== -1; });

      if (!patternOk || !cardsOk) {
        claimCooldownUntil = now + 8000;
        CN.Audio.error();
        CN.Network.addPoints(pid, -3);
        CN.Network.logVAR('❌ ¡LOTERÍA FALSA! ' + pid + ' (-3 pts).');
        return { ok: false, msg: '🤡 ¡FALSO! -3 pts y 8s de castigo.' };
      }

      this.stopAuto();
      l.roundWinner = pid;
      CN.Audio.fanfare();
      CN.Network.addPoints(pid, 25);
      const markedCards = board.filter(function (_, i) { return marks[i]; }).map(function (id) { return cardById(id).name; });
      return {
        ok: true,
        msg: strictVar
          ? '🎉 ¡LOTERÍA BUENA! +25 pts.'
          : '🎉 ¡LOTERÍA! Muestra tus cartas a la TV para confirmar (+25 pts).',
        markedCards: markedCards
      };
    },

    closeAndChargeMezcal: function () {
      const l = ensureState();
      const pid = CN.Network.session.playerId;
      if (!pid) return { ok: false, msg: 'Elige tu personaje primero.' };
      if (l.mezcalCharged && l.mezcalCharged[pid]) {
        return { ok: false, msg: 'Ya se cobró tu Mezcalímetro en esta ronda.' };
      }
      const marks = l.marks[pid];
      const missed = marks.filter(function (m) { return !m; }).length;
      l.mezcalCharged = l.mezcalCharged || {};
      l.mezcalCharged[pid] = true;
      if (missed > 0) CN.Network.addMezcalDebt(pid, missed);
      else CN.Network.persist();
      return { ok: true, msg: '🥃 Ronda cerrada: ' + missed + ' mini traguitos al Mezcalímetro.' };
    },

    render: function (els) {
      const l = ensureState();
      const pid = CN.Network.session.playerId || 'guest';
      const board = l.boards[pid] || [];
      const marks = l.marks[pid] || Array(16).fill(false);
      const placed = marks.filter(Boolean).length;
      const modeTag = l.called.length > 0 ? 'VAR activo' : 'Modo mesa (TV)';

      els['loteria-pattern-label'].textContent = l.pattern.toUpperCase() + ' · ' + modeTag;
      els['loteria-beans-hud'].textContent = 'Frijoles: ' + placed + '/16 | Faltan: ' + (16 - placed);
      if (els['select-pattern']) els['select-pattern'].value = l.pattern;
      if (els['btn-auto-caller']) els['btn-auto-caller'].textContent = autoTimer ? '⏸️ Pausar auto' : '▶️ Auto (6s)';

      els['loteria-grid'].innerHTML = board.map(function (cardId, i) {
        const card = cardById(cardId);
        const isCalled = l.called.indexOf(cardId) !== -1;
        return `<button class="l-cell ${isCalled ? 'called' : ''} ${marks[i] ? 'marked' : ''}" data-lidx="${i}">
          <span class="l-num">${String(card.id).padStart(2, '0')}</span>
          <div class="l-art">${cardArtSVG(card)}</div>
          <span class="l-title">${card.name}</span>
        </button>`;
      }).join('');

      const lastId = l.called[l.called.length - 1];
      if (lastId) {
        const card = cardById(lastId);
        els['caller-card-box'].innerHTML = `
          <div class="caller-art">${cardArtSVG(card)}</div>
          <div class="caller-name">#${card.id} ${card.name}</div>
          <div class="caller-rhyme">“${card.rhyme}”</div>
        `;
      } else {
        els['caller-card-box'].innerHTML = '<div class="caller-placeholder">Toca "Cantar carta" para iniciar con voz</div>';
      }

      els['caller-history'].innerHTML = l.called.slice().reverse().map(function (id) {
        const c = cardById(id);
        return `<span class="history-chip">#${c.id} ${c.name}</span>`;
      }).join('');

      els['mezcal-list'].innerHTML = CN.Players.list.map(function (p) {
        const st = CN.Network.room.players[p.id] || { mezcalDebt: 0, mezcalPaid: 0 };
        const isMe = CN.Network.session.playerId === p.id;
        return `<div class="lb-row"><strong>${p.name}</strong><span>🥃 ${st.mezcalDebt} pend. / ${st.mezcalPaid} tomados</span>${isMe && st.mezcalDebt > 0 ? '<button class="btn-chip" data-pay-mezcal="1">Tomé 1</button>' : ''}</div>`;
      }).join('');

      els['var-log'].innerHTML = (CN.Network.room.varLog || []).map(function (v) {
        return `<div class="lb-row"><small>${v.time}</small><strong>${v.msg}</strong></div>`;
      }).join('') || '<div class="muted">Sin reportes de VAR.</div>';
    }
  };
})(window);
