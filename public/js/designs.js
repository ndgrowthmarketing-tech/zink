// Saját, kézzel rajzolt "flash" tetoválásminták SVG-ben (vonalas stílus)
(function () {
  const S = (inner, vb = '0 0 200 200') =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

  // Mandala – programmatikusan generált fine line
  function mandala() {
    let g = '';
    for (let i = 0; i < 12; i++) {
      const a = (i * 30);
      g += `<path transform="rotate(${a} 100 100)" d="M100 100 C 92 80, 92 55, 100 38 C 108 55, 108 80, 100 100 Z"/>`;
      g += `<path transform="rotate(${a + 15} 100 100)" d="M100 62 C 96 50, 96 40, 100 30 C 104 40, 104 50, 100 62Z" stroke-width="1.4"/>`;
      g += `<circle transform="rotate(${a} 100 100)" cx="100" cy="18" r="3.2" fill="currentColor" stroke="none"/>`;
      g += `<path transform="rotate(${a + 15} 100 100)" d="M100 22 L100 12" stroke-width="1.2"/>`;
    }
    g += '<circle cx="100" cy="100" r="16"/><circle cx="100" cy="100" r="9" stroke-width="1.4"/><circle cx="100" cy="100" r="3" fill="currentColor" stroke="none"/>';
    g += '<circle cx="100" cy="100" r="70" stroke-width="1.2" stroke-dasharray="2 5"/><circle cx="100" cy="100" r="76" stroke-width="1.6"/>';
    return S(g);
  }

  const designs = {
    rose: S(`
      <path d="M100 66 c-8-2-14 4-12 10 2 7 12 8 16 2 3-5-1-11-7-10"/>
      <path d="M86 74 c-4 11 3 22 14 22 12 0 18-10 16-21"/>
      <path d="M78 68 c-11 14-9 34 6 43 13 7 31 5 40-5 10-11 9-29 0-40"/>
      <path d="M80 66 c3-14 15-21 28-19 11 2 17 9 18 19"/>
      <path d="M94 50 c5-8 15-9 21-3" stroke-width="1.6"/>
      <path d="M78 70 c-15-3-26 8-26 23 0 22 20 37 42 37"/>
      <path d="M124 68 c15-4 27 6 27 23 0 21-19 37-42 39"/>
      <path d="M58 106 c4 19 22 32 42 32 19 0 35-11 41-30"/>
      <path d="M64 92 c3 8 8 14 14 18 M136 92 c-3 8-8 14-14 18 M88 120 c8 3 16 3 24 0" stroke-width="1.3"/>
      <path d="M100 138 C 98 158, 96 176, 100 196"/>
      <path d="M99 160 c-14-10-34-8-44 4 14 6 30 6 44-4z"/>
      <path d="M99 160 c-12-2-24 4-30 10" stroke-width="1.3"/>
      <path d="M99 176 c12-12 32-14 44-4-12 8-30 10-44 4z"/>
      <path d="M99 176 c10-2 22 0 30 4" stroke-width="1.3"/>
      <path d="M97 186 l-6 4 M101 150 l6-4" stroke-width="2"/>
    `),
    dagger: S(`
      <path d="M100 14 L112 40 L108 128 L100 140 L92 128 L88 40 Z"/>
      <path d="M100 22 L100 132" stroke-width="1.3"/>
      <path d="M66 140 C 74 132, 126 132, 134 140 C 126 148, 74 148, 66 140 Z"/>
      <circle cx="62" cy="140" r="5"/><circle cx="138" cy="140" r="5"/>
      <path d="M92 148 h16 v34 h-16 z"/>
      <path d="M92 156 l16 6 M92 166 l16 6 M92 176 l16 4" stroke-width="1.4"/>
      <circle cx="100" cy="190" r="7"/>
      <path d="M40 78 c20 8 40-6 60 2 20 8 40-6 60 2 l-6 14 c-18-6-36 6-54-2-18-8-38 4-54-2 z"/>
      <path d="M40 78 l-12 6 10 6 M160 80 l12 6-10 6" />
      <circle cx="100" cy="60" r="2" fill="currentColor" stroke="none"/>
      <circle cx="100" cy="112" r="2" fill="currentColor" stroke="none"/>
    `),
    swallow: S(`
      <path d="M58 92 c14-18 40-22 58-10 l30-20 c-6 16-14 26-24 32 18 4 38 0 56-12 -14 28-44 40-72 36 l-26 34 c0-18 4-30 12-38 -16 2-30-6-34-22z"/>
      <path d="M58 92 l-16 -6 12 14"/>
      <circle cx="66" cy="90" r="2.6" fill="currentColor" stroke="none"/>
      <path d="M96 100 c14 4 30 2 44-6 M100 108 c12 2 26 0 38-6 M104 116 c10 0 20-2 30-6" stroke-width="1.4"/>
      <path d="M120 82 c6-6 12-10 18-14" stroke-width="1.4"/>
      <path d="M40 160 c30-6 50 8 80-2" stroke-dasharray="1 6"/>
    `),
    moth: S(`
      <path d="M100 60 c-4 0-6 6-6 14 0 30 2 60 6 76 4-16 6-46 6-76 0-8-2-14-6-14z"/>
      <path d="M96 62 c-6-14-14-22-24-26 M104 62 c6-14 14-22 24-26"/>
      <path d="M94 80 C 70 40, 22 40, 20 70 C 18 98, 58 108, 94 100"/>
      <path d="M106 80 C 130 40, 178 40, 180 70 C 182 98, 142 108, 106 100"/>
      <path d="M94 104 C 66 108, 40 130, 52 152 C 64 170, 90 150, 96 128"/>
      <path d="M106 104 C 134 108, 160 130, 148 152 C 136 170, 110 150, 104 128"/>
      <circle cx="58" cy="76" r="10"/><circle cx="58" cy="76" r="4" fill="currentColor" stroke="none"/>
      <circle cx="142" cy="76" r="10"/><circle cx="142" cy="76" r="4" fill="currentColor" stroke="none"/>
      <path d="M36 66 c10-10 24-14 40-6 M164 66 c-10-10-24-14-40-6" stroke-width="1.3"/>
      <path d="M64 136 c6-6 16-8 24-4 M136 136 c-6-6-16-8-24-4" stroke-width="1.3"/>
      <path d="M100 80 v60" stroke-width="1.1" stroke-dasharray="2 4"/>
    `),
    snake: S(`
      <path d="M60 30 c22-10 46 0 46 20 0 24-46 24-46 50 0 26 70 22 70 50 0 22-28 34-56 26"/>
      <path d="M74 36 c14-4 26 2 26 12 0 18-46 22-46 52 0 32 70 24 70 50 0 14-18 24-40 20" stroke-width="1.3"/>
      <path d="M60 30 c-10 4-16 12-14 20 10 2 18-2 22-8"/>
      <circle cx="56" cy="38" r="2.4" fill="currentColor" stroke="none"/>
      <path d="M46 44 l-10 4 M36 48 l-4-4 M36 48 l-2 5" stroke-width="1.6"/>
      <path d="M74 176 c-10 2-18 0-24-6" />
      <path d="M70 72 l8 8 M62 92 l10 4 M74 118 l6 8 M96 128 l4 10 M116 138 l-2 10" stroke-width="1.3"/>
      <path d="M130 30 l6 -10 6 10 -6 10z M150 60 l4-6 4 6-4 6z" stroke-width="1.4"/>
    `),
    eye: S(`
      <path d="M100 30 L170 160 L30 160 Z"/>
      <path d="M58 116 c24-26 60-26 84 0 -24 26-60 26-84 0z"/>
      <circle cx="100" cy="116" r="13"/><circle cx="100" cy="116" r="5" fill="currentColor" stroke="none"/>
      <path d="M100 18 v-8 M64 34 l-6-6 M136 34 l6-6 M40 64 l-8-3 M160 64 l8-3" />
      <path d="M100 52 v14 M80 70 l6 8 M120 70 l-6 8" stroke-width="1.3"/>
      <path d="M44 176 h112 M60 188 h80" stroke-width="1.4"/>
      <path d="M100 30 L170 160 L30 160 Z" transform="translate(100 108) scale(.82) translate(-100 -108)" stroke-width="1" stroke-dasharray="2 4"/>
    `),
    wave: S(`
      <path d="M14 150 c20-40 60-70 100-60 30 8 40 40 20 54 -14 10-34 2-32-14 2-12 18-16 24-6"/>
      <path d="M14 150 c24-24 50-36 80-30" stroke-width="1.3"/>
      <path d="M28 150 c16-20 40-30 64-24" stroke-width="1.3"/>
      <path d="M114 90 c10-30 40-50 70-40 -16 2-26 10-30 22 14-6 28-2 34 8 -14-2-24 4-28 14"/>
      <path d="M150 74 l6-6 M162 80 l6-4 M140 64 l4-8" stroke-width="1.6"/>
      <path d="M14 168 c20-8 40 8 60 0 20-8 40 8 60 0 20-8 40 8 60 0" />
      <path d="M14 184 c20-8 40 8 60 0 20-8 40 8 60 0 20-8 40 8 60 0" stroke-width="1.4"/>
      <circle cx="150" cy="30" r="14"/>
      <path d="M40 40 c6-2 12 0 16 4 M62 26 c6-2 12 0 16 4" stroke-width="1.4"/>
    `),
    mandala: mandala(),
    skull: S(`
      <path d="M100 30 c-38 0-58 26-56 58 1 18 10 30 20 36 v20 c0 8 6 12 12 12 h48 c6 0 12-4 12-12 v-20 c10-6 19-18 20-36 2-32-18-58-56-58z"/>
      <path d="M68 92 c0-12 10-18 20-14 8 4 8 20-2 24 -10 4-18-2-18-10z" fill="currentColor"/>
      <path d="M132 92 c0-12-10-18-20-14 -8 4-8 20 2 24 10 4 18-2 18-10z" fill="currentColor"/>
      <path d="M100 108 l-7 16 h14 z"/>
      <path d="M80 140 v16 M92 140 v16 M104 140 v16 M116 140 v16" stroke-width="1.6"/>
      <path d="M58 60 c10-14 28-22 42-22" stroke-width="1.3"/>
      <path d="M60 176 c20 10 60 10 80 0 M30 180 l20-6 M170 180 l-20-6" />
      <path d="M100 168 l-6 22 6 -4 6 4z" stroke-width="1.6"/>
    `)
  };

  const meta = [
    { id: 'rose', name: 'Örök Rózsa', style: 'Fine line', size: 'S–M', price: '35 000 Ft-tól' },
    { id: 'dagger', name: 'Tőr & Szalag', style: 'Old school', size: 'M', price: '45 000 Ft-tól' },
    { id: 'moth', name: 'Éjjeli Lepke', style: 'Blackwork', size: 'M–L', price: '55 000 Ft-tól' },
    { id: 'snake', name: 'Kígyó', style: 'Linework', size: 'M', price: '45 000 Ft-tól' },
    { id: 'swallow', name: 'Fecske', style: 'Traditional', size: 'S', price: '30 000 Ft-tól' },
    { id: 'eye', name: 'Mindent Látó Szem', style: 'Geometrikus', size: 'M', price: '40 000 Ft-tól' },
    { id: 'wave', name: 'Nagy Hullám', style: 'Japán ihletésű', size: 'L', price: '70 000 Ft-tól' },
    { id: 'mandala', name: 'Mandala', style: 'Dotwork', size: 'M–L', price: '60 000 Ft-tól' },
    { id: 'skull', name: 'Memento Mori', style: 'Blackwork', size: 'M', price: '50 000 Ft-tól' }
  ];

  window.ZINK_DESIGNS = designs;
  window.ZINK_FLASH = meta;
})();
