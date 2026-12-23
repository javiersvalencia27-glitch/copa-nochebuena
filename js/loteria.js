(function (global) {
  'use strict';
  const CN = (global.CN = global.CN || {});

  const BASE_CARDS = [
    'El Brazos Cortos', 'La No Sabo Queen', 'La Churpiana', 'El Baño Equivocado',
    'El 1500', 'El Formato 60x60', 'La Enfermera', 'El Beco / Chino',
    'La Nutrióloga', 'El Yeso y Muletas', 'Benito Bodoque', 'La Mina Fuetazo',
    'El Chaneke', 'El Javi Matemático', 'Panqué Aliento', 'Pinky Viejita',
    'Selim Dramático', 'Nala Cohete', 'Rutila Loca', 'El Recalentado',
    'La Poncheada', 'El Pavo Seco', 'La Piñata', 'El Brindis',
    'La Nochebuena', 'El Romerito', 'El Bacalao', 'La Tía Metiche',
    'El Primo Tacaño', 'El Suegro Gruñón', 'La Suegra Cristal', 'El Mezcalito',
    'El Tecojote', 'El Jijiripi', 'El Cafecito', 'El Gallinazo',
    'La Cero Sal', 'El Pasaporte', 'El Extintor', 'La Lata de Pintura',
    'El Brujo del Limón', 'El Moño de Boda', 'La Ensalada Pisada', 'El Auto en Neutral',
    'Las Pepitas', 'El Chabelo', 'Las 5 Vueltas', 'El Ajedrez',
    'El Aguinaldo', 'La Posada', 'Las Uvas', 'El Intercambio',
    'El Tupper Perdido', 'La Sobremesa'
  ];

  let claimCooldownUntil = 0;

  function ensureState() {
    const r = CN.Network.room;
    if (!r.loteria || !r.loteria.deck) {
      r.loteria = {
        deck: BASE_CARDS.slice(),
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

  CN.Loteria = {
    draw: function () {
      const l = ensureState();
      const rem = l.deck.filter(function (c) { return l.called.indexOf(c) === -1; });
      if (!rem.length) return null;
      const card = rem[Math.floor(Math.random() * rem.length)];
      l.called.push(card);
      CN.Network.persist();
      return card;
    },

    newRound: function () {
      CN.Network.room.loteria = null;
      CN.Network.persist();
      ensureState();
    },

    toggleMark: function (idx) {
      const l = ensureState();
      const pid = CN.Network.session.playerId;
      if (!pid) return { ok: false, msg: 'Elige tu personaje primero en 🧑‍🎄 11.' };
      const card = l.boards[pid][idx];
      const marks = l.marks[pid];
      const strictVar = l.called.length > 0;

      if (!marks[idx] && strictVar && l.called.indexOf(card) === -1) {
        CN.Audio.error();
        CN.Network.logVAR('🚨 ' + pid + ' intentó poner frijol en "' + card + '" antes de salir.');
        return { ok: false, msg: '🚨 ¡VAR! Esa carta aún no sale.' };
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

      l.roundWinner = pid;
      CN.Audio.fanfare();
      CN.Network.addPoints(pid, 25);
      const markedCards = board.filter(function (_, i) { return marks[i]; });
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

      els['loteria-grid'].innerHTML = board.map(function (card, i) {
        const isCalled = l.called.indexOf(card) !== -1;
        return `<button class="l-cell ${isCalled ? 'called' : ''} ${marks[i] ? 'marked' : ''}" data-lidx="${i}">${card}</button>`;
      }).join('');

      const last = l.called[l.called.length - 1];
      els['caller-card-box'].textContent = last ? ('📣 ' + last) : 'Toca "Cantar carta"';
      els['caller-history'].innerHTML = l.called.slice().reverse().map(function (c) {
        return `<span class="history-chip">${c}</span>`;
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
