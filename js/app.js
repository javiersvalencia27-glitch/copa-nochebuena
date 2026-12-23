(function (global) {
  'use strict';
  const CN = (global.CN = global.CN || {});
  const els = {};
  let callerUnlocked = false;
  let secretTaps = 0;

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function toast(msg) {
    const d = document.createElement('div');
    d.className = 'toast';
    d.textContent = msg;
    els['toast-container'].appendChild(d);
    global.setTimeout(function () { d.remove(); }, 2600);
  }

  function showModal(html) {
    els['modal-body'].innerHTML = html;
    els['modal-box'].classList.remove('hidden');
  }
  function closeModal() { els['modal-box'].classList.add('hidden'); }

  function getUnlockedGames(room) {
    return (room && Array.isArray(room.unlockedGames) && room.unlockedGames) ||
      (CN.Config.defaultUnlockedGames || ['loteria']);
  }

  function go(viewId) {
    document.querySelectorAll('.view').forEach(function (v) { v.classList.toggle('active', v.id === viewId); });
    document.querySelectorAll('.nav-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.target === viewId); });
    if (viewId === 'view-serpientes') renderSnake();
  }

  function renderSnake() {
    CN.Serpientes.render(els['snake-canvas'], els['snake-turn-label'], els['btn-snake-pass'], els['dice-face'], els['snake-ticker']);
  }

  function promptPin(title, desc, onOk) {
    showModal(`
      <p class="hero-kicker">Control de anfitrión</p>
      <h3>🔒 ${esc(title)}</h3>
      <p style="color:#b8cdc5">${esc(desc)}</p>
      <input id="pin-modal-input" type="password" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="Ingresa el PIN" style="width:100%;margin-bottom:10px;text-align:center" />
      <button id="pin-modal-btn" class="btn-primary btn-full">Confirmar PIN</button>
    `);
    document.getElementById('pin-modal-btn').onclick = function () {
      if (document.getElementById('pin-modal-input').value.trim() !== CN.Config.hostPin) {
        CN.Audio.error();
        toast('PIN incorrecto');
        return;
      }
      closeModal();
      onOk();
    };
  }

  function renderActsHub(room) {
    const unlocked = getUnlockedGames(room);
    const acts = CN.Config.acts || [];
    els['acts-grid'].innerHTML = acts.map(function (act) {
      const isOpen = unlocked.indexOf(act.id) !== -1;
      return `
        <article class="game-card ${isOpen ? '' : 'locked-act'}">
          <span class="act-tag">${esc(act.actLabel)}</span>
          <div class="game-emoji">${isOpen ? act.emoji : '🎁'}</div>
          <h3>${isOpen ? esc(act.title) : 'Regalo sellado'}</h3>
          <p style="color:#b8cdc5;font-size:0.86rem;margin:0 0 8px">${esc(act.teaser)}</p>
          <button class="${isOpen ? 'btn-primary' : 'btn-secondary'} btn-full act-btn" data-act="${act.id}">
            ${isOpen ? 'Abrir acto' : '🔓 Desbloquear con PIN'}
          </button>
        </article>
      `;
    }).join('');

    els['acts-grid'].querySelectorAll('.act-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const act = acts.find(function (a) { return a.id === btn.dataset.act; });
        if (!act) return;
        if (unlocked.indexOf(act.id) !== -1) {
          CN.Audio.click();
          go(act.viewId);
        } else {
          CN.Audio.pop();
          promptPin(act.title, act.teaser, function () {
            CN.Network.unlockGame(act.id);
            if (CN.Audio.unlockAct) CN.Audio.unlockAct(); else CN.Audio.fanfare();
            toast('🎄 ¡Desbloqueado: ' + act.title + '!');
            go(act.viewId);
          });
        }
      });
    });

    const hasImpostor = unlocked.indexOf('impostor') !== -1;
    const hasProbable = unlocked.indexOf('probable') !== -1;
    if (els['card-impostor']) els['card-impostor'].classList.toggle('hidden', !hasImpostor);
    if (els['card-probable']) els['card-probable'].classList.toggle('hidden', !hasProbable);
    if (els['card-secrets']) els['card-secrets'].classList.toggle('hidden', !hasProbable);

    const tabMap = {
      'view-loteria': unlocked.indexOf('loteria') !== -1,
      'view-serpientes': unlocked.indexOf('serpientes') !== -1,
      'view-extras': hasImpostor || hasProbable
    };
    Object.keys(tabMap).forEach(function (viewId) {
      const navBtn = document.querySelector('.nav-btn[data-target="' + viewId + '"]');
      if (navBtn) navBtn.classList.toggle('locked-tab', !tabMap[viewId]);
    });
  }

  function render(room, session) {
    els['room-code-badge'].textContent = 'SALA: ' + room.code;
    els['input-room'].value = room.code;
    els['sync-badge'].textContent = CN.Network.sheetSynced ? '● Sheet en vivo' : '● Respaldo listo';

    const me = session.playerId ? CN.Players.getById(session.playerId) : null;
    if (me) {
      const st = room.players[me.id];
      els['session-bar'].classList.remove('hidden');
      els['session-avatar'].innerHTML = CN.Players.getSVG(me.id);
      els['session-name'].textContent = me.name + ' (' + me.nickname + ')';
      els['session-meta'].textContent = st.points + ' pts · ' + st.status;
    } else {
      els['session-bar'].classList.add('hidden');
    }

    renderActsHub(room);

    els['players-grid'].innerHTML = CN.Players.list.map(function (p) {
      const st = room.players[p.id] || { points: 0, status: 'offline', deviceId: null };
      const locked = st.deviceId && st.deviceId !== CN.Network.deviceId && st.status === 'online';
      return `<article class="player-card ${session.playerId === p.id ? 'is-me' : ''} ${locked ? 'locked' : ''}" data-pid="${p.id}">
        <div class="avatar-frame">${CN.Players.getSVG(p.id)}</div>
        <strong>${esc(p.name)}</strong><br><small style="color:#f6c95d">${esc(p.nickname)}</small><br>
        <small>${st.points} pts ${locked ? '🔒' : ''}</small>
      </article>`;
    }).join('');

    const ranked = CN.Players.list.slice().sort(function (a, b) {
      return (room.players[b.id].points || 0) - (room.players[a.id].points || 0);
    });
    els['copa-list'].innerHTML = ranked.map(function (p, i) {
      const st = room.players[p.id];
      return `<div class="lb-row"><strong>#${i + 1} ${esc(p.name)}</strong><span>${st.points} pts</span></div>`;
    }).join('');

    CN.Loteria.render(els);
    CN.Extras.render(els);
    if (document.getElementById('view-serpientes').classList.contains('active')) renderSnake();
  }

  function bind() {
    document.querySelectorAll('.nav-btn, [data-go]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.classList.contains('locked-tab')) return;
        CN.Audio.click();
        go(btn.dataset.target || btn.dataset.go);
      });
    });

    global.addEventListener('resize', function () {
      if (document.getElementById('view-serpientes').classList.contains('active')) renderSnake();
    });

    els['btn-unlock-all'].addEventListener('click', function () {
      CN.Audio.pop();
      promptPin('Abrir todos los actos', 'Habilita Lotería, Serpientes, Impostor y Secretos.', function () {
        CN.Network.unlockAllGames();
        if (CN.Audio.unlockAct) CN.Audio.unlockAct(); else CN.Audio.fanfare();
        toast('✨ Todos los actos desbloqueados');
      });
    });

    els['btn-tv-mode'].addEventListener('click', function () {
      document.body.classList.toggle('tv-mode');
      renderSnake();
    });
    els['btn-mute'].addEventListener('click', function () {
      els['btn-mute'].textContent = CN.Audio.toggleMute() ? '🔇' : '🔊';
    });
    els['btn-music'].addEventListener('click', function () {
      els['btn-music'].classList.toggle('active', CN.Audio.toggleMusic());
    });

    els['brand-secret-trigger'].addEventListener('click', function () {
      secretTaps += 1;
      if (secretTaps >= 5) {
        secretTaps = 0;
        const pid = CN.Network.session.playerId;
        if (pid) CN.Network.addPoints(pid, 15);
        CN.Audio.fanfare();
        toast('🥚 Easter Egg: ¡Ponche legendario! +15 pts');
      }
    });

    els['btn-pause'].addEventListener('click', function () { CN.Network.togglePause(); toast('Estado actualizado'); });
    els['btn-switch'].addEventListener('click', function () { go('view-players'); });

    els['btn-join-room'].addEventListener('click', function () {
      CN.Network.loadRoom(els['input-room'].value);
      toast('Sala ' + CN.Network.room.code);
    });
    els['btn-new-room'].addEventListener('click', function () {
      const codes = ['NOCH', 'PONC', 'PAVO', 'TACO', 'BECO'];
      CN.Network.loadRoom(codes[Math.floor(Math.random() * codes.length)]);
      toast('Nueva sala: ' + CN.Network.room.code);
    });

    els['players-grid'].addEventListener('click', function (e) {
      const card = e.target.closest('.player-card');
      if (!card) return;
      const p = CN.Players.getById(card.dataset.pid);
      if (!p) return;
      showModal(`
        <div class="modal-avatar">${CN.Players.getSVG(p.id)}</div>
        <h3>${esc(p.name)} (${esc(p.nickname)})</h3>
        <p>“${esc(p.quote)}”</p>
        <small>${esc(p.traits)}</small>
        <div class="row-actions">
          <button id="m-claim" class="btn-primary">Elegir</button>
          <button id="m-speak" class="btn-secondary">🗣️ Voz</button>
        </div>
      `);
      document.getElementById('m-claim').onclick = function () {
        const res = CN.Network.claimPlayer(p.id);
        if (!res.ok) { CN.Audio.error(); toast(res.reason); return; }
        CN.Audio.fanfare(); closeModal(); toast('Listo: ' + p.name);
      };
      document.getElementById('m-speak').onclick = function () { CN.Audio.speak(p.quote, true); };
    });

    document.querySelectorAll('.subtab').forEach(function (t) {
      t.addEventListener('click', function () {
        document.querySelectorAll('.subtab').forEach(function (x) { x.classList.remove('active'); });
        document.querySelectorAll('.lsub').forEach(function (x) { x.classList.remove('active'); });
        t.classList.add('active');
        document.getElementById('lsub-' + t.dataset.lsub).classList.add('active');
      });
    });

    // Lotería
    els['loteria-grid'].addEventListener('click', function (e) {
      const cell = e.target.closest('.l-cell');
      if (!cell) return;
      const res = CN.Loteria.toggleMark(Number(cell.dataset.lidx));
      if (!res.ok) toast(res.msg);
    });
    els['btn-loteria-claim'].addEventListener('click', function () {
      const res = CN.Loteria.claimLoteria();
      toast(res.msg);
      if (res.ok && res.markedCards) {
        showModal(`<h3>🎉 ¡LOTERÍA!</h3><p style="font-size:0.86rem;color:#b8cdc5">Cartas marcadas para revisión:</p><p><strong>${esc(res.markedCards.join(' · '))}</strong></p>`);
      }
    });
    els['btn-loteria-close-round'].addEventListener('click', function () { toast(CN.Loteria.closeAndChargeMezcal().msg); });
    els['btn-unlock-caller'].addEventListener('click', function () {
      if (els['input-pin'].value.trim() === CN.Config.hostPin) {
        callerUnlocked = true;
        els['input-pin'].value = '';
        els['caller-lock'].classList.add('hidden');
        els['caller-panel'].classList.remove('hidden');
        toast('Cantor desbloqueado');
      } else { CN.Audio.error(); toast('PIN incorrecto'); }
    });
    els['select-pattern'].addEventListener('change', function () {
      if (CN.Network.room.loteria) { CN.Network.room.loteria.pattern = els['select-pattern'].value; CN.Network.persist(); }
    });
    els['btn-draw-card'].addEventListener('click', function () {
      if (!callerUnlocked) return;
      const c = CN.Loteria.draw();
      toast(c ? ('📣 #' + c.id + ' ' + c.name) : 'Se acabó la baraja');
    });
    els['btn-repeat-card'].addEventListener('click', function () {
      const c = CN.Loteria.repeatCurrent();
      if (!c) toast('Primero canta una carta');
    });
    els['btn-auto-caller'].addEventListener('click', function () {
      if (!callerUnlocked) return;
      const running = CN.Loteria.toggleAuto(function (c) {
        if (!c) toast('Se acabó la baraja');
      });
      els['btn-auto-caller'].textContent = running ? '⏸️ Pausar auto' : '▶️ Auto (6s)';
    });
    els['btn-new-loteria'].addEventListener('click', function () { CN.Loteria.newRound(); toast('Nueva ronda lista'); });
    els['mezcal-list'].addEventListener('click', function (e) {
      if (e.target.dataset.payMezcal) {
        const pid = CN.Network.session.playerId;
        if (pid) { CN.Network.payMezcal(pid); CN.Audio.pop(); toast('🥃 -1 pendiente'); }
      }
    });

    // Serpientes animado
    els['btn-snake-pass'].addEventListener('click', function () { CN.Serpientes.togglePassPhone(); renderSnake(); });
    els['btn-snake-reset'].addEventListener('click', function () { CN.Serpientes.reset(); renderSnake(); });
    els['btn-roll-dice'].addEventListener('click', function () {
      CN.Serpientes.rollAnimated({
        diceEl: els['dice-face'],
        onFrame: renderSnake,
        onDone: function (msg) { toast(msg); },
        onModal: function (modalEv) {
          if (modalEv.type === 'quiz' || modalEv.type === 'riddle') {
            const title = modalEv.type === 'riddle' ? '🧩 Acertijo Express' : '🧠 Quiz Familiar';
            showModal(`
              <p class="hero-kicker">Turno de ${esc(modalEv.playerName)}</p>
              <h3>${title}</h3>
              <p>${esc(modalEv.data.q)}</p>
              <p id="q-ans" class="callout hidden">Respuesta: ${esc(modalEv.data.a)}</p>
              <button id="q-show" class="btn-secondary btn-full">Ver respuesta</button>
              <div class="row-actions">
                <button id="q-ok" class="btn-primary">✅ Acertó (+5)</button>
                <button id="q-fail" class="btn-danger">❌ Falló (-3 / 🥃)</button>
              </div>
            `);
            document.getElementById('q-show').onclick = function () { document.getElementById('q-ans').classList.remove('hidden'); };
            document.getElementById('q-ok').onclick = function () { CN.Serpientes.awardBonus(modalEv.playerId, 5); closeModal(); toast('+5 pts'); };
            document.getElementById('q-fail').onclick = function () { CN.Serpientes.applyPenalty(modalEv.playerId, 3, true); closeModal(); renderSnake(); toast('-3 casillas y +1 mezcal'); };
          } else {
            showModal(`
              <p class="hero-kicker">Turno de ${esc(modalEv.playerName)}</p>
              <h3>🔥 Reto / Caos</h3>
              <p>${esc(modalEv.data)}</p>
              <div class="row-actions">
                <button id="r-ok" class="btn-primary">✅ Cumplido (+5)</button>
                <button id="r-fail" class="btn-danger">🥃 Pago mezcal</button>
              </div>
            `);
            document.getElementById('r-ok').onclick = function () { CN.Serpientes.awardBonus(modalEv.playerId, 5); closeModal(); toast('+5 pts'); };
            document.getElementById('r-fail').onclick = function () { CN.Serpientes.applyPenalty(modalEv.playerId, 3, true); closeModal(); renderSnake(); toast('Mezcal anotado'); };
          }
        }
      });
    });

    // Extras: Impostor
    els['btn-deal-impostor'].addEventListener('click', function () {
      CN.Extras.dealImpostor();
      els['impostor-result'].classList.add('hidden');
      toast('🕵️ Roles repartidos. Elige tu nombre y toca "Ver palabra".');
    });
    els['impostor-pass-picker'].addEventListener('click', function (e) {
      const b = e.target.closest('[data-imp-player]');
      if (!b) return;
      CN.Extras.setInspectingPlayer(b.dataset.impPlayer);
      els['impostor-result'].classList.add('hidden');
      CN.Audio.click();
      CN.Extras.render(els);
    });
    els['btn-reveal-word'].addEventListener('click', function () {
      const box = els['impostor-result'];
      if (!box.classList.contains('hidden')) {
        box.classList.add('hidden');
        return;
      }
      box.textContent = CN.Extras.roleTextForCurrentViewer();
      box.classList.remove('hidden');
    });
    els['btn-reveal-impostors'].addEventListener('click', function () {
      const imp = CN.Extras.revealImpostors();
      if (!imp) { toast('Primero reparte una ronda.'); return; }
      promptPin('Revelar impostores', 'Confirma cuando todos hayan votado.', function () {
        CN.Audio.fanfare();
        showModal(`<h3>🕵️ Los Impostores eran...</h3><p><strong>${esc(imp.impostorNames.join(' y '))}</strong></p><p>Palabra secreta: <strong>${esc(imp.word)}</strong></p>`);
      });
    });

    // Extras: Más Probable
    els['btn-next-probable'].addEventListener('click', function () { CN.Extras.nextProbable(); });
    els['probable-options'].addEventListener('click', function (e) {
      const b = e.target.closest('.prob-btn');
      if (b && b.dataset.vote) CN.Extras.voteProbable(b.dataset.vote);
    });
    els['btn-probable-winner'].addEventListener('click', function () {
      const w = CN.Extras.probableWinner();
      if (!w) { toast('Aún no hay votos en esta pregunta.'); return; }
      CN.Audio.fanfare();
      showModal(`<h3>🏆 La mesa decidió...</h3><h2>${esc(w.name)}</h2><p>${esc(w.nickname)}</p><p><strong>${w.count} votos</strong></p>`);
    });

    // Extras: Bóveda de Secretos
    els['secret-category-filter'].addEventListener('change', function () {
      CN.Extras.setSecretFilter(els['secret-category-filter'].value);
    });
    els['btn-next-secret'].addEventListener('click', function () {
      const s = CN.Extras.nextSecret();
      if (!s) toast('No hay secretos en esta categoría.');
      else CN.Audio.pop();
    });
    els['btn-reveal-secret-author'].addEventListener('click', function () {
      const s = CN.Extras.revealSecretAuthor();
      if (!s) toast('Primero saca un secreto.');
      else CN.Extras.render(els);
    });

    // Copa
    els['btn-sync-sheet'].addEventListener('click', function () {
      CN.Network.syncSheet()
        .then(function () { CN.Audio.fanfare(); toast('✅ Sheet sincronizado'); })
        .catch(function () { CN.Audio.error(); toast('⚠️ Usando respaldo local'); });
    });
    els['btn-ceremony'].addEventListener('click', function () {
      const top = CN.Players.list.slice().sort(function (a, b) {
        return (CN.Network.room.players[b.id].points || 0) - (CN.Network.room.players[a.id].points || 0);
      })[0];
      CN.Audio.fanfare();
      showModal(`<h2>👑 Campeón Nochebuena</h2><h3>${esc(top.name)} (${esc(top.nickname)})</h3><p>${CN.Network.room.players[top.id].points} pts</p>`);
    });
    els['btn-export-json'].addEventListener('click', function () {
      const blob = new Blob([JSON.stringify(CN.Network.room, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'copa-nochebuena-' + CN.Network.room.code + '.json';
      a.click();
    });
    els['btn-reset-copa'].addEventListener('click', function () {
      promptPin('Reiniciar Copa', 'Borra puntos, Mezcalímetro y vuelve a sellar los actos.', function () {
        CN.Network.resetCopa();
        toast('Copa reiniciada');
      });
    });
    els['modal-close'].addEventListener('click', closeModal);
  }

  function startSnow() {
    const c = els['snow-canvas'], ctx = c.getContext('2d');
    function resize() { c.width = global.innerWidth; c.height = global.innerHeight; }
    resize();
    global.addEventListener('resize', resize);
    const flakes = Array.from({ length: 34 }, function () {
      return { x: Math.random() * c.width, y: Math.random() * c.height, r: 1 + Math.random() * 2.1, v: 0.35 + Math.random() * 0.7 };
    });
    function loop() {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.fillStyle = 'rgba(255,250,235,0.48)';
      flakes.forEach(function (f) {
        f.y += f.v;
        if (f.y > c.height) { f.y = -4; f.x = Math.random() * c.width; }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
      global.requestAnimationFrame(loop);
    }
    global.requestAnimationFrame(loop);
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[id]').forEach(function (el) { els[el.id] = el; });
    CN.Network.subscribe(render);
    CN.Network.init();
    bind();
    startSnow();
    CN.Network.syncSheet().catch(function () {});
  });
})(window);
