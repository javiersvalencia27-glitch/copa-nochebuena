(function (global) {
  'use strict';
  const CN = (global.CN = global.CN || {});

  const PLAYERS = [
    { id: 'mayo', name: 'Mayo', nickname: 'Mayonecio / Rex', quote: 'Usen el formato', extra: 'Loseta 60x60', traits: 'Cuerpo de T-Rex con su cara, tez apiñonada, cabello café mal pintado y loseta/formato.' },
    { id: 'giovanna', name: 'Giovanna', nickname: 'La Enfermera', quote: 'Solo hago antigüedad', extra: 'Cofia y estetoscopio', traits: 'Bajita, llenita, enfermera con cabello abundante.' },
    { id: 'victor', name: 'Víctor', nickname: 'Beco / Chino', quote: '... (no habla)', extra: 'Ajedrez y miniaturas', traits: 'Cabello chino, emo, fan del ajedrez.' },
    { id: 'abril', name: 'Abril', nickname: 'La Nutrióloga', quote: 'Eso no se puede comer', extra: 'Cinta métrica', traits: 'Bajita, güera con raíz negra marcada, nutrióloga.' },
    { id: 'alexis', name: 'Alexis', nickname: 'No Sabo Queen', quote: '¿Qué pelea, qué pelea?', extra: 'Verde y rosa', traits: 'Mujer muy alta, cabello verde y rosa.' },
    { id: 'ariana', name: 'Ariana', nickname: 'Churpiana', quote: 'Enough!', extra: 'Pasaporte en mano', traits: 'Morenita, lacio, lentes arriba y pasaporte en mano.' },
    { id: 'susana', name: 'Susana', nickname: 'María', quote: 'Me voy a quebrar el pie', extra: 'Yeso y muletas', traits: 'Tez apiñonada, cabello negro lacio, yeso y muletas.' },
    { id: 'lalo', name: 'Lalo', nickname: 'Macario / Benito bodoque', quote: 'Ya no voy a decir nada', extra: '1500', traits: 'Bajito, moreno, cabello gris con coronilla despejada.' },
    { id: 'mirna', name: 'Mirna', nickname: 'La Mina', quote: '¡Fuetazo!', extra: 'Risa de bruja', traits: 'Altura media, cabello naranja, risa legendaria.' },
    { id: 'eli', name: 'Eli', nickname: 'Chaneke', quote: '¡A no ma!', extra: 'Cabello negro completo', traits: 'Altura media, cabello lacio negro abundante.' },
    { id: 'javier', name: 'Javier', nickname: 'El Javi', quote: '5 minutos de silencio', extra: 'Ecuaciones', traits: 'Alto, tez apiñonada, cabello corto negro, lentes y ecuaciones.' }
  ];

  function getSVG(id) {
    const styles = {
      mayo: ['#2e7d55', '#c8956c', '#5b3a29'],
      giovanna: ['#2563eb', '#d49e78', '#261b16'],
      victor: ['#312e81', '#c6906b', '#1b1512'],
      abril: ['#be185d', '#d9a580', '#e5c158'],
      alexis: ['#16a34a', '#d4a07a', '#22c55e'],
      ariana: ['#d97706', '#b9835b', '#1f1612'],
      susana: ['#dc2626', '#c28c64', '#181414'],
      lalo: ['#475569', '#9c6844', '#94a3b8'],
      mirna: ['#ea580c', '#c9936d', '#ea580c'],
      eli: ['#a21caf', '#c7926b', '#141111'],
      javier: ['#0284c7', '#b8835a', '#1b1715']
    };
    const [shirt, skin, hair] = styles[id] || ['#16a34a', '#c8956c', '#261b16'];
    let prop = '';

    if (id === 'mayo') prop = '<rect x="66" y="68" width="22" height="22" rx="3" fill="#f8fafc" stroke="#334155" stroke-width="2"/><path d="M22 76 L34 74 M66 76 L76 74" stroke="#4d7c0f" stroke-width="5" stroke-linecap="round"/>';
    if (id === 'giovanna') prop = '<polygon points="36,24 64,24 60,14 40,14" fill="#f8fafc"/><path d="M47 19 H53 M50 16 V22" stroke="#dc2626" stroke-width="2"/>';
    if (id === 'victor') prop = '<text x="72" y="28" font-size="16" fill="#ffe494">♞</text>';
    if (id === 'abril') prop = '<path d="M36 27 Q50 22 64 27" stroke="#181414" stroke-width="5" fill="none"/>';
    if (id === 'alexis') prop = '<path d="M58 24 C74 28, 78 55, 76 80 L64 80 C66 55, 62 34, 58 24 Z" fill="#f472b6"/>';
    if (id === 'ariana') prop = '<rect x="68" y="12" width="22" height="14" rx="2" fill="#1e3a8a" stroke="#ffe494" stroke-width="1.2"/>';
    if (id === 'susana') prop = '<line x1="18" y1="26" x2="26" y2="96" stroke="#e2e8f0" stroke-width="4"/><rect x="54" y="74" width="16" height="22" rx="5" fill="#f1f5f9"/>';
    if (id === 'lalo') prop = '<ellipse cx="50" cy="27" rx="11" ry="5" fill="#9c6844"/>';
    if (id === 'mirna') prop = '<text x="68" y="25" font-size="13" fill="#ffe494">⚡</text>';
    if (id === 'javier') prop = '<rect x="33" y="38" width="14" height="9" rx="2" fill="none" stroke="#0f172a" stroke-width="2"/><rect x="53" y="38" width="14" height="9" rx="2" fill="none" stroke="#0f172a" stroke-width="2"/><text x="68" y="24" font-size="11" fill="#ffe494">f(t)</text>';

    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" fill="#102922"/>
      <path d="M24 96 C26 70, 74 70, 76 96 Z" fill="${shirt}"/>
      <path d="M26 52 C26 20, 74 20, 74 52 L76 82 L24 82 Z" fill="${hair}"/>
      <ellipse cx="50" cy="48" rx="19" ry="21" fill="${skin}"/>
      <circle cx="43" cy="43" r="2.3" fill="#111"/><circle cx="57" cy="43" r="2.3" fill="#111"/>
      <path d="M44 56 Q50 60 56 56" stroke="#3a1f16" stroke-width="2" fill="none"/>
      ${prop}
    </svg>`;
  }

  CN.Players = {
    list: PLAYERS,
    getById: function (id) { return PLAYERS.find(function (p) { return p.id === id; }) || null; },
    getSVG: getSVG
  };
})(window);
