(function (global) {
  'use strict';
  const CN = (global.CN = global.CN || {});
  const listeners = [];
  const JUNK = /^(no|nop|ninguna|ninguno|nada|n\/a|\.|,+|mayo|que pelea|queee.*|de 1500|me amas o no)$/i;

  function readJSON(k, fb) {
    try { const v = global.localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (_) { return fb; }
  }
  function writeJSON(k, v) {
    try { global.localStorage.setItem(k, JSON.stringify(v)); } catch (_) {}
  }

  function cleanText(s) {
    const t = String(s || '').replace(/\s+/g, ' ').trim();
    return t.length >= 6 && !JUNK.test(t) ? t : '';
  }

  function parseQuizItem(item) {
    if (item && typeof item === 'object' && item.q) {
      return { q: String(item.q).trim(), a: String(item.a || 'Lo decide la mesa').trim() };
    }
    const raw = String(item || '').trim();
    if (!raw || raw.length < 8 || JUNK.test(raw)) return null;

    // 1. Separadores explícitos: |, /, R:, R), Respuesta:
    let m = raw.match(/^(?:p\s*\)|pregunta\s*:)?\s*(.+?)\s*(?:\||\/|r\s*\)|r\s*:|respuesta\s*:)\s*(.+)$/i);
    if (m && m[1].trim().length >= 5 && m[2].trim().length >= 1) {
      return { q: m[1].trim(), a: m[2].trim() };
    }
    // 2. Pregunta con "?" seguida de respuesta en la misma línea o salto de línea
    const qMark = raw.indexOf('?');
    if (qMark > 4 && qMark < raw.length - 2) {
      const q = raw.slice(0, qMark + 1).replace(/^(?:p\s*\)|pregunta\s*:)\s*/i, '').trim();
      const a = raw.slice(qMark + 1).replace(/^[\s\-–:/|rR)]+/, '').trim();
      if (a.length >= 2) return { q: q, a: a };
    }
    // 3. Dos líneas
    const lines = raw.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (lines.length >= 2) {
      return {
        q: lines[0].replace(/^(?:p\s*\)|pregunta\s*:)\s*/i, '').trim(),
        a: lines.slice(1).join(' ').replace(/^(?:r\s*\)|r\s*:|respuesta\s*:)\s*/i, '').trim()
      };
    }
    return null; // Descarta preguntas sin respuesta clara para evitar basura
  }

  function dedupeStrings(arr) {
    const seen = {};
    return arr.filter(function (x) {
      const k = String(x || '').toLowerCase().replace(/[^a-z0-9áéíóúñ]/g, '').slice(0, 32);
      if (!k || seen[k]) return false;
      seen[k] = true;
      return true;
    });
  }

  function normalizeSheetData(incoming) {
    const fb = CN.Config.fallbackSheetData;
    const d = incoming || {};

    // Si el Sheet trae filas del nuevo formato limpio o nuevas respuestas de Abril/Alexis, las suma sin romper el banco curado
    const extraSecrets = Array.isArray(d.secrets)
      ? d.secrets.filter(function (s) {
          return s && cleanText(s.text) && !/^(lalo|javier|giovanna|mayo|víctor|victor|mirna|susana|ariana|eli)/i.test(String(s.author || ''));
        })
      : [];

    const extraProbable = Array.isArray(d.probable)
      ? d.probable
          .map(cleanText)
          .filter(function (t) { return /^¿?qui[eé]n/i.test(t) && t.length >= 18; })
      : [];

    const extraWords = Array.isArray(d.impostorWords)
      ? d.impostorWords.map(function (w) { return String(w || '').trim(); }).filter(function (w) { return w.length >= 3 && !JUNK.test(w); })
      : [];

    const extraRetos = Array.isArray(d.retos)
      ? d.retos.map(cleanText).filter(function (t) { return t.length >= 14; })
      : [];

    const extraQuizzes = Array.isArray(d.quizzes)
      ? d.quizzes.map(parseQuizItem).filter(Boolean)
      : [];

    const quizSeen = {};
    const mergedQuizzes = fb.quizzes.concat(extraQuizzes).filter(function (item) {
      const k = item.q.toLowerCase().replace(/[^a-z0-9áéíóúñ]/g, '').slice(0, 26);
      if (quizSeen[k]) return false;
      quizSeen[k] = true;
      return true;
    });

    return {
      secrets: fb.secrets.concat(extraSecrets),
      probable: dedupeStrings(fb.probable.concat(extraProbable)),
      impostorWords: dedupeStrings(fb.impostorWords.concat(extraWords)),
      retos: dedupeStrings(fb.retos.concat(extraRetos)),
      quizzes: mergedQuizzes,
      riddles: fb.riddles || [],
      tweaks: Array.isArray(d.tweaks) ? d.tweaks : []
    };
  }

  function makeRoom(code) {
    const players = {};
    CN.Players.list.forEach(function (p) {
      players[p.id] = { points: 0, status: 'offline', mezcalDebt: 0, mezcalPaid: 0, deviceId: null };
    });
    return {
      code: code,
      players: players,
      varLog: [],
      unlockedGames: (CN.Config.defaultUnlockedGames || ['loteria']).slice(),
      loteria: null,
      serpientes: null,
      impostor: null,
      probable: { index: 0, secretIndex: 0, votes: {} }
    };
  }

  const Network = {
    deviceId: null,
    session: { room: 'NOCH', playerId: null },
    room: null,
    sheetData: null,
    sheetSynced: false,

    init: function () {
      this.deviceId = readJSON('cn_device_id', null);
      if (!this.deviceId) {
        this.deviceId = 'dev_' + Math.random().toString(36).slice(2, 10);
        writeJSON('cn_device_id', this.deviceId);
      }
      this.sheetData = normalizeSheetData(readJSON('cn_sheet_cache', CN.Config.fallbackSheetData));

      let urlRoom = null;
      try { urlRoom = new URLSearchParams(global.location.search).get('sala'); } catch (_) {}

      const saved = readJSON('cn_session', { room: CN.Config.defaultRoom, playerId: null });
      this.loadRoom(urlRoom || saved.room);
      if (saved.playerId && this.room.players[saved.playerId]) {
        this.session.playerId = saved.playerId;
        this.room.players[saved.playerId].status = 'online';
        this.persist();
      }

      global.addEventListener('storage', (e) => {
        if (e.key === 'cn_room_' + this.session.room && e.newValue) {
          try { this.room = JSON.parse(e.newValue); this.notify(); } catch (_) {}
        }
      });
      document.addEventListener('visibilitychange', () => {
        const id = this.session.playerId;
        if (!id || !this.room.players[id]) return;
        this.room.players[id].status = document.hidden ? 'away' : 'online';
        this.persist();
      });
    },

    subscribe: function (fn) { listeners.push(fn); },
    notify: function () { listeners.forEach(function (fn) { fn(Network.room, Network.session); }); },

    loadRoom: function (code) {
      const clean = (code || 'NOCH').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4) || 'NOCH';
      this.session.room = clean;
      let r = readJSON('cn_room_' + clean, null);
      if (!r || !r.players) r = makeRoom(clean);
      if (!Array.isArray(r.unlockedGames)) r.unlockedGames = (CN.Config.defaultUnlockedGames || ['loteria']).slice();
      if (!r.probable) r.probable = { index: 0, secretIndex: 0, votes: {} };
      CN.Players.list.forEach(function (p) {
        if (!r.players[p.id]) r.players[p.id] = { points: 0, status: 'offline', mezcalDebt: 0, mezcalPaid: 0, deviceId: null };
      });
      this.room = r;
      writeJSON('cn_session', this.session);
      this.persist();
    },

    persist: function () {
      writeJSON('cn_room_' + this.room.code, this.room);
      this.notify();
    },

    unlockGame: function (gameId) {
      if (!Array.isArray(this.room.unlockedGames)) {
        this.room.unlockedGames = (CN.Config.defaultUnlockedGames || ['loteria']).slice();
      }
      if (this.room.unlockedGames.indexOf(gameId) === -1) {
        this.room.unlockedGames.push(gameId);
        this.persist();
      }
    },

    unlockAllGames: function () {
      const all = (CN.Config.acts || []).map(function (a) { return a.id; });
      this.room.unlockedGames = all.length ? all : ['loteria', 'serpientes', 'impostor', 'probable'];
      this.persist();
    },

    claimPlayer: function (playerId) {
      const p = this.room.players[playerId];
      if (!p) return { ok: false };
      if (p.deviceId && p.deviceId !== this.deviceId && p.status === 'online') {
        return { ok: false, reason: 'Ese personaje ya está tomado en esta sesión.' };
      }
      if (this.session.playerId && this.session.playerId !== playerId) {
        const prev = this.room.players[this.session.playerId];
        if (prev && prev.deviceId === this.deviceId) { prev.deviceId = null; prev.status = 'away'; }
      }
      this.session.playerId = playerId;
      p.deviceId = this.deviceId;
      p.status = 'online';
      writeJSON('cn_session', this.session);
      this.persist();
      return { ok: true };
    },

    togglePause: function () {
      const id = this.session.playerId;
      if (!id || !this.room.players[id]) return;
      this.room.players[id].status = this.room.players[id].status === 'away' ? 'online' : 'away';
      this.persist();
    },

    addPoints: function (id, delta) {
      if (!this.room.players[id]) return;
      this.room.players[id].points = Math.max(0, (this.room.players[id].points || 0) + delta);
      this.persist();
    },

    addMezcalDebt: function (id, n) {
      if (!this.room.players[id]) return;
      this.room.players[id].mezcalDebt = (this.room.players[id].mezcalDebt || 0) + n;
      this.persist();
    },

    payMezcal: function (id) {
      const p = this.room.players[id];
      if (!p || p.mezcalDebt <= 0) return;
      p.mezcalDebt -= 1;
      p.mezcalPaid = (p.mezcalPaid || 0) + 1;
      this.persist();
    },

    logVAR: function (msg) {
      this.room.varLog.unshift({ time: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }), msg: msg });
      this.room.varLog = this.room.varLog.slice(0, 40);
      this.persist();
    },

    resetCopa: function () {
      Object.keys(this.room.players).forEach((k) => {
        this.room.players[k].points = 0;
        this.room.players[k].mezcalDebt = 0;
        this.room.players[k].mezcalPaid = 0;
      });
      this.room.varLog = [];
      this.room.loteria = null;
      this.room.serpientes = null;
      this.room.impostor = null;
      this.room.probable = { index: 0, secretIndex: 0, votes: {} };
      this.room.unlockedGames = (CN.Config.defaultUnlockedGames || ['loteria']).slice();
      this.persist();
    },

    syncSheet: function () {
      return global.fetch(CN.Config.sheetExecUrl)
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then((d) => {
          this.sheetData = normalizeSheetData(d);
          this.sheetSynced = true;
          writeJSON('cn_sheet_cache', this.sheetData);
          this.notify();
          return this.sheetData;
        });
    }
  };

  CN.Network = Network;
})(window);
