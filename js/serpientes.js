(function (global) {
  'use strict';
  const CN = (global.CN = global.CN || {});

  const LADDERS = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92 };
  const SNAKES = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 79: 57, 89: 53, 98: 41 };
  const BROKEN_TILES = [17, 36, 58, 72, 85, 93];
  const CHAOS_TILES = [8, 15, 22, 30, 38, 48, 60, 68, 77, 86, 95];
  const TOKEN_COLORS = {
    mayo: '#22c55e', giovanna: '#3b82f6', victor: '#6366f1', abril: '#ec4899',
    alexis: '#10b981', ariana: '#f59e0b', susana: '#ef4444', lalo: '#cbd5e1',
    mirna: '#f97316', eli: '#d946ef', javier: '#06b6d4'
  };
  const DICE_GLYPHS = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

  let passPhone = true;
  let isAnimating = false;
  let tickerText = '🎲 Tira el dado: hay escaleras, serpientes, pisotón (-5), pisos invisibles, retos, quiz y acertijos.';
  let lastDice = null;
  let crackTile = null;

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

  function drawLadder(ctx, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    const nx = (-dy / len) * 5, ny = (dx / len) * 5;
    ctx.strokeStyle = '#f6c95d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(a.x + nx, a.y + ny); ctx.lineTo(b.x + nx, b.y + ny);
    ctx.moveTo(a.x - nx, a.y - ny); ctx.lineTo(b.x - nx, b.y - ny);
    ctx.stroke();

    const rungs = Math.max(3, Math.floor(len / 14));
    ctx.lineWidth = 2;
    for (let i = 1; i < rungs; i++) {
      const t = i / rungs;
      const rx = a.x + dx * t, ry = a.y + dy * t;
      ctx.beginPath();
      ctx.moveTo(rx + nx, ry + ny); ctx.lineTo(rx - nx, ry - ny);
      ctx.stroke();
    }
  }

  function drawSnake(ctx, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const cx1 = a.x + dx * 0.33 + dy * 0.16;
    const cy1 = a.y + dy * 0.33 - dx * 0.16;
    const cx2 = a.x + dx * 0.66 - dy * 0.16;
    const cy2 = a.y + dy * 0.66 + dx * 0.16;

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, b.x, b.y);
    ctx.stroke();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Cabeza con ojos
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(a.x, a.y, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(a.x - 2, a.y - 1.5, 1.3, 0, Math.PI * 2); ctx.arc(a.x + 2, a.y - 1.5, 1.3, 0, Math.PI * 2); ctx.fill();
  }

  CN.Serpientes = {
    togglePassPhone: function () { passPhone = !passPhone; return passPhone; },
    isPassPhone: function () { return passPhone; },
    reset: function () {
      isAnimating = false;
      crackTile = null;
      lastDice = null;
      tickerText = '🔄 Tablero reiniciado. ¡Arrancan todos desde la casilla 1!';
      CN.Network.room.serpientes = null;
      CN.Network.persist();
    },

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

    rollAnimated: function (opts) {
      const s = ensureState();
      if (isAnimating) return;
      if (s.winner) {
        const w = CN.Players.getById(s.winner);
        if (opts.onDone) opts.onDone('👑 Ya ganó ' + (w ? w.name : s.winner) + '. Toca Reiniciar.');
        return;
      }
      const order = CN.Players.list;
      const current = order[s.turnIndex % order.length];
      if (!passPhone && CN.Network.session.playerId !== current.id) {
        CN.Audio.error();
        if (opts.onDone) opts.onDone('🔒 Es turno de ' + current.name + '.');
        return;
      }

      isAnimating = true;
      crackTile = null;
      const finalDice = Math.floor(Math.random() * 6) + 1;
      let spins = 0;

      if (opts.diceEl) opts.diceEl.classList.add('rolling');
      const spinTimer = global.setInterval(() => {
        spins += 1;
        const fake = Math.floor(Math.random() * 6);
        if (opts.diceEl) opts.diceEl.textContent = DICE_GLYPHS[fake];
        CN.Audio.click();

        if (spins >= 7) {
          global.clearInterval(spinTimer);
          lastDice = finalDice;
          if (opts.diceEl) {
            opts.diceEl.classList.remove('rolling');
            opts.diceEl.textContent = DICE_GLYPHS[finalDice - 1];
          }

          // Avanzar paso a paso
          const targetTile = Math.min(100, s.positions[current.id] + finalDice);
          let stepPos = s.positions[current.id];
          const stepTimer = global.setInterval(() => {
            if (stepPos < targetTile) {
              stepPos += 1;
              s.positions[current.id] = stepPos;
              CN.Audio.pop();
              if (opts.onFrame) opts.onFrame();
              return;
            }
            global.clearInterval(stepTimer);
            resolveTile(s, current, finalDice, targetTile, opts);
          }, 115);
        }
      }, 65);
    },

    render: function (canvas, hudEl, passBtn, diceEl, tickerEl) {
      const s = ensureState();
      const order = CN.Players.list;
      const current = order[s.turnIndex % order.length];
      hudEl.textContent = s.winner
        ? ('👑 Campeón: ' + CN.Players.getById(s.winner).name)
        : ('Turno: ' + current.name + ' (' + current.nickname + ')');
      passBtn.textContent = 'Pasa cel: ' + (passPhone ? 'ON' : 'OFF');
      if (tickerEl) tickerEl.textContent = tickerText;
      if (lastDice && diceEl && !isAnimating) diceEl.textContent = DICE_GLYPHS[lastDice - 1];

      const wrap = canvas.parentElement;
      const size = Math.max(260, Math.min(wrap.clientWidth - 6, wrap.clientHeight - 6, 560));
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const cell = size / 10;

      for (let t = 1; t <= 100; t++) {
        const c = tileCoords(t, size);
        const isChaos = CHAOS_TILES.indexOf(t) !== -1;
        ctx.fillStyle = t === 100 ? '#854d0e' : (t === crackTile ? '#7f1d1d' : (isChaos ? '#5c1d24' : (t % 2 === 0 ? '#184237' : '#113028')));
        ctx.fillRect(c.x - cell / 2, c.y - cell / 2, cell, cell);
        ctx.strokeStyle = 'rgba(246,201,93,0.22)';
        ctx.strokeRect(c.x - cell / 2, c.y - cell / 2, cell, cell);

        ctx.fillStyle = '#ffe494';
        ctx.font = 'bold ' + Math.max(9, Math.floor(cell * 0.23)) + 'px system-ui';
        ctx.fillText(String(t), c.x - cell / 2 + 3, c.y - cell / 2 + 11);

        if (isChaos) {
          ctx.font = Math.max(10, Math.floor(cell * 0.3)) + 'px system-ui';
          ctx.fillText('🔥', c.x + cell * 0.08, c.y + cell * 0.32);
        } else if (t === 100) {
          ctx.font = Math.max(12, Math.floor(cell * 0.36)) + 'px system-ui';
          ctx.fillText('👑', c.x - cell * 0.16, c.y + cell * 0.32);
        } else if (t === crackTile) {
          ctx.font = Math.max(11, Math.floor(cell * 0.34)) + 'px system-ui';
          ctx.fillText('🕳️', c.x - cell * 0.15, c.y + cell * 0.32);
        }
      }

      Object.keys(LADDERS).forEach(function (k) {
        drawLadder(ctx, tileCoords(Number(k), size), tileCoords(LADDERS[k], size));
      });
      Object.keys(SNAKES).forEach(function (k) {
        drawSnake(ctx, tileCoords(Number(k), size), tileCoords(SNAKES[k], size));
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
          const rOff = list.length > 1 ? cell * 0.23 : 0;
          const x = base.x + Math.cos(ang) * rOff;
          const y = base.y + Math.sin(ang) * rOff;
          const isTurn = !s.winner && p.id === current.id;
          const rad = Math.max(7.5, cell * (isTurn ? 0.23 : 0.19));

          if (isTurn) {
            ctx.beginPath();
            ctx.arc(x, y, rad + 3, 0, Math.PI * 2);
            ctx.strokeStyle = '#ffe494';
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fillStyle = TOKEN_COLORS[p.id] || '#d9383a';
          ctx.fill();
          ctx.strokeStyle = '#081814';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = '#081814';
          ctx.font = 'bold ' + Math.max(8, Math.floor(rad * 0.92)) + 'px system-ui';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.name.slice(0, 2).toUpperCase(), x, y + 0.5);
        });
      });
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }
  };

  function resolveTile(s, current, dice, pos, opts) {
    let finalPos = pos;
    let note = current.name + ' sacó ' + dice + ' → casilla ' + pos + '.';

    // Pisotón
    Object.keys(s.positions).forEach(function (otherId) {
      if (otherId !== current.id && s.positions[otherId] === pos && pos > 1 && pos < 100) {
        const other = CN.Players.getById(otherId);
        s.positions[otherId] = Math.max(1, pos - 5);
        CN.Network.logVAR('💥 ' + current.name + ' pisoteó a ' + (other ? other.name : otherId) + ' (-5).');
        note += ' 💥 ¡PISOTÓN a ' + (other ? other.name : otherId) + ' (-5)!';
      }
    });

    const finish = function (modalPayload) {
      s.positions[current.id] = finalPos;
      CN.Network.addPoints(current.id, dice);
      if (finalPos >= 100) {
        s.winner = current.id;
        CN.Network.addPoints(current.id, 40);
        CN.Audio.fanfare();
        note = '👑 ¡' + current.name + ' conquistó la casilla 100! +40 pts.';
      } else {
        s.turnIndex = (s.turnIndex + 1) % CN.Players.list.length;
      }
      tickerText = note;
      isAnimating = false;
      CN.Network.persist();
      if (opts.onFrame) opts.onFrame();
      if (opts.onDone) opts.onDone(note);
      if (modalPayload && opts.onModal) opts.onModal(modalPayload);
    };

    if (BROKEN_TILES.indexOf(pos) !== -1) {
      crackTile = pos;
      finalPos = Math.max(1, pos - 8);
      CN.Audio.error();
      note += ' 🕳️ ¡PISO QUEBRADIZO INVISIBLE! Caes hasta la ' + finalPos + '.';
      if (opts.onFrame) opts.onFrame();
      global.setTimeout(function () { finish(null); }, 420);
      return;
    }

    if (LADDERS[pos]) {
      finalPos = LADDERS[pos];
      CN.Audio.fanfare();
      note += ' 🪜 ¡ESCALERA hasta la ' + finalPos + '!';
      global.setTimeout(function () { finish(null); }, 320);
      return;
    }

    if (SNAKES[pos]) {
      finalPos = SNAKES[pos];
      CN.Audio.error();
      note += ' 🐍 ¡SERPIENTE! Resbalas hasta la ' + finalPos + '.';
      global.setTimeout(function () { finish(null); }, 320);
      return;
    }

    if (CHAOS_TILES.indexOf(pos) !== -1) {
      const sd = CN.Network.sheetData || CN.Config.fallbackSheetData;
      const rollType = Math.random();
      if (rollType < 0.36 && sd.quizzes && sd.quizzes.length) {
        const q = sd.quizzes[Math.floor(Math.random() * sd.quizzes.length)];
        note += ' 🧠 ¡Casilla de Quiz Familiar!';
        finish({ type: 'quiz', playerId: current.id, playerName: current.name, data: q });
      } else if (rollType < 0.60 && sd.riddles && sd.riddles.length) {
        const r = sd.riddles[Math.floor(Math.random() * sd.riddles.length)];
        note += ' 🧩 ¡Casilla de Acertijo!';
        finish({ type: 'riddle', playerId: current.id, playerName: current.name, data: r });
      } else {
        const pool = sd.retos && sd.retos.length ? sd.retos : ['Paga 1 mini trago de mezcal.'];
        const reto = pool[Math.floor(Math.random() * pool.length)];
        note += ' 🔥 ¡Casilla de Reto!';
        finish({ type: 'reto', playerId: current.id, playerName: current.name, data: reto });
      }
      return;
    }

    finish(null);
  }
})(window);
