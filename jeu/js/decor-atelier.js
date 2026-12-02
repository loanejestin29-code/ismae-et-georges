// =====================================================================
//  decor-atelier.js — l'atelier de Geppetto (épreuve 6), dans l'univers de Pinocchio
//
//  · Le mur du fond (peint sur le sol de la carte) : plâtre et colombages, le mur des horloges à coucou,
//    la grande fenêtre sur les toits enneigés de Montaigu, les étagères de jouets, le panneau d'outils.
//  · Les objets posés au sol : l'établi et son tiroir à secret, le théâtre de marionnettes, le circuit du
//    petit train et son village miniature, la boîte à musique et sa danseuse, l'automate magicien, le poêle,
//    le bocal de Cléo, le fauteuil à bascule, le grand cheval à bascule, l'horloge comtoise…
//  · Les personnages dessinés à la main : Jiminy Cricket (petit sur la carte, grand dans les mini-jeux) et
//    Pinocchio (la marionnette sur l'étagère, puis le petit garçon de bois… et son nez qui s'allonge).
//  Comme decor-resto.js : chaque objet renvoie { img, ax, ay } ((ax, ay) = point posé au sol).
//  Lumière en haut à gauche, trois à six tons par matière.
// =====================================================================
'use strict';

const Atelier = (() => {
  const D = RestoDecor, line = Objets.line, OR = D.OR, NOYER = D.NOYER, INOX = D.INOX, CUIVRE = D.CUIVRE;
  function mk(w, h) { const c = PX.canvas(w, h); return { c, P: PX.painter(c) }; }
  const fini = (c, ax, ay, extra = {}) => Object.assign({ img: PX.outline(c, '#1d1626'), ax: ax + 1, ay: ay + 1 }, extra);
  // le bois de Geppetto : pin miel (clair) et noyer (foncé)
  const PIN = ['#4a2c18', '#6e4426', '#8e5c32', '#ae7842', '#c89458', '#e0b478'];
  const PLATRE = ['#8e7a62', '#a89478', '#c4b090', '#d6c4a2', '#e6d6b6'];
  const POUTRE = ['#2a1810', '#3e2416', '#55351f', '#6e4628', '#86583a'];
  const ROUGE = ['#5a1018', '#8a1e24', '#b8343a', '#d8585a'], BLEU = ['#1e2e5a', '#2c4a8a', '#3a6aa8', '#6a9ad0'], JAUNE = ['#8a5a10', '#c88a20', '#e8b830', '#f8e070'], VERT = ['#1e4a2c', '#2c6a3a', '#3a8a4a', '#6ab060'];

  // ------------------------------------------------------------ LE MUR DU FOND
  // plâtre chaud, colombages de bois sombre (poteaux, sablière, croix de Saint-André), lambris en bas
  function mur(P, W, FOND, seed) {
    const r = PX.rng(seed);
    P.rect(0, 0, W, FOND, PLATRE[3]); P.dither(0, 0, W, FOND, PLATRE[2], 3);
    for (let k = 0; k < W * FOND * 0.012; k++) P.px(r.int(W), r.int(FOND), r.pick([PLATRE[2], PLATRE[4], PLATRE[1]]));
    // le plafond, ses solives
    P.rect(0, 0, W, 10, POUTRE[1]); for (let x = 6; x < W; x += 40) { P.rect(x, 0, 12, 12, POUTRE[2]); P.hline(x, 0, 12, POUTRE[4]); P.vline(x + 11, 0, 12, POUTRE[0]); }
    P.rect(0, 10, W, 5, POUTRE[3]); P.hline(0, 10, W, POUTRE[4]); P.hline(0, 14, W, POUTRE[0]);
    // le lambris de pin, en bas
    const lb = FOND - 34;
    P.rect(0, lb, W, 34, PIN[3]);
    for (let x = 0; x < W; x += 9) { P.vline(x, lb, 34, PIN[1]); P.vline(x + 1, lb, 34, PIN[4]); if (r.chance(0.3)) P.ellipse(x + 4, lb + 8 + r.int(20), 1, 2, PIN[1]); }
    P.rect(0, lb - 4, W, 5, POUTRE[3]); P.hline(0, lb - 4, W, POUTRE[4]); P.hline(0, lb, W, POUTRE[0]);
    P.rect(0, FOND - 4, W, 4, POUTRE[1]); P.hline(0, FOND - 4, W, POUTRE[3]);
    P.dither(0, lb + 22, W, 12, '#2a1810', 4);
  }
  // un poteau de colombage, avec ses chevilles
  function poteau(P, x, y0, y1) {
    P.rect(x, y0, 8, y1 - y0, POUTRE[2]); P.vline(x, y0, y1 - y0, POUTRE[4]); P.vline(x + 7, y0, y1 - y0, POUTRE[0]);
    for (let y = y0 + 10; y < y1 - 6; y += 26) { P.px(x + 3, y, POUTRE[0]); P.px(x + 4, y, POUTRE[4]); }
  }
  // une croix de Saint-André entre deux poteaux
  function croix(P, x0, y0, x1, y1) {
    for (let k = 0; k < 3; k++) { line(P, x0, y0 + k, x1, y1 + k - 2, k === 1 ? POUTRE[2] : k ? POUTRE[0] : POUTRE[4]); line(P, x0, y1 + k - 2, x1, y0 + k, k === 1 ? POUTRE[2] : k ? POUTRE[0] : POUTRE[4]); }
  }

  // ---- les horloges à coucou (le balancier et les poids sont animés par la carte)
  // style : 'chalet' (toit à deux pans, feuilles sculptées), 'rond' (cadran rond), 'soleil' (rayons dorés),
  // 'hibou' (une chouette dont les yeux bougent) ; grand : la grande horloge du mini-jeu
  function coucou(P, x, y, style, grand, seed) {
    const r = PX.rng(seed), s = grand ? 2 : 1;
    if (style === 'soleil') {
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; line(P, x, y, Math.round(x + Math.cos(a) * (12 + (k % 2) * 3) * s), Math.round(y + Math.sin(a) * (12 + (k % 2) * 3) * s), k % 2 ? OR[2] : OR[4]); }
      P.ellipse(x, y, 8 * s, 8 * s, OR[3]); P.ellipse(x, y, 6 * s, 6 * s, '#f6ecd0'); aiguilles(P, x, y, 5 * s, r); return { x, y: y + 8 * s };
    }
    if (style === 'rond') {
      P.ellipse(x, y, 10 * s, 10 * s, NOYER[2]); P.ellipse(x, y, 9 * s, 9 * s, NOYER[4]); P.ellipse(x - 1, y - 1, 8 * s, 8 * s, NOYER[3]); P.ellipse(x, y, 7 * s, 7 * s, '#f4ecd8');
      for (let k = 0; k < 12; k++) P.px(Math.round(x + Math.cos(k / 6 * Math.PI) * 5 * s), Math.round(y + Math.sin(k / 6 * Math.PI) * 5 * s), '#3a2a24');
      aiguilles(P, x, y, 4 * s, r); return { x, y: y + 10 * s };
    }
    if (style === 'hibou') {
      P.ellipse(x, y, 9, 12, PIN[2]); P.ellipse(x - 1, y - 2, 7, 9, PIN[3]); P.px(x - 6, y - 12, PIN[2]); P.px(x + 6, y - 12, PIN[2]); P.px(x - 6, y - 11, PIN[3]); P.px(x + 6, y - 11, PIN[3]);
      for (const ex of [-4, 4]) { P.ellipse(x + ex, y - 4, 3, 3, '#f4ecd8'); P.ellipse(x + ex, y - 4, 1, 1, '#1d1626'); }
      P.px(x, y - 1, JAUNE[2]); P.ellipse(x, y + 5, 4, 4, '#f4ecd8'); aiguilles(P, x, y + 5, 3, r);
      for (let k = 0; k < 4; k++) P.px(x - 5 + k * 3, y + 11, PIN[1]); return { x, y: y + 12 };
    }
    // le chalet : toit à deux pans couvert de bardeaux, feuilles de chêne sculptées, petite porte du coucou, cadran
    const w = 22 * s, h = 18 * s, x0 = x - w / 2, y0 = y;
    P.rect(x0, y0, w, h, PIN[2]); P.rect(x0 + 1, y0, w - 2, h - 1, PIN[3]); P.vline(x0 + 1, y0, h - 1, PIN[4]);
    // le toit
    for (let k = 0; k < 7 * s; k++) { P.hline(x0 - 3 + k, y0 - 1 - k, w + 6 - k * 2, k % 2 ? NOYER[2] : NOYER[3]); }
    for (let k = 0; k < 7 * s; k += 2) for (let i = x0 - 2 + k; i < x0 + w + 2 - k; i += 3) P.px(i, y0 - 1 - k, NOYER[1]);
    P.px(x, y0 - 8 * s, OR[3]); P.vline(x, y0 - 10 * s, 2 * s, NOYER[2]);
    // la petite porte du coucou (fermée), le cadran, les feuilles sculptées
    P.rect(x - 3 * s, y0 - 5 * s, 6 * s, 5 * s, NOYER[1]); P.rect(x - 2 * s, y0 - 4 * s, 4 * s, 4 * s, NOYER[3]); P.px(x + s, y0 - 2 * s, OR[4]);
    P.ellipse(x, y0 + 9 * s, 6 * s, 6 * s, '#3a2a24'); P.ellipse(x, y0 + 9 * s, 5 * s, 5 * s, '#f4ecd8');
    for (let k = 0; k < 12; k++) P.px(Math.round(x + Math.cos(k / 6 * Math.PI) * 4 * s), Math.round(y0 + 9 * s + Math.sin(k / 6 * Math.PI) * 4 * s), '#3a2a24');
    aiguilles(P, x, y0 + 9 * s, 3 * s, r);
    for (const sx of [-1, 1]) { for (let k = 0; k < 4 * s; k++) P.px(x + sx * (w / 2 - 2) - sx * k, y0 + 2 + k * 2, VERT[k % 2 ? 1 : 2]); P.ellipse(x + sx * (w / 2 - 3), y0 + h - 4, 2 * s, 2 * s, VERT[1]); P.px(x + sx * (w / 2 - 3), y0 + h - 5, VERT[3]); }
    if (grand) { // un cerf sculpté sur le fronton, et des oiseaux sur les côtés
      P.rect(x - 4, y0 + h - 8, 8, 4, PIN[1]); line(P, x - 3, y0 + h - 8, x - 6, y0 + h - 13, PIN[1]); line(P, x + 3, y0 + h - 8, x + 6, y0 + h - 13, PIN[1]);
      for (const sx of [-1, 1]) { P.ellipse(x + sx * 15, y0 + 4, 3, 2, PIN[1]); P.px(x + sx * 17, y0 + 3, PIN[1]); }
    }
    P.hline(x0, y0 + h - 1, w, PIN[0]);
    return { x, y: y0 + h };
  }
  function aiguilles(P, x, y, l, r) { const a = r() * 6.28, b = r() * 6.28; line(P, x, y, Math.round(x + Math.cos(a) * l), Math.round(y + Math.sin(a) * l), '#1d1626'); line(P, x, y, Math.round(x + Math.cos(b) * l * 0.6), Math.round(y + Math.sin(b) * l * 0.6), '#1d1626'); }

  // ---- la grande fenêtre : volets ouverts, la nuit sur les toits enneigés de Montaigu, la lune
  function fenetre(P, x, y, w, h, seed) {
    const r = PX.rng(seed);
    for (const [vx, sens] of [[x - 18, -1], [x + w + 2, 1]]) { // les volets
      P.rect(vx, y - 2, 16, h + 4, VERT[1]); for (let k = 0; k < h; k += 4) P.hline(vx + 2, y + k, 12, k % 8 ? VERT[2] : VERT[0]); P.vline(vx + (sens < 0 ? 0 : 15), y - 2, h + 4, VERT[0]); P.vline(vx + (sens < 0 ? 15 : 0), y - 2, h + 4, VERT[3]);
      P.rect(vx + 6, y + h / 2 - 3, 4, 6, OR[2]);
    }
    P.rect(x - 3, y - 3, w + 6, h + 6, POUTRE[2]); P.hline(x - 3, y - 3, w + 6, POUTRE[4]);
    P.vgrad(x, y, w, h, '#0e1430', '#2a3a6a');
    for (let k = 0; k < 22; k++) { const sx = x + r.int(w), sy = y + r.int(h * 0.55); P.px(sx, sy, r.chance(0.3) ? '#ffffff' : '#c8d4ff'); }
    P.ellipse(x + w - 14, y + 12, 6, 6, '#fff4d0'); P.ellipse(x + w - 12, y + 10, 5, 5, '#1a2448'); // la lune
    // les toits enneigés de Montaigu, et leurs fenêtres allumées
    for (let k = 0, bx = x; bx < x + w; k++) {
      const bw = 14 + r.int(16), bh = 14 + r.int(16), by = y + h - bh;
      P.rect(bx, by, bw, bh, k % 2 ? '#2a2846' : '#24223e'); P.trap(bx - 2, bw + 4, bx + bw / 2, 1, by - 8, 8, '#3a3a5e'); P.trap(bx - 2, bw + 4, bx + bw / 2, 1, by - 8, 4, '#e8eeff');
      if (r.chance(0.7)) { P.rect(bx + 3, by + 4, 3, 4, '#f6c870'); P.px(bx + 4, by + 5, '#fff0b0'); }
      if (r.chance(0.5)) P.rect(bx + bw - 6, by + 4, 3, 4, '#f6c870');
      if (r.chance(0.5)) { P.rect(bx + bw - 5, by - 12, 3, 6, '#3a3a5e'); P.px(bx + bw - 5, by - 13, '#e8eeff'); }
      bx += bw + 1;
    }
    P.dither(x, y + h - 4, w, 4, '#e8eeff', 8);
    // les croisillons, le givre dans les coins
    P.vline(x + Math.round(w / 2), y, h, POUTRE[3]); P.hline(x, y + Math.round(h / 2), w, POUTRE[3]); P.vline(x + Math.round(w / 2) + 1, y, h, POUTRE[1]);
    for (const [cx, cy] of [[x, y], [x + w - 6, y], [x, y + h - 6], [x + w - 6, y + h - 6]]) P.dither(cx, cy, 6, 6, '#ffffff', 6);
    // le rebord : un petit sapin en pot et une bougie
    P.rect(x - 6, y + h + 2, w + 12, 4, PIN[4]); P.hline(x - 6, y + h + 2, w + 12, PIN[5]); P.rect(x - 4, y + h + 6, w + 8, 2, PIN[1]);
    P.rect(x + 6, y + h - 4, 7, 6, ROUGE[2]); for (let k = 0; k < 9; k++) P.hline(x + 9 - Math.floor(k / 2), y + h - 14 + k, Math.floor(k / 2) * 2 + 1, k % 3 ? VERT[2] : VERT[1]); P.px(x + 9, y + h - 15, JAUNE[3]);
    P.rect(x + w - 12, y + h - 6, 3, 8, '#f4ecd8'); P.px(x + w - 11, y + h - 7, '#ffd27a'); P.px(x + w - 11, y + h - 8, '#fff4b0');
    return { lune: [x + w - 14, y + 12], bougie: [x + w - 11, y + h - 8] };
  }

  // ---- les étagères de jouets en bois
  function jouet(P, type, x, y, r) {
    const c = r.pick([ROUGE, BLEU, JAUNE, VERT]);
    if (type === 'cheval') { P.rect(x, y - 7, 10, 4, PIN[3]); P.rect(x + 7, y - 11, 3, 5, PIN[3]); P.rect(x + 8, y - 12, 4, 2, PIN[3]); P.vline(x + 1, y - 3, 3, PIN[2]); P.vline(x + 8, y - 3, 3, PIN[2]); line(P, x - 1, y, x + 11, y, ROUGE[2]); P.px(x + 6, y - 10, ROUGE[2]); P.px(x + 11, y - 11, '#1d1626'); return 13; }
    if (type === 'soldat') { P.rect(x + 1, y - 13, 4, 4, '#1d1626'); P.rect(x + 1, y - 9, 4, 2, '#f0c8a0'); P.rect(x, y - 7, 6, 4, ROUGE[2]); P.hline(x, y - 6, 6, JAUNE[3]); P.rect(x + 1, y - 3, 4, 3, BLEU[1]); P.px(x + 2, y - 8, '#1d1626'); return 8; }
    if (type === 'bateau') { P.trap(x, 12, x + 2, 8, y - 4, 4, c[2]); P.vline(x + 6, y - 14, 10, PIN[1]); P.trap(x + 7, 1, x + 7, 6, y - 13, 8, '#f4ecd8'); P.px(x + 6, y - 15, ROUGE[2]); return 14; }
    if (type === 'toupie') { P.trap(x, 8, x + 3, 2, y - 6, 6, c[2]); P.hline(x, y - 6, 8, c[3]); P.vline(x + 3, y - 9, 3, PIN[1]); P.hline(x + 1, y - 4, 6, c[1]); return 10; }
    if (type === 'tambour') { P.rect(x, y - 7, 9, 7, ROUGE[2]); P.ellipse(x + 4, y - 7, 4, 1, '#f4ecd8'); for (let k = 0; k < 9; k += 3) line(P, x + k, y - 6, x + k + 2, y - 1, JAUNE[2]); return 11; }
    if (type === 'poupee') { P.ellipse(x + 3, y - 10, 2, 2, '#f0c8a0'); P.px(x + 2, y - 12, '#8a4a22'); P.px(x + 4, y - 12, '#8a4a22'); P.trap(x + 1, 4, x, 7, y - 8, 8, c[2]); P.hline(x, y - 1, 7, c[1]); return 9; }
    if (type === 'canard') { P.ellipse(x + 4, y - 4, 4, 3, JAUNE[2]); P.ellipse(x + 8, y - 8, 2, 2, JAUNE[2]); P.px(x + 10, y - 8, '#e8742a'); P.px(x + 8, y - 9, '#1d1626'); P.ellipse(x + 2, y - 1, 1, 1, '#1d1626'); P.ellipse(x + 7, y - 1, 1, 1, '#1d1626'); return 12; }
    if (type === 'maison') { P.rect(x, y - 7, 9, 7, c[3]); P.trap(x - 1, 11, x + 4, 1, y - 12, 5, ROUGE[1]); P.rect(x + 3, y - 4, 3, 4, PIN[1]); P.px(x + 1, y - 6, '#f6c870'); return 11; }
    if (type === 'livres') { for (let k = 0; k < 4; k++) { const cc = r.pick([ROUGE, BLEU, VERT, JAUNE]); P.rect(x + k * 3, y - 9 - (k % 2), 3, 9 + (k % 2), cc[1]); P.vline(x + k * 3, y - 9 - (k % 2), 9 + (k % 2), cc[3]); } return 13; }
    // une boîte peinte
    P.rect(x, y - 6, 8, 6, c[2]); P.hline(x, y - 6, 8, c[3]); P.vline(x + 7, y - 6, 6, c[1]); P.px(x + 4, y - 3, JAUNE[3]); return 10;
  }
  function etageres(P, x, y, w, rangs, seed, libre) {
    const r = PX.rng(seed);
    rangs.forEach((ry, i) => {
      const sy = y + ry;
      P.rect(x, sy, w, 3, PIN[3]); P.hline(x, sy, w, PIN[5]); P.hline(x, sy + 3, w, '#6a5640');
      for (const bx of [x + 4, x + w - 7]) { P.rect(bx, sy + 3, 3, 5, PIN[1]); line(P, bx + 1, sy + 7, bx + (bx < x + w / 2 ? 5 : -3), sy + 3, PIN[1]); }
      for (let bx = x + 4; bx < x + w - 12;) { if (libre && libre[0] === i && bx + 12 > libre[1] && bx < libre[2]) { bx = libre[2]; continue; } const t = r.pick(['cheval', 'soldat', 'bateau', 'toupie', 'tambour', 'poupee', 'canard', 'maison', 'livres', 'boite', 'soldat']); bx += jouet(P, t, bx, sy, r) + 2 + r.int(3); }
    });
  }
  // ---- le panneau des outils : scies, marteaux, ciseaux à bois, rabot, équerre, compas, tenailles
  function outils(P, x, y, w, h, seed) {
    const r = PX.rng(seed);
    P.rect(x, y, w, h, '#7a5a3a'); P.rect(x + 1, y + 1, w - 2, h - 2, '#8e6a44');
    for (let yy = y + 4; yy < y + h - 2; yy += 6) for (let xx = x + 4 + ((yy / 6) % 2) * 3; xx < x + w - 2; xx += 6) P.px(xx, yy, '#5a3e24');
    P.hline(x, y, w, '#a8845a'); P.vline(x + w - 1, y, h, '#5a3e24');
    const fer = INOX[4], fer2 = INOX[2], manche = PIN[3];
    // la scie égoïne, la scie à chantourner, deux marteaux, un maillet, quatre ciseaux à bois, un rabot, une équerre, un compas
    let cx = x + 6;
    P.trap(cx, 4, cx, 12, y + 6, 26, fer); for (let k = 0; k < 26; k += 2) P.px(cx + 12, y + 6 + k, fer2); P.rect(cx - 1, y + 2, 6, 6, manche); P.px(cx + 1, y + 4, PIN[1]); cx += 20;
    P.rect(cx, y + 5, 14, 2, fer2); P.vline(cx, y + 5, 16, fer2); P.vline(cx + 13, y + 5, 16, fer2); P.vline(cx + 7, y + 7, 14, '#e6e9f0'); P.rect(cx + 5, y + 21, 4, 5, manche); cx += 20;
    for (let k = 0; k < 2; k++) { P.rect(cx + k * 9, y + 6, 7, 3, fer); P.hline(cx + k * 9, y + 6, 7, INOX[6]); P.rect(cx + k * 9 + 2, y + 9, 2, 14, manche); P.vline(cx + k * 9 + 2, y + 9, 14, PIN[5]); } cx += 20;
    P.rect(cx, y + 5, 9, 6, PIN[2]); P.hline(cx, y + 5, 9, PIN[4]); P.rect(cx + 3, y + 11, 3, 13, manche); cx += 14;
    for (let k = 0; k < 4; k++) { P.rect(cx + k * 5, y + 6, 3, 8, manche); P.vline(cx + k * 5, y + 6, 8, PIN[5]); P.rect(cx + k * 5 + 1, y + 14, 1, 6 + k, fer); } cx += 24;
    if (cx + 18 < x + w) { P.rect(cx, y + 10, 16, 6, PIN[3]); P.hline(cx, y + 10, 16, PIN[5]); P.rect(cx + 4, y + 7, 6, 4, PIN[2]); P.rect(cx + 10, y + 16, 4, 1, fer); cx += 20; }
    if (cx + 14 < x + w) { P.rect(cx, y + 4, 2, 20, fer); P.rect(cx, y + 22, 12, 2, fer); P.vline(cx, y + 4, 20, INOX[6]); cx += 16; }
    if (cx + 10 < x + w) { line(P, cx + 4, y + 5, cx, y + 22, fer2); line(P, cx + 4, y + 5, cx + 8, y + 22, fer2); P.ellipse(cx + 4, y + 5, 2, 2, OR[3]); }
    // une pelote de ficelle et des pinceaux, accrochés en bas
    P.ellipse(x + 10, y + h - 8, 4, 4, '#d8c8a0'); for (let k = -3; k < 4; k += 2) P.px(x + 10 + k, y + h - 8, '#b8a880'); line(P, x + 14, y + h - 8, x + 20, y + h - 3, '#d8c8a0');
    void r;
  }

  // ------------------------------------------------------------ LES OBJETS POSÉS AU SOL
  // l'établi de Geppetto : plateau épais, étau, outils, copeaux, une marionnette à moitié sculptée ; le tiroir à secret
  function etabli() {
    const W = 128, H = 56, { c, P } = mk(W, H), r = PX.rng(14), top = 10, prof = 16, fy = top + prof;
    for (const x of [4, 60, W - 12]) { P.rect(x, fy, 8, H - fy - 2, PIN[2]); P.vline(x, fy, H - fy - 2, PIN[4]); P.vline(x + 7, fy, H - fy - 2, PIN[1]); }
    P.rect(4, H - 14, W - 8, 4, PIN[2]); P.hline(4, H - 14, W - 8, PIN[4]);
    for (let k = 0; k < 4; k++) { P.rect(16 + k * 9, H - 22 - (k % 2) * 2, 8, 8 + (k % 2) * 2, k % 2 ? PIN[3] : PIN[4]); P.hline(16 + k * 9, H - 22 - (k % 2) * 2, 8, PIN[5]); }
    P.rect(76, H - 22, 34, 8, ROUGE[1]); P.hline(76, H - 22, 34, ROUGE[2]); P.rect(88, H - 24, 10, 2, INOX[3]); // la caisse à outils rouge
    // le plateau, épais, en lames de hêtre
    P.rect(0, top, W, prof, PIN[4]); for (let y = top + 3; y < fy; y += 4) P.hline(0, y, W, PIN[3]); P.hline(0, top, W, PIN[5]);
    P.rect(0, fy, W, 6, PIN[3]); P.hline(0, fy, W, PIN[5]); P.hline(0, fy + 5, W, PIN[1]); for (let x = 6; x < W; x += 14) P.px(x, fy + 2, PIN[1]);
    for (let x = 20; x < W - 10; x += 16) P.rect(x, top + 2, 2, 2, PIN[1]);
    // le tiroir à secret, au milieu : marqueterie en étoile, petite serrure de laiton
    P.rect(36, fy + 6, 52, 14, NOYER[3]); P.rect(37, fy + 7, 50, 12, NOYER[2]); P.hline(36, fy + 6, 52, NOYER[5]);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; line(P, 62, fy + 13, Math.round(62 + Math.cos(a) * 9), Math.round(fy + 13 + Math.sin(a) * 5), k % 2 ? PIN[5] : PIN[3]); }
    P.ellipse(62, fy + 13, 2, 2, OR[3]); P.px(62, fy + 13, '#1d1626');
    // l'étau, à gauche
    P.rect(2, top - 6, 10, 10, INOX[2]); P.rect(3, top - 5, 8, 4, INOX[4]); P.rect(-0 + 0, top - 2, 2, 8, INOX[3]); line(P, 12, top - 1, 20, top - 4, INOX[4]); P.ellipse(20, top - 4, 2, 1, PIN[2]);
    // la marionnette en cours : une tête ronde, un nez, un corps pas encore peint
    P.ellipse(44, top + 2, 5, 5, PIN[5]); P.ellipse(43, top + 1, 3, 3, '#f0d0a8'); P.rect(48, top + 2, 4, 2, PIN[5]); P.rect(40, top + 6, 9, 5, PIN[4]); P.rect(51, top + 7, 10, 3, PIN[4]); P.px(42, top + 1, '#1d1626');
    // le maillet, les gouges, un pot de colle, une bougie
    P.rect(70, top + 2, 10, 5, PIN[2]); P.hline(70, top + 2, 10, PIN[4]); P.rect(80, top + 4, 12, 2, PIN[3]);
    for (let k = 0; k < 3; k++) { P.rect(96 + k * 4, top + 3 + k, 2, 7, PIN[2]); P.rect(96 + k * 4, top + 10 + k, 2, 3, INOX[5]); }
    P.rect(110, top + 1, 7, 7, '#e8e0c8'); P.ellipse(113, top + 1, 3, 1, '#c8b890'); P.rect(116, top - 6, 3, 7, '#f4ecd8'); P.px(117, top - 7, '#ffd27a'); P.px(117, top - 8, '#fff4b0');
    // les copeaux qui frisent
    for (let k = 0; k < 14; k++) { const x = 20 + r.int(W - 30), y = top + 3 + r.int(prof - 4); D.anneau(P, x, y, 2, 1, PIN[5]); P.px(x, y, PIN[4]); }
    return fini(c, W / 2, H - 1, { tiroir: [62 + 1, fy + 14], bougie: [117 + 1, top - 7] });
  }
  // le théâtre de marionnettes : fronton sculpté, rideaux de velours rouge, décor peint, rampe de lumières
  function theatre() {
    const W = 96, H = 104, { c, P } = mk(W, H), r = PX.rng(22);
    // le socle, la scène
    P.rect(4, H - 30, W - 8, 28, PIN[2]); for (let k = 0; k < 3; k++) D.panneau(P, 8 + k * 28, H - 26, 24, 20, PIN);
    P.rect(2, H - 34, W - 4, 5, PIN[4]); P.hline(2, H - 34, W - 4, PIN[5]);
    // l'ouverture et le décor peint : un château, des collines, un ciel du soir
    const ox = 14, oy = 26, ow = W - 28, oh = H - 62;
    P.vgrad(ox, oy, ow, oh, '#3a4a8a', '#e88a6a');
    P.ellipse(ox + 14, oy + oh, 22, 10, VERT[2]); P.ellipse(ox + ow - 10, oy + oh, 26, 12, VERT[1]);
    P.rect(ox + ow / 2 - 8, oy + oh - 22, 16, 22, '#d8c8a8'); for (const dx of [-10, 10]) { P.rect(ox + ow / 2 + dx - 3, oy + oh - 28, 6, 28, '#c8b898'); P.trap(ox + ow / 2 + dx - 4, 8, ox + ow / 2 + dx, 1, oy + oh - 34, 6, ROUGE[2]); }
    P.rect(ox + ow / 2 - 3, oy + oh - 8, 6, 8, PIN[1]); P.px(ox + 6, oy + 6, '#fff4c0'); P.px(ox + ow - 12, oy + 4, '#fff4c0');
    // les rideaux, retenus par des embrasses dorées
    for (const sens of [-1, 1]) {
      const x0 = sens < 0 ? ox : ox + ow - 14;
      for (let k = 0; k < 14; k++) { const xx = x0 + k, hh = oh - (sens < 0 ? k : 13 - k) * 2; P.vline(xx, oy, hh, k % 3 === 0 ? ROUGE[0] : k % 3 === 1 ? ROUGE[2] : ROUGE[1]); }
      P.rect(sens < 0 ? ox + 4 : ox + ow - 10, oy + oh - 26, 6, 2, OR[3]);
    }
    P.rect(ox, oy, ow, 6, ROUGE[1]); for (let x = ox; x < ox + ow; x += 4) { P.px(x + 1, oy + 6, ROUGE[1]); P.px(x + 2, oy + 7, OR[3]); }
    // le cadre et le fronton sculpté, avec son masque doré
    P.rect(4, 14, 10, H - 46, NOYER[3]); P.rect(W - 14, 14, 10, H - 46, NOYER[3]); P.vline(4, 14, H - 46, NOYER[5]); P.vline(W - 5, 14, H - 46, NOYER[1]);
    P.rect(4, 14, W - 8, 12, NOYER[3]); P.hline(4, 14, W - 8, NOYER[5]);
    P.trap(14, W - 28, 4, W - 8, 2, 12, NOYER[2]); P.ellipse(W / 2, 6, 14, 8, NOYER[3]); P.ellipse(W / 2, 5, 12, 6, NOYER[4]);
    P.ellipse(W / 2, 8, 6, 5, OR[3]); P.px(W / 2 - 2, 7, '#1d1626'); P.px(W / 2 + 2, 7, '#1d1626'); P.hline(W / 2 - 2, 10, 5, OR[1]);
    A_texte(P, 'TEATRO', W / 2 - Math.round(Arendelle.largeurTexte('TEATRO') / 2), 17, OR[4]);
    // la rampe : de petites lumières devant la scène
    const lumieres = [];
    for (let x = 18; x < W - 16; x += 12) { P.rect(x, H - 36, 4, 2, OR[2]); P.px(x + 1, H - 37, '#fff4c0'); lumieres.push([x + 2, H - 38, 14, 'lamp']); }
    void r;
    return fini(c, W / 2, H - 1, { lumieres, scene: [W / 2, oy + oh - 2] });
  }
  const A_texte = (P, t, x, y, col) => Arendelle.texte(P, t, x, y, col);
  // le circuit du petit train, posé par terre (dessiné sur le sol de la carte) : un ovale de rails en bois, cassé par endroits
  function circuit(P, cx, cy, rx, ry, seed) {
    const r = PX.rng(seed);
    // le plateau du village : un ovale de feutre vert sur un cadre de bois, un chemin de sable, une petite mare
    P.ellipse(cx + 2, cy + 4, rx + 12, ry + 9, '#2a160c');
    P.ellipse(cx, cy, rx + 10, ry + 7, PIN[2]); P.ellipse(cx, cy - 1, rx + 9, ry + 6, PIN[4]); P.ellipse(cx, cy, rx + 7, ry + 5, PIN[1]);
    P.ellipse(cx, cy, rx + 6, ry + 4, VERT[1]); P.ellipse(cx - 2, cy - 1, rx + 2, ry + 1, VERT[2]);
    for (let k = 0; k < 260; k++) { const a = r() * 6.28, d = Math.sqrt(r()); P.px(Math.round(cx + Math.cos(a) * d * (rx + 4)), Math.round(cy + Math.sin(a) * d * (ry + 3)), r.pick([VERT[3], VERT[1], '#4a9a50', VERT[2]])); }
    for (let x = cx - rx + 18; x < cx + rx - 18; x++) { const y = Math.round(cy + 6 + Math.sin((x - cx) / 14) * 4); P.rect(x, y, 1, 3, '#d8c08a'); P.px(x, y, '#ecd8a8'); }
    P.ellipse(cx + 36, cy - 10, 9, 4, '#2a5a8a'); P.ellipse(cx + 35, cy - 11, 7, 3, '#3a7ab0'); P.hline(cx + 31, cy - 12, 5, '#9ad0f0');
    // les rails : bois clair, deux rainures ; trois tronçons manquent (on les remet dans le mini-jeu)
    const N = 420, trous = [[0.12, 0.17], [0.44, 0.5], [0.73, 0.78]];
    const coupe = [PIN[1], PIN[3], '#5a3a20', PIN[5], '#5a3a20', PIN[3], PIN[1]];
    for (let k = 0; k < N; k++) {
      const u = k / N; if (trous.some(([a, b]) => u > a && u < b)) continue;
      const a = u * Math.PI * 2, nx = ry * Math.cos(a), ny = rx * Math.sin(a), nn = Math.hypot(nx, ny);
      coupe.forEach((col, d) => { const o = d - 3; P.px(Math.round(cx + Math.cos(a) * rx + nx / nn * o), Math.round(cy + Math.sin(a) * ry + ny / nn * o * 0.7), col); });
    }
    // les extrémités des rails cassés, et les tronçons éparpillés
    for (const [a, b] of trous) for (const u of [a, b]) { const t = u * Math.PI * 2; P.rect(Math.round(cx + Math.cos(t) * rx) - 1, Math.round(cy + Math.sin(t) * ry) - 2, 3, 4, PIN[0]); }
    for (const [x, y, l] of [[cx + rx + 14, cy - 8, 12], [cx - rx - 14, cy + 12, 11], [cx + 10, cy + ry + 14, 12]]) {
      P.rect(x, y + 1, l, 5, '#2a160c'); P.rect(x, y, l, 5, PIN[3]); P.hline(x, y, l, PIN[5]); P.hline(x + 1, y + 1, l - 2, '#5a3a20'); P.hline(x + 1, y + 3, l - 2, '#5a3a20'); P.vline(x + l - 1, y, 5, PIN[1]);
    }
  }
  // une petite maison du village miniature
  function maisonMini(seed) {
    const r = PX.rng(seed), { c, P } = mk(18, 20), m = r.pick([['#e8d8b8', '#c8b898'], ['#f0c8b8', '#d0a898'], ['#c8d8e8', '#a8b8c8'], ['#f0e0a0', '#d0c080']]), toit = r.pick([ROUGE, BLEU, ['#3a2a24', '#5a3a2a', '#7a4a32']]);
    P.rect(2, 9, 14, 10, m[0]); P.rect(11, 9, 5, 10, m[1]); P.trap(8, 2, 0, 18, 1, 8, toit[1]); P.trap(8, 1, 1, 8, 1, 8, toit[2]); P.hline(0, 8, 18, toit[0]); P.rect(12, 1, 2, 4, '#7a3a2a'); P.px(12, 1, '#a85a3a');
    P.rect(4, 11, 3, 3, '#f6c870'); P.rect(12, 11, 3, 3, '#e8b860'); P.rect(7, 14, 3, 5, PIN[1]); P.px(5, 1, '#e8eeff'); P.hline(2, 1, 4, '#ffffff');
    return fini(c, 9, 19, { fenetre: [6, 13] });
  }
  // la locomotive et ses wagons (posés sur le circuit)
  function train() {
    const { c, P } = mk(46, 16);
    P.rect(1, 6, 14, 7, ROUGE[2]); P.rect(9, 1, 6, 6, ROUGE[1]); P.hline(9, 1, 6, ROUGE[3]); P.rect(3, 3, 3, 4, '#1d1626'); P.rect(1, 5, 3, 1, '#3a3a46'); P.rect(10, 3, 3, 2, '#f6c870');
    P.rect(18, 6, 12, 7, BLEU[2]); P.hline(18, 6, 12, BLEU[3]); P.rect(32, 6, 12, 7, JAUNE[2]); P.hline(32, 6, 12, JAUNE[3]);
    P.rect(15, 10, 3, 1, '#1d1626'); P.rect(30, 10, 2, 1, '#1d1626');
    for (const x of [3, 11, 20, 27, 34, 41]) { P.ellipse(x, 14, 2, 2, '#2a2430'); P.px(x, 14, INOX[4]); }
    return fini(c, 23, 15);
  }
  // la boîte à musique : coffret de noyer marqueté d'or, couvercle ouvert (miroir), danseuse, clé de remontage
  function boiteMusique() {
    const W = 58, H = 58, { c, P } = mk(W, H);
    // la petite commode qui la porte
    P.rect(4, 34, 50, 22, NOYER[3]); D.panneau(P, 8, 37, 20, 16, NOYER); D.panneau(P, 30, 37, 20, 16, NOYER); P.px(18, 45, OR[4]); P.px(40, 45, OR[4]); P.rect(2, 32, 54, 3, NOYER[4]); P.hline(2, 32, 54, NOYER[5]);
    // le coffret
    P.rect(8, 20, 42, 12, NOYER[2]); P.rect(8, 20, 42, 3, NOYER[4]); P.hline(8, 20, 42, NOYER[5]);
    for (let x = 12; x < 48; x += 6) { P.px(x, 26, OR[4]); P.px(x + 3, 28, OR[2]); }
    P.rect(10, 31, 38, 1, OR[2]);
    // le couvercle ouvert, avec son miroir
    P.trap(10, 38, 8, 42, 2, 18, NOYER[3]); P.trap(13, 32, 12, 34, 4, 14, '#5a6a8a'); P.dither(13, 4, 34, 14, '#8a9ab8', 4); line(P, 16, 16, 24, 5, '#c8d4e8');
    for (let x = 12; x < 46; x += 4) P.px(x, 3, OR[3]);
    // la clé de remontage, sur le côté
    P.rect(50, 24, 4, 2, OR[2]); P.ellipse(55, 25, 2, 3, OR[3]); P.px(55, 25, OR[1]);
    return fini(c, W / 2, H - 1, { danseuse: [29 + 1, 20 + 1] });
  }
  // la danseuse de la boîte (dessinée à part : elle tourne)
  function danseuse(phase) {
    const { c, P } = mk(9, 15), f = phase % 4;
    P.ellipse(4, 1, 1, 1, '#f0c8a0'); P.px(4, 0, '#5a3a24');
    P.rect(3, 3, 3, 3, '#f6c8d6'); P.trap(1, 7, 0, 9, 6, 2, '#ffe0ea'); P.hline(0, 7, 9, '#f6c8d6');
    if (f === 0 || f === 2) { P.px(1, 2, '#f0c8a0'); P.px(7, 2, '#f0c8a0'); P.px(0, 1, '#f0c8a0'); P.px(8, 1, '#f0c8a0'); }
    else { P.px(4, -0 + 0, '#f0c8a0'); P.px(3, 2, '#f0c8a0'); P.px(5, 2, '#f0c8a0'); }
    P.vline(4, 8, 5, '#f0c8a0'); if (f === 1 || f === 3) P.px(f === 1 ? 2 : 6, 10, '#f0c8a0');
    P.ellipse(4, 14, 3, 1, OR[3]);
    return c;
  }
  // l'automate magicien : un monsieur de bois au chapeau haut-de-forme, cape rouge, derrière sa table et ses trois chapeaux
  function magicien() {
    const W = 64, H = 70, { c, P } = mk(W, H);
    // la table ronde, son tapis vert, ses trois gobelets-chapeaux
    P.ellipse(32, 48, 28, 8, NOYER[2]); P.rect(30, 50, 4, 16, NOYER[2]); P.ellipse(32, 66, 10, 3, NOYER[1]);
    P.ellipse(32, 46, 27, 7, '#1e5a3a'); P.ellipse(30, 45, 22, 5, '#2c7a4a');
    for (const x of [16, 32, 48]) { P.rect(x - 5, 37, 10, 8, '#1d1626'); P.ellipse(x, 45, 7, 2, '#2a2632'); P.ellipse(x, 37, 5, 1, '#3a3446'); P.hline(x - 5, 42, 10, ROUGE[2]); }
    // le magicien, à moitié caché par la table
    P.trap(14, 36, 10, 44, 18, 20, ROUGE[1]); P.trap(16, 32, 14, 36, 18, 18, ROUGE[2]);
    P.rect(26, 18, 12, 18, '#1d1626'); P.rect(30, 18, 4, 12, '#f4ecd8'); P.px(31, 20, ROUGE[2]); P.px(32, 20, ROUGE[2]);
    P.ellipse(32, 12, 6, 6, PIN[4]); P.ellipse(31, 11, 4, 4, '#e8c8a0'); P.px(29, 11, '#1d1626'); P.px(34, 11, '#1d1626'); P.hline(29, 14, 7, '#3a2a24'); P.px(28, 15, '#3a2a24'); P.px(36, 15, '#3a2a24');
    P.rect(26, 1, 12, 6, '#1d1626'); P.rect(23, 6, 18, 2, '#1d1626'); P.hline(27, 5, 10, ROUGE[2]); P.px(27, 1, '#4a4458');
    for (const [hx, hy] of [[18, 32], [46, 30]]) { P.ellipse(hx, hy, 3, 2, '#f4f2ec'); }
    line(P, 46, 30, 52, 22, '#1d1626'); P.px(52, 21, '#ffffff'); // la baguette
    // la grosse clé dans son dos
    P.rect(40, 20, 6, 2, OR[2]); P.ellipse(48, 21, 3, 4, OR[3]); P.px(48, 21, OR[1]);
    // les joints de bois des articulations
    P.px(22, 30, PIN[1]); P.px(42, 28, PIN[1]);
    return fini(c, W / 2, H - 1);
  }
  // le poêle en fonte : porte rougeoyante (le feu est animé), bouilloire, tuyau qui monte au plafond
  function poele() {
    const W = 34, H = 120, { c, P } = mk(W, H);
    P.rect(14, 0, 6, 70, '#2a2632'); P.vline(14, 0, 70, '#4a4458'); for (let y = 10; y < 70; y += 18) P.hline(13, y, 8, '#4a4458');
    P.rect(4, 70, 26, 44, '#24222c'); P.vline(4, 70, 44, '#4a4858'); P.rect(2, 68, 30, 4, '#3a3846'); P.hline(2, 68, 30, '#5a5868');
    P.rect(8, 82, 18, 14, '#120a0c'); P.rect(9, 83, 16, 12, '#5a1e0a'); for (let x = 10; x < 24; x += 3) P.vline(x, 84, 10, '#1d1626');
    P.rect(4, 112, 4, 8, '#1d1626'); P.rect(26, 112, 4, 8, '#1d1626'); P.rect(3, 104, 28, 3, '#3a3846');
    P.ellipse(17, 66, 7, 3, INOX[2]); P.rect(11, 60, 12, 6, INOX[3]); P.ellipse(17, 60, 6, 2, INOX[4]); P.rect(16, 57, 3, 2, '#1d1626'); line(P, 23, 62, 28, 58, INOX[3]);
    return fini(c, W / 2, H - 1, { feu: [17 + 1, 89 + 1], vapeur: [28 + 1, 56 + 1] });
  }
  // le bocal de Cléo, sur son guéridon (le poisson nage : animé par la carte)
  function bocal() {
    const { c, P } = mk(28, 46);
    P.rect(12, 22, 4, 20, NOYER[3]); P.ellipse(14, 43, 9, 2, NOYER[2]); P.ellipse(14, 22, 11, 3, NOYER[4]);
    P.ellipse(14, 12, 11, 10, '#9ac8e0'); P.ellipse(14, 13, 10, 8, '#6aa8d0'); P.ellipse(14, 5, 8, 2, '#cfe8f4'); P.ellipse(14, 19, 9, 2, '#e8d8a0');
    P.px(8, 8, '#ffffff'); P.px(7, 10, '#ffffff'); for (let k = 0; k < 4; k++) P.px(18 - k * 3, 18, k % 2 ? VERT[3] : '#c8a878');
    return fini(c, 14, 45, { eau: [14 + 1, 13 + 1] });
  }
  // le fauteuil à bascule et son plaid tricoté
  function fauteuil() {
    const { c, P } = mk(30, 36);
    line(P, 1, 34, 28, 30, PIN[1]); line(P, 1, 35, 28, 31, PIN[3]);
    for (const x of [6, 22]) P.rect(x, 22, 2, 11, PIN[2]);
    P.rect(4, 20, 22, 4, PIN[3]); P.hline(4, 20, 22, PIN[5]);
    for (let k = 0; k < 5; k++) P.rect(6 + k * 4, 2, 2, 18, k % 2 ? PIN[3] : PIN[4]); P.rect(4, 0, 22, 3, PIN[2]); P.hline(4, 0, 22, PIN[5]);
    P.rect(8, 6, 16, 18, '#c8343a'); for (let y = 6; y < 24; y += 3) for (let x = 8 + (y % 2); x < 24; x += 3) P.px(x, y, '#e8b830'); P.vline(8, 6, 18, '#a82a30'); P.hline(8, 23, 16, '#f4ecd8');
    return fini(c, 15, 35);
  }
  // le grand cheval à bascule (pommelé, crinière de laine)
  function chevalBascule() {
    const { c, P } = mk(46, 36);
    line(P, 1, 30, 22, 34, PIN[1]); line(P, 22, 34, 44, 30, PIN[1]); line(P, 1, 31, 22, 35, PIN[3]); line(P, 22, 35, 44, 31, PIN[3]);
    for (const x of [10, 14, 30, 34]) P.rect(x, 20, 2, 12, '#f4ecd8');
    P.ellipse(22, 16, 14, 6, '#f4ecd8'); P.ellipse(21, 15, 12, 4, '#ffffff'); for (let k = 0; k < 8; k++) P.ellipse(12 + k * 3, 14 + (k % 2) * 3, 1, 1, '#b8b4ac');
    P.rect(32, 4, 6, 12, '#f4ecd8'); P.rect(34, 2, 9, 6, '#f4ecd8'); P.px(40, 4, '#1d1626'); P.px(42, 6, '#c8a090');
    for (let k = 0; k < 9; k++) P.px(31 - (k % 2), 3 + k, k % 2 ? '#8a5a2a' : '#a8743a');
    line(P, 8, 14, 1, 22, '#8a5a2a'); line(P, 9, 15, 2, 23, '#a8743a');
    P.rect(18, 10, 8, 4, ROUGE[2]); P.hline(18, 10, 8, ROUGE[3]); line(P, 38, 6, 30, 12, ROUGE[1]);
    return fini(c, 22, 35);
  }
  // l'horloge comtoise (le balancier est animé)
  function comtoise() {
    const { c, P } = mk(22, 74);
    P.rect(3, 22, 16, 50, NOYER[3]); P.vline(3, 22, 50, NOYER[5]); P.vline(18, 22, 50, NOYER[1]);
    P.rect(6, 28, 10, 36, '#1d1626'); P.rect(7, 29, 8, 34, '#2a1e1a');
    P.rect(1, 2, 20, 22, NOYER[3]); P.ellipse(11, 2, 10, 4, NOYER[4]); P.ellipse(11, 12, 7, 7, OR[2]); P.ellipse(11, 12, 6, 6, '#f4ecd8');
    for (let k = 0; k < 12; k++) P.px(Math.round(11 + Math.cos(k / 6 * Math.PI) * 4), Math.round(12 + Math.sin(k / 6 * Math.PI) * 4), '#3a2a24');
    line(P, 11, 12, 11, 8, '#1d1626'); line(P, 11, 12, 14, 13, '#1d1626');
    P.rect(1, 70, 20, 4, NOYER[1]);
    return fini(c, 11, 73, { balancier: [11 + 1, 30 + 1] });
  }
  // des rouleaux de tissu dans un panier, des pots de peinture et leurs pinceaux, une pile de planches, une caisse
  function tissus() {
    const { c, P } = mk(26, 34);
    const cols = [['#c8343a', '#e8585a'], ['#3a6aa8', '#6a9ad0'], ['#e8b830', '#f8e070'], ['#2c7a44', '#5aa05a'], ['#8a4a8a', '#b87ab8']];
    cols.forEach(([a, b], k) => { const x = 3 + k * 4, h = 18 + (k % 3) * 4; P.rect(x, 26 - h, 4, h, a); P.vline(x, 26 - h, h, b); P.ellipse(x + 2, 26 - h, 2, 1, b); });
    P.trap(0, 26, 2, 22, 22, 11, '#b8875a'); for (let y = 23; y < 33; y += 2) P.hline(1, y, 24, '#8a5e3a'); P.hline(0, 22, 26, '#d8a876');
    return fini(c, 13, 33);
  }
  function peintures() {
    const { c, P } = mk(30, 18);
    [[ROUGE, 3], [BLEU, 11], [JAUNE, 19]].forEach(([C, x]) => { P.rect(x, 6, 8, 10, '#c8ccd8'); P.ellipse(x + 4, 6, 4, 1, C[2]); P.hline(x, 9, 8, C[2]); P.rect(x, 10, 8, 3, C[1]); P.vline(x, 6, 10, '#e6e9f0'); });
    line(P, 6, 6, 9, -0 + 0, PIN[3]); P.px(9, 0, ROUGE[2]); line(P, 15, 6, 18, 1, PIN[3]); P.px(18, 1, BLEU[2]);
    P.ellipse(26, 15, 4, 2, '#c8343a'); P.px(25, 14, '#e8585a');
    return fini(c, 15, 17);
  }
  function planches() {
    const { c, P } = mk(30, 52);
    for (let k = 0; k < 4; k++) { const x = 4 + k * 5; line(P, x, 51, x + 10, 0, PIN[1 + (k % 3)]); line(P, x + 1, 51, x + 11, 0, PIN[3 + (k % 2)]); line(P, x + 2, 51, x + 12, 0, PIN[2]); }
    return fini(c, 14, 51);
  }
  function caisse(seed) {
    const r = PX.rng(seed), { c, P } = mk(24, 22);
    P.rect(1, 6, 22, 15, PIN[3]); for (let y = 6; y < 21; y += 5) { P.hline(1, y, 22, PIN[5]); P.hline(1, y + 4, 22, PIN[1]); }
    P.vline(1, 6, 15, PIN[4]); P.vline(22, 6, 15, PIN[1]); line(P, 2, 7, 21, 19, PIN[2]);
    P.rect(1, 2, 22, 4, PIN[4]); P.hline(1, 2, 22, PIN[5]);
    for (let k = 0; k < 4; k++) jouet(P, r.pick(['soldat', 'toupie', 'canard', 'boite']), 2 + k * 6, 4, r);
    return fini(c, 12, 21);
  }
  // le petit lit de Figaro : un panier et son coussin
  function litFigaro() {
    const { c, P } = mk(22, 12);
    P.ellipse(11, 7, 10, 4, '#b8875a'); for (let x = 2; x < 20; x += 2) P.vline(x, 5, 6, '#8a5e3a'); P.ellipse(11, 6, 8, 3, '#e8b8c8'); P.ellipse(10, 5, 5, 1, '#f8d8e0');
    return fini(c, 11, 11);
  }
  // une marionnette suspendue au plafond (clown, danseuse, soldat), avec ses fils
  // une marionnette suspendue, gaie et bien finie : une croix de bois et ses fils, une tête ronde aux joues roses,
  // de petits yeux souriants, des cheveux ou un chapeau, un costume à deux tons et des mains rondes
  function marionnette(type, phase) {
    const { c, P } = mk(18, 48), f = phase % 2, fil = '#e8e4dc', PEAU = ['#d8946c', '#f0b890', '#fcd8b8'];
    // la croix du marionnettiste et les fils (tête, mains, pieds)
    P.rect(2, 0, 14, 2, PIN[3]); P.hline(2, 0, 14, PIN[5]); P.rect(8, 0, 2, 5, PIN[2]);
    for (const [x0, x1, y1] of [[3, 3 + f, 30], [15, 15 - f, 30], [9, 9, 12], [6, 6 - f, 46], [12, 12 + f, 46]]) line(P, x0, 1, x1, Math.min(y1, 14), fil);
    const T = type === 'clown' ? { haut: JAUNE, bas: ROUGE, col: '#ffffff' } : type === 'danseuse' ? { haut: ['#c86a8a', '#e88aa8', '#f4a8c0', '#ffd0e0'], bas: ['#c86a8a', '#e88aa8', '#f4a8c0', '#ffd0e0'], col: '#ffffff' } : { haut: BLEU, bas: ROUGE, col: JAUNE[3] };
    // la tête : ronde, ombrée à droite, deux yeux en arcs souriants, des joues roses, un petit sourire
    const hy = 19; P.ellipse(9, hy, 4, 4, PEAU[1]); P.ellipse(8, hy - 1, 3, 3, PEAU[2]); P.vline(13, hy - 2, 4, PEAU[0]);
    P.px(7, hy, '#3a2a24'); P.px(8, hy - 1, '#3a2a24'); P.px(10, hy - 1, '#3a2a24'); P.px(11, hy, '#3a2a24'); // les yeux fermés de plaisir (deux arcs)
    P.px(6, hy + 2, '#f08a8a'); P.px(12, hy + 2, '#f08a8a'); P.px(8, hy + 3, '#b84a4a'); P.px(9, hy + 3, '#b84a4a'); P.px(10, hy + 3, '#b84a4a');
    // la coiffure
    if (type === 'clown') { P.px(9, hy + 1, ROUGE[2]); P.ellipse(4, hy - 2, 2, 2, ROUGE[2]); P.ellipse(14, hy - 2, 2, 2, ROUGE[2]); P.trap(9, 1, 7, 5, hy - 9, 5, BLEU[2]); P.px(9, hy - 10, JAUNE[3]); }
    else if (type === 'danseuse') { P.ellipse(9, hy - 4, 4, 2, '#5a3a24'); P.ellipse(9, hy - 7, 2, 2, '#5a3a24'); P.px(8, hy - 8, '#7a5236'); P.px(12, hy - 4, '#f4a8c0'); }
    else { P.rect(6, hy - 11, 7, 7, '#1d1626'); P.hline(5, hy - 4, 9, '#1d1626'); P.hline(6, hy - 6, 7, ROUGE[2]); P.px(9, hy - 9, JAUNE[3]); P.px(7, hy - 10, '#3a3446'); }
    // le col, le corps (deux tons), les bras qui se balancent, les mains rondes
    P.hline(6, hy + 5, 7, T.col);
    P.rect(6, hy + 6, 7, 8, T.haut[2]); P.vline(6, hy + 6, 8, T.haut[3]); P.vline(12, hy + 6, 8, T.haut[1]);
    if (type === 'clown') for (const [x, y] of [[8, hy + 8], [10, hy + 11]]) P.px(x, y, '#ffffff');
    if (type === 'soldat') { P.vline(9, hy + 6, 8, JAUNE[3]); P.px(8, hy + 8, JAUNE[3]); P.px(10, hy + 8, JAUNE[3]); }
    if (type === 'danseuse') { P.ellipse(9, hy + 14, 6, 2, '#ffd0e0'); P.hline(3, hy + 15, 13, '#f4a8c0'); }
    line(P, 6, hy + 7, 3 + f, hy + 13, T.haut[2]); line(P, 12, hy + 7, 15 - f, hy + 13, T.haut[2]);
    P.ellipse(3 + f, hy + 14, 1, 1, PEAU[1]); P.ellipse(15 - f, hy + 14, 1, 1, PEAU[1]);
    // les jambes, les chaussures
    const jb = type === 'danseuse' ? '#f4e0d8' : T.bas[2];
    line(P, 8, hy + 14, 7 - f, hy + 25, jb); line(P, 10, hy + 14, 11 + f, hy + 25, jb);
    P.rect(6 - f, hy + 25, 3, 2, type === 'danseuse' ? '#e88aa8' : '#3a2a24'); P.rect(10 + f, hy + 25, 3, 2, type === 'danseuse' ? '#e88aa8' : '#3a2a24');
    return PX.outline(c, '#3a2430');
  }

  // ------------------------------------------------------------ LES PERSONNAGES
  // Jiminy Cricket, en petit (sur la carte) : haut-de-forme, visage vert tendre, grand sourire, queue-de-pie, parapluie
  const JIMINY_PETIT = ['...kkkk..', '...kkkk..', '..kkkkkk.', '...GGGg..', '..GHeGeg.', '..GGGGGg.', '...GmmG..', '..bBBBBb.', 'u.bOOOb..', 'u.bBBBb..', 'u..bbb...', '...c.c...', '..kk.kk..'];
  const PAL_J = { k: '#1d1626', G: '#8ac85a', g: '#5a9a3a', H: '#b8e888', e: '#1d1626', m: '#c8505a', b: '#1e2e5a', B: '#2c4a8a', O: '#e8742a', u: '#c8343a', c: '#c8b890' };
  let jPetit = null;
  function jiminy() { return jPetit || (jPetit = PX.outline(PX.fromRows(JIMINY_PETIT, PAL_J), '#2a3a1a')); }
  // Jiminy en grand (mini-jeux, boîte de dialogue) : un grillon élégant et gai. Haut-de-forme et son ruban, visage
  // vert pomme bien rond (ombré à droite), de petits yeux noirs qui brillent sous des sourcils expressifs, un nez
  // rond, deux antennes, un grand sourire ; col cassé, gilet orange, queue-de-pie, gants blancs, parapluie rouge.
  const cacheJ = {};
  function jiminyGrand(pose = 'neutre', anim = 0) {
    const cle = pose + anim;
    if (cacheJ[cle]) return cacheJ[cle];
    const { c, P } = mk(32, 44), V = ['#4a8a2a', '#6aaa3e', '#8ac85a', '#a8dc78', '#c8f0a0'];
    // les antennes, qui sortent du chapeau
    line(P, 12, 4, 7, 0, '#3a5a2a'); line(P, 19, 4, 24, 0, '#3a5a2a');
    // le haut-de-forme : un peu incliné, ruban bleu, reflet
    P.rect(10, 1, 12, 9, '#1d1626'); P.vline(11, 2, 7, '#3a3446'); P.rect(7, 9, 18, 2, '#1d1626'); P.hline(10, 7, 12, '#3a6aa8'); P.hline(10, 8, 12, '#2a4a7a');
    // la tête : un ovale vert pomme, ombré à droite, éclairé en haut à gauche
    P.ellipse(16, 16, 8, 6, V[1]); P.ellipse(15, 15, 7, 5, V[2]); P.ellipse(13, 14, 4, 3, V[3]); P.px(12, 13, V[4]);
    // les yeux : petits, noirs, un reflet blanc ; les sourcils changent avec la pose
    const oy = pose === 'inquiet' ? 15 : 15;
    for (const x of [12, 19]) { P.rect(x, oy, 2, 2, '#1d1626'); P.px(x, oy, '#ffffff'); }
    if (pose === 'inquiet') { line(P, 11, 13, 14, 12, '#2a4a1a'); line(P, 18, 12, 21, 13, '#2a4a1a'); }
    else if (pose === 'malin') { P.hline(11, 13, 3, '#2a4a1a'); line(P, 18, 12, 21, 13, '#2a4a1a'); }
    else { line(P, 11, 13, 13, 12, '#2a4a1a'); line(P, 19, 12, 21, 13, '#2a4a1a'); }
    // le nez rond et la bouche
    P.ellipse(16, 18, 1, 1, V[0]); P.px(15, 17, V[3]);
    if (pose === 'inquiet') { P.hline(14, 21, 4, '#5a2a24'); P.px(13, 22, '#5a2a24'); P.px(18, 22, '#5a2a24'); }
    else { P.hline(13, 20, 7, '#5a2a24'); P.px(12, 19, '#5a2a24'); P.px(20, 19, '#5a2a24'); P.hline(14, 21, 5, '#c8505a'); if (pose === 'joie' || anim) P.hline(15, 22, 3, '#c8505a'); }
    // le col cassé, le nœud, le gilet orange et ses boutons d'or, la queue-de-pie bleue
    P.rect(10, 23, 12, 11, '#2c4a8a'); P.vline(10, 23, 11, '#3a5aa0'); P.rect(13, 24, 6, 9, '#e8742a'); P.vline(13, 24, 9, '#f89a4a');
    P.trap(12, 4, 13, 2, 23, 2, '#ffffff'); P.trap(16, 4, 17, 2, 23, 2, '#ffffff'); P.rect(15, 23, 2, 2, '#c8343a');
    P.px(16, 27, '#f8e070'); P.px(16, 30, '#f8e070');
    P.trap(9, 4, 7, 5, 32, 7, '#1e2e5a'); P.trap(19, 4, 21, 5, 32, 7, '#1e2e5a');
    // les jambes vertes et fines, des guêtres beiges, des chaussures vernies
    P.rect(12, 34, 2, 5, V[1]); P.rect(18, 34, 2, 5, V[1]); P.rect(11, 37, 4, 3, '#e8dcc0'); P.rect(17, 37, 4, 3, '#e8dcc0'); P.rect(10, 40, 5, 2, '#1d1626'); P.rect(17, 40, 5, 2, '#1d1626'); P.px(11, 40, '#4a4458'); P.px(18, 40, '#4a4458');
    // les bras, les gants blancs, le parapluie rouge
    if (pose === 'joie') { line(P, 10, 25, 5, 18, '#2c4a8a'); line(P, 22, 25, 27, 18, '#2c4a8a'); P.ellipse(5, 17, 1, 1, '#ffffff'); P.ellipse(27, 17, 1, 1, '#ffffff'); line(P, 28, 17, 29, 3, '#1d1626'); P.trap(25, 1, 23, 12, 2, 4, '#c8343a'); P.hline(24, 5, 10, '#a82a2a'); }
    else if (pose === 'parle' || pose === 'malin') { line(P, 10, 25, 6, 31, '#2c4a8a'); P.ellipse(6, 32, 1, 1, '#ffffff'); line(P, 22, 25, 26, 20, '#2c4a8a'); P.ellipse(27, 19, 1, 1, '#ffffff'); P.px(27, 17, '#ffffff'); line(P, 6, 33, 6, 43, '#1d1626'); P.trap(6, 1, 4, 5, 28, 6, '#c8343a'); }
    else { line(P, 10, 25, 6, 31, '#2c4a8a'); line(P, 22, 25, 26, 31, '#2c4a8a'); P.ellipse(6, 32, 1, 1, '#ffffff'); P.ellipse(26, 32, 1, 1, '#ffffff'); line(P, 27, 32, 28, 43, '#1d1626'); P.trap(27, 3, 25, 6, 24, 9, '#c8343a'); P.px(28, 23, '#1d1626'); }
    return (cacheJ[cle] = PX.outline(c, '#1d2a14'));
  }
  let jPortrait = null;
  function portraitJiminy() { if (jPortrait) return jPortrait; jPortrait = PX.canvas(28, 26); jPortrait.getContext('2d').drawImage(jiminyGrand('content'), 1, 0, 28, 26, 0, 0, 28, 26); return jPortrait; }
  // Pinocchio : chapeau tyrolien jaune et sa plume rouge, nœud bleu, culotte rouge à bretelles ; nez : 0 (normal) à 6 (très long)
  const PIN_ROWS = [
    '.....YYYYY..r...', '....YYYYYYYYr...', '...yYYYYYYYYy...', '....hKKKKKKh....', '....KEKKKKEK....', '....KKKKKKKK....', '....KcKKKKcK....', '.....KKmmKK.....',
    '......bBBb......', '....wwwbbwww....', '...wwwwwwwwww...', '..K.RRRRRRRR.K..', '..K.RRRRRRRR.K..', '....RRR..RRR....', '....KKK..KKK....', '....KK....KK....', '...ddd....ddd...',
  ];
  const PAL_P = { Y: '#e8c030', y: '#a88010', r: '#c8343a', h: '#7a4a22', K: '#f2d4a8', E: '#1d1626', c: '#f0a090', m: '#c8343a', b: '#3a6aa8', B: '#6a9ad0', w: '#f8f4ec', R: '#c8343a', d: '#5a3a24' };
  const cacheP = {};
  function pinocchio(o = {}) {
    const nez = o.nez || 0, marionnette = !!o.marionnette, yeux = o.yeux !== false, cle = [nez, marionnette, yeux].join(':');
    if (cacheP[cle]) return cacheP[cle];
    const pal = Object.assign({}, PAL_P, marionnette ? { K: '#d8b080', c: '#d8b080', E: yeux ? '#3a2a24' : '#b8905a' } : {});
    const base = PX.fromRows(PIN_ROWS, pal), c = PX.canvas(16 + nez, 22), g = c.getContext('2d');
    g.drawImage(base, 0, 4);
    const P = PX.painter(c);
    // le nez : un petit bout de bois rose… qui s'allonge
    P.rect(12, 10, 1 + nez, 1, marionnette ? '#c8a070' : '#f0b890'); if (nez > 2) { P.px(12 + nez, 9, '#3a8a4a'); P.px(12 + nez - 1, 8, '#5aa05a'); }
    if (marionnette) { for (const x of [3, 8, 13]) P.vline(x, 0, 4, '#e8e4dc'); P.px(5, 15, '#a87848'); P.px(10, 15, '#a87848'); }
    return (cacheP[cle] = PX.outline(c, '#1d1626'));
  }
  let pPortrait = null;
  function portraitPinocchio() { if (pPortrait) return pPortrait; pPortrait = PX.canvas(20, 16); pPortrait.getContext('2d').drawImage(pinocchio(), 0, 4, 20, 16, 0, 0, 20, 16); return pPortrait; }

  // ------------------------------------------------------------ DE QUOI REMPLIR L'ATELIER
  // l'armoire de l'horloger : trente petits tiroirs étiquetés (rouages, ressorts, aiguilles…) et un globe sur le dessus
  function armoire() {
    const W = 46, H = 70, { c, P } = mk(W, H);
    P.rect(1, 12, W - 2, H - 13, NOYER[2]); P.vline(1, 12, H - 13, NOYER[4]); P.vline(W - 2, 12, H - 13, NOYER[1]);
    P.rect(0, 9, W, 4, NOYER[3]); P.hline(0, 9, W, NOYER[5]); P.hline(0, 12, W, NOYER[1]);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) {
      const x = 4 + i * 10, y = 15 + j * 7;
      P.rect(x, y, 9, 6, NOYER[3]); P.hline(x, y, 9, NOYER[5]); P.vline(x + 8, y, 6, NOYER[1]); P.hline(x, y + 5, 9, NOYER[1]);
      P.rect(x + 2, y + 1, 5, 2, (i + j) % 3 ? '#e8dcc0' : '#f4ecd8'); P.px(x + 4, y + 4, OR[3]);
    }
    P.rect(2, H - 8, W - 4, 7, NOYER[1]); P.rect(4, H - 3, 4, 3, NOYER[0]); P.rect(W - 8, H - 3, 4, 3, NOYER[0]);
    // le globe de verre et sa petite pendule dorée
    P.ellipse(23, 4, 8, 6, 'rgba(200,226,255,0.35)'); P.rect(17, 7, 13, 2, NOYER[4]); P.ellipse(23, 4, 4, 4, OR[2]); P.ellipse(23, 4, 3, 3, '#f4ecd8'); P.px(23, 4, '#1d1626'); P.px(23, 3, '#1d1626'); P.px(19, 0, '#ffffff'); P.px(20, 1, '#e8f4ff');
    // une loupe d'horloger et des rouages posés dessus
    P.ellipse(8, 7, 3, 2, INOX[3]); P.ellipse(8, 7, 2, 1, '#bcd8f0'); P.ellipse(38, 7, 3, 2, OR[2]); P.px(38, 7, OR[0]);
    return fini(c, W / 2, H - 1);
  }
  // la maison de poupée de Geppetto, sur sa table basse : trois étages ouverts, des fenêtres allumées
  function maisonPoupee() {
    const W = 56, H = 64, { c, P } = mk(W, H);
    // la table
    P.rect(2, 44, W - 4, 6, PIN[4]); P.hline(2, 44, W - 4, PIN[5]); P.hline(2, 49, W - 4, PIN[1]);
    for (const x of [5, W - 9]) { P.rect(x, 50, 4, 13, PIN[2]); P.vline(x, 50, 13, PIN[4]); }
    // la maison : façade rose, toit bleu à écailles, ouverte en coupe (on voit les chambres)
    P.trap(28, 2, 6, 44, 2, 14, BLEU[2]); for (let y = 6; y < 16; y += 3) P.hline(28 - (y - 2) * 1.5, y, (y - 2) * 3, BLEU[1]); P.hline(26, 2, 4, BLEU[3]);
    P.rect(25, 0, 3, 5, ROUGE[1]);
    P.rect(8, 16, 40, 28, '#f0c8c0'); P.vline(8, 16, 28, '#f8e0d8'); P.vline(47, 16, 28, '#c89890');
    for (const y of [16, 29]) {
      P.rect(10, y + 2, 17, 10, '#f8e8b8'); P.rect(29, y + 2, 17, 10, y === 16 ? '#c8e0b8' : '#e8d0f0'); P.hline(10, y + 11, 36, PIN[3]);
    }
    // les meubles miniatures : un lit, une horloge, une table, une petite marionnette
    P.rect(12, 9 + 16, 8, 3, ROUGE[2]); P.rect(12, 8 + 16, 3, 2, '#ffffff'); P.rect(31, 6 + 16, 2, 7, PIN[2]); P.px(31, 7 + 16, OR[3]); P.rect(36, 10 + 16, 7, 1, PIN[2]); P.vline(37, 11 + 16, 2, PIN[2]); P.vline(41, 11 + 16, 2, PIN[2]);
    P.rect(13, 34, 6, 5, BLEU[2]); P.rect(22, 33, 2, 6, PIN[1]); P.px(23, 33, '#ffd27a'); P.rect(33, 35, 3, 5, JAUNE[2]); P.px(34, 34, '#f0c8a0'); P.rect(39, 36, 5, 3, VERT[2]);
    P.rect(8, 41, 40, 3, '#c89890'); P.hline(8, 41, 40, '#f8e0d8');
    // les fenêtres sur le côté et la petite lucarne
    P.rect(26, 7, 4, 4, '#ffe6a0'); P.px(27, 8, '#ffffff');
    return fini(c, W / 2, H - 1, { lumieres: [[-6, -38, 22, 'feu']] });
  }
  // deux tréteaux, une planche, une scie, un rabot ; les copeaux tombés dessous
  function treteaux() {
    const W = 64, H = 26, { c, P } = mk(W, H);
    for (const x of [8, W - 14]) { line(P, x, 9, x - 4, H - 1, PIN[2]); line(P, x + 1, 9, x - 3, H - 1, PIN[3]); line(P, x + 5, 9, x + 9, H - 1, PIN[2]); line(P, x + 6, 9, x + 10, H - 1, PIN[3]); P.rect(x - 2, 8, 11, 3, PIN[2]); P.hline(x - 2, 8, 11, PIN[4]); }
    P.rect(0, 4, W, 5, PIN[4]); P.hline(0, 4, W, PIN[5]); P.hline(0, 8, W, PIN[2]); for (let x = 6; x < W; x += 15) P.hline(x, 6, 6, PIN[3]);
    // la scie, plantée dans la planche
    P.trap(38, 2, 36, 14, -1 + 0, 1, INOX[4]); for (let k = 0; k < 6; k++) { P.rect(38 + k * 2, 0, 1, 4 - (k % 2), INOX[3]); } line(P, 36, 0, 50, 3, INOX[4]); P.rect(50, 1, 5, 4, ROUGE[1]); P.px(51, 2, ROUGE[2]);
    P.rect(10, 1, 9, 3, PIN[1]); P.hline(10, 1, 9, PIN[3]); P.rect(13, 0, 3, 1, INOX[3]);
    return fini(c, W / 2, H - 1);
  }
  // la table à peindre : des pots, des pinceaux, et deux têtes de marionnettes qui sèchent sur leurs bâtons
  function tablePeinture() {
    const W = 44, H = 36, { c, P } = mk(W, H);
    P.rect(1, 14, W - 2, 6, PIN[3]); P.hline(1, 14, W - 2, PIN[5]); P.hline(1, 19, W - 2, PIN[1]);
    for (const x of [3, W - 7]) { P.rect(x, 20, 3, 15, PIN[2]); P.vline(x, 20, 15, PIN[4]); }
    for (const [x, col] of [[5, ROUGE], [12, BLEU], [19, JAUNE]]) { P.rect(x, 9, 5, 6, '#c8c0b0'); P.hline(x, 9, 5, '#e8e0d0'); P.rect(x + 1, 9, 3, 2, col[2]); P.px(x + 2, 10, col[3]); }
    line(P, 8, 2, 10, 10, PIN[2]); P.px(8, 2, ROUGE[2]); line(P, 16, 3, 14, 10, PIN[2]); P.px(16, 3, BLEU[2]);
    // les têtes qui sèchent
    for (const [x, peau, ch] of [[30, '#f0c8a0', '#8a4a22'], [38, '#e8b890', '#e8b830']]) { P.vline(x, 6, 9, PIN[1]); P.ellipse(x, 4, 3, 3, peau); P.rect(x - 3, 0, 7, 2, ch); P.px(x - 1, 4, '#1d1626'); P.px(x + 1, 4, '#1d1626'); P.px(x, 6, ROUGE[2]); }
    // des taches de peinture au sol
    P.ellipse(10, 33, 3, 1, ROUGE[1]); P.ellipse(30, 34, 2, 1, BLEU[1]); P.px(20, 33, JAUNE[2]);
    return fini(c, W / 2, H - 1);
  }
  // le panier de bûches et la hachette, près du poêle ; un tabouret
  function buches() {
    const { c, P } = mk(24, 16);
    P.ellipse(12, 11, 11, 4, '#8a5e3a'); for (let x = 2; x < 22; x += 2) P.vline(x, 8, 7, '#6a4428');
    for (const [x, y] of [[5, 6], [11, 5], [17, 6], [8, 3], [14, 3]]) { P.ellipse(x, y, 3, 2, '#6a4026'); P.ellipse(x, y, 2, 1, '#d8b080'); P.px(x, y, '#a87848'); }
    return fini(c, 12, 15);
  }
  function tabouret() {
    const { c, P } = mk(14, 14);
    P.ellipse(7, 3, 6, 2, PIN[4]); P.hline(2, 2, 10, PIN[5]); for (const x of [2, 7, 11]) P.vline(x, 4, 9, x === 7 ? PIN[1] : PIN[2]); P.hline(3, 9, 8, PIN[2]);
    return fini(c, 7, 13);
  }
  // des jouets oubliés par terre (peints sur le plancher) : cubes, balle, toupie couchée, quilles
  function jouetsSol(P, x, y, seed) {
    const r = PX.rng(seed), lettres = ['A', 'B', 'C'];
    for (let k = 0; k < 3; k++) { const c2 = r.pick([ROUGE, BLEU, JAUNE, VERT]), bx = x + k * 7 - (k === 2 ? 3 : 0), by = y - (k === 2 ? 6 : 0); P.rect(bx, by - 5, 6, 6, c2[2]); P.hline(bx, by - 5, 6, c2[3]); P.vline(bx + 5, by - 5, 6, c2[1]); P.rect(bx + 2, by - 3, 2, 2, '#f4ecd8'); void lettres; }
    P.ellipse(x + 26, y - 3, 3, 3, ROUGE[2]); P.hline(x + 23, y - 3, 7, '#f4ecd8'); P.px(x + 25, y - 5, '#ffffff');
    for (let k = 0; k < 3; k++) { const qx = x + 36 + k * 4; P.rect(qx, y - 6, 2, 6, '#f4ecd8'); P.px(qx, y - 7, '#f4ecd8'); P.hline(qx, y - 4, 2, ROUGE[2]); }
  }
  return {
    armoire, maisonPoupee, treteaux, tablePeinture, buches, tabouret, jouetsSol,
    mur, poteau, croix, coucou, fenetre, etageres, outils, jouet,
    etabli, theatre, circuit, maisonMini, train, boiteMusique, danseuse, magicien, poele, bocal, fauteuil, chevalBascule, comtoise, tissus, peintures, planches, caisse, litFigaro, marionnette,
    jiminy, jiminyGrand, portraitJiminy, pinocchio, portraitPinocchio,
    PIN, PLATRE, POUTRE, ROUGE, BLEU, JAUNE, VERT,
  };
})();
