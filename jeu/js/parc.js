// =====================================================================
//  parc.js — LE PARC, la fin du jeu (lancé par finale.js après l'éclair de magie, au sortir de la forêt).
//
//  1. LA MONTÉE (en perspective, un peu moins de quinze secondes) : la caméra suit Ismae et Loane de dos, main
//     dans la main, Georges à côté d'eux ; deux mascottes en costume les accueillent à l'entrée du parc ; ils
//     remontent la grande rue de Noël jusqu'à la grande arche qui la ferme : le château est derrière, on ne le
//     voit pas (seule une lueur magique monte de derrière l'arche). De chaque côté, des immeubles à l'ancienne, en
//     relief (certains avancent sur le trottoir), leurs enseignes, auvents rayés et vitrines allumées ; sur les
//     toits, des chats (assis, ou qui se promènent), des pigeons, un orchestre de chats, le père Noël et son traîneau,
//     un bonhomme de neige, des cheminées qui fument ; au-dessus, la tour qui monte et descend, la grande roue, le
//     manège volant, la montagne rouge, les montagnes russes ; des guirlandes en travers de la rue, des réverbères,
//     la neige qui tombe, la foule (oreilles de souris, ballons qui s'envolent), et les amis de l'aventure qui sautent
//     et lancent des cœurs au passage. Sous l'arche, la lumière dorée envahit tout…
//  2. L'IMAGE FINALE, la découverte : le château en grand, d'abord éteint, s'allume de bas en haut dans une vague
//     d'étincelles ; puis les projecteurs, les couleurs du spectacle, ses reflets dans les douves, les sapins
//     illuminés, la foule de dos ; Ismae, Loane et Georges de dos au premier plan. Le feu d'artifice monte en puissance, une fée trace un arc d'étincelles jusqu'à la grande
//     flèche, des gerbes jaillissent des tours, trois cœurs éclatent… et finale.js affiche le texte final.
//  Tout est dessiné ici, au pixel près ; rien n'est dans une carte.
// =====================================================================
'use strict';

const Parc = (() => {
  const line = Objets.line;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lisse = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
  const mk = (w, h) => { const c = PX.canvas(Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); return { c, P: PX.painter(c), g: c.getContext('2d') }; };
  const pick = (r, l) => l[Math.floor(r() * l.length)];
  const melange = (r, l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ton = (rampe, l) => rampe[clamp(Math.round(l * (rampe.length - 1)), 0, rampe.length - 1)];
  const ROSE = ['#5a3050', '#7a4268', '#9a5a84', '#ba78a2', '#d898bc', '#f0bcd4', '#ffe0ec'];
  const BLEU = ['#141a46', '#1c2662', '#263684', '#3249a6', '#4664c4', '#6a8ae0', '#9cb4f6'];
  const OR = ['#5a3a0c', '#8a5c16', '#c08a26', '#e8b440', '#f8d870', '#fff4b8'];
  const SAPIN = ['#0e3020', '#174a30', '#20603e', '#2c7a4e', '#3e9462'];
  const LUMIERES = ['#ff6a5a', '#ffd24a', '#7ad0ff', '#ff9ad8', '#7aff9a'];

  // ------------------------------------------------------------ les halos (lumières ajoutées à l'image)
  const HALOS = {};
  function halo(r, col) {
    const k = r + col; if (HALOS[k]) return HALOS[k];
    const c = PX.canvas(r * 2, r * 2), g = c.getContext('2d'), gr = g.createRadialGradient(r, r, 0, r, r, r);
    gr.addColorStop(0, PX.rgba(col, 0.85)); gr.addColorStop(0.4, PX.rgba(col, 0.32)); gr.addColorStop(1, PX.rgba(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2);
    return (HALOS[k] = c);
  }
  // jusqu'à 32 pixels de rayon, un halo à la taille exacte ; au-delà, un seul halo par couleur, agrandi en douceur
  // (sinon chaque nouvelle taille, image après image, gardait en mémoire un nouveau dessin, de plus en plus grand :
  // à l'approche de l'arche, plus d'un gigaoctet, ce qui faisait saccader puis lâcher les téléphones)
  const GRAND = 64;
  function lueur(g, x, y, r, col, a = 1) {
    if (a <= 0) return;
    const q = Math.max(2, Math.round(r)); g.globalAlpha = Math.min(1, a);
    if (q <= 32) g.drawImage(halo(q, col), Math.round(x - q), Math.round(y - q));
    else { const lisse0 = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.drawImage(halo(GRAND, col), Math.round(x - q), Math.round(y - q), 2 * q, 2 * q); g.imageSmoothingEnabled = lisse0; }
    g.globalAlpha = 1;
  }

  // ------------------------------------------------------------ LE CHÂTEAU (W × H), de face
  // une très haute flèche au centre entourée de flèches plus petites, des tours de toutes les hauteurs, des
  // échauguettes accrochées aux murs, des toits d'ardoise bleue cerclés d'or, des murs roses en pierre de taille,
  // des fenêtres en ogive allumées, une rosace, la porte et sa lumière dorée, des guirlandes de Noël.
  // Renvoie le dessin, ses petites lumières et la pointe de chaque flèche (pour les gerbes du feu d'artifice).
  function chateau(W, H) {
    const { c, P } = mk(W, H), u = W / 300, ampoules = [], pointes = [];
    const R = (v) => Math.max(1, Math.round(v * u));
    const tour = (cx, haut, bas, larg, cone, o = {}) => {
      cx = Math.round(cx); haut = Math.round(haut); bas = Math.round(bas);
      const demi = Math.max(2, Math.round(larg / 2)), j7 = R(7);
      for (let x = -demi; x <= demi; x++) {
        const l = 0.78 - (x / demi) * 0.46;
        for (let y = haut; y < bas; y++) { const rang = Math.floor((y - haut) / j7), joint = (y - haut) % j7 === 0, bloc = !joint && (x + 60 + rang * 3) % 6 === 0; P.px(cx + x, y, ton(ROSE, l + (joint ? -0.15 : 0) + (bloc ? -0.06 : 0))); }
      }
      if (o.corbeau) for (let j = 0; j <= demi; j++) P.hline(cx - demi + j, bas + j, Math.max(1, (demi - j) * 2 + 1), ton(ROSE, 0.42 - j * 0.04));
      for (let x = -demi - 1; x <= demi + 1; x++) { P.px(cx + x, haut, ROSE[6]); P.px(cx + x, haut + 1, ROSE[2]); }
      // le toit : un cône d'ardoise bleue à écailles, cerclé d'or, et sa pointe dorée
      const hc = Math.round(cone), ex = o.effile ? 1.45 : 1;
      for (let j = 0; j < hc; j++) { const d = Math.round((1 - j / hc) ** ex * (demi + 2)); for (let i = -d; i <= d; i++) P.px(cx + i, haut - 1 - j, ton(BLEU, 0.68 - i / (d + 0.5) * 0.46 + ((j + Math.abs(i)) % 4 === 0 ? 0.1 : 0) + (j % 5 === 0 ? -0.07 : 0))); }
      P.hline(cx - demi - 2, haut - 1, demi * 2 + 5, OR[3]); P.hline(cx - demi - 1, haut - 2, demi * 2 + 3, OR[2]);
      if (o.anneau) { const j = Math.round(hc * 0.42), d = Math.round((1 - j / hc) ** ex * (demi + 2)); P.hline(cx - d, haut - 1 - j, d * 2 + 1, OR[3]); P.hline(cx - d + 1, haut - j, Math.max(1, d * 2 - 1), OR[1]); }
      const top = haut - hc, mat = R(8);
      P.vline(cx, top - mat, mat + 1, OR[3]); P.px(cx, top - mat - 1, OR[5]); P.rect(cx - 1, top - Math.round(mat * 0.45), 3, 2, OR[4]);
      pointes.push([cx, top - mat, hc]);
      if (o.drapeau) for (let k = 0; k < 4; k++) P.hline(cx + 1, top - mat + k, Math.max(1, R(7) - k * 2), o.drapeau);
      for (const fy of o.fenetres || []) { const y = Math.round(haut + (bas - haut) * fy), fh = R(7); P.rect(cx - 1, y - 1, 3, fh + 1, '#3a1a3a'); P.rect(cx, y, 1, fh - 1, '#ffd890'); ampoules.push([cx, y + Math.round(fh / 2), 'fen']); }
    };
    const mur = (x0, x1, haut, bas, creneaux) => {
      x0 = Math.round(x0); x1 = Math.round(x1); haut = Math.round(haut); bas = Math.round(bas);
      const j6 = R(6), b = R(10);
      for (let x = x0; x < x1; x++) { const l = 0.66 - (x - W / 2) / W * 0.4; for (let y = haut; y < bas; y++) { const rang = Math.floor((y - haut) / j6), joint = (y - haut) % j6 === 0; P.px(x, y, ton(ROSE, l + (joint ? -0.12 : 0) + (!joint && (x + rang * Math.round(b / 2)) % b === 0 ? -0.1 : 0))); } }
      P.hline(x0, haut, x1 - x0, ROSE[6]); P.hline(x0, haut + 1, x1 - x0, ROSE[2]);
      if (creneaux) for (let x = x0; x < x1 - R(3); x += R(7)) { P.rect(x, haut - R(4), R(4), R(4), ROSE[4]); P.hline(x, haut - R(4), R(4), ROSE[6]); }
    };
    const fenetre = (x, y, w, h) => {
      x = Math.round(x); y = Math.round(y);
      P.rect(x - w, y, w * 2 + 1, h, '#3a1a3a'); P.ellipse(x, y, w, Math.max(1, Math.round(w * 0.9)), '#3a1a3a');
      P.rect(x - w + 1, y + 1, Math.max(1, w * 2 - 1), h - 2, '#ffd890'); if (w > 1) P.ellipse(x, y + 1, w - 1, Math.max(1, Math.round(w * 0.9) - 1), '#ffd890');
      P.vline(x, y, h - 1, '#d8a050'); P.hline(x - w, y + h - 1, w * 2 + 1, ROSE[6]);
      ampoules.push([x, y + Math.round(h / 2), 'fen']);
    };
    const toit = (x0, x1, base, h) => {
      const mx = Math.round((x0 + x1) / 2), demi = (x1 - x0) / 2;
      for (let y = 0; y < h; y++) { const d = Math.round(demi * (1 - y / h)); for (let x = -d; x <= d; x++) P.px(mx + x, base - y, ton(BLEU, 0.62 - x / (d + 0.5) * 0.38 + (y % 3 === 0 ? 0.08 : 0))); }
      P.hline(Math.round(x0) - 1, base, Math.round(x1 - x0) + 2, OR[3]); P.hline(Math.round(x0), base + 1, Math.round(x1 - x0), OR[1]);
    };
    const m = Math.round(W / 2);
    // les flèches du fond (les plus lointaines), puis la grande flèche du centre et ses voisines
    tour(m - R(72), H * 0.31, H * 0.64, R(12), H * 0.12, { fenetres: [0.3, 0.65], drapeau: '#f0a0c8' });
    tour(m + R(72), H * 0.29, H * 0.64, R(12), H * 0.13, { fenetres: [0.3, 0.65], drapeau: '#a0c8ff' });
    tour(m - R(37), H * 0.22, H * 0.52, R(15), H * 0.14, { fenetres: [0.25, 0.6], anneau: true });
    tour(m + R(37), H * 0.20, H * 0.52, R(15), H * 0.15, { fenetres: [0.25, 0.6], anneau: true });
    tour(m, H * 0.15, H * 0.50, R(24), H * 0.20, { fenetres: [0.18, 0.45, 0.72], anneau: true, effile: true, drapeau: '#ffd24a' });
    tour(m - R(19), H * 0.30, H * 0.50, R(11), H * 0.10, { fenetres: [0.4] });
    tour(m + R(19), H * 0.29, H * 0.50, R(11), H * 0.11, { fenetres: [0.4] });
    // le donjon : son grand toit, ses lucarnes, ses échauguettes, sa rosace, son balcon
    mur(m - R(46), m + R(46), H * 0.46, H * 0.82, false);
    toit(m - R(50), m + R(50), Math.round(H * 0.46), Math.round(H * 0.085));
    for (const dx of [-R(28), R(28)]) { const x = m + dx, y = Math.round(H * 0.415); P.rect(x - R(4), y, R(8), R(6), BLEU[2]); for (let j = 0; j < R(4); j++) P.hline(x - R(4) + j, y - j, Math.max(1, R(8) - j * 2), BLEU[4]); P.rect(x - R(2), y + R(2), R(4), R(4), '#ffd890'); ampoules.push([x, y + R(4), 'fen']); }
    tour(m - R(46), H * 0.50, H * 0.585, R(9), H * 0.07, { corbeau: true });
    tour(m + R(46), H * 0.50, H * 0.585, R(9), H * 0.07, { corbeau: true });
    { const rx = m, ry = Math.round(H * 0.555), rr = R(10); P.ellipse(rx, ry, rr + 2, rr + 2, OR[2]); P.ellipse(rx, ry, rr, rr, '#2a1438'); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; line(P, rx, ry, Math.round(rx + Math.cos(a) * rr), Math.round(ry + Math.sin(a) * rr), LUMIERES[k % 5]); } P.ellipse(rx, ry, R(3), R(3), '#fff0a0'); ampoules.push([rx, ry, 'rosace']); }
    for (const dx of [-R(31), -R(17), R(17), R(31)]) fenetre(m + dx, H * 0.635, R(3), R(10));
    { const y = Math.round(H * 0.715); P.rect(m - R(40), y, R(80), 2, ROSE[6]); P.hline(m - R(40), y + 2, R(80), ROSE[1]); for (let x = m - R(40); x <= m + R(40); x += R(4)) P.vline(x, y - R(4), R(4), ROSE[5]); P.hline(m - R(40), y - R(4), R(80), ROSE[6]); }
    // les ailes basses, crénelées, leurs fenêtres, leurs tours d'angle
    mur(R(24), m - R(44), H * 0.645, H, true); mur(m + R(44), W - R(24), H * 0.645, H, true);
    for (const x of [R(60), R(80), R(110), W - R(110), W - R(80), W - R(60)]) fenetre(x, H * 0.73, Math.max(1, R(2.5)), R(9));
    tour(R(92), H * 0.545, H * 0.645, R(13), H * 0.09, { fenetres: [0.35] }); tour(W - R(92), H * 0.545, H * 0.645, R(13), H * 0.09, { fenetres: [0.35] });
    tour(R(28), H * 0.46, H, R(30), H * 0.16, { fenetres: [0.16, 0.4, 0.66], drapeau: '#ff9ad8', anneau: true });
    tour(W - R(28), H * 0.46, H, R(30), H * 0.16, { fenetres: [0.16, 0.4, 0.66], drapeau: '#9ac8ff', anneau: true });
    // la tour de la porte, et la porte toute dorée de lumière
    tour(m, H * 0.70, H, R(44), H * 0.10, { anneau: true });
    { const gw = R(15), gy = Math.round(H * 0.80); for (let y = gy; y < H; y++) { const d = y < gy + gw ? Math.round(Math.sqrt(Math.max(0, 1 - ((gy + gw - y) / gw) ** 2)) * gw) : gw; P.hline(m - d, y, d * 2, y > gy + gw * 0.8 ? '#ffd27a' : '#f0a84a'); } for (let a = 0; a <= Math.PI; a += 0.04) P.px(Math.round(m - Math.cos(a) * (gw + 2)), Math.round(gy + gw - Math.sin(a) * (gw + 2)), OR[3]); ampoules.push([m, Math.round((gy + H) / 2), 'porte']); }
    { const wx = m, wy = Math.round(H * 0.755); P.ellipse(wx, wy, R(6), R(6), '#1e5a34'); P.ellipse(wx, wy, R(3), R(3), ROSE[3]); P.rect(wx - 1, wy + R(5), 3, R(3), '#c8343a'); }
    for (let x = R(26); x < W - R(26); x += R(5)) { if (Math.abs(x - m) < R(46)) continue; const yy = Math.round(H * 0.645) - R(6) + Math.round(Math.sin(x / R(14)) * R(1.5)); P.px(x, yy, LUMIERES[Math.floor(x / R(5)) % 5]); ampoules.push([x, yy, 'guirlande']); }
    for (let x = m - R(40); x <= m + R(40); x += R(5)) { const yy = Math.round(H * 0.715) - R(5); P.px(x, yy, LUMIERES[Math.floor(x / R(5)) % 5]); ampoules.push([x, yy, 'guirlande']); }
    const img = PX.outline(c, '#24122e');
    return { img, ampoules: ampoules.map(([x, y, k]) => [x + 1, y + 1, k]), pointes: pointes.map(([x, y, h]) => [x + 1, y + 1, h]) };
  }

  // ------------------------------------------------------------ LES FAÇADES de la grande rue
  const MURS = [['#a86878', '#8a4e60', '#c88898'], ['#6a8ca8', '#4e6e8a', '#8aaccc'], ['#b89a5e', '#987a42', '#d4b678'], ['#8a76a8', '#6a5888', '#a894c8'], ['#6aa086', '#4e8068', '#8ac0a4'], ['#c08860', '#a06a44', '#dca47a'], ['#b8b0a0', '#968e80', '#d6cebe'], ['#c87a8a', '#a85a6a', '#e89aaa']];
  const ENSEIGNES = ['EMPORIUM', 'BONBONS', 'JOUETS', 'CHAPEAUX', 'GLACES', 'PHOTOS', 'CADEAUX', 'MUSIQUE', 'BISCUITS', 'CHOCOLAT', 'NOEL', 'PELUCHES', 'CAFE', 'SOUVENIRS', 'PATISSERIE', 'MAGIE', 'BOUTIQUE', 'LIBRAIRIE'];
  function facade(r, w, h, style, nom) {
    const { c, P } = mk(w, h), mur = pick(r, MURS), lum = [], amp = [];
    const toit = style === 'mansarde' ? 18 : style === 'pignon' ? 22 : style === 'tourelle' ? 28 : 8;
    P.rect(0, toit, w, h - toit, mur[0]); P.vline(0, toit, h - toit, mur[2]); P.vline(1, toit, h - toit, mur[2]); P.vline(w - 1, toit, h - toit, mur[1]); P.vline(w - 2, toit, h - toit, mur[1]);
    for (let y = toit + 3; y < h - 38; y += 4) if (r() < 0.25) P.hline(2 + r.int(Math.max(1, w - 10)), y, 4 + r.int(6), PX.shade(mur[0], -0.06));
    const etages = Math.max(1, Math.floor((h - toit - 40) / 25)), balcon = r() < 0.4 ? r.int(etages) : -1;
    for (let e = 0; e < etages; e++) {
      const y0 = toit + 3 + e * 25, nf = Math.max(2, Math.floor((w - 8) / 16));
      P.hline(0, y0 + 21, w, mur[2]); P.hline(0, y0 + 22, w, mur[1]);
      for (let k = 0; k < nf; k++) {
        const fx = Math.round(6 + k * (w - 12) / nf + (w - 12) / nf / 2 - 4), allume = r() < 0.75;
        P.rect(fx - 1, y0 + 2, 10, 17, mur[1]); P.rect(fx, y0 + 3, 8, 15, allume ? '#ffd890' : '#2a3060'); P.vline(fx + 4, y0 + 3, 15, allume ? '#d8a050' : '#1e2450'); P.hline(fx, y0 + 9, 8, allume ? '#d8a050' : '#1e2450');
        if (allume) { P.vline(fx, y0 + 3, 15, '#c8705a'); P.vline(fx + 7, y0 + 3, 15, '#c8705a'); } // les rideaux
        P.ellipse(fx + 4, y0 + 3, 4, 2, mur[1]); P.hline(fx - 1, y0 + 19, 10, '#eef3fb');
        if (allume) lum.push([fx + 4, y0 + 10, 9, '#ffcf80']);
        if (r() < 0.3) { P.ellipse(fx + 4, y0 + 10, 3, 3, '#1e5a34'); P.px(fx + 4, y0 + 13, '#c8343a'); }
        else if (r() < 0.4) { P.rect(fx - 1, y0 + 17, 10, 2, '#7a4a2a'); for (let q = 0; q < 4; q++) P.px(fx + q * 2, y0 + 16, pick(r, ['#ff6a5a', '#ffffff', '#ff9ad8'])); }
      }
      if (e === balcon) { P.hline(2, y0 + 19, w - 4, '#2a2638'); P.hline(2, y0 + 15, w - 4, '#2a2638'); for (let x = 2; x < w - 2; x += 3) P.vline(x, y0 + 15, 4, '#2a2638'); }
    }
    // la boutique du rez-de-chaussée : enseigne dorée, auvent rayé, vitrines allumées pleines de jouets, porte
    const yb = h - 38, aw = pick(r, ['#c8343a', '#2c6aa8', '#2c8a5a', '#a83a8a', '#e8b440']);
    P.rect(2, yb - 10, w - 4, 9, '#2a1e2e'); P.hline(2, yb - 10, w - 4, OR[2]); P.hline(2, yb - 2, w - 4, OR[1]);
    const mot = nom.slice(0, Math.floor((w - 8) / 4)); Arendelle.texte(P, mot, Math.round(w / 2 - Arendelle.largeurTexte(mot) / 2), yb - 8, OR[4]);
    for (let x = 1; x < w - 1; x++) { const b = Math.floor(x / 5) % 2; P.vline(x, yb, 7 + (x % 5 === 2 ? 1 : 0), b ? '#f4ecd8' : aw); }
    const vw = Math.floor((w - 18) / 2);
    for (const vx of [4, w - 4 - vw]) {
      P.rect(vx, yb + 10, vw, 22, '#2a1e2e'); P.rect(vx + 1, yb + 11, vw - 2, 20, '#ffd890'); P.dither(vx + 1, yb + 11, vw - 2, 20, '#ffeec0', 3); P.vline(vx + Math.floor(vw / 2), yb + 11, 20, '#c89850'); lum.push([vx + vw / 2, yb + 22, 16, '#ffcf80']);
      for (let q = 0; q < 4; q++) { const qx = vx + 3 + q * Math.floor((vw - 6) / 3), col = pick(r, ['#c8343a', '#2c6aa8', '#e8b440', '#2c8a5a', '#a83a8a', '#ffffff']); P.ellipse(qx, yb + 27, 1, 2, col); if (q % 2) { P.ellipse(qx, yb + 23, 2, 2, '#8a5a3a'); P.px(qx - 2, yb + 21, '#8a5a3a'); P.px(qx + 2, yb + 21, '#8a5a3a'); } } // les cadeaux et les nounours
    }
    P.rect(Math.round(w / 2) - 5, yb + 12, 10, 26, '#4a2a1e'); P.rect(Math.round(w / 2) - 4, yb + 13, 8, 6, '#ffd890'); P.px(Math.round(w / 2) + 3, yb + 26, OR[3]);
    P.ellipse(Math.round(w / 2), yb + 11, 3, 3, '#1e5a34'); P.px(Math.round(w / 2), yb + 13, '#c8343a');
    for (let x = 3; x < w - 3; x += 4) { const y = toit + 2 + Math.round(Math.sin(x / w * Math.PI) * 2); P.px(x, y, LUMIERES[(x / 4) % 5]); amp.push([x, y]); }
    if (style === 'mansarde') {
      for (let y = 0; y < toit; y++) { const d = Math.round(y * 0.3); P.hline(d, y, w - 2 * d, y % 3 ? '#3a4060' : '#4a5274'); }
      P.hline(0, 0, w, '#eef3fb'); P.hline(0, toit - 1, w, '#eef3fb');
      for (let x = 8; x < w - 8; x += 18) { P.rect(x, 5, 8, 10, '#3a4060'); P.rect(x + 2, 7, 4, 6, '#ffd890'); P.trap(x + 4, 1, x - 1, 10, 1, 4, '#4a5274'); P.hline(x - 1, 4, 10, '#eef3fb'); lum.push([x + 4, 10, 7, '#ffcf80']); }
    } else if (style === 'pignon') {
      for (let y = 0; y < toit; y++) { const d = Math.round((w / 2) * (1 - y / toit)); P.hline(Math.round(w / 2) - d, toit - 1 - y, d * 2, y % 4 ? mur[1] : mur[0]); P.px(Math.round(w / 2) - d, toit - 1 - y, '#eef3fb'); P.px(Math.round(w / 2) + d - 1, toit - 1 - y, '#eef3fb'); }
      P.ellipse(Math.round(w / 2), Math.round(toit * 0.6), 3, 3, '#ffd890'); lum.push([w / 2, toit * 0.6, 8, '#ffcf80']);
    } else if (style === 'tourelle') {
      const tx = w - 12; P.rect(0, toit - 6, w - 20, 6, mur[1]); P.hline(0, toit - 6, w - 20, '#eef3fb');
      P.rect(tx - 8, 12, 16, toit, mur[0]); P.vline(tx + 7, 12, toit, mur[1]);
      for (let j = 0; j < 14; j++) { const d = Math.round(9 * (1 - j / 14)); P.hline(tx - d, 12 - j, d * 2 + 1, j % 3 ? '#3a4060' : '#4a5274'); }
      P.vline(tx, 0, 2, OR[3]); P.rect(tx - 2, 17, 4, 7, '#ffd890'); lum.push([tx, 20, 7, '#ffcf80']);
    } else {
      P.rect(0, 0, w, toit, mur[1]); P.hline(0, 0, w, '#eef3fb'); P.hline(0, 1, w, '#dfe7f4'); P.rect(Math.round(w / 2) - 8, 2, 16, 3, mur[2]);
      for (let x = 2; x < w - 2; x += 4) P.px(x, toit - 2, mur[2]);
    }
    return { img: PX.outline(c, '#1a1428'), lum, amp, w: w + 2, h: h + 2, mur, toit, style };
  }

  // ------------------------------------------------------------ les décors de la rue
  function reverbere(h) {
    const { c, P } = mk(16, h);
    P.rect(7, 8, 2, h - 8, '#2a2638'); P.rect(5, h - 5, 6, 5, '#2a2638'); P.hline(2, 8, 12, '#2a2638');
    for (const x of [1, 11]) { P.rect(x, 2, 4, 6, '#2a2638'); P.rect(x + 1, 3, 2, 4, '#fff0b0'); }
    P.ellipse(8, 18, 3, 3, '#1e5a34'); P.px(8, 21, '#c8343a'); P.px(7, 22, '#c8343a'); P.px(9, 22, '#c8343a');
    return { img: c, lum: [[3, 5], [13, 5]] };
  }
  function grandSapin(h, graine = 0) {
    const w = Math.round(h * 0.6), { c, P } = mk(w, h + 4), cx = Math.round(w / 2), amp = [], r = PX.rng(h + graine);
    P.rect(cx - 3, h - 8, 6, 8, '#4a2e1a'); P.rect(cx - 10, h - 4, 20, 6, '#c8343a'); P.hline(cx - 10, h - 4, 20, '#e86060'); P.rect(cx - 1, h - 4, 2, 6, OR[3]);
    for (let j = 0; j < h - 10; j++) { const et = (j % 14) / 14, d = Math.round((j / (h - 10)) * cx * 0.95 + et * 5); for (let i = -d; i <= d; i++) P.px(cx + i, j + 2, ton(SAPIN, 0.55 - i / (d + 0.5) * 0.4 + (j % 14 > 10 ? -0.2 : 0))); if (j % 14 === 0 && j > 0) for (let i = -d; i <= d; i += 2) P.px(cx + i, j + 2, '#eef3fb'); }
    for (let k = 0; k < h * 0.5; k++) { const j = 8 + r.int(h - 22), d = Math.round((j / (h - 10)) * cx * 0.9), x = cx + Math.round((r() * 2 - 1) * d); const col = LUMIERES[k % 5]; P.px(x, j, col); amp.push([x, j, col]); if (k % 4 === 0) P.ellipse(x, j + 1, 1, 1, pick(r, ['#c8343a', OR[3], '#2c6aa8'])); }
    for (let s = 0; s < 6; s++) for (let x = -cx; x <= cx; x++) { const j = Math.round(20 + s * (h - 30) / 6 + x * 0.25); const d = Math.round((j / (h - 10)) * cx * 0.95); if (Math.abs(x) <= d && x % 2 === 0) P.px(cx + x, j, OR[4]); }
    for (const [dx, dy] of [[0, -3], [0, -2], [-2, 0], [-1, 0], [1, 0], [2, 0], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]) P.px(cx + dx, 3 + dy, OR[5]);
    return { img: PX.outline(c, '#0a1a10'), amp, etoile: [cx, 3] };
  }
  function topiaire(graine) { // un arbre rond taillé, enroulé de lumières (sur la place du château)
    const { c, P } = mk(30, 46), r = PX.rng(graine), amp = [];
    P.rect(14, 30, 3, 12, '#4a2e1a'); P.rect(9, 40, 13, 6, '#6a4a3a'); P.hline(9, 40, 13, '#8a6a5a');
    P.ellipse(15, 17, 13, 14, '#174a30'); P.ellipse(13, 15, 11, 12, '#20603e'); P.ellipse(11, 12, 7, 7, '#2c7a4e'); P.ellipse(10, 10, 3, 3, '#3e9462');
    for (let k = 0; k < 26; k++) { const a = r() * Math.PI * 2, d = r() * 12; const x = Math.round(15 + Math.cos(a) * d), y = Math.round(17 + Math.sin(a) * d); P.px(x, y, '#fff0b0'); amp.push([x, y]); }
    return { img: PX.outline(c, '#0a1a10'), amp };
  }
  // deux mascottes en costume (une souris, et sa compagne au nœud à pois) qui accueillent les visiteurs
  function mascotte(elle) {
    const { c, P } = mk(18, 30), N = '#141018', PE = '#f6c8a0';
    P.ellipse(4, 3, 3, 3, N); P.ellipse(13, 3, 3, 3, N); P.ellipse(9, 9, 6, 6, N);
    P.ellipse(9, 11, 4, 3, PE); P.ellipse(7, 8, 2, 2, PE); P.ellipse(11, 8, 2, 2, PE); P.px(7, 8, N); P.px(11, 8, N); P.ellipse(9, 11, 1, 1, N); P.hline(7, 13, 5, '#8a2a2a');
    if (elle) { P.ellipse(6, 3, 3, 2, '#e83050'); P.ellipse(12, 3, 3, 2, '#e83050'); P.rect(8, 2, 3, 3, '#e83050'); P.px(5, 3, '#ffffff'); P.px(13, 3, '#ffffff'); }
    P.rect(6, 15, 7, 5, N);
    if (elle) { P.trap(5, 9, 3, 13, 19, 7, '#e83050'); for (const [x, y] of [[5, 21], [9, 20], [12, 23], [7, 24], [11, 21]]) P.px(x, y, '#ffffff'); }
    else { P.rect(5, 19, 9, 6, '#d82a2a'); P.px(7, 21, '#ffffff'); P.px(11, 21, '#ffffff'); }
    P.rect(6, 25, 2, 2, N); P.rect(11, 25, 2, 2, N); P.ellipse(6, 28, 3, 1, '#f0c020'); P.ellipse(12, 28, 3, 1, '#f0c020');
    P.ellipse(2, 15, 2, 2, '#ffffff'); P.ellipse(16, 13, 2, 2, '#ffffff'); line(P, 6, 16, 3, 15, N); line(P, 12, 16, 15, 13, N);
    return PX.outline(c, '#08060c');
  }
  // ------------------------------------------------------------ les attractions (dessinées à chaque image : elles bougent)
  function grandeRoue(g, P, cx, cy, R, t) {
    for (const s of [-1, 1]) { line(P, cx, cy, cx + s * Math.round(R * 0.6), cy + R + 14, '#3a3a5a', 2); }
    const a0 = t * 0.12;
    for (let k = 0; k < 16; k++) { const a = a0 + k / 16 * Math.PI * 2; line(P, cx, cy, Math.round(cx + Math.cos(a) * R), Math.round(cy + Math.sin(a) * R), '#4a4a6e'); }
    for (let k = 0; k < 110; k++) { const a = a0 + k / 110 * Math.PI * 2; P.px(Math.round(cx + Math.cos(a) * R), Math.round(cy + Math.sin(a) * R), LUMIERES[(k + Math.floor(t * 4)) % 5]); P.px(Math.round(cx + Math.cos(a) * (R - 4)), Math.round(cy + Math.sin(a) * (R - 4)), '#5a5a80'); }
    for (let k = 0; k < 16; k++) { const a = a0 + k / 16 * Math.PI * 2, x = Math.round(cx + Math.cos(a) * R), y = Math.round(cy + Math.sin(a) * R); P.rect(x - 3, y + 1, 7, 6, ['#c8343a', '#2c6aa8', '#e8b440', '#2c8a5a'][k % 4]); P.rect(x - 2, y + 2, 5, 2, '#ffe0a0'); }
    P.ellipse(cx, cy, 4, 4, OR[3]); P.ellipse(cx, cy, 2, 2, '#fff4c0');
  }
  function montagne(g, P, x, base, t, cache) {
    if (!cache.mont) { // des aiguilles de roche rouge en strates, des cactus, des rails ; dessinée une fois
      const { c, P: Q } = mk(220, 160), RO = ['#3a1a24', '#5a2630', '#7a3436', '#9a4a3e', '#b8644a', '#d48660', '#e8a478'];
      // un massif d'aiguilles de roche : on calcule la hauteur de chaque colonne (la plus haute des aiguilles),
      // puis on peint des strates horizontales, claires sur les pentes qui montent, sombres sur celles qui descendent
      const r = PX.rng(5), sp = [[24, 70, 28], [62, 120, 30], [100, 156, 26], [138, 108, 28], [176, 136, 26], [206, 66, 22]], hx = [];
      for (let x = 0; x < 220; x++) { let h = 0; for (const [px, hh, ww] of sp) { const d = Math.abs(x - px) / ww; if (d < 1) h = Math.max(h, hh * (1 - d ** 2.4)); } hx.push(Math.max(0, Math.round(h / 2) * 2 + (r() < 0.2 ? 1 : 0))); }
      for (let x = 0; x < 220; x++) {
        const h = hx[x]; if (h <= 0) continue;
        const pente = hx[Math.min(219, x + 2)] - hx[Math.max(0, x - 2)], fissure = r() < 0.06;
        for (let y = 160 - h; y < 160; y++) { const prof = y - (160 - h), bande = Math.floor((y + Math.round(Math.sin(x * 0.13) * 2)) / 7); let l = 0.5 + (pente > 1 ? 0.2 : pente < -1 ? -0.16 : 0) + (bande % 2 ? 0.06 : -0.05) - prof * 0.0015 + (prof < 2 ? 0.18 : 0) + (fissure && prof > 3 ? -0.2 : 0); if ((y + Math.round(Math.sin(x * 0.13) * 2)) % 7 === 0) l -= 0.14; Q.px(x, y, ton(RO, l)); }
      }
      for (let k = 0; k < 7; k++) { const cx = 14 + k * 30, cy = 150; Q.vline(cx, cy - 10, 10, '#2a6a3a'); Q.vline(cx - 2, cy - 7, 3, '#2a6a3a'); Q.vline(cx + 2, cy - 8, 4, '#2a6a3a'); }
      cache.mont = PX.outline(c, '#24101a');
    }
    const im = cache.mont, x0 = Math.round(x - im.width / 2), y0 = base - im.height;
    g.drawImage(im, x0, y0);
    const pt = (u) => { const a = u * Math.PI * 2; return [x0 + 110 + Math.cos(a) * 92, y0 + 112 + Math.sin(a) * 18 - Math.max(0, Math.sin(a * 2)) * 22]; };
    for (let k = 0; k < 180; k++) { const [px, py] = pt(k / 180); P.px(Math.round(px), Math.round(py), '#c8a878'); if (k % 12 === 0) P.vline(Math.round(px), Math.round(py) + 1, 6, '#5a3a2a'); }
    for (let w = 0; w < 5; w++) { const [px, py] = pt(((t * 0.06 - w * 0.016) % 1 + 1) % 1); P.rect(Math.round(px) - 3, Math.round(py) - 4, 7, 4, w === 0 ? '#2a2638' : '#8a5a3a'); if (w === 0) { P.px(Math.round(px) + 3, Math.round(py) - 3, '#ffe0a0'); P.rect(Math.round(px) - 1, Math.round(py) - 7, 2, 3, '#2a2638'); } else P.ellipse(Math.round(px), Math.round(py) - 5, 1, 1, '#f0c8a8'); }
  }
  function tour(g, P, x, base, h, t) { // la tour qui monte et descend
    P.rect(x - 4, base - h, 8, h, '#3a3a5a'); P.vline(x - 4, base - h, h, '#5a5a7e'); P.vline(x + 3, base - h, h, '#2a2a46');
    for (let y = base - h; y < base; y += 6) { P.px(x - 2, y, LUMIERES[Math.floor((y + t * 40) / 6) % 5]); P.px(x + 1, y + 3, LUMIERES[Math.floor((y + t * 40) / 6 + 2) % 5]); }
    const ph = (t * 0.22) % 1, yy = Math.round(base - 20 - (ph < 0.6 ? lisse(ph / 0.6) : 1 - lisse((ph - 0.6) / 0.1)) * (h - 44));
    P.rect(x - 11, yy, 22, 7, '#c8343a'); P.hline(x - 11, yy, 22, '#ff8a8a'); for (let k = 0; k < 5; k++) P.ellipse(x - 9 + k * 4 + 1, yy + 9, 1, 1, '#f0c8a8');
    P.rect(x - 7, base - h - 8, 14, 8, OR[3]); P.hline(x - 7, base - h - 8, 14, OR[5]); P.vline(x, base - h - 16, 8, OR[3]); P.px(x, base - h - 17, '#ff4a4a');
    return [[x, base - h - 4, 22]];
  }
  function elephants(g, P, x, base, t) { // le manège volant, haut perché
    P.rect(x - 3, base - 104, 6, 104, OR[1]); P.vline(x - 3, base - 104, 104, OR[2]); for (let y = base - 100; y < base; y += 8) P.hline(x - 3, y, 6, OR[3]);
    const hub = base - 86;
    for (let j = 0; j < 10; j++) { const d = Math.round(22 * (j / 10)); P.hline(x - d, hub - 20 + j, d * 2 + 1, j % 3 ? '#e8b440' : '#c8343a'); }
    P.hline(x - 23, hub - 10, 47, OR[4]); for (let i = -22; i <= 22; i += 4) P.px(x + i, hub - 9, LUMIERES[((i + 22) / 4 + Math.floor(t * 4)) % 5]);
    const dessin = (k, devant) => {
      const a = t * 0.9 + k / 6 * Math.PI * 2; if ((Math.sin(a) > 0) !== devant) return;
      const ex = Math.round(x + Math.cos(a) * 38), ey = Math.round(hub + 6 + Math.sin(a) * 6 - Math.sin(t * 1.5 + k) * 7), s = Math.cos(a + Math.PI / 2) > 0 ? 1 : -1;
      line(P, x, hub - 8, ex, ey - 2, '#8a8aa8');
      P.ellipse(ex, ey, 6, 4, '#9aa0b8'); P.ellipse(ex + s * 6, ey - 2, 3, 3, '#9aa0b8'); P.ellipse(ex - s * 1, ey - 4, 4, 3, '#c8ccd8'); P.px(ex + s * 7, ey - 3, '#1d1626'); P.vline(ex + s * 9, ey - 1, 3, '#9aa0b8'); P.ellipse(ex, ey - 5, 2, 1, '#e8b440'); P.ellipse(ex - s * 2, ey - 6, 1, 1, '#f0c8a8');
    };
    for (let k = 0; k < 6; k++) dessin(k, false);
    P.rect(x - 2, hub - 8, 4, 10, OR[3]);
    for (let k = 0; k < 6; k++) dessin(k, true);
    return [[x, hub - 10, 30]];
  }
  function montagnesRusses(g, P, x, base, t) {
    const pt = (u) => { const a = u * Math.PI * 2, bx = x + (u - 0.5) * 190; return [bx + Math.sin(a * 3) * 4, base - 40 - Math.abs(Math.sin(a * 1.5)) * 92 - (u > 0.45 && u < 0.6 ? Math.sin((u - 0.45) / 0.15 * Math.PI) * 34 : 0)]; };
    for (let k = 0; k <= 180; k++) { const [px, py] = pt(k / 180); P.px(Math.round(px), Math.round(py), '#d8d8f0'); P.px(Math.round(px), Math.round(py) + 1, '#6a6a8e'); if (k % 9 === 0) P.vline(Math.round(px), Math.round(py) + 2, Math.max(0, base - Math.round(py) - 2), '#3a3a5a'); if (k % 3 === 0) P.px(Math.round(px), Math.round(py) - 1, LUMIERES[(k / 3 + Math.floor(t * 5)) % 5]); }
    for (let w = 0; w < 5; w++) { const [px, py] = pt(((t * 0.1 - w * 0.011) % 1 + 1) % 1); P.rect(Math.round(px) - 3, Math.round(py) - 4, 7, 4, ['#e8b440', '#c8343a', '#2c6aa8', '#2c8a5a', '#a83a8a'][w]); P.ellipse(Math.round(px), Math.round(py) - 5, 1, 1, '#f0c8a8'); }
  }

  // ------------------------------------------------------------ LES PROMENEURS
  const PEAUX = ['#f0c8a8', '#e8b890', '#d8a07a', '#c08060', '#8a5a3a', '#f6d8c0'], CHEVEUX = ['#2a1d1a', '#5a3424', '#8a5a2a', '#d8a040', '#e8e4ec', '#a83a2a', '#1d1626'];
  const HABITS = ['#c8343a', '#2c6aa8', '#3a8a4a', '#e8b54a', '#8a3a8a', '#e86a8a', '#4a4a6a', '#2a8a8a', '#f08a3a', '#f4ecd8'];
  const BALLONS = ['#e83050', '#2c6aa8', '#e8b440', '#c860e8', '#3ac878'];
  function foule(n, graine) {
    const r = PX.rng(graine), out = [];
    for (let k = 0; k < n; k++) {
      const cfg = { peau: pick(r, PEAUX), cheveux: pick(r, CHEVEUX), coiffure: pick(r, ['court', 'boucles', 'meche', 'degrade', 'chignon', 'court']), yeux: '#2a1d2e',
        veste: pick(r, HABITS), echarpe: r() < 0.6 ? pick(r, HABITS) : undefined, pantalon: pick(r, ['#2a2a3a', '#3a4a6a', '#4a3a2a', '#2a3a5a', '#5a2a3a']), chaussures: '#2a2026' };
      if (r() < 0.15) cfg.barbe = 'courte';
      if (r() < 0.3) cfg.coupe = 'robe';
      const oreilles = r() < 0.4; if (!oreilles && r() < 0.35) { cfg.chapeau = pick(r, ['bonnet', 'casquette', 'beret']); cfg.couleurChapeau = pick(r, HABITS); }
      out.push({ spr: Sprites.person(cfg), oreilles, ballon: r() < 0.28 ? pick(r, BALLONS) : null });
    }
    return out;
  }

  // ============================================================ LA MONTÉE (la grande rue, en perspective)
  // La caméra suit le couple de dos, un peu en hauteur : la grande rue file droit devant, jusqu'à la grande arche
  // qui la ferme tout au bout. Le château est derrière : on ne le voit pas encore (il sera la grande découverte).
  // Un point du monde (X : à droite de l'axe de la rue ; Y : sa hauteur ; z : sa distance depuis l'entrée) se
  // dessine en x = cx + F0·X / Z et y = hy + F0·(camH − Y) / Z, où Z = z − zc est sa distance à la caméra ; zc avance
  // avec le couple, qui reste toujours à Z = F0 (à l'échelle 1, au bas de l'écran).
  // Les immeubles des deux trottoirs sont dessinés colonne par colonne, comme dans les vieux jeux en 3D : chacun
  // avance plus ou moins sur le trottoir, et on voit le flanc de ceux qui dépassent (du relief) ; de loin, on pioche
  // dans des copies réduites des façades (sinon elles scintillent), et elles se fondent dans la brume du soir.
  // La rue est dessinée Q fois plus fin que le reste du jeu (Q = 2), directement à l'écran : les façades, le sol et
  // les personnages glissent par demi-pixels quand on avance, au lieu de sauter d'un gros pixel à l'autre. Les
  // coordonnées restent celles du jeu (le dessin est simplement agrandi Q fois).
  let T = null;
  const F0 = 200, HT = 150, PMAX = 24; // l'échelle 1 ; la hauteur des bandes de façades ; l'avancée maximale d'un immeuble
  const BRUME = '#3a2e6a';
  // une couleur fondue dans la brume (gardée en mémoire : on en calcule des centaines à chaque image)
  const VOILES = new Map();
  const voile = (col, b) => { const q = Math.round(clamp(b) * 32); if (!q) return col; const k = col + q; let v = VOILES.get(k); if (!v) { v = PX.mix(col, BRUME, q / 32); VOILES.set(k, v); } return v; };
  const brume = (Z) => clamp((Z - 380) / 1500) * 0.75; // la brume du soir, selon la distance
  const PROCHE = 360; // plus près que ça, on voit les rayures des pavés et les joints des dalles (plus loin, elles scintilleraient)
  function lancer(J, o) {
    T = { J, fin: o.fin, t: 0, phase: 'marche', zc: 0, v: 0, pas: 0, immobile: 0, coeurs: [], feux: [], prochainFeu: 1.4, fumees: [], notes: [], ballons: [], prochainBallon: 1.2, magie: [], V: { w: J.V.w, h: J.V.h }, cache: {} };
    construire(T);
    J.vue = vue; J.cinematique = true;
    // c'est le joueur qui avance (le joystick reste là, les autres boutons s'effacent)
    document.body.classList.remove('cinema'); document.body.classList.add('balade');
  }
  // les copies réduites d'une bande de façades : niv[b][a] est réduite 2^a fois en largeur et 2^b fois en hauteur
  // (chaque fois de moitié, en moyennant les pixels). Vue de biais, une façade se serre bien plus en largeur qu'en
  // hauteur : on prend pour chaque colonne de l'écran la copie qui lui va, ni trop fine (sinon elle grésille quand on
  // avance) ni trop floue.
  const NA = 7, NB = 3;
  function reductions(c) {
    const moitie = (a, larg) => {
      const b = PX.canvas(larg ? Math.ceil(a.width / 2) : a.width, larg ? a.height : Math.ceil(a.height / 2)), g = b.getContext('2d');
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(a, 0, 0, b.width, b.height); return b;
    };
    const niv = [[c]];
    for (let b = 1; b < NB; b++) niv.push([moitie(niv[b - 1][0], false)]);
    for (const ligne of niv) while (ligne.length < NA) ligne.push(moitie(ligne[ligne.length - 1], true));
    return niv;
  }
  // une rangée d'immeubles collés : une longue bande (les façades, et la lumière de leurs fenêtres et vitrines), et
  // chaque immeuble (sa place dans la bande, sa hauteur, son toit, sa couleur, de combien il avance sur le trottoir)
  function rangee(r, L, noms, n0) {
    const styles = ['mansarde', 'pignon', 'corniche', 'tourelle', 'mansarde', 'corniche'];
    const c = PX.canvas(L, HT), g = c.getContext('2d'), lc = PX.canvas(L, HT), lg = lc.getContext('2d'), segs = [];
    let pPrec = -1;
    for (let x = 0, n = n0; x < L;) {
      const f = facade(r, 54 + r.int(34), 92 + r.int(46), pick(r, styles), noms[n++ % noms.length]), y = HT - f.h;
      g.drawImage(f.img, x, y);
      for (const [lx, ly, rr, col] of f.lum) { const q = Math.max(3, Math.round(rr * 0.8)); lg.drawImage(halo(q, col), Math.round(x + lx - q), Math.round(y + ly - q)); }
      let p = r.int(5) * 6; if (p === pPrec) p = (p + 6 + r.int(2) * 6) % 30; pPrec = p;
      segs.push({ u0: x, w: f.w - 2, h: f.h, toit: f.toit, style: f.style, mur: f.mur, p });
      x += f.w - 2;
    }
    // la lumière des fenêtres et des vitrines, ajoutée une fois pour toutes à la bande
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(lc, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    return { niv: reductions(c), segs };
  }
  // le flanc d'un immeuble qui dépasse de ses voisins : un mur un peu plus sombre, ses étages, une petite fenêtre
  // allumée, l'arête éclairée, la neige sur le rebord du toit
  function flanc(sg) {
    if (sg.flanc) return sg.flanc;
    const hs = Math.max(30, sg.h - sg.toit), { c, P } = mk(PMAX + 2, hs), base = PX.shade(sg.mur[0], -0.24), r = PX.rng(sg.u0 + 7);
    P.rect(0, 0, PMAX + 2, hs, base);
    for (let y = 3; y < hs - 40; y += 25) {
      P.hline(0, y + 21, PMAX + 2, PX.shade(base, 0.12)); P.hline(0, y + 22, PMAX + 2, PX.shade(base, -0.16));
      if (r() < 0.65) { P.rect(6, y + 5, 6, 12, PX.shade(base, -0.32)); P.rect(7, y + 6, 4, 10, r() < 0.7 ? '#ffd890' : '#2a3060'); }
    }
    P.rect(0, hs - 38, PMAX + 2, 38, PX.shade(base, -0.14)); P.hline(0, hs - 38, PMAX + 2, PX.shade(base, 0.1));
    P.vline(0, 0, hs, sg.mur[2]); P.vline(1, 0, hs, PX.shade(sg.mur[2], -0.1));
    P.rect(0, 0, PMAX + 2, 2, '#eef3fb');
    return (sg.flanc = c);
  }
  // LA GRANDE ARCHE qui ferme la rue : un grand bâtiment de briques rouges et de pierre crème (rien à voir avec le
  // château rose et bleu, qu'on ne doit pas deviner), aux toits de cuivre vert-de-gris, une arche immense ouverte sur une
  // lumière dorée (on ne voit pas ce qu'il y a derrière…), la tour de l'horloge et son étoile, deux tourelles, des
  // fenêtres allumées, des guirlandes, une couronne de Noël, des sapins. Renvoie le dessin, ses lumières, l'ouverture.
  function arche(w, h, xr) {
    const { c, P } = mk(w, h), lum = [], amp = [], m = Math.round(w / 2), ow = 2 * xr - 30, oh = 112, ry = 32, oy = h - oh, corps = h - 150;
    const PIERRE = ['#4a2e22', '#8a7058', '#c8b08a', '#dccaa4', '#efe2c8', '#fbf4e4']; // les moulures, en pierre crème
    const BRIQUE = ['#3e1814', '#5a221c', '#782e24', '#94402e', '#ac523a', '#c46a4a', '#d8866a'];
    const CUIVRE = ['#14302c', '#1e4640', '#2a5e54', '#3a786a', '#529482', '#74b29e', '#9ccdb8']; // les toits, vert-de-gris
    // un mur de briques (des joints sombres, une brique sur deux décalée, quelques briques plus foncées)
    const brique = (x, y, y0, l) => { const rang = Math.floor((y - y0) / 4), joint = (y - y0) % 4 === 3 || (x + (rang % 2) * 4) % 8 === 0; return joint ? ton(BRIQUE, l - 0.24) : ton(BRIQUE, l + ((x * 7 + rang * 13) % 5 === 0 ? -0.08 : 0)); };
    // les deux tourelles des coins et la tour de l'horloge (derrière la façade)
    const tourelle = (x, haut, larg, flamme) => {
      for (let xx = -larg; xx <= larg; xx++) for (let y = haut; y < corps; y++) P.px(x + xx, y, brique(x + xx, y, haut, 0.72 - xx / larg * 0.3));
      const hc = Math.round(larg * 2.6); for (let j = 0; j < hc; j++) { const d = Math.round((1 - j / hc) * (larg + 2)); for (let i = -d; i <= d; i++) P.px(x + i, haut - 1 - j, ton(CUIVRE, 0.66 - i / (d + 0.5) * 0.44 + (j % 4 === 0 ? 0.08 : 0))); }
      P.hline(x - larg - 2, haut - 1, larg * 2 + 5, OR[3]); P.vline(x, haut - hc - 7, 7, OR[3]); for (let k = 0; k < 4; k++) P.hline(x + 1, haut - hc - 7 + k, 6 - k, flamme);
      P.rect(x - 2, haut + 8, 5, 9, '#3a1a3a'); P.rect(x - 1, haut + 9, 3, 7, '#ffd890'); lum.push([x, haut + 12, 9, '#ffcf80']);
    };
    tourelle(14, corps - 34, 10, '#e8303a'); tourelle(w - 15, corps - 34, 10, '#f8d040');
    { const tw = 34, t0 = 34; // la tour de l'horloge
      for (let xx = -tw; xx <= tw; xx++) for (let y = t0; y < corps; y++) P.px(m + xx, y, brique(m + xx, y, t0, 0.76 - Math.abs(xx) / tw * 0.28));
      for (let xx = -tw; xx <= tw; xx++) { P.px(m + xx, t0, PIERRE[4]); P.px(m + xx, t0 + 1, PIERRE[2]); } // la corniche de la tour
      for (let j = 0; j < 30; j++) { const d = Math.round((1 - j / 30) ** 1.2 * (tw + 4)); for (let i = -d; i <= d; i++) P.px(m + i, t0 - 1 - j, ton(CUIVRE, 0.68 - i / (d + 0.5) * 0.44 + ((j + Math.abs(i)) % 4 === 0 ? 0.1 : 0))); }
      P.hline(m - tw - 4, t0 - 1, tw * 2 + 9, OR[3]); P.hline(m - tw - 3, t0 - 2, tw * 2 + 7, OR[2]);
      for (const [dx, dy] of [[0, -3], [0, -2], [-2, 0], [-1, 0], [1, 0], [2, 0], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0], [0, 2], [-3, 0], [3, 0]]) P.px(m + dx, 3 + dy, OR[5]);
      lum.push([m, 3, 14, '#fff0a0']);
      const hy0 = t0 + 22; P.ellipse(m, hy0, 17, 17, OR[2]); P.ellipse(m, hy0, 15, 15, '#fff8e8'); P.ellipse(m, hy0, 13, 13, '#f8f0dc');
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; P.px(Math.round(m + Math.cos(a) * 11), Math.round(hy0 + Math.sin(a) * 11), '#5a3a2a'); }
      line(P, m, hy0, m - 1, hy0 - 9, '#2a1a1a'); line(P, m, hy0, m + 5, hy0 - 3, '#2a1a1a'); P.px(m, hy0, OR[3]); // midi moins cinq
      lum.push([m, hy0, 20, '#fff4d0']);
      for (const sx of [-1, 1]) { P.rect(m + sx * 24 - 3, t0 + 6, 7, 14, '#3a1a3a'); P.rect(m + sx * 24 - 2, t0 + 7, 5, 12, '#ffd890'); lum.push([m + sx * 24, t0 + 13, 8, '#ffcf80']); } }
    // la façade : des briques rouges, plus claires au centre (là où la lumière de l'arche les éclaire), et deux
    // bandeaux de pierre crème
    for (let x = 0; x < w; x++) { const l = 0.78 - Math.abs(x - m) / w * 0.5; for (let y = corps; y < h; y++) P.px(x, y, brique(x, y, corps, l)); }
    for (const by of [corps + 50, h - 50]) { P.rect(0, by, w, 3, PIERRE[4]); P.hline(0, by + 3, w, PIERRE[1]); }
    // la corniche, la balustrade enneigée
    P.rect(0, corps - 3, w, 4, PIERRE[4]); P.hline(0, corps, w, PIERRE[1]);
    for (let x = 3; x < w - 3; x += 6) P.rect(x, corps - 11, 3, 8, PIERRE[3]);
    P.rect(0, corps - 14, w, 3, PIERRE[4]); P.hline(0, corps - 15, w, '#eef3fb'); P.hline(0, corps - 14, w, '#eef3fb');
    // le bandeau sous la corniche, avec sa guirlande de lumières
    for (let x = 2; x < w - 2; x += 4) { const y = corps + 5 + Math.round(Math.sin(x / 13) * 2); P.px(x, y, '#1d5a34'); P.px(x, y + 1, LUMIERES[(x >> 2) % 5]); amp.push([x, y + 1]); }
    // les fenêtres de l'étage et les vitrines du rez-de-chaussée, toutes allumées (de part et d'autre de l'arche)
    for (let x = 22; x < w - 18; x += 30) {
      if (Math.abs(x - m) < ow / 2 + 16) continue;
      const fy = corps + 16; P.rect(x - 7, fy, 15, 28, PIERRE[0]); P.ellipse(x, fy, 7, 6, PIERRE[0]); P.rect(x - 6, fy + 1, 13, 26, '#ffd890'); P.ellipse(x, fy + 1, 6, 5, '#ffd890');
      P.vline(x, fy - 4, 31, '#d8a050'); P.hline(x - 6, fy + 13, 13, '#d8a050'); P.hline(x - 8, fy + 28, 17, '#eef3fb'); lum.push([x, fy + 13, 13, '#ffcf80']);
      P.ellipse(x, fy + 7, 3, 3, '#1e5a34'); P.px(x, fy + 10, '#c8343a');
      const gy = h - 44; P.rect(x - 9, gy, 19, 44, PIERRE[0]); P.ellipse(x, gy, 9, 6, PIERRE[0]); P.rect(x - 8, gy + 1, 17, 43, '#ffcf72'); P.ellipse(x, gy + 1, 8, 5, '#ffcf72'); P.dither(x - 8, gy + 4, 17, 40, '#fff0c0', 3);
      lum.push([x, gy + 22, 18, '#ffcf80']);
      for (let k = 0; k < 3; k++) P.ellipse(x - 5 + k * 5, h - 4, 2, 3, ['#c8343a', '#2c6aa8', OR[3]][k]);
    }
    // l'arche : une ouverture immense en anse de panier, pleine d'une lumière dorée
    const ox0 = Math.round(m - ow / 2);
    for (let y = oy - ry; y < h; y++) {
      const d = y < oy ? Math.round(Math.sqrt(Math.max(0, 1 - ((oy - y) / ry) ** 2)) * ow / 2) : Math.round(ow / 2);
      for (let x = -d; x < d; x++) { const q = Math.hypot(x / (ow / 2), (y - h + 20) / (oh + ry)); P.px(m + x, y, PX.mix('#fffbe8', '#f0a040', Math.min(1, q * 0.85))); }
    }
    for (let a = 0; a <= Math.PI; a += 0.006) for (let k = 0; k < 6; k++) P.px(Math.round(m - Math.cos(a) * (ow / 2 + 1 + k)), Math.round(oy - Math.sin(a) * (ry + 1 + k)), k < 2 ? OR[3] : k < 5 ? PIERRE[5] : OR[1]);
    for (const sx of [-1, 1]) for (let y = oy; y < h; y++) for (let k = 0; k < 6; k++) P.px(m + sx * (Math.round(ow / 2) + k) - (sx < 0 ? 1 : 0), y, k < 2 ? OR[3] : k < 5 ? PIERRE[5] : OR[1]);
    // la grande couronne de Noël sur la clé de voûte, et ses rubans
    { const ky = oy - ry - 10; for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; P.ellipse(Math.round(m + Math.cos(a) * 11), Math.round(ky + Math.sin(a) * 11), 3, 3, k % 2 ? '#1e5a34' : '#2c7a4e'); } for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; P.px(Math.round(m + Math.cos(a) * 11), Math.round(ky + Math.sin(a) * 11), k % 2 ? '#e8303a' : OR[4]); amp.push([Math.round(m + Math.cos(a) * 11), Math.round(ky + Math.sin(a) * 11)]); } P.rect(m - 5, ky + 9, 11, 5, '#c8343a'); P.rect(m - 2, ky + 14, 2, 10, '#c8343a'); P.rect(m + 1, ky + 14, 2, 8, '#a82a30'); }
    // les bannières rouges de chaque côté de l'arche, et les deux sapins illuminés au pied
    for (const sx of [-1, 1]) {
      const bx = m + sx * (Math.round(ow / 2) + 16); P.rect(bx - 6, corps + 14, 13, 46, '#1e5a3a'); P.vline(bx - 6, corps + 14, 46, '#2c7a4e'); P.hline(bx - 6, corps + 14, 13, OR[3]);
      for (let k = 0; k < 4; k++) { P.px(bx - 3 + k * 2, corps + 60 + (k % 2), '#1e5a3a'); } P.ellipse(bx, corps + 34, 3, 3, OR[3]); P.px(bx, corps + 34, OR[5]);
      const sxp = m + sx * (Math.round(ow / 2) + 18), sh = 46;
      for (let j = 0; j < sh; j++) { const d = Math.round(j / sh * 12 + (j % 9) / 9 * 3); for (let i = -d; i <= d; i++) P.px(sxp + i, h - sh - 4 + j, ton(SAPIN, 0.55 - i / (d + 0.5) * 0.4)); if (j % 9 === 0) for (let i = -d; i <= d; i += 3) { P.px(sxp + i, h - sh - 4 + j, LUMIERES[(i + 30) % 5]); amp.push([sxp + i, h - sh - 4 + j]); } }
      P.rect(sxp - 2, h - 4, 4, 4, '#4a2e1a'); P.px(sxp, h - sh - 5, OR[5]);
    }
    const img = PX.outline(c, '#1d1430');
    return { img, lum: lum.map(([x, y, rr, col]) => [x + 1, y + 1, rr, col]), amp: amp.map(([x, y]) => [x + 1, y + 1]), ouv: { x: ox0 + 1, y: oy - ry + 1, w: ow, h: oh + ry }, nuit: PX.silhouette(img, BRUME) };
  }
  // ce qu'il y a sur les toits : un chat (assis, ou qui se promène le long du rebord), des pigeons, un orchestre
  // de chats, le père Noël et son traîneau, un bonhomme de neige, une cheminée qui fume
  function traineau() {
    const { c, P } = mk(34, 20);
    P.rect(4, 8, 24, 8, '#c8343a'); P.rect(2, 4, 6, 12, '#c8343a'); P.hline(2, 4, 6, OR[3]); P.hline(4, 8, 24, OR[3]); P.rect(6, 10, 20, 2, OR[2]);
    for (let x = 0; x < 32; x++) P.px(x + 1, 18 - (x < 3 ? 3 - x : x > 28 ? x - 28 : 0), OR[2]); P.vline(8, 16, 2, OR[2]); P.vline(24, 16, 2, OR[2]);
    P.ellipse(20, 6, 6, 5, '#8a5a32'); P.ellipse(19, 5, 4, 3, '#a8743e'); P.rect(18, 0, 3, 3, '#8a5a32'); // la hotte de cadeaux
    P.rect(12, 3, 5, 5, '#2c6aa8'); P.vline(14, 3, 5, OR[3]); P.rect(23, 2, 5, 5, '#3a8a4a'); P.hline(23, 4, 5, OR[3]);
    return PX.outline(c, '#1d1626');
  }
  function bonhommeNeige() {
    const { c, P } = mk(16, 24);
    P.ellipse(8, 18, 6, 5, '#f4f6ff'); P.ellipse(8, 10, 5, 4, '#f4f6ff'); P.ellipse(8, 4, 4, 3, '#f4f6ff'); P.ellipse(6, 17, 3, 3, '#ffffff');
    P.px(7, 3, '#1d1626'); P.px(9, 3, '#1d1626'); P.rect(9, 4, 3, 1, '#f08a2a'); P.hline(5, 7, 7, '#c8343a'); P.vline(10, 7, 4, '#c8343a');
    P.px(8, 10, '#1d1626'); P.px(8, 13, '#1d1626'); P.rect(5, 0, 7, 2, '#1d1626'); P.hline(4, 1, 9, '#1d1626');
    line(P, 3, 10, 0, 7, '#6a4428'); line(P, 13, 10, 15, 7, '#6a4428');
    return PX.outline(c, '#3a4060');
  }
  function cheminee() {
    const { c, P } = mk(10, 16);
    P.rect(1, 3, 8, 13, '#8a4a3a'); for (let y = 4; y < 16; y += 3) for (let x = 1 + ((y / 3) % 2) * 2; x < 9; x += 4) P.rect(x, y, 3, 2, '#9a5444');
    P.rect(0, 1, 10, 3, '#6a3a2e'); P.hline(0, 0, 10, '#eef3fb'); P.hline(0, 1, 10, '#eef3fb');
    return PX.outline(c, '#1d1626');
  }
  function construire(S) {
    const W = S.V.w, H = S.V.h, r = PX.rng(1955);
    S.Q = Math.max(1, Math.min(2, S.J.V.s || 1));
    S.cx = Math.round(W / 2); S.hy = Math.round(H * 0.42); S.camH = H - 14 - S.hy;
    S.Xw = Math.round(W * 0.36); S.Xr = Math.round(S.Xw * 0.62);
    S.zA = -160; S.zB = 1150; S.zFin = S.zB - 70; // l'entrée ; la grande arche au bout de la rue ; l'arrivée, sous l'arche
    if (!S.murs) {
      const noms = melange(r, ENSEIGNES);
      S.murs = [rangee(r, S.zB - S.zA, noms, 0), rangee(r, S.zB - S.zA, noms, 9)];
      // chaque immeuble dans le monde, de la caméra vers le fond (à droite, la bande se lit à l'envers)
      S.murs.forEach((M, cote) => { M.segs.forEach((sg) => { if (cote) { sg.z1 = S.zB - sg.u0; sg.z0 = sg.z1 - sg.w; } else { sg.z0 = S.zA + sg.u0; sg.z1 = sg.z0 + sg.w; } }); M.segs.sort((a, b) => a.z0 - b.z0); });
    }
    // le ciel, les étoiles, la cime des arbres du parc à l'horizon
    { const { c, P } = mk(W, S.hy + 1), r2 = PX.rng(3);
      for (let y = 0; y <= S.hy; y++) P.hline(0, y, W, PX.mix('#07061c', '#4a3a84', (y / S.hy) ** 1.6));
      for (let i = 0; i < W * 0.45; i++) P.px(r2.int(W), r2.int(Math.max(1, S.hy - 16)), r2() < 0.2 ? '#ffffff' : '#8a96d0');
      for (let x = 0; x < W; x++) { const h1 = Math.round(S.hy - 6 + Math.sin(x * 0.07) * 2 + Math.sin(x * 0.19 + 1) * 2); P.vline(x, h1, S.hy + 1 - h1, '#1a1840'); P.px(x, h1, '#2c2860'); }
      S.ciel = c; }
    // les attractions qui dépassent des toits (dessinées à chaque image, puis posées dans le monde à l'échelle k)
    S.attr = [
      { f: (g, P, t) => tour(g, P, 20, 196, 170, t), w: 40, h: 200, X: -(S.Xw + 170), z: 700, k: 2.8 },
      { f: (g, P, t) => grandeRoue(g, P, 82, 78, 70, t), w: 164, h: 166, X: S.Xw + 300, z: 1150, k: 2.4 },
      { f: (g, P, t) => elephants(g, P, 50, 128, t), w: 100, h: 130, X: -(S.Xw + 160), z: 1050, k: 2.2 },
      { f: (g, P, t) => montagne(g, P, 110, 160, t, S.cache), w: 220, h: 160, X: S.Xw + 620, z: 1750, k: 2.8 },
      { f: (g, P, t) => montagnesRusses(g, P, 105, 178, t), w: 210, h: 180, X: -(S.Xw + 480), z: 1650, k: 2.4 },
    ].map((a) => Object.assign(a, mk(a.w, a.h)));
    S.arche = arche(2 * S.Xw + 70, 236, S.Xr);
    // à l'entrée, deux mascottes ; les réverbères, les guirlandes en travers de la rue
    S.zPorte = 330;
    S.mascottes = [mascotte(false), mascotte(true)];
    S.rev = reverbere(56); S.lampes = []; for (let z = 200; z < S.zB - 40; z += 140) S.lampes.push(z);
    S.guirlandes = [460, 680, 900];
    // la foule sur les trottoirs (qui monte, qui descend, qui regarde les vitrines)
    S.gens = foule(64, 7).map((p) => {
      const cote = r() < 0.5 ? -1 : 1, X = cote * (r() < 0.82 ? S.Xr + 12 + r() * (S.Xw - S.Xr - 46) : S.Xr - 30 + r() * 18), m = r();
      const dir = m < 0.38 ? 'down' : m < 0.7 ? 'up' : r() < 0.5 ? 'down' : cote < 0 ? 'left' : 'right';
      return Object.assign(p, { X, z: 120 + r() * (S.zB - 180), dir, v: m < 0.7 ? 12 + r() * 12 : 0, ph: r() * 4 });
    });
    // les amis de l'aventure, sur les trottoirs : ils sautent et lancent des cœurs quand le couple arrive
    const P5 = CONFIG.caramel.persos, AP = CONFIG.arendelle.persos, spr = (cfg) => (cfg.espece ? Betes.perso(cfg) : Sprites.person(cfg));
    const remy = new Resto.Remy({ x: 0, y: 0, h: 0, visible: true }), pin = Atelier.pinocchio({}), ji = Atelier.jiminy(), X1 = S.Xr + 24;
    S.amis = [
      { spr: Neige.olaf(), X: -X1, z: 470 },
      { spr: spr(Object.assign({}, AP.anna, { modele: Neige.MODELES.anna })), X: X1, z: 580 },
      { spr: spr(Object.assign({}, AP.elsa, { modele: Neige.MODELES.elsa })), X: X1 + 20, z: 592 },
      { spr: spr(CONFIG.animaux.robin), X: -X1, z: 690 },
      { spr: spr(P5.linguini), X: X1, z: 790, extra: (g, ix, iy, img, t) => { remy.x = ix + img.width / 2; remy.y = iy + 3; remy.t = t; g.save(); remy.draw(g); g.restore(); } },
      { spr: spr(CONFIG.chasse.geppettoCfg), X: -X1 - 8, z: 890, extra: (g, ix, iy, img) => { g.drawImage(pin, ix + img.width + 2, iy + img.height - pin.height); g.drawImage(ji, ix - 8, iy - 2); } },
    ].map((a, k) => Object.assign(a, { saut: 0, bonds: 0, vu: false, ph: k, c: PX.canvas(64, 72) }));
    // la vie sur les toits
    { // (refait à chaque fois : les positions dépendent de la largeur de l'écran)
      const chats = ['roux', 'blanc', 'gris', 'tigre', 'siamois', 'matou'].map((n) => Sprites.cat(n)), pig = Object.values(Sprites.pigeon())[0];
      const orchestre = ['trompette', 'contrebasse', 'clarinette'].map((k) => Sprites.musicien(k));
      const pere = Sprites.person({ peau: '#f0c8a8', cheveux: '#f4f4f8', coiffure: 'court', barbe: 'courte', yeux: '#2a1d2e', veste: '#c8343a', echarpe: '#f4f4f8', pantalon: '#c8343a', chaussures: '#1d1626', chapeau: 'bonnet', couleurChapeau: '#c8343a' });
      S.toits = []; S.cheminees = [];
      const fait = {};
      S.murs.forEach((M, cote) => M.segs.forEach((sg) => {
        if (sg.z0 < 140 || sg.z1 > S.zB - 40) return;
        const sgn = cote ? 1 : -1, X = sgn * (S.Xw - sg.p + 3), Y = sg.h - 1, z = (sg.z0 + sg.z1) / 2, plat = sg.style === 'corniche' || sg.style === 'mansarde';
        if (!plat) { if (r() < 0.6) S.cheminees.push({ X: sgn * (S.Xw - sg.p + 12), Y: sg.h - sg.toit + 2, z: sg.z0 + 12 + r() * (sg.w - 24), sgn, t: r() }); return; }
        if (!fait.orchestre && z > 380 && sg.w > 64) { fait.orchestre = true; S.toits.push({ type: 'orchestre', X, Y, z, frames: orchestre, t: 0 }); return; }
        if (!fait.pere && z > 640) { fait.pere = true; S.toits.push({ type: 'pere', X, Y, z, spr: pere, sgn }); return; }
        if (!fait.bonhomme && z > 260 && r() < 0.3) { fait.bonhomme = true; S.toits.push({ type: 'bonhomme', X, Y, z }); return; }
        const q = r();
        if (q < 0.62) S.toits.push({ type: 'chat', X, Y, z: sg.z0 + 10 + r() * (sg.w - 20), spr: pick(r, chats), ph: r() * 6, marche: r() < 0.35 ? { a: sg.z0 + 8, b: sg.z1 - 8, v: (r() < 0.5 ? -1 : 1) * (7 + r() * 5) } : null });
        else if (q < 0.85) S.toits.push({ type: 'pigeons', X, Y, z, spr: pig, n: 2 + r.int(2), ph: r() * 6 });
        else S.cheminees.push({ X: sgn * (S.Xw - sg.p + 12), Y: sg.h - 2, z, sgn, t: r() });
      }));
      S.imgs = { traineau: traineau(), bonhomme: bonhommeNeige(), cheminee: cheminee() };
    }
    // la neige qui tombe, doucement, et un léger vignettage
    S.flocons = Array.from({ length: Math.round(W * 0.16) }, () => ({ x: r() * W, y: r() * H, v: 9 + r() * 20, ph: r() * 6, k: r() < 0.22 ? 2 : 1 }));
    { const { c, g } = mk(W, H), vg = g.createRadialGradient(W / 2, H * 0.42, H * 0.36, W / 2, H * 0.42, W * 0.72); vg.addColorStop(0, 'rgba(6,4,20,0)'); vg.addColorStop(1, 'rgba(6,4,20,0.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); S.vignette = c; }
    S.ismae = Entites.SPR.ismae; S.loane = Sprites.person(Object.assign({}, CONFIG.loane, CONFIG.finale.tenue)); S.georges = Entites.SPR.georges;
    S.buf = PX.canvas(W * S.Q, H * S.Q); S.calque = PX.canvas(W * S.Q, H * S.Q);
    S.sol = sol(S);
  }
  // le sol, une fois pour toutes (il ne change pas quand on avance : la rue est droite) : la chaussée pavée, les
  // trottoirs dallés, les bordures et la neige qui les longe, la lumière des vitrines sur les trottoirs, la brume au
  // loin ; ligne par ligne, en Q fois plus fin. Ce qui bouge (les rayures des pavés, les joints des dalles, la lumière
  // de l'arche) est ajouté à chaque image.
  function sol(S) {
    const W = S.V.w, H = S.V.h, Q = S.Q, hy = S.hy, cx = S.cx, h0 = hy + 1, c = PX.canvas(W * Q, (H - h0) * Q), g = c.getContext('2d');
    const X = (v) => Math.round(v * Q);
    for (let yb = 0; yb < c.height; yb++) {
      const Z = F0 * S.camH / (h0 + (yb + 0.5) / Q - hy), s = F0 / Z, b = brume(Z), col = (k) => voile(k, b);
      const xr = S.Xr * s, xw = S.Xw * s, bw = Math.max(1, X(2.5 * s)), nw = Math.max(1, X(3 * s)), g0 = X(cx - xr), d0 = X(cx + xr);
      g.fillStyle = col('#585470'); g.fillRect(0, yb, W * Q, 1);
      g.fillStyle = col(Z < PROCHE ? '#3e3a52' : '#423d56'); g.fillRect(g0, yb, d0 - g0, 1);
      g.fillStyle = col('#4e4966'); g.fillRect(X(cx - 7 * s), yb, Math.max(1, X(14 * s)), 1); // la bande pavée du milieu
      g.fillStyle = col('#9a96b0'); g.fillRect(g0 - bw, yb, bw, 1); g.fillRect(d0, yb, bw, 1);
      g.fillStyle = col('#dfe6f2'); g.fillRect(g0 - bw - nw, yb, nw, 1); g.fillRect(d0 + bw, yb, nw, 1); // la neige le long des bordures
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = `rgba(255,190,110,${(0.12 * (1 - b)).toFixed(3)})`; g.fillRect(X(cx - xw), yb, X(26 * s), 1); g.fillRect(X(cx + xw - 26 * s), yb, X(26 * s), 1);
      g.globalCompositeOperation = 'source-over';
    }
    return c;
  }
  const vue = {
    update(dt) { if (T) majMontee(dt); else if (F) majFinal(dt); },
    draw(g, V) { if (!T && F) dessinFinal(g, V); },
    // la montée se dessine en plus fin, directement sur l'écran (w × h : la taille de l'image à l'écran)
    ecran(eg, w, h) { if (!T) return false; dessinMontee(); eg.save(); eg.setTransform(1, 0, 0, 1, 0, 0); eg.imageSmoothingEnabled = false; eg.drawImage(T.buf, 0, 0, w, h); eg.restore(); return true; },
    joystick: true, action() {}, // (le joystick marche pendant la montée : c'est le joueur qui fait avancer le couple)
  };
  function majMontee(dt) {
    const S = T; S.t += dt;
    if (S.V.w !== S.J.V.w || S.V.h !== S.J.V.h) { S.V = { w: S.J.V.w, h: S.J.V.h }; construire(S); }
    if (S.phase === 'marche') {
      // le couple avance quand le joueur pousse le joystick (dans n'importe quel sens : la rue ne va que vers
      // l'arche), en démarrant et en s'arrêtant en douceur ; jusque sous l'arche… et il entre dans la lumière
      const I = S.J.input, pousse = Math.hypot(I.x, I.y) > 0.25 && S.t > 0.8;
      S.v += ((pousse ? 84 : 0) - S.v) * Math.min(1, dt * (pousse ? 3.5 : 6)); if (!pousse && S.v < 0.5) S.v = 0;
      S.zc = Math.min(S.zFin, S.zc + S.v * dt); S.pas += S.v * dt / 9; S.immobile = S.v < 2 ? S.immobile + dt : 0;
      if (S.zc >= S.zFin) { S.phase = 'lumiere'; S.tA = 0; Musique.magie(); }
    } else { S.tA += dt; if (S.tA > 1.1) { const J = S.J, fin = S.fin; T = null; image(J, fin); return; } }
    for (const p of S.gens) {
      if (!p.v) continue;
      p.z += (p.dir === 'up' ? 1 : -1) * p.v * dt;
      if (p.dir === 'down' && p.z - S.zc < 60) { const z = S.zB - 60 - Math.random() * 240; p.z = z - S.zc > 140 ? z : -9999; } // passé derrière la caméra : il repart du fond de la rue (jamais derrière l'arche)
      if (p.dir === 'up' && p.z > S.zB - 40) p.z = S.zc + 70;
    }
    for (const a of S.amis) {
      if (a.saut > 0) a.saut = Math.max(0, a.saut - dt);
      if (!a.vu && a.z - (S.zc + F0) < 190) { a.vu = true; a.saut = 0.4; a.bonds = 2; Musique.foule(0.35); for (let k = 0; k < 5; k++) S.coeurs.push({ X: a.X + (k - 2) * 5, Y: 40, z: a.z, vy: 18 + k * 3, t: 0 }); }
      if (a.vu && a.saut <= 0 && a.bonds > 0) { a.bonds--; a.saut = 0.4; }
    }
    for (const c of S.coeurs) { c.t += dt; c.Y += c.vy * dt; } S.coeurs = S.coeurs.filter((c) => c.t < 1.4);
    // sur les toits : les chats qui se promènent, l'orchestre et ses notes, les cheminées qui fument
    for (const q of S.toits) {
      if (q.type === 'chat' && q.marche) { const m = q.marche; q.z += m.v * dt; if (q.z < m.a || q.z > m.b) { m.v = -m.v; q.z = clamp(q.z, m.a, m.b); } }
      if (q.type === 'orchestre') { q.t -= dt; if (q.t <= 0 && q.z - S.zc > 60) { q.t = 0.45; S.notes.push({ X: q.X + (Math.random() - 0.5) * 8, Y: q.Y + 24, z: q.z + (Math.random() - 0.5) * 30, t: 0, v: Math.random() < 0.5 ? 0 : 1 }); } }
    }
    for (const n of S.notes) { n.t += dt; n.Y += 12 * dt; } S.notes = S.notes.filter((n) => n.t < 1.8);
    for (const ch of S.cheminees) { ch.t -= dt; if (ch.t <= 0 && ch.z - S.zc > 40) { ch.t = 0.5; S.fumees.push({ X: ch.X, Y: ch.Y + 14, z: ch.z, t: 0, sgn: ch.sgn }); } }
    for (const f of S.fumees) { f.t += dt; f.Y += 9 * dt; f.X += f.sgn * 3 * dt; } S.fumees = S.fumees.filter((f) => f.t < 2.6);
    // des ballons qui s'échappent de la foule et montent dans le ciel
    S.prochainBallon -= dt;
    if (S.prochainBallon <= 0) {
      S.prochainBallon = 0.9 + Math.random() * 1.1;
      const qui = S.gens.filter((p) => p.z - S.zc > 160 && p.z - S.zc < 560);
      if (qui.length) { const p = qui[Math.floor(Math.random() * qui.length)]; S.ballons.push({ X: p.X + 4, Y: 30, z: p.z, col: BALLONS[Math.floor(Math.random() * BALLONS.length)], vy: 15 + Math.random() * 8, ph: Math.random() * 6 }); }
    }
    for (const b of S.ballons) b.Y += b.vy * dt; S.ballons = S.ballons.filter((b) => b.Y < 420 && b.z - S.zc > 30);
    // la neige
    for (const f of S.flocons) { f.y += f.v * dt * (f.k === 2 ? 1.4 : 1); f.x += Math.sin(S.t * 1.3 + f.ph) * 6 * dt + (f.x - S.cx) * 0.06 * dt * (S.v / 82); if (f.y > S.V.h + 2) { f.y = -2; f.x = Math.random() * S.V.w; } if (f.x < -4 || f.x > S.V.w + 4) { f.x = Math.random() * S.V.w; f.y = -2; } }
    // la magie qui monte de derrière l'arche (quelque chose brille, là-bas…), et de petits feux d'artifice au loin
    if (Math.random() < dt * 14) S.magie.push({ u: Math.random() - 0.5, y: 0, v: 8 + Math.random() * 10, t: 0, max: 1.6 + Math.random(), col: Math.random() < 0.5 ? '#fff4b0' : '#ffd0f0' });
    for (const q of S.magie) { q.t += dt; q.y += q.v * dt; } S.magie = S.magie.filter((q) => q.t < q.max);
    S.prochainFeu -= dt;
    if (S.prochainFeu <= 0) {
      S.prochainFeu = 1.3 + Math.random() * 1.3;
      const x = S.cx + (Math.random() - 0.5) * S.V.w * 0.6, y = S.hy * (0.12 + Math.random() * 0.35), col = pick(Math.random, TEINTES);
      for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, v = 10 + Math.random() * 8; S.feux.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, max: 1 + Math.random() * 0.5, col: i % 3 ? col[0] : col[1] }); }
      Musique.boum(0.25);
    }
    for (const q of S.feux) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 6 * dt; } S.feux = S.feux.filter((q) => q.t < q.max);
  }
  function dessinMontee() {
    const S = T, W = S.V.w, H = S.V.h, t = S.t, cx = S.cx, hy = S.hy, Q = S.Q;
    const g = S.buf.getContext('2d'), P = PX.painter(S.buf);
    g.setTransform(Q, 0, 0, Q, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // arrondi au pixel fin (1/Q de pixel du jeu)
    const R = (v) => Math.round(v * Q) / Q;
    // la projection d'un point du monde, et une image posée dans le monde (pieds au sol, centrée), k unités par pixel
    const proj = (X, Y, z) => { const Z = z - S.zc; if (Z < 12) return null; const s = F0 / Z; return { x: cx + X * s, y: hy + (S.camH - Y) * s, s, Z }; };
    const poser = (im, X, z, k = 1, Y = 0) => {
      const p = proj(X, Y, z); if (!p) return null;
      const e = k * p.s, w = Math.max(1 / Q, R(im.width * e)), h = Math.max(1 / Q, R(im.height * e)), x = R(p.x - w / 2), y = R(p.y - h);
      if (x < W && x + w > 0 && y < H && y + h > 0) { g.imageSmoothingEnabled = e * Q < 0.9; g.drawImage(im, x, y, w, h); g.imageSmoothingEnabled = false; }
      return Object.assign(p, { e, w, h, x0: x, y0: y });
    };
    const ajout = (fn) => { g.globalCompositeOperation = 'lighter'; fn(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
    // 1. le ciel, les étoiles qui scintillent, la lune, les petits feux d'artifice au loin
    g.drawImage(S.ciel, 0, 0);
    for (let i = 0; i < 12; i++) { const x = (i * 97 + 31) % W, y = (i * 53 + 11) % Math.max(1, Math.round(hy * 0.6)); if (Math.sin(t * 2.5 + i * 1.7) > 0.6) { P.px(x - 1, y, '#c8d0ff'); P.px(x + 1, y, '#c8d0ff'); P.px(x, y - 1, '#c8d0ff'); P.px(x, y + 1, '#c8d0ff'); P.px(x, y, '#ffffff'); } }
    lueur(g, W * 0.86, H * 0.11, 32, '#c8d0ff', 0.25); P.ellipse(Math.round(W * 0.86), Math.round(H * 0.11), 7, 7, '#f4f0dc'); P.ellipse(Math.round(W * 0.86) + 3, Math.round(H * 0.11) - 2, 6, 6, '#0e0c2e');
    ajout(() => { for (const q of S.feux) { const a = 1 - q.t / q.max; lueur(g, q.x, q.y, 2, q.col, a * 0.8); g.globalAlpha = a; g.fillStyle = q.col; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); g.globalAlpha = 1; } });
    // 2. les attractions, du plus loin au plus proche (derrière les toits)
    for (const a of S.attr.slice().sort((p, q) => q.z - p.z)) {
      if (a.z - S.zc < 40) continue;
      a.g.clearRect(0, 0, a.w, a.h); a.f(a.g, a.P, t);
      const p = poser(a.c, a.X, a.z, a.k);
      if (p) ajout(() => lueur(g, p.x, p.y - p.h * 0.55, p.h * 0.5, '#ffd890', 0.12));
    }
    // 3. derrière l'arche, une lueur magique rose et dorée, des étincelles qui montent : il y a quelque chose, là-bas
    const pa = proj(0, 0, S.zB), A = S.arche, ea = pa.s, aw = A.img.width * ea, ah = A.img.height * ea;
    ajout(() => {
      const pul = 0.85 + Math.sin(t * 2) * 0.15;
      lueur(g, pa.x, pa.y - ah * 0.95, ah * 1.3, '#c070ff', 0.32 * pul); lueur(g, pa.x, pa.y - ah * 0.85, ah * 0.8, '#ffc0e0', 0.25 * pul);
      for (const q of S.magie) { const x = pa.x + q.u * aw * 0.9 + Math.sin(q.t * 3 + q.u * 9) * 3, y = pa.y - ah * 0.8 - q.y * Math.max(0.6, ea * 1.6), a = 1 - q.t / q.max; lueur(g, x, y, 2.5, q.col, a); g.globalAlpha = a; g.fillStyle = '#ffffff'; g.fillRect(Math.round(x), Math.round(y), 1, 1); g.globalAlpha = 1; }
    });
    // 4. le sol (dessiné une fois pour toutes), et ce qui bouge quand on avance : une rangée de pavés sur deux un peu
    // plus claire et les joints des dalles des trottoirs (de près seulement), la lumière dorée de l'arche sur les pavés.
    // Chacun d'un seul trait de pinceau, en suivant la perspective de la rue.
    g.drawImage(S.sol, 0, hy + 1, W, H - hy - 1);
    { const yDe = (Z) => hy + F0 * S.camH / Z, sDe = (y) => (y - hy) / S.camH, Zbas = F0 * S.camH / (H - hy), zc = S.zc;
      // la chaussée de part et d'autre de la bande du milieu, entre les hauteurs ya et yb (k : sa largeur, en part de la chaussée)
      const chaussee = (ya, yb, k = 1, milieu = 7) => {
        const sa = sDe(ya), sb = sDe(yb);
        g.moveTo(cx - S.Xr * k * sa, ya); g.lineTo(cx - milieu * sa, ya); g.lineTo(cx - milieu * sb, yb); g.lineTo(cx - S.Xr * k * sb, yb); g.closePath();
        g.moveTo(cx + milieu * sa, ya); g.lineTo(cx + S.Xr * k * sa, ya); g.lineTo(cx + S.Xr * k * sb, yb); g.lineTo(cx + milieu * sb, yb); g.closePath();
      };
      g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgb(7,6,8)'; g.beginPath(); // '#3e3a52' → '#45405a'
      for (let k = Math.floor((zc + Zbas) / 9); k * 9 < zc + PROCHE; k++) {
        if (k % 2 === 0) continue;
        const Z0 = Math.max(Zbas, k * 9 - zc), Z1 = Math.min(PROCHE, k * 9 + 9 - zc); if (Z1 <= Z0) continue;
        chaussee(R(yDe(Z1)), R(yDe(Z0)));
      }
      g.fill();
      g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(214,213,219)'; g.beginPath(); // '#585470' → '#4a4660'
      for (let m = Math.ceil((zc + Zbas) / 18); m * 18 < zc + PROCHE; m++) {
        const y = R(yDe(m * 18 - zc)); if (y >= H) continue;
        const bord = (S.Xr + 5.5) * sDe(y + 0.5); g.rect(0, y, cx - bord, 1); g.rect(cx + bord, y, W - cx - bord, 1);
      }
      g.fill();
      g.globalCompositeOperation = 'lighter';
      const Zl = Math.max(Zbas, S.zB - zc - 320), Zh = S.zB - zc;
      if (Zh > Zl) {
        const ya = yDe(Zh), yb = yDe(Zl), gr = g.createLinearGradient(0, ya, 0, yb);
        for (let i = 0; i <= 8; i++) { const y = ya + (yb - ya) * i / 8, pres = S.zB - zc - F0 * S.camH / Math.max(0.01, y - hy); gr.addColorStop(i / 8, `rgba(255,214,140,${clamp(0.3 * (1 - pres / 320), 0, 0.3).toFixed(3)})`); }
        g.fillStyle = gr; g.beginPath(); chaussee(ya, yb, 0.9, 0); g.fill();
      }
      g.globalCompositeOperation = 'source-over'; }
    // 5. la grande arche au bout de la rue (elle cache tout ce qu'il y a derrière), ses lumières, sa lumière dorée
    { const p = poser(A.img, 0, S.zB, 1);
      if (p) {
        const bz = brume(p.Z); if (bz > 0.02) { g.globalAlpha = bz; g.imageSmoothingEnabled = p.e * Q < 0.9; g.drawImage(A.nuit, p.x0, p.y0, p.w, p.h); g.imageSmoothingEnabled = false; g.globalAlpha = 1; }
        const o = A.ouv, ox = p.x0 + (o.x + o.w / 2) * p.e, oyc = p.y0 + (o.y + o.h * 0.6) * p.e;
        ajout(() => {
          lueur(g, ox, oyc, o.w * p.e * 0.75, '#ffe0a0', 0.4);
          for (const [lx, ly, rr, col] of A.lum) lueur(g, p.x0 + lx * p.e, p.y0 + ly * p.e, Math.max(2, rr * p.e * 0.8), col, 0.55 * (1 - bz * 0.6));
          for (const [bx, by] of A.amp) if (Math.sin(t * 4 + bx * 1.7 + by) > 0.2) lueur(g, p.x0 + bx * p.e, p.y0 + by * p.e, Math.max(1.5, 3 * p.e), LUMIERES[(bx + by) % 5], 0.8);
          for (let i = 0; i < 18; i++) { const u = ((i * 0.618 + t * 0.07) % 1), v = ((i * 0.377 + t * (0.1 + (i % 3) * 0.05)) % 1), x = p.x0 + (o.x + u * o.w) * p.e, y = p.y0 + (o.y + (1 - v) * o.h) * p.e; if (Math.sin(t * 7 + i * 2.1) > 0) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(p.e)), Math.max(1, Math.round(p.e))); lueur(g, x, y, Math.max(2, 3 * p.e), '#fff4c0', 0.6); } }
        });
      } }
    // 6. les immeubles, colonne par colonne (en colonnes fines : Q par pixel du jeu) : pour chaque colonne, le premier
    // immeuble que l'on y voit (sa façade, ou le flanc de celui qui dépasse de ses voisins). Ce calque est en pixels fins.
    const cg = S.calque.getContext('2d'); cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalCompositeOperation = 'source-over'; cg.globalAlpha = 1; cg.clearRect(0, 0, S.calque.width, S.calque.height); cg.imageSmoothingEnabled = false;
    const cols = [], Y = (v) => Math.round(v * Q);
    for (let x = 0; x < W * Q; x++) {
      const dx = (x + 0.5) / Q - cx, cote = dx < 0 ? 0 : 1, m = Math.abs(dx) / F0, M = S.murs[cote];
      const zMin = S.zc + (S.Xw - PMAX) / m; if (zMin > S.zB) continue;
      let hit = null, pPrec = null;
      for (const sg of M.segs) {
        if (sg.z1 < zMin) { pPrec = sg.p; continue; }
        if (pPrec !== null && sg.p > pPrec) { const Z = sg.z0 - S.zc; if (Z > 4) { const X = m * Z; if (X >= S.Xw - sg.p && X <= S.Xw - pPrec) { hit = { flanc: true, Z, v: X - (S.Xw - sg.p), sg }; break; } } }
        const Xf = S.Xw - sg.p, Z = Xf / m, z = S.zc + Z;
        if (Z > 4 && z >= sg.z0 && z <= sg.z1 && z <= S.zB) { hit = { Z, z, sg, Xf }; break; }
        pPrec = sg.p;
      }
      if (!hit) continue;
      const s = F0 / hit.Z, yb = Y(hy + S.camH * s);
      if (hit.flanc) {
        const tex = flanc(hit.sg), yt = Y(hy + (S.camH - tex.height) * s);
        cg.drawImage(tex, Math.min(tex.width - 1, Math.floor(hit.v)), 0, 1, tex.height, x, yt, 1, yb - yt);
        cols.push([x, yt, yb, hit.Z]);
      } else {
        // la copie réduite qui convient : au plus un pixel de la façade par colonne fine, en largeur comme en hauteur
        const du = (hit.Z * hit.Z) / (F0 * hit.Xf) / Q, dv = 1 / (s * Q);
        const a = clamp(Math.ceil(Math.log2(Math.max(1, du)) - 0.15), 0, NA - 1), b = clamp(Math.ceil(Math.log2(Math.max(1, dv)) - 0.15), 0, NB - 1);
        const u = cote ? S.zB - hit.z : hit.z - S.zA, src = M.niv[b][a], su = Math.min(src.width - 1, Math.max(0, Math.floor(u / 2 ** a)));
        const yt = Y(hy + (S.camH - HT) * s);
        cg.drawImage(src, su, 0, 1, src.height, x, yt, 1, yb - yt);
        cols.push([x, yt, yb, hit.Z]);
      }
    }
    // la brume sur les immeubles lointains (par bandes de colonnes de même brume)
    cg.globalCompositeOperation = 'source-atop'; cg.fillStyle = BRUME;
    for (let i = 0; i < cols.length;) {
      const [x0, , , Z0] = cols[i], a = Math.round(brume(Z0) * 48) / 48; let j = i, y0 = Infinity, y1 = -Infinity;
      while (j < cols.length && cols[j][0] === x0 + (j - i) && Math.round(brume(cols[j][3]) * 48) / 48 === a) { y0 = Math.min(y0, cols[j][1]); y1 = Math.max(y1, cols[j][2]); j++; }
      if (a > 0.01) { cg.globalAlpha = a; cg.fillRect(x0, y0, j - i, y1 - y0); }
      i = j;
    }
    cg.globalAlpha = 1; cg.globalCompositeOperation = 'source-over';
    g.drawImage(S.calque, 0, 0, W, H);
    // 7. tout ce qui est posé dans la rue et sur les toits, du plus loin au plus proche
    const items = [], Zde = (z) => z - S.zc;
    const ombre = (p) => { g.fillStyle = 'rgba(10,8,30,0.35)'; g.fillRect(Math.round(p.x - 5 * p.s), Math.round(p.y) - 1, Math.max(2, Math.round(10 * p.s)), Math.max(1, Math.round(2 * p.s))); };
    for (const q of S.gens) {
      if (Zde(q.z) < 40 || q.z > S.zB - 20) continue;
      items.push([Zde(q.z), () => {
        const set = q.spr[q.dir] || q.spr.down, img = q.v ? set.walk[Math.floor((t + q.ph) * 7) % 4] : set.idle, p0 = proj(q.X, 0, q.z);
        if (!p0 || p0.x < -30 || p0.x > W + 30) return;
        ombre(p0); const p = poser(img, q.X, q.z, 1);
        if (!p || p.s < 0.3) return;
        if (q.oreilles) for (const dx of [3, img.width - 5]) P.ellipse(Math.round(p.x0 + dx * p.e), Math.round(p.y0 + p.e), Math.max(1, Math.round(2 * p.e)), Math.max(1, Math.round(2 * p.e)), '#141018');
        if (q.ballon) { const bx = Math.round(p.x0 + (q.dir === 'left' ? 2 : img.width - 3) * p.e), by = Math.round(p.y0 - 16 * p.e + Math.sin(t * 2 + q.ph) * 1.5); line(P, bx, Math.round(p.y0 + 12 * p.e), bx, by + 3, '#d8d8e8'); P.ellipse(bx, by, Math.max(2, Math.round(4 * p.e)), Math.max(2, Math.round(5 * p.e)), q.ballon); }
      }]);
    }
    for (const a of S.amis) {
      if (Zde(a.z) < 40) continue;
      items.push([Zde(a.z), () => {
        const set = a.spr.down || a.spr.right, img = a.saut > 0 ? set.walk[Math.floor(t * 8) % 4] : set.idle, ag = a.c.getContext('2d');
        ag.clearRect(0, 0, a.c.width, a.c.height); const ix = Math.round(32 - img.width / 2), iy = 70 - img.height; ag.drawImage(img, ix, iy); if (a.extra) a.extra(ag, ix, iy, img, t);
        const p0 = proj(a.X, 0, a.z); if (!p0) return; ombre(p0);
        poser(a.c, a.X, a.z, 1, -2 + (a.saut > 0 ? Math.sin(a.saut / 0.4 * Math.PI) * 7 : 0));
      }]);
    }
    for (const z of S.lampes) for (const sg of [-1, 1]) {
      if (Zde(z) < 30) continue;
      items.push([Zde(z), () => { const p = poser(S.rev.img, sg * (S.Xr + 8), z, 1); if (!p) return; ajout(() => { for (const [lx, ly] of S.rev.lum) lueur(g, p.x0 + lx * p.e, p.y0 + ly * p.e, Math.max(3, 15 * p.e), '#ffd890', 0.7 * (1 - brume(p.Z) * 0.5)); }); }]);
    }
    S.mascottes.forEach((im, k) => { const z = S.zPorte - 12; if (Zde(z) > 20) items.push([Zde(z), () => poser(im, (k ? 1 : -1) * (S.Xr - 6), z, 1, Math.abs(Math.sin(t * 3 + k)) * 2)]); });
    for (const z of S.guirlandes) {
      if (Zde(z) < 130) continue; // tout près, elle passe au-dessus de l'écran : elle s'efface avant
      items.push([Zde(z), () => {
        const fond = clamp((Zde(z) - 130) / 150), p0 = proj(0, 0, z); if (!p0) return; const n = Math.max(24, Math.round(S.Xw * p0.s * 1.5));
        g.globalAlpha = fond;
        for (let i = 0; i <= n; i++) {
          const X = -S.Xw + (2 * S.Xw * i) / n, Y = S.camH + 22 - 12 * (1 - (X / S.Xw) ** 2), p = proj(X, Y, z);
          P.px(Math.round(p.x), Math.round(p.y), voile('#2a2638', brume(p.Z)));
          if (i % 3 === 0) { const col = LUMIERES[(i / 3) % 5], q = Math.min(3, Math.max(1, Math.round(1.6 * p.s))); P.rect(Math.round(p.x), Math.round(p.y) + 1, q, q, col); if (Math.sin(t * 4 + i) > -0.3) { ajout(() => lueur(g, p.x + 1, p.y + 2, Math.min(5, Math.max(2, 4 * p.s)), col, 0.6 * (1 - brume(p.Z)) * fond)); g.globalAlpha = fond; } }
        }
        g.globalAlpha = 1;
      }]);
    }
    // les toits
    for (const q of S.toits) {
      if (Zde(q.z) < 40) continue;
      items.push([Zde(q.z), () => {
        if (q.type === 'chat') {
          const im = q.marche ? (q.marche.v < 0 ? q.spr.down : q.spr.up)[Math.floor(t * 5 + q.ph) % 2] : (Math.sin(t * 0.7 + q.ph) > 0.93 ? q.spr.sitBlink : q.spr.sit[Math.floor(t * 1.2 + q.ph) % 2]);
          poser(im, q.X, q.z, 1, q.Y);
        } else if (q.type === 'pigeons') { for (let k = 0; k < q.n; k++) poser(q.spr, q.X, q.z + (k - q.n / 2) * 7, 1, q.Y + (Math.sin(t * 6 + k + q.ph) > 0.8 ? 1 : 0)); }
        else if (q.type === 'orchestre') { q.frames.forEach((fr, k) => poser(fr[Math.floor(t * 6 + k) % fr.length], q.X, q.z + (k - 1) * 16, 1, q.Y)); }
        else if (q.type === 'pere') { poser(S.imgs.traineau, q.X, q.z + 16, 1, q.Y); poser(Math.sin(t * 3) > 0 ? q.spr.down.walk[1] : q.spr.down.idle, q.X, q.z - 6, 1, q.Y + Math.abs(Math.sin(t * 3)) * 2); }
        else if (q.type === 'bonhomme') poser(S.imgs.bonhomme, q.X, q.z, 1, q.Y);
      }]);
    }
    for (const ch of S.cheminees) if (Zde(ch.z) > 40) items.push([Zde(ch.z), () => poser(S.imgs.cheminee, ch.X, ch.z, 1, ch.Y)]);
    for (const f of S.fumees) items.push([Zde(f.z) - 0.5, () => { const p = proj(f.X, f.Y, f.z); if (!p) return; g.globalAlpha = 0.42 * (1 - f.t / 2.6) * (1 - brume(p.Z)); P.ellipse(Math.round(p.x), Math.round(p.y), Math.max(1, Math.round((1.5 + f.t * 1.6) * p.s)), Math.max(1, Math.round((1.3 + f.t * 1.4) * p.s)), '#c9c4d6'); g.globalAlpha = 1; }]);
    for (const n of S.notes) items.push([Zde(n.z) - 0.5, () => { const p = proj(n.X, n.Y, n.z); if (!p) return; g.globalAlpha = Math.min(1, (1 - n.t / 1.8) * 2); g.drawImage(Entites.SPR.notes[n.v], Math.round(p.x + Math.sin(n.t * 4) * 2), Math.round(p.y)); g.globalAlpha = 1; }]);
    for (const b of S.ballons) items.push([Zde(b.z), () => { const p = proj(b.X + Math.sin(t * 1.5 + b.ph) * 3, b.Y, b.z); if (!p) return; const r1 = Math.max(1, Math.round(4 * p.s)), r2 = Math.max(2, Math.round(5 * p.s)); g.globalAlpha = 1 - brume(p.Z) * 0.6; line(P, Math.round(p.x), Math.round(p.y + r2), Math.round(p.x + Math.sin(t * 3 + b.ph) * 2 * p.s), Math.round(p.y + r2 + 10 * p.s), '#d8d8e8'); P.ellipse(Math.round(p.x), Math.round(p.y), r1, r2, b.col); if (r1 > 1) P.px(Math.round(p.x) - 1, Math.round(p.y) - Math.round(r2 / 2), '#ffffff'); g.globalAlpha = 1; }]);
    // le couple, de dos, main dans la main, et Georges qui trottine à côté d'eux
    items.push([F0, () => {
      const marche = S.v > 3 || S.phase === 'lumiere', f = Math.floor(S.pas) % 4, yb = H - 14;
      const imI = marche ? S.ismae.up.walk[f] : S.ismae.up.idle, imL = marche ? S.loane.up.walk[(f + 2) % 4] : S.loane.up.idle, imG = S.georges.up[marche ? Math.floor(S.pas * 0.75) % 2 : 0];
      ajout(() => lueur(g, cx, yb - 14, 34, '#ffd8a0', 0.24));
      g.fillStyle = 'rgba(10,8,30,0.4)'; g.fillRect(cx - 17, yb - 1, 34, 2); g.fillRect(cx - 38, yb - 1, 14, 2);
      g.drawImage(imI, Math.round(cx - 8 - imI.width / 2), yb - imI.height);
      g.drawImage(imL, Math.round(cx + 8 - imL.width / 2), yb - imL.height);
      P.rect(cx - 2, yb - 14, 4, 2, '#f0c8a8');
      g.drawImage(imG, Math.round(cx - 31 - imG.width / 2), yb - imG.height);
      // à l'arrêt depuis un moment : deux chevrons dorés, au-dessus d'eux, montrent qu'on peut avancer
      if (S.immobile > 1.2 && S.phase === 'marche') { const b = Math.round(Math.abs(Math.sin(t * 4)) * 3), a = Math.min(1, (S.immobile - 1.2) * 2); g.globalAlpha = a; for (const dy of [0, 5]) for (let k = 0; k < 5; k++) { P.rect(cx - 4 + k, yb - 48 - b + dy - (k < 3 ? k : 4 - k), 1, 2, '#1d1626'); P.px(cx - 4 + k, yb - 48 - b + dy - (k < 3 ? k : 4 - k), '#ffd870'); } g.globalAlpha = 1; }
    }]);
    items.sort((a, b) => b[0] - a[0]).forEach(([, fn]) => fn());
    for (const c of S.coeurs) { const p = proj(c.X, c.Y, c.z); if (!p) continue; g.globalAlpha = 1 - c.t / 1.4; g.drawImage(Entites.SPR.coeur, Math.round(p.x) - 2, Math.round(p.y)); g.globalAlpha = 1; }
    // 8. la neige qui tombe, le vignettage
    g.fillStyle = '#f4f6ff'; g.globalAlpha = 0.85; for (const f of S.flocons) g.fillRect(R(f.x), R(f.y), f.k, f.k); g.globalAlpha = 1;
    g.imageSmoothingEnabled = true; g.drawImage(S.vignette, 0, 0); g.imageSmoothingEnabled = false;
    // 9. la lumière de l'arche qui envahit l'écran quand ils arrivent dessous, puis le blanc (et la découverte)
    const lum = clamp((S.zc - (S.zB - 430)) / 360);
    if (lum > 0) { const o = A.ouv, p = proj(0, 0, S.zB); if (p) ajout(() => lueur(g, p.x + (o.x + o.w / 2 - A.img.width / 2) * p.s, p.y - (A.img.height - o.y - o.h * 0.55) * p.s, (o.w * 0.6 + 40) * p.s + lum * W * 0.5, '#ffe6b0', lum * 0.75)); }
    if (S.t < 1.2) { g.fillStyle = `rgba(255,250,240,${(1 - S.t / 1.2).toFixed(3)})`; g.fillRect(0, 0, W, H); }
    if (S.phase === 'lumiere') { g.fillStyle = `rgba(255,248,232,${clamp(S.tA / 0.9).toFixed(3)})`; g.fillRect(0, 0, W, H); }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  // ============================================================ L'IMAGE FINALE
  let F = null;
  function image(J, fin) {
    document.body.classList.remove('balade'); document.body.classList.add('cinema');
    F = { J, fin, t: 0, fus: [], parts: [], flashs: [], prochain: 3.4, texte: false, apres: false, allume: false, V: { w: J.V.w, h: J.V.h }, sil: {} };
    composer(F);
  }
  function faisceau(len, larg) { // un faisceau de projecteur (dégradé), pointé vers le haut
    const c = PX.canvas(larg, len), g = c.getContext('2d'), gr = g.createLinearGradient(0, len, 0, 0);
    gr.addColorStop(0, 'rgba(220,230,255,0.9)'); gr.addColorStop(0.5, 'rgba(200,215,255,0.35)'); gr.addColorStop(1, 'rgba(200,215,255,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(larg / 2 - 2, len); g.lineTo(larg / 2 + 2, len); g.lineTo(larg, 0); g.lineTo(0, 0); g.closePath(); g.fill();
    return c;
  }
  function composer(S) {
    const W = S.V.w, H = S.V.h, base = Math.round(H * 0.78);
    S.base = base; S.douve = Math.round(H * 0.075);
    { const { c, P } = mk(W, H); for (let y = 0; y < H; y++) P.hline(0, y, W, PX.mix('#05041a', '#4a3880', (y / base) ** 1.7)); const r = PX.rng(9); for (let i = 0; i < W * 0.6; i++) P.px(r.int(W), r.int(base), r() < 0.15 ? '#ffffff' : '#8a96d0'); S.ciel = c; }
    const ch = Math.round(H * 0.68), cw = Math.round(ch * 1.3); S.ch = chateau(cw, ch); S.sil = {};
    S.cx = Math.round(W / 2 - S.ch.img.width / 2); S.cy = base - S.ch.img.height;
    S.pointes = S.ch.pointes.slice().sort((a, b) => a[1] - b[1]).slice(0, 7);
    S.faisceau = faisceau(Math.round(H * 1.1), Math.round(H * 0.16));
    S.sapins = [grandSapin(Math.round(H * 0.44), 1), grandSapin(Math.round(H * 0.36), 2)];
    S.rev = reverbere(Math.round(H * 0.24));
    // la foule de dos, en ombres chinoises bordées de lumière (oreilles de souris, enfants sur les épaules, téléphones, ballons)
    { const { c, P } = mk(W, H), r = PX.rng(21), ecrans = [], ballons = [];
      for (const [rang, yb, coul, pas] of [[0, H - 24, '#16122e', 11], [1, H - 8, '#0a0818', 14]]) {
        for (let x = -6 + rang * 6; x < W + 6; x += pas + r.int(5)) {
          if (Math.abs(x - W / 2) < 46 + rang * 6) continue;
          const y = yb - r.int(6), rr = 5 + rang * 2 + r.int(2);
          P.ellipse(x, y + 14, rr + 6, 12, coul); P.ellipse(x, y, rr, rr + 1, coul);
          if (r() < 0.35) { P.ellipse(x - rr + 1, y - rr, 2 + rang, 2 + rang, coul); P.ellipse(x + rr - 1, y - rr, 2 + rang, 2 + rang, coul); }
          if (r() < 0.1) { P.ellipse(x, y - rr - 7, 4 + rang, 4 + rang, coul); }
          if (r() < 0.12) { const hx = x + (r() < 0.5 ? -rr - 2 : rr + 2); line(P, x, y + 6, hx, y - 14, coul, 2); P.rect(hx - 2, y - 21, 5, 7, coul); P.rect(hx - 1, y - 20, 3, 5, '#bfe0ff'); ecrans.push([hx, y - 18]); }
          else if (r() < 0.1) { const hx = x + rr, by = y - 34 - r.int(10), col = pick(r, BALLONS); line(P, x + 2, y + 2, hx, by + 5, '#2a2438'); P.ellipse(hx, by, 5, 6, col); P.px(hx - 2, by - 3, '#ffffff'); ballons.push([hx, by, col]); }
        }
      }
      const d = c.getContext('2d').getImageData(0, 0, W, H).data;
      for (let x = 0; x < W; x++) for (let y = Math.round(H * 0.6); y < H; y++) { const a = d[(y * W + x) * 4 + 3]; if (a) { if (!d[((y - 1) * W + x) * 4 + 3]) P.px(x, y, '#4a3e80'); break; } }
      S.foule = c; S.ecrans = ecrans; S.ballons = ballons; }
    S.nuit = PX.silhouette(S.ch.img, '#120d2c'); // le château encore éteint, juste avant la découverte
    S.couple = { I: Entites.SPR.ismae.up.idle, L: Sprites.person(Object.assign({}, CONFIG.loane, CONFIG.finale.tenue)).up.idle, G: Entites.SPR.georges.sitR[0] };
    S.tmp = PX.canvas(S.ch.img.width, S.ch.img.height);
    S.buf = PX.canvas(W, H);
  }
  // le feu d'artifice (en coordonnées de l'écran) : fusées qui partent de derrière le château, explosions de
  // toutes les formes, éclairs qui illuminent le château et la foule
  const TEINTES = [['#ff6a8a', '#ffd0dc'], ['#6ab0ff', '#d8ecff'], ['#ffd24a', '#fff4c0'], ['#7aff9a', '#e0ffe8'], ['#c08aff', '#f0e4ff'], ['#ffffff', '#fff8e0'], ['#ff9a4a', '#ffe0c0']];
  function fusee(S, x, y, type) { S.fus.push({ x, y: S.base - 10, vx: (Math.random() - 0.5) * 12, cible: y, type, teinte: TEINTES[Math.floor(Math.random() * TEINTES.length)], trace: [] }); Musique.fusee(); }
  function eclate(S, f) {
    const k = S.V.h / 260, n = f.type === 'coeur' ? 100 : f.type === 'saule' ? 110 : f.type === 'anneau' ? 70 : f.type === 'palmier' ? 40 : 130;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2; let vx, vy;
      if (f.type === 'coeur') { vx = 16 * Math.sin(a) ** 3 * 3.6; vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 3.6; }
      else if (f.type === 'anneau') { vx = Math.cos(a) * 66; vy = Math.sin(a) * 66; }
      else if (f.type === 'palmier') { const v = 70 + Math.random() * 10; vx = Math.cos(a) * v; vy = Math.sin(a) * v - 10; }
      else { const v = 24 + Math.random() * 62; vx = Math.cos(a + Math.random() * 0.2) * v; vy = Math.sin(a + Math.random() * 0.2) * v; }
      S.parts.push({ x: f.x, y: f.y, vx: vx * k, vy: vy * k, t: 0, max: f.type === 'saule' || f.type === 'palmier' ? 2.8 : 1.6 + Math.random() * 0.5, col: i % 3 ? f.teinte[0] : f.teinte[1], saule: f.type === 'saule' || f.type === 'palmier', grav: (f.type === 'saule' || f.type === 'palmier' ? 24 : f.type === 'coeur' ? 5 : 15) * k });
    }
    S.flashs.push({ x: f.x, y: f.y, t: 0, col: f.teinte[0] });
    Musique.boum(f.type === 'coeur' ? 1.2 : 0.8);
  }
  // la fée : un arc d'étincelles du coin de l'écran jusqu'à la pointe de la grande flèche
  const FEE = { debut: 7.4, duree: 2.6 };
  function posFee(S, u) {
    const W = S.V.w, H = S.V.h, [tx, ty] = S.pointes[0], x0 = -10, y0 = H * 0.5, x1 = S.cx + tx, y1 = S.cy + ty, mx = W * 0.3, my = -H * 0.12;
    const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
    return [a * x0 + b * mx + c * x1, a * y0 + b * my + c * y1];
  }
  function majFinal(dt) {
    const S = F; S.t += dt; const t = S.t;
    if (S.V.w !== S.J.V.w || S.V.h !== S.J.V.h) { S.V = { w: S.J.V.w, h: S.J.V.h }; composer(S); }
    const W = S.V.w, H = S.V.h, k = H / 260;
    if (!S.allume && t > 1) { S.allume = true; Musique.magie(); } // la découverte : le château s'allume
    for (const f of S.fus) { f.trace.push([f.x, f.y]); if (f.trace.length > 10) f.trace.shift(); f.y -= 170 * k * dt; f.x += f.vx * dt; if (f.y <= f.cible) { f.fini = true; eclate(S, f); } }
    S.fus = S.fus.filter((f) => !f.fini);
    for (const q of S.parts) { q.t += dt; q.vx *= 1 - dt * 1.4; q.vy *= 1 - dt * 1.4; q.vy += q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    S.parts = S.parts.filter((q) => q.t < q.max);
    for (const fl of S.flashs) fl.t += dt; S.flashs = S.flashs.filter((fl) => fl.t < 0.7);
    // la fée, ses étincelles, et l'éclat sur la grande flèche
    const u = (t - FEE.debut) / FEE.duree;
    if (u > 0 && u < 1) { const [x, y] = posFee(S, lisse(u)); for (let i = 0; i < 4; i++) S.parts.push({ x: x + (Math.random() - 0.5) * 3, y: y + (Math.random() - 0.5) * 3, vx: (Math.random() - 0.5) * 14 * k, vy: (Math.random() * 10 - 2) * k, t: 0, max: 1.2 + Math.random() * 0.8, col: ['#fff4b0', '#ffffff', '#ffd0e8', '#ffe070'][i], saule: true, grav: 9 * k, devant: true }); S.fee = [x, y]; } else S.fee = null;
    if (u >= 1 && !S.eclat) {
      S.eclat = true; const [tx, ty] = S.pointes[0], x = S.cx + tx, y = S.cy + ty; Musique.magie();
      for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2, v = (30 + Math.random() * 50) * k; S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, max: 1.6 + Math.random() * 0.8, col: i % 2 ? '#fff4b0' : '#ffffff', saule: true, grav: 14 * k, devant: true }); }
      S.flashs.push({ x, y, t: 0, col: '#ffe8a0' }); S.flashs.push({ x, y, t: -0.2, col: '#ffffff' });
    }
    // les gerbes qui jaillissent des tours, pendant le bouquet
    if (t > FEE.debut + FEE.duree && t < 16) for (const [px, py] of S.pointes) if (Math.random() < 0.55) S.parts.push({ x: S.cx + px, y: S.cy + py, vx: (Math.random() - 0.5) * 22 * k, vy: -(46 + Math.random() * 40) * k, t: 0, max: 0.9 + Math.random() * 0.4, col: Math.random() < 0.5 ? '#ffe070' : '#ffffff', grav: 70 * k, devant: true });
    // les fusées : de plus en plus nombreuses jusqu'au bouquet, puis plus calmes
    S.prochain -= dt;
    const cote = () => W * (0.1 + Math.random() * 0.8), haut = () => H * (0.06 + Math.random() * 0.32);
    if (S.prochain <= 0) {
      const fin = FEE.debut + FEE.duree;
      if (t > fin + 0.3 && !S.coeurs) { S.coeurs = true; fusee(S, W / 2, H * 0.12, 'coeur'); fusee(S, W * 0.26, H * 0.22, 'coeur'); fusee(S, W * 0.74, H * 0.22, 'coeur'); S.prochain = 0.9; }
      else if (t > fin + 1 && t < fin + 6) { for (let i = 0; i < 3; i++) fusee(S, cote(), haut(), ['sphere', 'anneau', 'saule', 'palmier', 'sphere'][Math.floor(Math.random() * 5)]); S.prochain = 0.45 + Math.random() * 0.25; }
      else {
        const crescendo = clamp(t / fin), n = S.apres ? 1 + Math.floor(Math.random() * 2) : 1 + Math.floor(crescendo * 2.2);
        for (let i = 0; i < n; i++) fusee(S, cote(), haut(), ['sphere', 'sphere', 'anneau', 'saule', t > 4 ? 'palmier' : 'sphere'][Math.floor(Math.random() * 5)]);
        S.prochain = S.apres ? 0.8 + Math.random() * 0.6 : 1.2 - crescendo * 0.5 + Math.random() * 0.3;
      }
    }
    if (!S.texte && t > FEE.debut + FEE.duree + 0.8) { S.texte = true; if (S.fin) S.fin(); setTimeout(() => { if (F) F.apres = true; }, 9000); }
  }
  // une étincelle toute prête pour chaque couleur (son halo, son cœur de 2 × 2 et son point blanc), pour la poser
  // d'un seul dessin : au plus fort du bouquet, il y en a plus de mille à l'écran
  const ETINCELLES = {};
  function etincelleImg(col) {
    if (ETINCELLES[col]) return ETINCELLES[col];
    const c = PX.canvas(10, 10), g = c.getContext('2d');
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.6; g.drawImage(halo(4, col), 1, 1);
    g.globalAlpha = 1; g.fillStyle = col; g.fillRect(4, 4, 2, 2);
    g.globalAlpha = 0.8; g.fillStyle = '#ffffff'; g.fillRect(4, 4, 1, 1);
    return (ETINCELLES[col] = c);
  }
  function dessinFinal(g0, V) {
    const S = F, W = S.V.w, H = S.V.h, t = S.t, base = S.base, g = S.buf.getContext('2d'), P = PX.painter(S.buf);
    g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.drawImage(S.ciel, 0, 0);
    lueur(g, W * 0.1, H * 0.12, 36, '#c8d0ff', 0.25); P.ellipse(Math.round(W * 0.1), Math.round(H * 0.12), 8, 8, '#f4f0dc'); P.ellipse(Math.round(W * 0.1) + 3, Math.round(H * 0.12) - 2, 7, 7, '#0a0822');
    // la découverte : le château, d'abord éteint, s'allume de bas en haut (une vague de lumière et d'étincelles)
    const illum = clamp((t - 1) / 2.2), vague = S.cy + S.ch.img.height * (1 - lisse(illum));
    // l'intensité des éclairs (pour éclairer le château et la foule)
    let fi = 0, fcol = null; for (const fl of S.flashs) { const a = fl.t < 0 ? 0 : 1 - fl.t / 0.7; if (a > fi) { fi = a; fcol = fl.col; } }
    g.globalCompositeOperation = 'lighter';
    // les projecteurs, derrière le château, qui balaient le ciel
    for (let i = 0; i < 6; i++) { const bx = W / 2 + (i - 2.5) * W * 0.11, a = (i - 2.5) * 0.16 + Math.sin(t * 0.5 + i * 1.3) * 0.28; g.save(); g.translate(Math.round(bx), base - Math.round(H * 0.12)); g.rotate(a); g.globalAlpha = (0.09 + 0.04 * Math.sin(t + i)) * illum; g.drawImage(S.faisceau, -S.faisceau.width / 2, -S.faisceau.height); g.restore(); }
    g.globalAlpha = 1;
    // le feu d'artifice
    for (const fl of S.flashs) { if (fl.t < 0) continue; const a = 1 - fl.t / 0.7; lueur(g, fl.x, fl.y, H * 0.32, fl.col, a * 0.35); }
    for (const f of S.fus) { f.trace.forEach(([x, y], i) => { g.globalAlpha = (i + 1) / f.trace.length * 0.8; g.fillStyle = '#ffe8b0'; g.fillRect(Math.round(x), Math.round(y), 1, 2); }); g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); }
    const etincelle = (q) => {
      const a = 1 - q.t / q.max, x = Math.round(q.x), y = Math.round(q.y);
      g.globalAlpha = Math.min(1, a * 1.6); g.drawImage(etincelleImg(q.col), x - 4, y - 4);
      const tr = q.saule ? 0.16 : 0.07; g.globalAlpha = a * 0.5; g.fillStyle = q.col; g.fillRect(Math.round(q.x - q.vx * tr), Math.round(q.y - q.vy * tr), 1, 1); g.fillRect(Math.round(q.x - q.vx * tr * 0.5), Math.round(q.y - q.vy * tr * 0.5), 1, 1);
      if (q.t > q.max * 0.6 && Math.random() < 0.08) { g.globalAlpha = a; g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1); }
    };
    for (const q of S.parts) if (!q.devant) etincelle(q);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // le château, sa lueur, les couleurs du spectacle, la lumière des explosions
    const C = S.ch, cx = S.cx, cy = S.cy;
    g.globalCompositeOperation = 'lighter'; lueur(g, W / 2, base - C.img.height * 0.45, C.img.height * 0.8, '#6a4ab0', 0.12 + 0.28 * illum); g.globalCompositeOperation = 'source-over';
    g.drawImage(C.img, cx, cy);
    if (illum < 1) {
      g.save(); g.beginPath(); g.rect(cx, cy, C.img.width, Math.max(0, Math.ceil(vague - cy))); g.clip(); g.globalAlpha = 0.86; g.drawImage(S.nuit, cx, cy); g.restore(); g.globalAlpha = 1;
      if (illum > 0) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const x = cx + ((i * 0.618 + t * 0.21) % 1) * C.img.width, y = vague + Math.sin(t * 9 + i * 2.3) * 2; lueur(g, x, y, 3, i % 3 ? '#fff4b0' : '#ffd0f0', 0.8); if (i % 2) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } } lueur(g, W / 2, vague, C.img.width * 0.4, '#ffe8b0', 0.18); g.globalCompositeOperation = 'source-over'; }
    }
    const teinte = (col, a) => { if (a <= 0.01) return; const sil = S.sil[col] || (S.sil[col] = PX.silhouette(C.img, col)); g.globalAlpha = Math.min(1, a); g.drawImage(sil, cx, cy); g.globalAlpha = 1; };
    g.globalCompositeOperation = 'lighter';
    const SHOW = ['#ff5a9a', '#5a7aff', '#ffb83a', '#a05aff'], kk = Math.floor(t / 2.6) % 4, ff = (t % 2.6) / 2.6;
    teinte(SHOW[kk], 0.1 * Math.sin(ff * Math.PI) * illum);
    if (fcol) teinte(fcol, fi * 0.16);
    // la lumière dorée qui monte du pied du château
    lueur(g, W / 2, base, C.img.height * 0.55, '#ffc870', 0.28 * illum);
    // les fenêtres, la porte, les guirlandes
    for (const [x, y, k2] of C.ampoules) { const on = cy + y > vague && (k2 !== 'guirlande' || Math.sin(t * 3 + x) > 0), col = k2 === 'guirlande' ? LUMIERES[x % 5] : '#ffcf80'; if (on) lueur(g, cx + x, cy + y, k2 === 'porte' ? 26 : k2 === 'rosace' ? 14 : 5, col, 0.75); }
    g.globalCompositeOperation = 'source-over';
    // les gerbes des tours (devant le château)
    g.globalCompositeOperation = 'lighter'; for (const q of S.parts) if (q.devant) etincelle(q); g.globalAlpha = 1;
    // la fée
    if (S.fee) { const [x, y] = S.fee; lueur(g, x, y, 14, '#fff4b0', 0.9); lueur(g, x, y, 5, '#ffffff', 1); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); g.fillRect(Math.round(x), Math.round(y) - 1, 1, 3); }
    g.globalCompositeOperation = 'source-over';
    // les douves : l'eau sombre, le reflet du château qui ondule, les reflets des lumières et des explosions
    const dh = S.douve;
    for (let y = base; y < base + dh; y++) P.hline(0, y, W, PX.mix('#1c1a50', '#0c0a26', (y - base) / dh));
    for (let y = 0; y < dh; y += 2) { const sy = Math.round(C.img.height - 2 - y * 1.7), off = Math.round(Math.sin(t * 2 + y * 0.7) * (1 + y * 0.12)); g.globalAlpha = 0.3 * (1 - y / dh) * (0.3 + 0.7 * illum); g.drawImage(C.img, 0, sy, C.img.width, 2, cx + off, base + y, C.img.width, 2); }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, k2] of C.ampoules) if (k2 !== 'guirlande' && y > C.img.height * 0.5) for (let j = 0; j < 3; j++) { g.globalAlpha = 0.35 - j * 0.1; g.fillStyle = k2 === 'porte' ? '#ffd890' : '#ffcf80'; g.fillRect(cx + x - 1 + Math.round(Math.sin(t * 2 + j + x) * 1.5), base + 3 + j * 4, 3, 1); }
    for (const fl of S.flashs) { if (fl.t < 0) continue; const a = 1 - fl.t / 0.7; for (let j = 0; j < 5; j++) { g.globalAlpha = a * (0.4 - j * 0.07); g.fillStyle = fl.col; g.fillRect(Math.round(fl.x) - 8 + Math.round(Math.sin(t * 3 + j) * 3), base + 2 + j * 3, 16, 1); } }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // la berge, les sapins illuminés et les réverbères de chaque côté
    P.rect(0, base + dh, W, H - base - dh, '#1a1636'); P.hline(0, base + dh, W, '#3a3270');
    [[W * 0.07, S.sapins[0]], [W * 0.93, S.sapins[0]], [W * 0.2, S.sapins[1]], [W * 0.8, S.sapins[1]]].forEach(([x, sp]) => {
      const sx = Math.round(x - sp.img.width / 2), sy = Math.round(H * 0.9) - sp.img.height; g.drawImage(sp.img, sx, sy);
      g.globalCompositeOperation = 'lighter'; for (const [px, py, col] of sp.amp) if (Math.sin(t * 3 + px * 2.3 + py) > 0) lueur(g, sx + px + 1, sy + py + 1, 3, col, 0.9); lueur(g, sx + sp.etoile[0] + 1, sy + 4, 12, '#fff0a0', 0.7); g.globalCompositeOperation = 'source-over';
    });
    for (const x of [W * 0.31, W * 0.69]) { const rx = Math.round(x) - 8, ry = Math.round(H * 0.9) - S.rev.img.height; g.drawImage(S.rev.img, rx, ry); g.globalCompositeOperation = 'lighter'; for (const [lx, ly] of S.rev.lum) lueur(g, rx + lx, ry + ly, 16, '#ffd890', 0.75); g.globalCompositeOperation = 'source-over'; }
    // la foule, ses écrans, ses ballons, et la lumière des explosions sur elle
    g.drawImage(S.foule, 0, 0);
    g.globalCompositeOperation = 'lighter';
    for (const [x, y] of S.ecrans) lueur(g, x, y, 6, '#bfe0ff', 0.6);
    for (const [x, y, col] of S.ballons) lueur(g, x, y, 9, col, 0.35);
    if (fcol) lueur(g, W / 2, H, H * 0.6, fcol, fi * 0.2);
    g.globalCompositeOperation = 'source-over';
    // Ismae et Loane, de dos, main dans la main (en ×2), et Georges assis à côté d'eux
    const K = S.couple, z = 2, yb = H - 3, xm = Math.round(W / 2);
    g.drawImage(K.L, xm + 1, yb - K.L.height * z, K.L.width * z, K.L.height * z);
    g.drawImage(K.I, xm - K.I.width * z - 1, yb - K.I.height * z, K.I.width * z, K.I.height * z);
    P.rect(xm - 3, yb - 28, 6, 3, '#f0c8a8');
    const gx = xm - K.I.width * z - 30, gy = yb - K.G.height * z + 2;
    g.globalCompositeOperation = 'lighter'; lueur(g, gx + K.G.width, gy + K.G.height, 26, '#6a5ab0', 0.45 + 0.3 * fi); g.globalCompositeOperation = 'source-over';
    g.drawImage(K.G, gx, gy, K.G.width * z, K.G.height * z);
    if (fcol) { g.globalCompositeOperation = 'lighter'; lueur(g, xm, yb - 40, 40, fcol, fi * 0.18); g.globalCompositeOperation = 'source-over'; }
    // un léger vignettage, et le fondu d'arrivée (depuis le blanc)
    const vg = g.createRadialGradient(W / 2, H * 0.45, H * 0.32, W / 2, H * 0.45, W * 0.75); vg.addColorStop(0, 'rgba(6,4,20,0)'); vg.addColorStop(1, 'rgba(6,4,20,0.5)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    if (t < 1) { g.fillStyle = `rgba(255,248,232,${(1 - t).toFixed(3)})`; g.fillRect(0, 0, W, H); }
    g0.save(); g0.setTransform(1, 0, 0, 1, 0, 0); g0.imageSmoothingEnabled = false; g0.drawImage(S.buf, 0, 0, V.w, V.h); g0.restore();
  }

  function arreter() { T = null; F = null; document.body.classList.remove('balade'); }
  return { lancer, arreter, dev: { etat: () => T || F, phase: () => (T ? 'montee' : F ? 'final' : null), chateau, final: (J, fin) => { T = null; image(J, fin); J.vue = vue; } } };
})();
