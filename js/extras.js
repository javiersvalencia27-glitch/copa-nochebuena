(function (global) {
  'use strict';
  const CN = (global.CN = global.CN || {});

  CN.Extras = {
    dealImpostor: function () {
      const sd = CN.Network.sheetData || CN.Config.fallbackSheetData;
      const words = sd.impostorWords && sd.impostorWords.length ? sd.impostorWords : ['Ponche'];
      const word = words[Math.floor(Math.random() * words.length)];
      const shuffled = CN.Players.list.slice().sort(function () { return Math.random() - 0.5; });
      const impostors = [shuffled[0].id, shuffled[1].id];
      CN.Network.room.impostor = {
        word: word,
        impostors: impostors,
        impostorNames: [shuffled[0].name, shuffled[1].name]
      };
      CN.Audio.fanfare();
      CN.Network.persist();
      return { ok: true };
    },

    myRoleText: function () {
      const pid = CN.Network.session.playerId;
      const imp = CN.Network.room.impostor;
      if (!pid) return 'Elige tu personaje primero en 🧑‍🎄 11.';
      if (!imp || !imp.word) return 'Aún no reparten roles en esta ronda.';
      if (imp.impostors.indexOf(pid) !== -1) return '🕵️ ¡ERES IMPOSTOR! Finge que sabes la palabra sin delatarte.';
      return '🎄 Palabra secreta: ' + imp.word;
    },

    revealImpostors: function () {
      const imp = CN.Network.room.impostor;
      if (!imp || !imp.word) return null;
      return imp;
    },

    nextProbable: function () {
      const sd = CN.Network.sheetData || CN.Config.fallbackSheetData;
      const qs = sd.probable || [];
      const st = CN.Network.room.probable;
      st.index = (st.index + 1) % Math.max(1, qs.length);
      st.votes = {};
      CN.Network.persist();
    },

    voteProbable: function (playerId) {
      const voter = CN.Network.session.playerId || 'guest';
      CN.Network.room.probable.votes[voter] = playerId;
      CN.Audio.pop();
      CN.Network.persist();
    },

    nextSecret: function () {
      const sd = CN.Network.sheetData || CN.Config.fallbackSheetData;
      const secs = sd.secrets || [];
      if (!secs.length) return null;
      const st = CN.Network.room.probable;
      const s = secs[st.secretIndex % secs.length];
      st.secretIndex += 1;
      CN.Network.persist();
      return s;
    },

    render: function (els) {
      const sd = CN.Network.sheetData || CN.Config.fallbackSheetData;
      const qs = sd.probable || ['¿Quién es más probable...?'];
      const st = CN.Network.room.probable || { index: 0, votes: {} };
      els['probable-question'].textContent = qs[st.index % qs.length] || 'Sin preguntas.';

      const counts = {};
      Object.keys(st.votes || {}).forEach(function (v) {
        const target = st.votes[v];
        counts[target] = (counts[target] || 0) + 1;
      });

      els['probable-options'].innerHTML = CN.Players.list.map(function (p) {
        const c = counts[p.id] || 0;
        return `<button class="prob-btn ${c ? 'picked' : ''}" data-vote="${p.id}">${p.name} (${c})</button>`;
      }).join('');
      els['probable-tally'].textContent = 'Votos emitidos: ' + Object.keys(st.votes || {}).length;
    }
  };
})(window);
