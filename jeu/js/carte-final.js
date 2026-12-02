// =====================================================================
//  carte-final.js — le lieu de la fin (finale.js). Une allée qui monte vers le nord, cachée par la brume :
//   · en bas (y 1220-1560), la clairière : de la neige, une vieille lanterne, un banc ; Loane attend là.
//   · y 960-1220 : la forêt enchantée, des sapins enneigés pris dans des guirlandes, des lanternes sur des poteaux,
//     et, tout au bout, un portique de lumières. Au-delà, rien : la brume ne se lève jamais jusque-là.
//  Pendant la cinématique, Ismae et Loane remontent l'allée ; puis un éclair de magie, et le parc (parc.js)
//  remplace la carte. La brume (C.brume, C.front) est pilotée par finale.js.
// =====================================================================
'use strict';

Jeu.enregistrerCarte('final', () => {
  const W = 880, H = 1560, MX = 440, line = Objets.line;
  const C = new Carte('final', W, H, { ambiance: 'nuit', fond: '#0a0818', arrivees: { entree: { x: MX, y: 1524, dir: 'up' } } });
  C.neige = 0.4;
  const P = C.P, r = PX.rng(2412);
  const mk = (w, h) => { const c = PX.canvas(w, h); return { c, P: PX.painter(c) }; };
  const fini = (c, ax, ay, extra = {}) => Object.assign({ img: PX.outline(c, '#1d1626'), ax: ax + 1, ay: ay + 1 }, extra);
  const NEIGE = ['#b8c4dc', '#cdd7ea', '#dfe7f4', '#eef3fb', '#ffffff'];

  // ------------------------------------------------------------ le sol
  // la neige partout, de douces congères
  P.rect(0, 0, W, H, NEIGE[2]);
  for (let k = 0; k < 900; k++) { const x = r.int(W), y = r.int(H); P.ellipse(x, y, 6 + r.int(16), 2 + r.int(3), r.chance(0.5) ? NEIGE[1] : NEIGE[3]); }
  // l'allée : de la neige tassée dans la clairière et la forêt
  for (let y = 960; y < H; y++) { const larg = 34 + Math.round(Math.sin(y * 0.02) * 4) + (y > 1220 ? 18 : 0); P.hline(MX - larg, y, larg * 2, (y + Math.round(Math.sin(y * 0.3) * 2)) % 9 < 7 ? '#d4dcec' : '#c8d2e6'); }
  for (let k = 0; k < 120; k++) { const y = 980 + r.int(H - 1000), x = MX - 30 + r.int(60); P.px(x, y, '#b0bcd6'); P.px(x + 1, y, '#b0bcd6'); } // des traces de pas
  // la neige qui borde l'allée de la forêt (des bourrelets)
  for (let y = 960; y < 1220; y += 3) for (const s of [-1, 1]) { const x = MX + s * (38 + Math.round(Math.sin(y * 0.02) * 4)); P.ellipse(x, y, 4, 2, NEIGE[4]); }

  C.solide(0, 0, W, 940); // au-delà du portique : la brume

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
  // une lanterne sur un poteau de bois (la forêt)
  const lanterne = (() => { const { c, P: Q } = mk(10, 30); Q.rect(4, 8, 2, 22, '#5a3a24'); Q.hline(2, 8, 6, '#5a3a24'); Q.rect(1, 9, 8, 8, '#2a2638'); Q.rect(2, 10, 6, 6, '#ffcf72'); Q.vline(3, 10, 6, '#fff0c0'); Q.rect(3, 6, 4, 3, '#2a2638'); Q.hline(1, 8, 8, '#ffffff'); return fini(c, 5, 29, { light: { dx: 0, dy: -16 } }); })();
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
  // le portique de lumières, au bout de l'allée (c'est là que commence la magie)
  { const { c, P: Q } = mk(170, 46); for (const x of [4, 162]) { Q.rect(x, 6, 4, 40, '#2a2638'); Q.ellipse(x + 2, 6, 3, 3, '#f0c050'); } for (let x = 6; x < 164; x++) { const y = 12 - Math.round(Math.sin((x - 6) / 158 * Math.PI) * 10); Q.px(x, y, '#3a3446'); if (x % 4 === 0) Q.px(x, y + 1, ['#ff6a5a', '#ffd24a', '#7ad0ff', '#ff9ad8'][(x / 4) % 4]); } C.dessusImg(PX.outline(c, '#1d1626'), MX - 85, 924); for (let x = 6; x < 164; x += 4) C.scintille.push([MX - 85 + x + 1, 924 + 13 - Math.round(Math.sin((x - 6) / 158 * Math.PI) * 10)]); }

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