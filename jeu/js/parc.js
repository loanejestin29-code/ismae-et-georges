// =====================================================================
//  parc.js — LE PARC, la fin du jeu (lancé par finale.js après l'éclair de magie, au sortir de la forêt).
//
//  1. LE TRAVELLING (vue de côté, en parallaxe) : Ismae et Loane passent les grilles du parc et remontent
//     la grande rue de Noël, main dans la main, Georges sur leurs talons. Plusieurs plans défilent :
//       · le ciel étoilé, la lune, les collines au loin ;
//       · les attractions qui dépassent des toits : la tour qui monte et descend, la grande roue, le manège
//         volant, la montagne rouge et son petit train de la mine, les montagnes russes… et, au bout, le château ;
//       · la rue : des façades à l'ancienne collées les unes aux autres (enseignes, auvents rayés, vitrines
//         allumées, guirlandes), les réverbères, la place du grand sapin, le carrousel, le tramway à cheval,
//         la foule qui se promène (oreilles de souris, ballons), deux mascottes en costume à l'entrée, et les amis de
//         l'aventure qui acclament le couple au passage ;
//       · le premier plan : des silhouettes de visiteurs qui passent devant la caméra.
//     Au bout de la rue, sur la place du château, le couple s'arrête et se retourne ; la caméra s'approche.
//  2. L'IMAGE FINALE : le château en grand, éclairé par les projecteurs et les couleurs du spectacle, ses
//     reflets dans les douves, les sapins illuminés, la foule de dos ; Ismae, Loane et Georges de dos au
//     premier plan. Le feu d'artifice monte en puissance, une fée trace un arc d'étincelles jusqu'à la grande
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
  function lueur(g, x, y, r, col, a = 1) { if (a <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(halo(Math.max(2, Math.round(r)), col), Math.round(x - r), Math.round(y - r)); g.globalAlpha = 1; }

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
    return { img: PX.outline(c, '#1a1428'), lum, amp, w: w + 2, h: h + 2 };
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
  function grille(w, h) {
    const { c, P } = mk(w, h);
    for (const x0 of [0, w - 22]) { P.rect(x0, 26, 22, h - 26, '#8a4a3a'); for (let y = 28; y < h; y += 5) for (let x = x0 + ((y / 5) % 2) * 4; x < x0 + 22; x += 8) P.rect(x, y, 7, 4, y % 10 ? '#9a5444' : '#7a4030'); P.rect(x0 - 2, 22, 26, 5, '#c8b8a0'); P.hline(x0 - 2, 22, 26, '#eef3fb'); P.rect(x0 + 6, 8, 10, 14, '#2a2638'); P.rect(x0 + 8, 10, 6, 10, '#ffe0a0'); }
    for (let x = 22; x < w - 22; x++) { const t = (x - 22) / (w - 44), y = Math.round(28 - Math.sin(t * Math.PI) * 18); P.px(x, y, '#2a2638'); P.px(x, y + 1, '#2a2638'); if (x % 6 === 0) P.vline(x, y + 2, h - y - 2, '#2a2638'); if (x % 4 === 0) P.px(x, y - 1, LUMIERES[(x / 4) % 5]); }
    const sw = 70, sx = Math.round(w / 2 - sw / 2); P.rect(sx, 2, sw, 12, '#1e2a5a'); P.rect(sx + 1, 3, sw - 2, 10, '#2c3e8e'); P.hline(sx, 2, sw, OR[3]); P.hline(sx, 13, sw, OR[2]); Arendelle.texte(P, 'BIENVENUE', Math.round(w / 2 - Arendelle.largeurTexte('BIENVENUE') / 2), 6, OR[4]);
    return { img: c, lum: [[11, 15], [w - 11, 15]] };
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
  // le tramway à cheval de la grande rue (il descend la rue, vers la gauche), et ses passagers
  function dessinTram(g, P, x, y, t, pass) {
    x = Math.round(x); y = Math.round(y);
    const ph = Math.floor(t * 5) % 2, b = ph;
    // le cheval
    const hx = x, hy = y - b;
    for (const [k, lx] of [[0, 7], [1, 10], [2, 19], [3, 22]]) { const pas = (ph + k) % 2; P.vline(hx + lx + (pas ? 1 : 0), hy - 11, 10, k % 2 ? '#c8c0b0' : '#e0d8c8'); P.px(hx + lx + (pas ? 1 : 0), hy - 1, '#3a2a2a'); }
    P.ellipse(hx + 15, hy - 16, 10, 6, '#ece4d4'); P.hline(hx + 8, hy - 21, 14, '#f8f2e6');
    line(P, hx + 8, hy - 18, hx + 4, hy - 24, '#ece4d4', 6); P.rect(hx - 3, hy - 28, 9, 6, '#ece4d4'); P.rect(hx - 6, hy - 26, 4, 4, '#e0d8c8'); P.px(hx - 6, hy - 24, '#8a7a6a'); P.px(hx, hy - 27, '#1d1626'); P.rect(hx + 3, hy - 31, 2, 3, '#ece4d4');
    for (let k = 0; k < 7; k++) P.px(hx + 5 + k, hy - 27 + k, '#8a7458'); P.vline(hx + 25, hy - 18, 8, '#8a7458'); // la crinière, la queue
    P.hline(hx + 6, hy - 17, 18, '#c8343a'); P.hline(hx + 6, hy - 13, 18, '#c8343a'); P.rect(hx - 1, hy - 36, 2, 4, '#e83050'); P.px(hx, hy - 37, '#ffd24a');
    line(P, hx + 23, hy - 15, x + 34, y - 13, '#5a3a2a');
    // la voiture : caisse verte et or, banquettes, auvent rayé, lanternes, roues rouges
    const cx = x + 34;
    P.rect(cx, y - 22, 58, 13, '#2c6a4a'); P.hline(cx, y - 22, 58, OR[3]); P.hline(cx, y - 10, 58, OR[2]); for (let k = 0; k < 6; k++) P.rect(cx + 3 + k * 9, y - 19, 6, 6, '#245a3e');
    for (const px of [cx + 1, cx + 56]) P.vline(px, y - 40, 18, OR[2]); P.vline(cx + 28, y - 40, 18, OR[1]);
    for (let i = 0; i < 62; i++) { const bb = Math.floor(i / 6) % 2; P.vline(cx - 2 + i, y - 44, 4 + (i % 6 === 3 ? 1 : 0), bb ? '#f4ecd8' : '#c8343a'); }
    P.hline(cx - 2, y - 45, 62, OR[3]);
    (pass || []).forEach((p, k) => { const px = cx + 6 + k * 10, py = y - 30; P.rect(px - 3, py + 3, 7, 6, p[1]); P.ellipse(px, py, 3, 3, p[0]); P.hline(px - 3, py - 3, 7, p[2]); P.px(px - 1, py, '#1d1626'); if (p[3]) { P.ellipse(px - 2, py - 4, 1, 1, '#141018'); P.ellipse(px + 2, py - 4, 1, 1, '#141018'); } });
    for (const wx of [cx + 10, cx + 48]) { P.ellipse(wx, y - 6, 6, 6, '#c8343a'); P.ellipse(wx, y - 6, 4, 4, '#2a1e2e'); for (let k = 0; k < 4; k++) { const a = t * 3 + k * Math.PI / 4; line(P, wx, y - 6, Math.round(wx + Math.cos(a) * 4), Math.round(y - 6 + Math.sin(a) * 4), '#e8b440'); } P.px(wx, y - 6, OR[4]); }
    P.rect(cx - 4, y - 18, 4, 2, '#5a3a2a'); P.rect(cx - 3, y - 28, 2, 10, '#2a2638'); // le marchepied et le cocher
    for (const lx of [cx - 1, cx + 58]) { P.rect(lx - 1, y - 30, 3, 4, '#2a2638'); P.px(lx, y - 29, '#fff0b0'); }
    return [[cx - 1, y - 28], [cx + 58, y - 28]];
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
  function carrousel(g, P, x, base, t) { // en grand, sur la place, au niveau de la rue
    const w = 120, x0 = Math.round(x - w / 2), toitY = base - 58;
    P.rect(x0 + 4, base - 12, w - 8, 12, '#5a3a2a'); P.hline(x0 + 4, base - 12, w - 8, OR[3]); for (let i = 0; i < w - 8; i += 6) P.px(x0 + 6 + i, base - 7, LUMIERES[(i / 6 + Math.floor(t * 4)) % 5]);
    g.globalAlpha = 0.4; g.fillStyle = '#ffd890'; g.fillRect(x0 + 6, toitY + 6, w - 12, base - 12 - toitY - 6); g.globalAlpha = 1;
    P.rect(Math.round(x) - 6, toitY + 6, 12, base - 12 - toitY - 6, '#c8343a'); for (let y = toitY + 8; y < base - 12; y += 4) P.hline(Math.round(x) - 6, y, 12, OR[2]);
    for (let k = 0; k < 8; k++) {
      const a = t * 0.9 + k / 8 * Math.PI * 2, px = Math.round(x + Math.sin(a) * (w / 2 - 12)), devant = Math.cos(a) > 0;
      if (!devant) continue;
      const bb = Math.round(Math.sin(t * 3 + k * 1.3) * 3), dir = Math.cos(a) * Math.sign(Math.sin(a + 0.01)) >= 0 ? 1 : -1;
      P.vline(px, toitY + 6, base - 12 - toitY - 6, OR[3]);
      const hy = base - 30 + bb, col = k % 2 ? '#f4ecd8' : '#c8a878';
      P.rect(px - 6, hy, 12, 6, col); P.rect(px + dir * 5 - 1, hy - 6, 4, 7, col); P.rect(px + dir * 6 - 1, hy - 7, 4, 3, col);
      P.vline(px - 5, hy + 6, 5, '#8a6a4a'); P.vline(px + 4, hy + 6, 5, '#8a6a4a'); P.px(px + dir * 7, hy - 6, '#1d1626');
      P.hline(px - 6, hy, 12, '#c8343a'); P.rect(px - 2, hy - 2, 4, 2, OR[3]); P.vline(px - dir * 6, hy + 1, 4, '#d8c0a0');
    }
    for (let j = 0; j < 24; j++) { const d = Math.round((w / 2 + 2) * (j / 24)); for (let i = -d; i <= d; i++) P.px(Math.round(x + i), toitY - 24 + j, Math.floor((i + 72) / 8) % 2 ? '#f4ecd8' : '#c8343a'); }
    for (let i = 0; i < w + 4; i++) { const yy = toitY + (Math.floor(i / 8) % 2 ? 0 : 2); P.vline(x0 - 2 + i, toitY, yy - toitY + 4, Math.floor(i / 8) % 2 ? '#c8343a' : '#e8b440'); if (i % 4 === 0) P.px(x0 - 2 + i, toitY + 1, LUMIERES[(i / 4 + Math.floor(t * 3)) % 5]); }
    P.vline(Math.round(x), toitY - 34, 10, OR[3]); for (let k = 0; k < 4; k++) P.hline(Math.round(x) + 1, toitY - 34 + k, 7 - k * 2, '#e8608a'); P.ellipse(Math.round(x), toitY - 24, 3, 2, OR[3]);
    return [[x, toitY - 8, 40], [x, base - 30, 46]];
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
  function dessinPassant(g, P, w, x, y, t) {
    const set = w.spr[w.dir] || w.spr.right, img = w.v ? set.walk[Math.floor((t + w.ph) * 7) % 4] : set.idle, b = w.saut > 0 ? Math.round(Math.sin(w.saut / 0.4 * Math.PI) * 5) : 0;
    const ix = Math.round(x - img.width / 2), iy = Math.round(y - img.height - b);
    g.fillStyle = 'rgba(10,8,30,0.35)'; g.fillRect(ix + 2, Math.round(y) - 1, img.width - 4, 2);
    g.drawImage(img, ix, iy);
    if (w.oreilles) for (const dx of [3, img.width - 5]) P.ellipse(ix + dx, iy + 1, 2, 2, '#141018');
    if (w.ballon) { const bx = ix + (w.dir === 'left' ? 2 : img.width - 3), by = iy - 16 + Math.round(Math.sin(t * 2 + w.ph) * 1.5); line(P, bx, iy + 12, bx, by + 4, '#d8d8e8'); P.ellipse(bx, by, 4, 5, w.ballon); P.px(bx - 2, by - 2, '#ffffff'); if (w.ballon === '#e83050') { P.ellipse(bx - 4, by - 5, 2, 2, w.ballon); P.ellipse(bx + 4, by - 5, 2, 2, w.ballon); } }
    if (w.extra) w.extra(g, P, ix, iy, img, t);
  }
  // un groupe de visiteurs en ombre chinoise, tout près de la caméra (premier plan)
  function groupeOmbre(r, H) {
    const n = 3 + r.int(4), w = n * 15 + 20, { c, P } = mk(w, 70), ballons = [];
    for (let k = 0; k < n; k++) {
      const x = 10 + k * 15 + r.int(5), y = 40 + r.int(8), rr = 7 + r.int(2), enfant = r() < 0.15;
      P.ellipse(x, y + 22, rr + 7, 16, '#0a0818'); P.ellipse(x, y, rr, rr + 1, '#0a0818');
      if (r() < 0.4) { P.ellipse(x - rr + 1, y - rr + 1, 3, 3, '#0a0818'); P.ellipse(x + rr - 1, y - rr + 1, 3, 3, '#0a0818'); }
      if (enfant) { P.ellipse(x, y - rr - 8, 5, 5, '#0a0818'); P.ellipse(x - 5, y - rr - 3, 3, 2, '#0a0818'); P.ellipse(x + 5, y - rr - 3, 3, 2, '#0a0818'); }
      if (r() < 0.3) { const bx = x + (r() < 0.5 ? -rr - 2 : rr + 2), by = 6 + r.int(8); line(P, x, y + 8, bx, by + 6, '#2a2438'); ballons.push([bx, by, pick(r, BALLONS)]); }
    }
    // le liseré de lumière sur le haut des silhouettes
    const d = c.getContext('2d').getImageData(0, 0, w, 70).data;
    for (let x = 0; x < w; x++) for (let y = 1; y < 70; y++) if (d[(y * w + x) * 4 + 3] > 0) { if (!d[((y - 1) * w + x) * 4 + 3]) P.px(x, y, '#3e3470'); break; }
    for (const [bx, by, col] of ballons) { P.ellipse(bx, by, 5, 6, col); P.px(bx - 2, by - 3, '#ffffff'); }
    return { img: c, ballons, w, h: 70 };
  }

  // ============================================================ LE TRAVELLING
  let T = null;
  function lancer(J, o) {
    T = { J, fin: o.fin, t: 0, phase: 'entree', cache: {}, coeurs: [], V: { w: J.V.w, h: J.V.h }, zoom: 1 };
    construire(T);
    J.vue = vue; J.cinematique = true;
    document.body.classList.add('cinema');
  }
  function construire(S) {
    const W = S.V.w, H = S.V.h, FB = Math.round(H * 0.74), r = PX.rng(1955);
    S.FB = FB; S.Y0 = FB + 24; // la ligne des pieds du couple
    // la rue : trois pâtés de façades collées, la place du sapin, la place du carrousel, puis la place du château
    const blocs = [[170, 520], [660, 980], [1160, 1400]], styles = ['mansarde', 'pignon', 'corniche', 'tourelle', 'mansarde', 'pignon'], noms = melange(r, ENSEIGNES);
    S.facades = []; let n = 0;
    for (const [a, b] of blocs) for (let x = a; x < b - 30;) { const w = Math.min(54 + r.int(32), b - x), h = Math.max(84, Math.round(FB * (0.44 + r() * 0.2))); const f = facade(r, w, h, pick(r, styles), noms[n++ % noms.length]); S.facades.push(Object.assign(f, { x, y: FB - f.h + 2 })); x += f.w - 2; }
    S.xFin = 1560; S.L = S.xFin + W;
    S.reverberes = []; for (let x = 150; x < S.L; x += 120) if (!(x > 540 && x < 640) && !(x > 1000 && x < 1140)) S.reverberes.push(x);
    S.rev = reverbere(56); S.sapin = grandSapin(Math.round(FB * 0.78)); S.grille = grille(150, 74);
    S.topiaires = [[1440, topiaire(1)], [1520, topiaire(2)], [1640, topiaire(3)], [1760, topiaire(4)], [1880, topiaire(5)], [2000, topiaire(6)]];
    const ch = Math.round(FB - 30), cw = Math.round(ch * 1.32); S.chateau = chateau(cw, ch);
    S.mascottes = [mascotte(false), mascotte(true)];
    S.passants = foule(46, 7).map((p, k) => { const arret = r() < 0.18; return Object.assign(p, { x: (k / 46) * S.L + r() * 40, y: r() < 0.55 ? FB + 9 + r() * 8 : FB + 32 + r() * 10, dir: arret ? 'up' : r() < 0.5 ? 'left' : 'right', v: arret ? 0 : 10 + r() * 14, ph: r() * 4, saut: 0 }); });
    foule(12, 31).forEach((p, k) => S.passants.push(Object.assign(p, { x: ((x) => (Math.abs(x - 1560) < 36 ? x + 80 : x))(1420 + k * 46 + r() * 20), y: k % 2 ? FB + 11 + r() * 5 : FB + 36 + r() * 6, dir: 'up', v: 0, ph: r() * 4, saut: 0 }))); // les spectateurs sur la place du château
    S.tram = { x: 900, pass: Array.from({ length: 5 }, () => [pick(r, PEAUX), pick(r, HABITS), pick(r, CHEVEUX), r() < 0.5]) };
    S.ombres = []; for (let x = 160; x < (S.xFin - 260) * 1.35; x += 200 + r.int(140)) S.ombres.push(Object.assign(groupeOmbre(r, H), { x }));
    // les amis de l'aventure : ils se promènent autour de leur place, et acclament le couple au passage
    const P5 = CONFIG.caramel.persos, AP = CONFIG.arendelle.persos, spr = (cfg) => (cfg.espece ? Betes.perso(cfg) : Sprites.person(cfg));
    const remy = new Resto.Remy({ x: 0, y: 0, h: 0, visible: true }), pin = Atelier.pinocchio({}), ji = Atelier.jiminy();
    S.amis = [
      { spr: Neige.olaf(), x0: 300 },
      { spr: spr(Object.assign({}, AP.anna, { modele: Neige.MODELES.anna })), x0: 470 },
      { spr: spr(Object.assign({}, AP.elsa, { modele: Neige.MODELES.elsa })), x0: 490 },
      { spr: spr(CONFIG.animaux.robin), x0: 760 },
      { spr: spr(P5.linguini), x0: 900, extra: (g, P, ix, iy, img, t) => { remy.x = ix + img.width / 2; remy.y = iy + 3; remy.t = t; g.save(); remy.draw(g); g.restore(); } },
      { spr: spr(CONFIG.chasse.geppettoCfg), x0: 1250, extra: (g, P, ix, iy, img) => { g.drawImage(pin, ix + img.width + 2, iy + img.height - pin.height); g.drawImage(ji, ix - 8, iy - 2); } },
    ].map((a, k) => Object.assign(a, { x: a.x0, y: FB + 14 + (k % 2) * 6, dir: 'left', v: 8, ph: k, saut: 0, vu: false }));
    S.ismae = Entites.SPR.ismae; S.loane = Sprites.person(Object.assign({}, CONFIG.loane, CONFIG.finale.tenue)); S.georges = Entites.SPR.georges;
    if (S.x === undefined) { S.x = 60; S.dirC = 'right'; }
  }
  const vue = {
    update(dt) { if (T) majTravelling(dt); else if (F) majFinal(dt); },
    draw(g, V) { if (T) dessinTravelling(g, V); else if (F) dessinFinal(g, V); },
    pointeur() {}, action() {},
  };
  function majTravelling(dt) {
    const S = T; S.t += dt;
    if (S.V.w !== S.J.V.w || S.V.h !== S.J.V.h) { S.V = { w: S.J.V.w, h: S.J.V.h }; construire(S); }
    if (S.phase === 'entree' && S.t > 1.2) S.phase = 'marche';
    if (S.phase === 'marche') { S.x += 50 * dt; if (S.x >= S.xFin) { S.x = S.xFin; S.phase = 'arret'; S.tA = 0; S.dirC = 'up'; } }
    if (S.phase === 'arret') { S.tA += dt; S.zoom = 1 + lisse((S.tA - 1.2) / 2.8) * 0.12; if (S.tA > 4.6) { const J = S.J, fin = S.fin; T = null; image(J, fin); return; } }
    for (const p of S.passants) { if (!p.v) continue; p.x += (p.dir === 'left' ? -1 : 1) * p.v * dt; if (p.x < -20) p.x = S.L + 10; if (p.x > S.L + 20) p.x = -10; }
    S.tram.x -= 13 * dt;
    for (const a of S.amis) {
      if (a.saut > 0) a.saut = Math.max(0, a.saut - dt);
      if (!a.vu && Math.abs(S.x - a.x) < 46) { a.vu = true; a.saut = 0.4; a.dir = S.x < a.x ? 'left' : 'right'; a.v = 0; a.tv = 1.6; Musique.foule(0.35); for (let k = 0; k < 5; k++) S.coeurs.push({ x: a.x + (k - 2) * 5, y: S.Y0 - 46, vy: -18 - k * 3, t: 0 }); }
      if (a.tv > 0) { a.tv -= dt; if (a.tv <= 0) { a.v = 8; a.saut = 0.4; } continue; }
      if (a.v) { a.x += (a.dir === 'left' ? -1 : 1) * a.v * dt; if (Math.abs(a.x - a.x0) > 26) a.dir = a.x > a.x0 ? 'left' : 'right'; }
    }
    for (const c of S.coeurs) { c.t += dt; c.y += c.vy * dt; } S.coeurs = S.coeurs.filter((c) => c.t < 1.4);
  }
  function dessinTravelling(g0, V) {
    const S = T, W = S.V.w, H = S.V.h, FB = S.FB, t = S.t;
    if (!S.buf || S.buf.width !== W || S.buf.height !== H) S.buf = PX.canvas(W, H);
    const g = S.buf.getContext('2d'), P = PX.painter(S.buf);
    g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // la caméra : le couple au tiers gauche, puis au centre en arrivant devant le château
    const k = 0.34 + lisse((S.x - (S.xFin - 420)) / 420) * 0.16, cam = clamp(S.x - W * k, 0, S.L - W);
    const xl = (x, f) => Math.round(x - cam * f);
    // 1. le ciel, les étoiles, la lune, les collines lointaines
    if (!S.ciel || S.ciel.width !== W || S.ciel.height !== H) { const { c, P: Q } = mk(W, H); for (let y = 0; y < H; y++) Q.hline(0, y, W, PX.mix('#07061c', '#3a2e6e', (y / FB) ** 1.6)); const r = PX.rng(3); for (let i = 0; i < W * 0.5; i++) Q.px(r.int(W), r.int(FB), r() < 0.2 ? '#ffffff' : '#8a96d0'); S.ciel = c; }
    g.drawImage(S.ciel, 0, 0);
    for (let i = 0; i < 14; i++) { const x = (i * 97 + 31) % W, y = (i * 53 + 11) % Math.round(FB * 0.5); if (Math.sin(t * 2.5 + i * 1.7) > 0.6) { P.px(x - 1, y, '#c8d0ff'); P.px(x + 1, y, '#c8d0ff'); P.px(x, y - 1, '#c8d0ff'); P.px(x, y + 1, '#c8d0ff'); P.px(x, y, '#ffffff'); } }
    lueur(g, W * 0.86, H * 0.13, 40, '#c8d0ff', 0.25); P.ellipse(Math.round(W * 0.86), Math.round(H * 0.13), 7, 7, '#f4f0dc'); P.ellipse(Math.round(W * 0.86) + 3, Math.round(H * 0.13) - 2, 6, 6, '#0e0c2e');
    for (let x = 0; x < W; x++) { const wx = x + cam * 0.1, h1 = Math.round(FB - 56 + Math.sin(wx * 0.012) * 14 + Math.sin(wx * 0.031) * 6); P.vline(x, h1, FB - h1, '#1c1a44'); P.px(x, h1, '#3a3870'); }
    // 2. les attractions (parallaxe 0,5), placées pour apparaître au-dessus du bon endroit de la rue
    const ax = (xRue) => W / 2 + 0.5 * (xRue - W / 2), mid = (xRue) => xl(ax(xRue), 0.5), feux = [];
    feux.push(...tour(g, P, mid(250), FB - 4, Math.round(FB * 0.86), t));
    grandeRoue(g, P, mid(430), Math.round(FB * 0.5), Math.round(FB * 0.36), t);
    feux.push(...elephants(g, P, mid(700), FB, t));
    montagne(g, P, mid(880), FB, t, S.cache);
    montagnesRusses(g, P, mid(1260), FB - 2, t);
    // le château, au bout de la rue, avec son jardin illuminé
    const C = S.chateau, cx = mid(S.xFin), cxi = Math.round(cx - C.img.width / 2), cyi = FB - C.img.height;
    if (cxi < W && cxi + C.img.width > 0) {
      g.globalCompositeOperation = 'lighter'; lueur(g, cx, FB - C.img.height * 0.45, C.img.height * 0.85, '#7a5ad0', 0.35); g.globalCompositeOperation = 'source-over';
      g.drawImage(C.img, cxi, cyi);
      for (let x = cxi - 20; x < cxi + C.img.width + 20; x += 9) { P.ellipse(x, FB - 3, 6, 5, '#174a30'); P.ellipse(x - 1, FB - 5, 4, 3, '#20603e'); }
      g.globalCompositeOperation = 'lighter';
      for (const [x, y, k2] of C.ampoules) if (k2 !== 'guirlande' || Math.sin(t * 3 + x) > 0) lueur(g, cxi + x, cyi + y, k2 === 'porte' ? 18 : k2 === 'rosace' ? 10 : 4, k2 === 'guirlande' ? LUMIERES[x % 5] : '#ffcf80', 0.7);
      for (let x = cxi - 20; x < cxi + C.img.width + 20; x += 7) if (Math.sin(t * 3 + x) > 0.3) lueur(g, x, FB - 6 + (x % 3), 3, LUMIERES[x % 5], 0.8);
      g.globalCompositeOperation = 'source-over';
    }
    // 3. la rue : le trottoir, la chaussée pavée, les rails du tramway
    P.rect(0, FB, W, 8, '#5a5670'); for (let x = -((cam | 0) % 12); x < W; x += 12) { P.vline(x, FB, 8, '#4a4660'); P.hline(x, FB, 12, '#7a7690'); } P.hline(0, FB + 8, W, '#2a2638');
    P.rect(0, FB + 9, W, H - FB - 9, '#3e3a52'); for (let y = FB + 11; y < H; y += 5) for (let x = -((cam | 0) % 10) - ((y / 5) % 2) * 5; x < W; x += 10) { P.rect(x, y, 8, 3, '#47435e'); P.hline(x, y, 8, '#55516e'); }
    P.hline(0, FB + 19, W, '#8a8aa0'); P.hline(0, FB + 23, W, '#8a8aa0');
    // les grilles de l'entrée, les façades, le sapin, le carrousel, les arbres de la place du château
    g.drawImage(S.grille.img, xl(4, 1), FB - S.grille.img.height + 2);
    for (const f of S.facades) { const x = xl(f.x, 1); if (x > W || x + f.w < 0) continue; g.drawImage(f.img, x, f.y); }
    const sp = S.sapin, spx = xl(590, 1) - Math.round(sp.img.width / 2), spy = FB + 6 - sp.img.height;
    if (spx < W && spx + sp.img.width > 0) g.drawImage(sp.img, spx, spy);
    let carr = [];
    { const x = xl(1070, 1); if (x > -80 && x < W + 80) carr = carrousel(g, P, x, FB + 6, t).map(([a, b, rr]) => [a, b, rr]); }
    for (const [x0, tp] of S.topiaires) { const x = xl(x0, 1); if (x < -20 || x > W + 20) continue; g.drawImage(tp.img, x - 15, FB + 6 - tp.img.height); }
    for (const [im, x0] of [[S.mascottes[0], 112], [S.mascottes[1], 134]]) { const x = xl(x0, 1), b = Math.round(Math.abs(Math.sin(t * 3 + x0)) * 2); if (x > -20 && x < W + 20) g.drawImage(im, x - 9, FB + 14 - im.height - b); }
    // les lumières de la rue (vitrines, fenêtres, guirlandes, sapin, carrousel)
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, rr] of feux) lueur(g, x, y, rr, '#ffd890', 0.25);
    for (const f of S.facades) { const x = xl(f.x, 1); if (x > W + 20 || x + f.w < -20) continue; for (const [lx, ly, rr, col] of f.lum) lueur(g, x + lx, f.y + ly, rr, col, 0.45); for (const [bx, by] of f.amp) if (Math.sin(t * 4 + bx * 1.7) > 0.2) lueur(g, x + bx + 1, f.y + by + 1, 3, LUMIERES[bx % 5], 0.8); }
    if (spx < W + 20 && spx + sp.img.width > -20) { for (const [px2, py2, col] of sp.amp) if (Math.sin(t * 3 + px2 * 2.3 + py2) > 0) lueur(g, spx + px2 + 1, spy + py2 + 1, 3, col, 0.9); lueur(g, spx + sp.etoile[0] + 1, spy + 4, 16 + Math.sin(t * 4) * 2, '#fff0a0', 0.85); lueur(g, spx + sp.img.width / 2, spy + sp.img.height * 0.6, sp.img.height * 0.5, '#ffb060', 0.18); }
    for (const [x, y, rr] of carr) lueur(g, x, y, rr, '#ffcf80', 0.4);
    for (const [x0, tp] of S.topiaires) { const x = xl(x0, 1) - 15; if (x < -40 || x > W + 10) continue; for (const [px2, py2] of tp.amp) if (Math.sin(t * 3 + px2 * 3 + py2) > 0) lueur(g, x + px2 + 1, FB + 6 - tp.img.height + py2 + 1, 3, '#fff0b0', 0.8); }
    lueur(g, xl(15, 1), FB - 58, 14, '#ffe0a0', 0.6); lueur(g, xl(143, 1), FB - 58, 14, '#ffe0a0', 0.6);
    g.globalCompositeOperation = 'source-over';
    for (const x0 of S.reverberes) { const x = xl(x0, 1); if (x < -20 || x > W + 20) continue; g.drawImage(S.rev.img, x - 8, FB + 4 - S.rev.img.height); g.globalCompositeOperation = 'lighter'; for (const [lx, ly] of S.rev.lum) lueur(g, x - 8 + lx, FB + 4 - S.rev.img.height + ly, 16, '#ffd890', 0.7); g.globalCompositeOperation = 'source-over'; }
    // les gens, triés en profondeur : les promeneurs, les amis, le tramway, le couple et Georges
    const gens = [];
    for (const p of S.passants) { const x = xl(p.x, 1); if (x > -20 && x < W + 20) gens.push([p.y, () => dessinPassant(g, P, p, x, p.y, t)]); }
    for (const a of S.amis) { const x = xl(a.x, 1); if (x > -30 && x < W + 30) gens.push([a.y, () => dessinPassant(g, P, a, x, a.y, t)]); }
    { const x = xl(S.tram.x, 1); if (x > -110 && x < W + 10) gens.push([FB + 21, () => { const lx = dessinTram(g, P, x, FB + 21, t, S.tram.pass); g.globalCompositeOperation = 'lighter'; for (const [a, b] of lx) lueur(g, a, b, 10, '#ffd890', 0.7); g.globalCompositeOperation = 'source-over'; }]); }
    const cxC = xl(S.x, 1), marche = S.phase === 'marche' ? 1 : 0, f = Math.floor(t * 8) % 4, dir = S.dirC;
    const imI = dir === 'up' ? S.ismae.up.idle : marche ? S.ismae.right.walk[f] : S.ismae.right.idle, imL = dir === 'up' ? S.loane.up.idle : marche ? S.loane.right.walk[(f + 2) % 4] : S.loane.right.idle;
    gens.push([S.Y0 - 3, () => g.drawImage(imL, cxC + 8 - Math.round(imL.width / 2), S.Y0 - 3 - imL.height)]);
    gens.push([S.Y0, () => { g.drawImage(imI, cxC - 7 - Math.round(imI.width / 2), S.Y0 - imI.height); P.rect(cxC, S.Y0 - 14, 2, 2, '#f0c8a8'); }]);
    gens.push([S.Y0 + 6, () => { const im = marche ? S.georges.walkR[f] : S.georges.sitR[0]; g.drawImage(im, cxC - 34, S.Y0 + 6 - im.height); }]);
    g.globalCompositeOperation = 'lighter'; lueur(g, cxC, S.Y0 - 12, 30, '#ffd8a0', 0.22); g.globalCompositeOperation = 'source-over';
    gens.sort((a, b) => a[0] - b[0]).forEach(([, fn]) => fn());
    for (const c of S.coeurs) { const x = xl(c.x, 1); g.globalAlpha = 1 - c.t / 1.4; g.drawImage(Entites.SPR.coeur, x - 2, Math.round(c.y)); g.globalAlpha = 1; }
    // 4. le premier plan : des visiteurs en ombre chinoise passent devant la caméra (et s'effacent devant le château)
    const fo = 1 - lisse((S.x - (S.xFin - 320)) / 220);
    if (fo > 0) for (const o of S.ombres) {
      const x = Math.round(o.x - cam * 1.35); if (x > W || x + o.w < 0) continue;
      g.globalAlpha = fo; g.drawImage(o.img, x, H - o.h + 10);
      g.globalCompositeOperation = 'lighter'; for (const [bx, by, col] of o.ballons) lueur(g, x + bx, H - o.h + 10 + by, 9, col, 0.35 * fo); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    // l'image finale : le zoom vers le château, les fondus depuis et vers le blanc
    g0.save(); g0.setTransform(1, 0, 0, 1, 0, 0); g0.imageSmoothingEnabled = false;
    const z = S.zoom, sw = W / z, sh = H / z, sx = clamp(cxC - sw / 2, 0, W - sw), sy = H - sh;
    g0.drawImage(S.buf, sx, sy, sw, sh, 0, 0, V.w, V.h);
    if (S.phase === 'entree') { g0.fillStyle = `rgba(255,250,240,${(1 - S.t / 1.2).toFixed(3)})`; g0.fillRect(0, 0, V.w, V.h); }
    if (S.phase === 'arret' && S.tA > 3.8) { g0.fillStyle = `rgba(255,250,240,${clamp((S.tA - 3.8) / 0.8).toFixed(3)})`; g0.fillRect(0, 0, V.w, V.h); }
    g0.restore();
  }

  // ============================================================ L'IMAGE FINALE
  let F = null;
  function image(J, fin) {
    F = { J, fin, t: 0, fus: [], parts: [], flashs: [], prochain: 1.0, texte: false, apres: false, V: { w: J.V.w, h: J.V.h }, sil: {} };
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
  function dessinFinal(g0, V) {
    const S = F, W = S.V.w, H = S.V.h, t = S.t, base = S.base, g = S.buf.getContext('2d'), P = PX.painter(S.buf);
    g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.drawImage(S.ciel, 0, 0);
    lueur(g, W * 0.1, H * 0.12, 36, '#c8d0ff', 0.25); P.ellipse(Math.round(W * 0.1), Math.round(H * 0.12), 8, 8, '#f4f0dc'); P.ellipse(Math.round(W * 0.1) + 3, Math.round(H * 0.12) - 2, 7, 7, '#0a0822');
    // l'intensité des éclairs (pour éclairer le château et la foule)
    let fi = 0, fcol = null; for (const fl of S.flashs) { const a = fl.t < 0 ? 0 : 1 - fl.t / 0.7; if (a > fi) { fi = a; fcol = fl.col; } }
    g.globalCompositeOperation = 'lighter';
    // les projecteurs, derrière le château, qui balaient le ciel
    for (let i = 0; i < 6; i++) { const bx = W / 2 + (i - 2.5) * W * 0.11, a = (i - 2.5) * 0.16 + Math.sin(t * 0.5 + i * 1.3) * 0.28; g.save(); g.translate(Math.round(bx), base - Math.round(H * 0.12)); g.rotate(a); g.globalAlpha = 0.09 + 0.04 * Math.sin(t + i); g.drawImage(S.faisceau, -S.faisceau.width / 2, -S.faisceau.height); g.restore(); }
    g.globalAlpha = 1;
    // le feu d'artifice
    for (const fl of S.flashs) { if (fl.t < 0) continue; const a = 1 - fl.t / 0.7; lueur(g, fl.x, fl.y, H * 0.32, fl.col, a * 0.35); }
    for (const f of S.fus) { f.trace.forEach(([x, y], i) => { g.globalAlpha = (i + 1) / f.trace.length * 0.8; g.fillStyle = '#ffe8b0'; g.fillRect(Math.round(x), Math.round(y), 1, 2); }); g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); }
    const etincelle = (q) => {
      const a = 1 - q.t / q.max, x = Math.round(q.x), y = Math.round(q.y);
      lueur(g, x + 1, y + 1, 4, q.col, Math.min(1, a * 1.4) * 0.6);
      g.globalAlpha = Math.min(1, a * 1.8); g.fillStyle = q.col; g.fillRect(x, y, 2, 2); g.fillStyle = '#ffffff'; g.globalAlpha *= 0.8; g.fillRect(x, y, 1, 1);
      const tr = q.saule ? 0.16 : 0.07; g.globalAlpha = a * 0.5; g.fillStyle = q.col; g.fillRect(Math.round(q.x - q.vx * tr), Math.round(q.y - q.vy * tr), 1, 1); g.fillRect(Math.round(q.x - q.vx * tr * 0.5), Math.round(q.y - q.vy * tr * 0.5), 1, 1);
      if (q.t > q.max * 0.6 && Math.random() < 0.08) { g.globalAlpha = a; g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1); }
    };
    for (const q of S.parts) if (!q.devant) etincelle(q);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // le château, sa lueur, les couleurs du spectacle, la lumière des explosions
    const C = S.ch, cx = S.cx, cy = S.cy;
    g.globalCompositeOperation = 'lighter'; lueur(g, W / 2, base - C.img.height * 0.45, C.img.height * 0.8, '#6a4ab0', 0.4); g.globalCompositeOperation = 'source-over';
    g.drawImage(C.img, cx, cy);
    const teinte = (col, a) => { if (a <= 0.01) return; const sil = S.sil[col] || (S.sil[col] = PX.silhouette(C.img, col)); g.globalAlpha = Math.min(1, a); g.drawImage(sil, cx, cy); g.globalAlpha = 1; };
    g.globalCompositeOperation = 'lighter';
    const SHOW = ['#ff5a9a', '#5a7aff', '#ffb83a', '#a05aff'], kk = Math.floor(t / 2.6) % 4, ff = (t % 2.6) / 2.6;
    teinte(SHOW[kk], 0.1 * Math.sin(ff * Math.PI));
    if (fcol) teinte(fcol, fi * 0.16);
    // la lumière dorée qui monte du pied du château
    lueur(g, W / 2, base, C.img.height * 0.55, '#ffc870', 0.28);
    // les fenêtres, la porte, les guirlandes
    for (const [x, y, k2] of C.ampoules) { const on = k2 !== 'guirlande' || Math.sin(t * 3 + x) > 0, col = k2 === 'guirlande' ? LUMIERES[x % 5] : '#ffcf80'; if (on) lueur(g, cx + x, cy + y, k2 === 'porte' ? 26 : k2 === 'rosace' ? 14 : 5, col, 0.75); }
    g.globalCompositeOperation = 'source-over';
    // les gerbes des tours (devant le château)
    g.globalCompositeOperation = 'lighter'; for (const q of S.parts) if (q.devant) etincelle(q); g.globalAlpha = 1;
    // la fée
    if (S.fee) { const [x, y] = S.fee; lueur(g, x, y, 14, '#fff4b0', 0.9); lueur(g, x, y, 5, '#ffffff', 1); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); g.fillRect(Math.round(x), Math.round(y) - 1, 1, 3); }
    g.globalCompositeOperation = 'source-over';
    // les douves : l'eau sombre, le reflet du château qui ondule, les reflets des lumières et des explosions
    const dh = S.douve;
    for (let y = base; y < base + dh; y++) P.hline(0, y, W, PX.mix('#1c1a50', '#0c0a26', (y - base) / dh));
    for (let y = 0; y < dh; y += 2) { const sy = Math.round(C.img.height - 2 - y * 1.7), off = Math.round(Math.sin(t * 2 + y * 0.7) * (1 + y * 0.12)); g.globalAlpha = 0.3 * (1 - y / dh); g.drawImage(C.img, 0, sy, C.img.width, 2, cx + off, base + y, C.img.width, 2); }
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
    if (t < 1.4) { g.fillStyle = `rgba(255,250,240,${(1 - t / 1.4).toFixed(3)})`; g.fillRect(0, 0, W, H); }
    g0.save(); g0.setTransform(1, 0, 0, 1, 0, 0); g0.imageSmoothingEnabled = false; g0.drawImage(S.buf, 0, 0, V.w, V.h); g0.restore();
  }

  function arreter() { T = null; F = null; }
  return { lancer, arreter, dev: { etat: () => T || F, phase: () => (T ? 'travelling' : F ? 'final' : null), chateau, final: (J, fin) => { T = null; image(J, fin); J.vue = vue; } } };
})();
