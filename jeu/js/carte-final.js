// =====================================================================
//  carte-final.js — le lieu de la fin (finale.js). Une longue allée qui monte vers le nord, cachée par la brume :
//   · en bas (y 1220-1560), la clairière : de la neige, une vieille lanterne, un banc ; Loane attend là.
//   · y 960-1220 : la forêt enchantée, des sapins enneigés pris dans des guirlandes, des lanternes sur des poteaux.
//   · y 560-960 : la grande rue illuminée, ses boutiques aux couleurs de bonbons, réverbères et couronnes de Noël ;
//     les amis de l'aventure sont venus (Olaf, Rémy, Robin, Linguini, Geppetto, Pinocchio, Jiminy).
//   · y 340-560 : la place, ses massifs, deux grands sapins, la foule des habitants de Montaigu.
//   · tout en haut : les douves, le pont, le château de conte de fées, et le ciel étoilé du feu d'artifice.
//  La brume (C.brume, C.front) et le feu d'artifice (C.feu) sont pilotés par finale.js.
// =====================================================================
'use strict';

Jeu.enregistrerCarte('final', () => {
  const W = 880, H = 1560, MX = 440, D = RestoDecor, line = Objets.line;
  const C = new Carte('final', W, H, { ambiance: 'nuit', fond: '#0a0818', arrivees: { entree: { x: MX, y: 1524, dir: 'up' } } });
  C.neige = 0.4;
  const P = C.P, r = PX.rng(2412);
  const mk = (w, h) => { const c = PX.canvas(w, h); return { c, P: PX.painter(c) }; };
  const fini = (c, ax, ay, extra = {}) => Object.assign({ img: PX.outline(c, '#1d1626'), ax: ax + 1, ay: ay + 1 }, extra);
  const NEIGE = ['#b8c4dc', '#cdd7ea', '#dfe7f4', '#eef3fb', '#ffffff'];

  // ------------------------------------------------------------ le sol
  // la neige partout, de douces congères ; le ciel étoilé tout en haut, derrière le château
  P.rect(0, 0, W, H, NEIGE[2]);
  for (let k = 0; k < 900; k++) { const x = r.int(W), y = 160 + r.int(H - 160); P.ellipse(x, y, 6 + r.int(16), 2 + r.int(3), r.chance(0.5) ? NEIGE[1] : NEIGE[3]); }
  for (let y = 0; y < 318; y++) { const t = y / 318; P.hline(0, y, W, PX.mix('#0a0826', '#4a3e86', t * t)); }
  for (let k = 0; k < 260; k++) { const x = r.int(W), y = r.int(250); P.px(x, y, r.chance(0.2) ? '#ffffff' : '#9aa8e0'); if (r.chance(0.08)) { P.px(x - 1, y, '#5a6aa8'); P.px(x + 1, y, '#5a6aa8'); P.px(x, y - 1, '#5a6aa8'); P.px(x, y + 1, '#5a6aa8'); } }
  // au loin, derrière le château : des collines, puis une forêt sombre aux cimes enneigées
  for (let x = 0; x < W; x++) { const h1 = Math.round(250 + Math.sin(x * 0.012) * 14 + Math.sin(x * 0.031 + 1) * 6); P.vline(x, h1, 318 - h1, '#2e2a5a'); P.px(x, h1, '#4a4682'); }
  for (let x = 0; x < W; x += 3) { const h2 = Math.round(286 + Math.sin(x * 0.05) * 5 - Math.abs(Math.sin(x * 0.37)) * 9); P.rect(x, h2, 3, 318 - h2, '#1c1a3e'); P.px(x + 1, h2, '#8a90c0'); }
  // l'allée : de la neige tassée dans la clairière et la forêt, des pavés dans la grande rue, une place pavée en rond
  const pave = (x, y, w, h, base) => { P.rect(x, y, w, h, base); for (let yy = y; yy < y + h; yy += 5) for (let xx = x - ((yy / 5) % 2) * 4; xx < x + w; xx += 8) { P.rect(Math.max(x, xx), yy, 7, 4, PX.shade(base, r.chance(0.5) ? 0.06 : -0.04)); P.hline(Math.max(x, xx), yy + 4, 7, PX.shade(base, -0.18)); } };
  for (let y = 960; y < H; y++) { const larg = 34 + Math.round(Math.sin(y * 0.02) * 4) + (y > 1220 ? 18 : 0); P.hline(MX - larg, y, larg * 2, (y + Math.round(Math.sin(y * 0.3) * 2)) % 9 < 7 ? '#d4dcec' : '#c8d2e6'); }
  for (let k = 0; k < 120; k++) { const y = 980 + r.int(H - 1000), x = MX - 30 + r.int(60); P.px(x, y, '#b0bcd6'); P.px(x + 1, y, '#b0bcd6'); } // des traces de pas
  pave(MX - 70, 540, 140, 420, '#8a7e86'); // la grande rue
  for (let y = 540; y < 960; y++) { P.rect(MX - 82, y, 12, 1, y % 8 ? '#b4aab0' : '#9a9096'); P.rect(MX + 70, y, 12, 1, y % 8 ? '#b4aab0' : '#9a9096'); } // les trottoirs
  for (let y = 330; y < 560; y++) for (let x = 0; x < W; x++) { const e = ((x - MX) / 300) ** 2 + ((y - 450) / 110) ** 2; if (e < 1) P.px(x, y, (Math.floor(Math.atan2(y - 450, (x - MX) / 2.7) * 9) + Math.floor(Math.hypot((x - MX) / 2.7, y - 450) / 7)) % 2 ? '#9a8e96' : '#a89ca4'); }
  for (let k = 0; k < 3; k++) { const rr = 30 + k * 34; for (let a = 0; a < Math.PI * 2; a += 0.02) P.px(Math.round(MX + Math.cos(a) * rr * 2.7), Math.round(450 + Math.sin(a) * rr), '#c8bcc4'); } // des cercles de pierre claire
  // la neige qui borde l'allée de la forêt (des bourrelets)
  for (let y = 960; y < 1220; y += 3) for (const s of [-1, 1]) { const x = MX + s * (38 + Math.round(Math.sin(y * 0.02) * 4)); P.ellipse(x, y, 4, 2, NEIGE[4]); }

  // ------------------------------------------------------------ les douves et le pont (devant le château)
  for (let y = 318; y < 346; y++) for (let x = 0; x < W; x++) P.px(x, y, (x + y * 3) % 11 < 2 ? '#3a5a9a' : y < 322 ? '#1e2e5a' : '#2a4278');
  C.eaux.push({ x: 0, y: 320, w: W, h: 26 });
  P.rect(MX - 40, 314, 80, 36, '#8a7a6a'); for (let x = MX - 40; x < MX + 40; x += 6) P.vline(x, 314, 36, '#6a5a4a'); P.rect(MX - 44, 312, 4, 40, '#5a4a3a'); P.rect(MX + 40, 312, 4, 40, '#5a4a3a');
  C.solide(0, 300, MX - 40, 50); C.solide(MX + 40, 300, W - MX - 40, 50); C.solide(0, 0, W, 300);

  // ------------------------------------------------------------ le château de conte de fées
  // un grand château aux murs roses et aux flèches bleues : une enceinte crénelée, une porte et son pont-levis,
  // cinq tours de hauteurs différentes, la grande tour au milieu (rosace, horloge), des fenêtres allumées,
  // des drapeaux, des pointes d'or. Il est vu de face, la lumière vient de la gauche.
  function chateau() {
    const Wc = 300, Hc = 250, { c, P: Q } = mk(Wc, Hc), mid = Wc / 2;
    const ROSE = ['#9a5a7a', '#b8708e', '#d48ca6', '#e8a8bc', '#f6c8d6'], BLEU = ['#1e2a6a', '#2c3e8e', '#3a56b0', '#5a7ad0', '#8aa6ec'], OR = ['#8a5a14', '#c8902a', '#f0c050', '#fff0a0'];
    // une tour : un cylindre de pierre rose ombré, des fenêtres, une flèche bleue et sa pointe d'or
    const tour = (cx, base, larg, haut, fleche, fen) => {
      for (let x = cx - larg; x <= cx + larg; x++) { const t = (x - cx) / larg, l = 0.7 - t * 0.5; for (let y = base - haut; y < base; y++) Q.px(x, y, ROSE[Math.max(0, Math.min(4, Math.round(l * 4 + ((y + x) % 7 === 0 ? -0.6 : 0))))]); }
      for (let x = cx - larg - 1; x <= cx + larg + 1; x++) Q.px(x, base - haut, ROSE[4]); Q.hline(cx - larg - 1, base - haut + 1, larg * 2 + 3, ROSE[1]);
      for (let j = 0; j < fleche; j++) { const demi = Math.round((1 - j / fleche) * (larg + 2)); for (let i = -demi; i <= demi; i++) Q.px(cx + i, base - haut - 1 - j, BLEU[Math.max(0, Math.min(4, Math.round(2.6 - i / (demi + 0.5) * 1.6 + (j % 5 === 0 ? 0.6 : 0))))]); }
      Q.vline(cx, base - haut - fleche - 6, 6, OR[2]); Q.px(cx, base - haut - fleche - 7, OR[3]); Q.ellipse(cx, base - haut - fleche - 1, 1, 1, OR[2]);
      for (const [fx, fy] of fen) { Q.rect(cx + fx - 1, base - haut + fy, 3, 5, '#3a1a3a'); Q.rect(cx + fx, base - haut + fy + 1, 1, 3, '#ffd27a'); Q.px(cx + fx - 1, base - haut + fy - 1, ROSE[0]); Q.px(cx + fx + 1, base - haut + fy - 1, ROSE[0]); }
    };
    // la grande tour au centre, puis les tours des côtés (les plus lointaines d'abord)
    tour(mid - 70, 150, 9, 70, 40, [[0, 14], [0, 34]]); tour(mid + 70, 150, 9, 76, 44, [[0, 16], [0, 38]]);
    tour(mid, 168, 18, 110, 70, [[-7, 30], [7, 30], [0, 70]]);
    // la rosace et l'horloge de la grande tour
    Q.ellipse(mid, 88, 7, 7, '#3a1a3a'); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; line(Q, mid, 88, Math.round(mid + Math.cos(a) * 6), Math.round(88 + Math.sin(a) * 6), ['#e8608a', '#5a8aff', '#f0c050', '#6ad08a'][k % 4]); } Q.ellipse(mid, 88, 2, 2, '#fff0a0');
    // l'enceinte : un long mur crénelé, et ses deux grosses tours d'angle
    for (let x = 30; x < Wc - 30; x++) { const l = 0.62 - (x - mid) / Wc * 0.4; for (let y = 160; y < Hc - 4; y++) Q.px(x, y, ROSE[Math.max(0, Math.min(4, Math.round(l * 4 + ((x * 3 + y * 5) % 13 === 0 ? -0.8 : 0))))]); }
    for (let x = 30; x < Wc - 30; x += 8) { Q.rect(x, 154, 5, 6, ROSE[3]); Q.hline(x, 154, 5, ROSE[4]); }
    for (let y = 172; y < Hc - 8; y += 9) Q.hline(32, y, Wc - 64, ROSE[1]); // les joints des pierres
    tour(42, Hc - 4, 16, 92, 52, [[-6, 20], [6, 20], [0, 50]]); tour(Wc - 42, Hc - 4, 16, 92, 52, [[-6, 20], [6, 20], [0, 50]]);
    tour(96, 162, 10, 40, 34, [[0, 12]]); tour(Wc - 96, 162, 10, 40, 34, [[0, 12]]);
    // la porte : une arche, la herse levée, la lumière dorée qui sort ; des fenêtres allumées sur le mur
    for (let y = 186; y < Hc - 4; y++) { const demi = y < 204 ? Math.round(Math.sqrt(Math.max(0, 1 - ((204 - y) / 18) ** 2)) * 16) : 16; Q.hline(mid - demi, y, demi * 2, y > 210 ? '#ffcf72' : '#f0a84a'); }
    for (let x = mid - 16; x < mid + 16; x += 4) Q.vline(x, 186, 8, '#3a2a3a'); Q.hline(mid - 16, 193, 32, '#3a2a3a');
    for (let a = 0; a <= Math.PI; a += 0.05) { Q.px(Math.round(mid - Math.cos(a) * 19), Math.round(204 - Math.sin(a) * 21), OR[1]); }
    for (const x of [70, 110, Wc - 110, Wc - 70]) { Q.rect(x - 3, 196, 7, 12, '#3a1a3a'); Q.rect(x - 2, 197, 5, 10, '#ffd27a'); Q.vline(x, 197, 10, '#e8a040'); Q.ellipse(x, 196, 3, 2, '#3a1a3a'); }
    // les drapeaux
    for (const [x, y, col] of [[mid, 6, '#e8608a'], [mid - 70, 30, '#5a8aff'], [mid + 70, 24, '#f0c050'], [42, 96, '#e8608a'], [Wc - 42, 96, '#5a8aff']]) { Q.vline(x, y - 10, 10, '#3a2a3a'); for (let k = 0; k < 4; k++) Q.hline(x + 1, y - 10 + k, 7 - k * 2, col); }
    // la neige sur les créneaux et au bord des toits
    for (let x = 30; x < Wc - 30; x += 8) Q.hline(x, 153, 5, '#ffffff');
    return fini(c, mid, Hc - 1, { fenetres: [[mid, 230], [70, 202], [110, 202], [Wc - 110, 202], [Wc - 70, 202], [mid, 92], [mid - 7, 60], [mid + 7, 60]] });
  }
  const cha = chateau(), ch = C.objet(cha, MX, 314, {});
  for (const [fx, fy] of cha.fenetres) C.lumiere(ch.x + fx, ch.y + fy, fy > 190 ? 40 : 26, 'win');
  C.lumiere(MX, 296, 90, 'lamp');
  for (let k = 0; k < 40; k++) C.scintille.push([ch.x + 20 + r.int(260), ch.y + 150 + r.int(6)]); // la guirlande sur les créneaux

  // ------------------------------------------------------------ les décors posés
  // un sapin enneigé (h : hauteur) ; avec des guirlandes lumineuses si lum
  function sapin(h, lum, seed) {
    const r2 = PX.rng(seed), w = Math.round(h * 0.62) | 1, { c, P: Q } = mk(w, h), cx = (w - 1) / 2, pts = [];
    Q.rect(cx - 1, h - 4, 3, 4, '#5a3a24');
    for (let j = 0; j < h - 4; j++) { const etage = (j % 9) / 9, demi = Math.round((j / (h - 4)) * cx * 0.9 + etage * 3); Q.hline(cx - demi, j, demi * 2 + 1, j % 9 > 6 ? '#1e4a34' : '#2a5c42'); Q.hline(cx - demi, j, Math.max(1, demi - 1), '#34704e'); if (j % 9 === 0 && j > 0) { Q.hline(cx - demi, j, demi * 2 + 1, '#eef3fb'); Q.px(cx + demi, j + 1, '#c8d6ea'); } }
    if (lum) for (let k = 0; k < Math.round(h / 4); k++) { const j = 4 + r2.int(h - 10), demi = Math.round((j / (h - 4)) * cx * 0.9), x = Math.round(cx + (r2() * 2 - 1) * demi); Q.px(x, j, ['#ff6a5a', '#ffd24a', '#7ad0ff', '#ff9ad8', '#7aff9a'][k % 5]); pts.push([x, j]); }
    Q.px(cx, 0, lum ? '#f8e070' : '#ffffff');
    return fini(c, cx, h - 1, { twinkles: pts.map(([x, y]) => [x + 1, y + 1]) });
  }
  // un réverbère à l'ancienne, sa couronne de Noël
  const reverbere = (() => { const { c, P: Q } = mk(12, 40); Q.rect(5, 10, 2, 30, '#2a2638'); Q.rect(3, 36, 6, 4, '#2a2638'); Q.rect(2, 2, 8, 9, '#2a2638'); Q.rect(3, 3, 6, 7, '#ffe8a0'); Q.vline(4, 3, 7, '#fff8d8'); Q.rect(4, 0, 4, 2, '#2a2638'); Q.ellipse(6, 16, 3, 3, '#2a6a3a'); Q.px(6, 13, '#c8343a'); Q.px(4, 15, '#c8343a'); Q.px(8, 17, '#f0c050'); return fini(c, 6, 39, { light: { dx: 0, dy: -33 } }); })();
  // une lanterne sur un poteau de bois (la forêt)
  const lanterne = (() => { const { c, P: Q } = mk(10, 30); Q.rect(4, 8, 2, 22, '#5a3a24'); Q.hline(2, 8, 6, '#5a3a24'); Q.rect(1, 9, 8, 8, '#2a2638'); Q.rect(2, 10, 6, 6, '#ffcf72'); Q.vline(3, 10, 6, '#fff0c0'); Q.rect(3, 6, 4, 3, '#2a2638'); Q.hline(1, 8, 8, '#ffffff'); return fini(c, 5, 29, { light: { dx: 0, dy: -16 } }); })();
  // une boutique de la grande rue : façade aux couleurs de bonbon, auvent rayé, vitrines allumées, enseigne, corniche enneigée
  function boutique(seed) {
    const r2 = PX.rng(seed), W2 = 72, H2 = 70, { c, P: Q } = mk(W2, H2);
    const fac = r2.pick([['#f4c8d0', '#d8a0b0'], ['#c8e8d4', '#a0c8b0'], ['#f4e4b0', '#d4c088'], ['#d8c8f0', '#b4a0d4'], ['#c8dcf4', '#a0b8dc']]), aw = r2.pick(['#c8343a', '#2c6aa8', '#2c8a5a', '#a83a8a']);
    Q.rect(2, 10, W2 - 4, H2 - 10, fac[0]); Q.vline(W2 - 3, 10, H2 - 10, fac[1]); Q.vline(2, 10, H2 - 10, PX.shade(fac[0], 0.08));
    Q.rect(0, 4, W2, 7, PX.shade(fac[1], -0.15)); Q.hline(0, 4, W2, '#ffffff'); Q.hline(0, 3, W2, '#eef3fb'); for (let x = 2; x < W2; x += 6) Q.rect(x, 0, 3, 4, '#ffffff'); // la corniche enneigée
    for (const fx of [8, 30, 52]) { Q.rect(fx, 16, 12, 14, '#3a2a3a'); Q.rect(fx + 1, 17, 10, 12, '#ffe0a0'); Q.vline(fx + 6, 17, 12, '#c89850'); Q.hline(fx + 1, 23, 10, '#c89850'); Q.hline(fx - 1, 30, 14, '#eef3fb'); } // les fenêtres de l'étage
    Q.rect(6, 34, W2 - 12, 7, '#2a2232'); Arendelle.texte(Q, r2.pick(['BONBONS', 'JOUETS', 'CHAPEAUX', 'CHOCOLAT', 'BOUTIQUE', 'BISCUITS']), 10, 35, '#f0c050'); // l'enseigne
    for (let x = 4; x < W2 - 4; x++) { const bande = Math.floor((x - 4) / 5) % 2; Q.vline(x, 42, 6 + (x % 5 === 2 ? 1 : 0), bande ? '#ffffff' : aw); } // l'auvent rayé
    Q.rect(6, 49, 24, 18, '#3a2a3a'); Q.rect(7, 50, 22, 16, '#ffd890'); Q.rect(W2 - 30, 49, 24, 18, '#3a2a3a'); Q.rect(W2 - 29, 50, 22, 16, '#ffd890'); // les vitrines
    for (let k = 0; k < 5; k++) { Q.ellipse(10 + k * 4, 62, 1, 1, ['#c8343a', '#2c6aa8', '#f0c050', '#2c8a5a', '#a83a8a'][k]); Q.ellipse(W2 - 26 + k * 4, 61, 1, 2, ['#f0c050', '#c8343a', '#2c8a5a', '#a83a8a', '#2c6aa8'][k]); }
    Q.rect(32, 50, 8, 18, '#5a3424'); Q.px(38, 59, '#f0c050'); // la porte
    const pts = []; for (let x = 4; x < W2 - 4; x += 4) { const y = 13 + Math.round(Math.sin((x - 4) / (W2 - 8) * Math.PI) * 2); Q.px(x, y, ['#ff6a5a', '#ffd24a', '#7ad0ff', '#7aff9a'][(x / 4) % 4]); pts.push([x + 1, y + 1]); } // la guirlande
    return fini(c, W2 / 2, H2 - 1, { twinkles: pts, vitrines: [[18, 58], [W2 - 18, 58], [14, 23], [36, 23], [58, 23]] });
  }
  const banc = (() => { const { c, P: Q } = mk(26, 14); Q.rect(1, 4, 24, 3, '#6a4428'); Q.hline(1, 4, 24, '#8a5e3a'); Q.rect(1, 0, 24, 3, '#5a3a20'); Q.rect(3, 7, 2, 6, '#2a2638'); Q.rect(21, 7, 2, 6, '#2a2638'); Q.rect(1, 3, 24, 1, '#ffffff'); return fini(c, 13, 13); })();
  const vieuxArbre = (seed) => { const r2 = PX.rng(seed), c = PX.canvas(40, 46), Q = PX.painter(c); const br = (x, y, a, l, e, p) => { const x2 = x + Math.cos(a) * l, y2 = y - Math.sin(a) * l; line(Q, x, y, x2, y2, e > 1 ? '#2e2436' : '#3e3446', e); if (p > 0) { br(x2, y2, a + 0.4 + r2() * 0.3, l * 0.7, Math.max(1, e - 1), p - 1); br(x2, y2, a - 0.4 - r2() * 0.3, l * 0.7, Math.max(1, e - 1), p - 1); } else Q.px(Math.round(x2), Math.round(y2) - 1, '#eef3fb'); }; br(20, 45, Math.PI / 2, 16, 3, 4); return { img: c, ax: 20, ay: 45 }; };

  // la clairière : la vieille lanterne, le banc, des arbres nus et noirs qui disparaissent dans la brume
  const lt = C.objet(lanterne, MX + 34, 1342, { solide: [-3, -3, 6, 3] }); void lt; C.lumiere(MX + 34, 1326, 70, 'lamp');
  C.objet(banc, MX - 46, 1352, { solide: [-12, -4, 24, 4] });
  for (const [x, y] of [[300, 1300], [590, 1290], [250, 1420], [640, 1440], [330, 1500], [560, 1520], [200, 1270], [690, 1330]]) C.objet(vieuxArbre(x + y), x, y, { solide: [-3, -3, 6, 3] });
  // la forêt enchantée : des sapins dans leurs guirlandes, des lanternes le long de l'allée, un portique de lumières
  for (let y = 980; y < 1220; y += 26) for (const s of [-1, 1]) {
    for (let n = 0; n < 4; n++) { const x = MX + s * (64 + n * 46 + r.int(20)), h = 34 + r.int(26); C.objet(sapin(h, r.chance(0.7), x * 7 + y), x, y + r.int(10), { solide: [-4, -3, 8, 3] }); }
  }
  for (let y = 1000; y < 1220; y += 56) for (const s of [-1, 1]) { C.objet(lanterne, MX + s * 46, y, {}); C.lumiere(MX + s * 46, y - 16, 46, 'lamp'); }
  // le portique de lumières qui ouvre la grande rue
  { const { c, P: Q } = mk(170, 46); for (const x of [4, 162]) { Q.rect(x, 6, 4, 40, '#2a2638'); Q.ellipse(x + 2, 6, 3, 3, '#f0c050'); } for (let x = 6; x < 164; x++) { const y = 12 - Math.round(Math.sin((x - 6) / 158 * Math.PI) * 10); Q.px(x, y, '#3a3446'); if (x % 4 === 0) Q.px(x, y + 1, ['#ff6a5a', '#ffd24a', '#7ad0ff', '#ff9ad8'][(x / 4) % 4]); } C.dessusImg(PX.outline(c, '#1d1626'), MX - 85, 924); for (let x = 6; x < 164; x += 4) C.scintille.push([MX - 85 + x + 1, 924 + 13 - Math.round(Math.sin((x - 6) / 158 * Math.PI) * 10)]); }
  // la grande rue : trois boutiques de chaque côté, des réverbères, des sapins décorés entre les boutiques
  for (const [k, y] of [[0, 640], [1, 760], [2, 880]]) for (const s of [-1, 1]) {
    const b = boutique(k * 11 + (s + 1) * 3 + 5), x = MX + s * 160;
    C.objet(b, x, y, { solide: [-36, -12, 72, 12] });
    for (const [vx, vy] of b.vitrines) C.lumiere(x - 36 + vx, y - 70 + vy, vy > 40 ? 30 : 20, 'win');
    C.objet(sapin(40, true, k * 31 + s + 9), MX + s * 250, y - 6, { solide: [-4, -3, 8, 3] });
    C.objet(sapin(32, true, k * 17 + s + 19), MX + s * 330, y + 10, { solide: [-4, -3, 8, 3] });
  }
  for (let y = 580; y < 960; y += 70) for (const s of [-1, 1]) C.objet(reverbere, MX + s * 88, y, { solide: [-2, -2, 4, 2], rayon: 66 });
  for (let y = 600; y < 960; y += 120) { C.lumiere(MX, y, 64, 'lamp'); for (let x = MX - 86; x <= MX + 86; x += 4) { const yy = y - 40 + Math.round(Math.sin((x - MX + 86) / 172 * Math.PI) * 8); C.scintille.push([x, yy]); } }
  // la place : deux grands sapins illuminés, des massifs enneigés, des réverbères en couronne
  for (const s of [-1, 1]) { C.objet(sapin(76, true, 700 + s), MX + s * 210, 470, { solide: [-6, -4, 12, 4] }); C.lumiere(MX + s * 210, 430, 70, 'xmas'); }
  for (const [x, y] of [[MX - 120, 400], [MX + 120, 400], [MX - 130, 520], [MX + 130, 520]]) { P.ellipse(x, y, 26, 10, '#5a4a52'); P.ellipse(x, y - 1, 24, 8, NEIGE[4]); for (let k = 0; k < 10; k++) P.px(x - 20 + r.int(40), y - 4 + r.int(7), ['#c8343a', '#f0c050', '#e8608a'][k % 3]); }
  for (let k = 0; k < 8; k++) { const a = Math.PI * (0.1 + k * 0.115); C.objet(reverbere, Math.round(MX + Math.cos(a) * 280), Math.round(450 + Math.sin(a) * 96) + (k < 4 ? 0 : 0), { rayon: 56 }); }

  // ------------------------------------------------------------ les limites
  C.solide(0, 0, 8, H); C.solide(W - 8, 0, 8, H);
  // avant la cinématique, on reste dans la clairière (la brume cache le reste) : finale.js retire ce mur
  C.murBrume = { x: 0, y: 1226, w: W, h: 8 }; C.solides.push(C.murBrume);
  C.solide(0, 1226, 180, H - 1226); C.solide(W - 180, 1226, 180, H - 1226); C.solide(0, H - 6, W, 6);

  C.onEntree = (J) => Finale.entree(J);
  C.apresLumiere = (g, J, sprLum) => Finale.apresLumiere(g, J, sprLum);
  C.finaliser(0.3);
  return C;
});
