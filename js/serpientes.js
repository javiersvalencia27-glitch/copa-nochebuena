(function (global) {
  'use strict';
  const CN = (global.CN = global.CN || {});

  const LADDERS = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81 };
  const SNAKES = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 89: 53, 99: 41 };
  const BROKEN_TILES = [19, 37, 58, 74, 86, 93];
  const CHAOS_TILES = [9, 22, 35, 48, 61, 77, 88, 95];
  const TOKEN_COLORS = {
    mayo: '#22c55e', giovanna: '#3b82f6', victor: '#6366f1', abril: '#ec4899',
    alexis: '#10b981', ariana: '#f59e0b', susana: '#ef4444', lalo: '#94a3b8',
    mirna: '#f97316', eli: '#d946ef', javier: '#06b6d4'
  };

  let passPhone = true;
  let lastEvent = null;

  function ensureState() {
    const r = CN.Network.room;
    if (!r.serpientes) {
      const pos = {};
      CN.Players.list.forEach(function (p) { pos[p.id] = 1; });
      r.serpientes = { turnIndex: 0, positions: pos, winner: null };
    }
    return r.serpientes;
  }

  function tileCoords(tile, size) {
    const idx = tile - 1;
    const rowFromBottom = Math.floor(idx / 10);
    const colInRow = idx % 10;
    const col = rowFromBottom % 2 === 0 ? colInRow : 9 - colInRow;
    const row = 9 - rowFromBottom;
    const cell = size / 10;
    return { x: col * cell + cell / 2, y: row * cell + cell / 2, cell: cell };
  }

  CN.Serpientes = {
    togglePassPhone: function () { passPhone = !passPhone; return passPhone; },
    isPassPhone: function () { return passPhone; },
    reset: function () { CN.Network.room.serpientes = null; lastEvent = null; CN.Network.persist(); },

    applyPenalty: function (playerId, stepsBack, addMezcal) {
      const s = ensureState();
      if (s.positions[playerId] != null) {
        s.positions[playerId] = Math.max(1, s.positions[playerId] - (stepsBack || 3));
      }
      if (addMezcal) CN.Network.addMezcalDebt(playerId, 1);
      CN.Network.persist();
    },

    awardBonus: function (playerId, pts) {
      CN.Network.addPoints(playerId, pts || 5);
    },

    roll: function (onModal) {
      const s = ensureState();
      if (s.winner) {
        const w = CN.Players.getById(s.winner);
        return { text: '👑 Ya ganó ' + (w ? w.name : s.winner) + '. Toca Reiniciar para otra partida.' };
      }
      const order = CN.Players.list;
      const current = order[s.turnIndex % order.length];
      if (!passPhone && CN.Network.session.playerId !== current.id) {
        CN.Audio.error();
        return { text: '🔒 Es turno de ' + current.name + '.' };
      }

      const dice = Math.floor(Math.random() * 6) + 1;
      let pos = Math.min(100, s.positions[current.id] + dice);
      let note = current.name + ' sacó ' + dice + ' → casilla ' + pos + '.';

      Object.keys(s.positions).forEach(function (otherId) {
        if (otherId !== current.id && s.positions[otherId] === pos && pos > 1 && pos < 100) {
          const other = CN.Players.getById(otherId);
          s.positions[otherId] = Math.max(1, pos - 5);
          CN.Network.logVAR('💥 ' + current.name + ' pisoteó a ' + (other ? other.name : otherId) + ' (-5).');
          note += ' ¡Pisotón a ' + (other ? other.name : otherId) + '!';
        }
      });

      if (BROKEN_TILES.indexOf(pos) !== -1) {
        pos = Math.max(1, pos - 8);
        CN.Audio.error();
        note += ' 🕳️ ¡PISO ROTO INVISIBLE! Caes a ' + pos + '.';
      } else if (LADDERS[pos]) {
        pos = LADDERS[pos];
        CN.Audio.fanfare();
        note += ' 🪜 ¡Escalera a ' + pos + '!';
      } else if (SNAKES[pos]) {
        pos = SNAKES[pos];
        CN.Audio.error();
        note += ' 🐍 ¡Serpiente a ' + pos + '!';
      } else if (CHAOS_TILES.indexOf(pos) !== -1) {
        const sd = CN.Network.sheetData || CN.Config.fallbackSheetData;
        const isQuiz = Math.random() > 0.5 && sd.quizzes && sd.quizzes.length;
        if (isQuiz) {
          const q = sd.quizzes[Math.floor(Math.random() * sd.quizzes.length)];
          if (onModal) onModal({ type: 'quiz', playerId: current.id, playerName: current.name, data: q });
        } else {
          const pool = sd.retos && sd.retos.length ? sd.retos : ['Mini trago de mezcal'];
          const reto = pool[Math.floor(Math.random() * pool.length)];
          if (onModal) onModal({ type: 'reto', playerId: current.id, playerName: current.name, data: reto });
        }
      } else {
        CN.Audio.pop();
      }

      s.positions[current.id] = pos;
      CN.Network.addPoints(current.id, dice);
      if (pos >= 100) {
        s.winner = current.id;
        CN.Network.addPoints(current.id, 40);
        CN.Audio.fanfare();
        note = '👑 ¡' + current.name + ' llegó a la 100! +40 pts.';
      } else {
        s.turnIndex = (s.turnIndex + 1) % order.length;
      }
      lastEvent = { dice: dice, text: note };
      CN.Network.persist();
      return lastEvent;
    },

    render: function (canvas, hudEl, passBtn, diceEl) {
      const s = ensureState();
      const order = CN.Players.list;
      const current = order[s.turnIndex % order.length];
      hudEl.textContent = s.winner
        ? ('👑 Campeón: ' + CN.Players.getById(s.winner).name)
        : ('Turno: ' + current.name + ' (' + current.nickname + ')');
      passBtn.textContent = 'Pasa cel: ' + (passPhone ? 'ON' : 'OFF');
      if (lastEvent && lastEvent.dice) diceEl.textContent = ['⚀','⚁','⚂','⚃','⚄','⚅'][lastEvent.dice - 1] || '🎲';

      const wrap = canvas.parentElement;
      const size = Math.max(260, Math.min(wrap.clientWidth - 6, wrap.clientHeight - 6, 560));
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const cell = size / 10;

      for (let t = 1; t <= 100; t++) {
        const c = tileCoords(t, size);
        ctx.fillStyle = CHAOS_TILES.indexOf(t) !== -1 ? '#5c1d24' : (t % 2 === 0 ? '#184237' : '#123129');
        ctx.fillRect(c.x - cell / 2, c.y - cell / 2, cell, cell);
        ctx.strokeStyle = 'rgba(246,201,93,0.22)';
        ctx.strokeRect(c.x - cell / 2, c.y - cell / 2, cell, cell);
        ctx.fillStyle = '#ffe494';
        ctx.font = 'bold ' + Math.max(9, Math.floor(cell * 0.24)) + 'px system-ui';
        ctx.fillText(String(t), c.x - cell / 2 + 3, c.y - cell / 2 + 12);
      }

      Object.keys(LADDERS).forEach(function (k) {
        const a = tileCoords(Number(k), size), b = tileCoords(LADDERS[k], size);
        ctx.strokeStyle = '#36d98a'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      });
      Object.keys(SNAKES).forEach(function (k) {
        const a = tileCoords(Number(k), size), b = tileCoords(SNAKES[k], size);
        ctx.strokeStyle = '#f87171'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      });

      const buckets = {};
      order.forEach(function (p) {
        const tile = s.positions[p.id] || 1;
        buckets[tile] = buckets[tile] || [];
        buckets[tile].push(p);
      });
      Object.keys(buckets).forEach(function (tileStr) {
        const list = buckets[tileStr];
        const base = tileCoords(Number(tileStr), size);
        list.forEach(function (p, i) {
          const ang = (i / Math.max(1, list.length)) * Math.PI * 2;
          const rOff = list.length > 1 ? cell * 0.22 : 0;
          const x = base.x + Math.cos(ang) * rOff;
          const y = base.y + Math.sin(ang) * rOff;
          const rad = Math.max(7, cell * 0.2);

          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fillStyle = TOKEN_COLORS[p.id] || '#d9383a';
          ctx.fill();
          ctx.strokeStyle = p.id === CN.Network.session.playerId ? '#ffe494' : '#081814';
          ctx.lineWidth = p.id === CN.Network.session.playerId ? 2.5 : 1.5;
          ctx.stroke();

          ctx.fillStyle = '#081814';
          ctx.font = 'bold ' + Math.max(8, Math.floor(rad * 0.95)) + 'px system-ui';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.name.slice(0, 2).toUpperCase(), x, y + 0.5);
        });
      });
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }
  };
})(window);
