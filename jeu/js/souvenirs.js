// =====================================================================
//  souvenirs.js — les grandes illustrations des cinq souvenirs (et du message) : celles qu'on voit en grand
//  (la découverte dans l'atelier, l'écran « INDICE OBTENU », le carnet, la fenêtre de la collection).
//  Dessinées au pixel près, à plus grande taille que les petits objets de la carte (decor-grenier.js) :
//  formes calculées point par point, lumière en haut à gauche, contours colorés (jamais noirs), reflets.
//  carte(id) : l'illustration posée sur une carte de collection (velours, cadre doré, ombre douce).
// =====================================================================
'use strict';

const Souvenirs = (() => {
  const mk = (w, h) => { const c = PX.canvas(w, h); return { c, P: PX.painter(c) }; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // choisir un ton dans une rampe (du plus sombre au plus clair) selon une lumière l (0 → 1)
  const ton = (rampe, l) => rampe[clamp(Math.round(l * (rampe.length - 1)), 0, rampe.length - 1)];
  // un contour d'une couleur donnée, seulement là où il touche le vide (comme PX.outline, mais sans agrandir)
  function liseré(c, col) {
    const w = c.width, h = c.height, g = c.getContext('2d'), d = g.getImageData(0, 0, w, h).data, A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]);
    g.fillStyle = col;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (A(x, y) > 0 && (!A(x - 1, y) || !A(x + 1, y) || !A(x, y - 1) || !A(x, y + 1))) g.fillRect(x, y, 1, 1);
  }
  // un petit cœur (7 × 6)
  function coeur(P, x, y, col, clair) {
    for (const [r, s] of [['.XX.XX.', 0], ['XXXXXXX', 1], ['XXXXXXX', 2], ['.XXXXX.', 3], ['..XXX..', 4], ['...X...', 5]]) [...r].forEach((ch, i) => { if (ch === 'X') P.px(x + i, y + s, col); });
    P.px(x + 1, y + 1, clair); P.px(x + 2, y + 1, clair);
  }

  // ------------------------------------------------------------ 1. le pansement (et le bisou magique)
  function pansement() {
    const W = 56, H = 34, { c, P } = mk(W, H), cx = 28, cy = 17, a = -0.32, L = 46, R = 8;
    const PEAU = ['#a86a48', '#c4855e', '#d99c72', '#e8b48a', '#f2c8a2', '#f8dcbc'], PAD = ['#c8b8a8', '#dccfc2', '#ece4da', '#f6f0e8', '#fffaf4'];
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      const fin = L / 2 - R, d = Math.abs(u) <= fin ? Math.abs(v) : Math.hypot(Math.abs(u) - fin, v);
      if (d > R) continue;
      const bord = d > R - 1.2, l = 0.55 - v / (R * 2.2) + (bord ? -0.25 : 0);
      if (Math.abs(u) < 9.5) { // la compresse, au milieu, un peu bombée et matelassée
        const q = ((Math.round(u) + Math.round(v)) % 4 === 0) ? -0.12 : 0;
        P.px(x, y, ton(PAD, l + 0.15 + q - (Math.abs(u) > 8.5 ? 0.3 : 0)));
      } else {
        const trou = Math.round(u) % 3 === 0 && Math.round(v) % 3 === 0 && Math.abs(v) < R - 2;
        P.px(x, y, ton(PEAU, l - (trou ? 0.35 : 0)));
      }
    }
    // le cœur rouge sur la compresse (le bisou magique), avec son reflet, et deux étincelles
    coeur(P, cx - 4, cy - 4, '#d8344a', '#ff8a98'); P.px(cx - 3, cy - 3, '#ffd0d6');
    for (const [sx, sy] of [[8, 5], [47, 27]]) { P.px(sx, sy - 1, '#fff4c0'); P.px(sx, sy + 1, '#fff4c0'); P.px(sx - 1, sy, '#fff4c0'); P.px(sx + 1, sy, '#fff4c0'); P.px(sx, sy, '#ffffff'); }
    liseré(c, '#7a4430');
    return c;
  }

  // ------------------------------------------------------------ 2. la mini-couronne du Prince Jean
  function couronne() {
    const W = 50, H = 44, { c, P } = mk(W, H), OR = ['#6a4410', '#8a5a14', '#b07a1e', '#d09a2a', '#e8b83e', '#f6d468', '#fff0b0'];
    const cx = 25, top = 16, bas = 36, rx = 20;
    // le velours rouge, à l'intérieur (on le voit entre les pointes)
    for (let y = top - 6; y < bas - 4; y++) for (let x = cx - rx + 2; x < cx + rx - 2; x++) {
      const e = ((x - cx) / (rx - 2)) ** 2 + ((y - (top + 2)) / 9) ** 2; if (e > 1) continue;
      P.px(x, y, ton(['#4a0c18', '#6a1424', '#8a1e30', '#a82a3c', '#c84050'], 0.75 - e * 0.5 - (x - cx) / 60));
    }
    // les cinq pointes, chacune surmontée d'une perle d'or
    for (let k = 0; k < 5; k++) {
      const px0 = cx - 16 + k * 8, hauteur = k === 2 ? 13 : k % 2 ? 10 : 11;
      for (let j = 0; j < hauteur; j++) { const demi = Math.round((1 - j / hauteur) * 3.6); for (let i = -demi; i <= demi; i++) P.px(px0 + i, top + 2 - j, ton(OR, 0.62 - i / 9 + (j < 2 ? 0.1 : 0))); }
      const by = top + 1 - hauteur; P.ellipse(px0, by, 2, 2, OR[3]); P.px(px0 - 1, by - 1, OR[6]); P.px(px0, by - 1, OR[5]);
    }
    // le bandeau : un cylindre d'or (clair à gauche, sombre à droite, un reflet vertical), bords arrondis
    for (let x = cx - rx; x <= cx + rx; x++) {
      const t = (x - cx) / rx, courbe = Math.round((1 - t * t) * 3), l = 0.72 - t * 0.38 + (Math.abs(t + 0.45) < 0.07 ? 0.3 : 0);
      for (let y = top + courbe; y <= bas + courbe; y++) P.px(x, y, ton(OR, l - (y === top + courbe ? -0.15 : 0) - (y >= bas + courbe - 1 ? 0.3 : 0)));
      P.px(x, top + courbe + 2, ton(OR, l - 0.25)); P.px(x, bas + courbe - 3, ton(OR, l - 0.25)); // deux filets gravés
    }
    // les pierres : un rubis au milieu, un saphir et une émeraude, une perle entre chaque
    const pierre = (x, y, rx2, ry2, R2) => { P.ellipse(x, y, rx2 + 1, ry2 + 1, OR[1]); P.ellipse(x, y, rx2, ry2, R2[1]); P.ellipse(x - 1, y - 1, Math.max(1, rx2 - 1), Math.max(1, ry2 - 1), R2[2]); P.px(x - 1, y - 1, R2[3]); P.px(x + rx2 - 1, y + ry2 - 1, R2[0]); };
    pierre(cx, top + 13, 4, 3, ['#6a0c18', '#c81e34', '#ff5a6a', '#ffd0d8']);
    pierre(cx - 12, top + 12, 2, 2, ['#0c2a6a', '#2a5ad8', '#6a9aff', '#d8e8ff']);
    pierre(cx + 12, top + 12, 2, 2, ['#0c4a2a', '#1e8a4a', '#5ad08a', '#d8ffe8']);
    for (const x of [cx - 6, cx + 6]) { P.px(x, top + 13, '#f4f0e8'); P.px(x, top + 12, '#ffffff'); }
    // un éclat de lumière
    for (const [sx, sy] of [[9, 14], [42, 8]]) { P.px(sx, sy - 1, '#fff4c0'); P.px(sx, sy + 1, '#fff4c0'); P.px(sx - 1, sy, '#fff4c0'); P.px(sx + 1, sy, '#fff4c0'); P.px(sx, sy, '#ffffff'); }
    liseré(c, '#5a3208');
    return c;
  }

  // ------------------------------------------------------------ 3. l'écharpe de Loane (portée par Jack Snow)
  // pliée en trois, comme posée sur une étagère : de grosses côtes de tricot, les franges qui dépassent,
  // et son parfum (une volute rose, deux petits cœurs)
  function echarpe() {
    const W = 54, H = 44, { c, P } = mk(W, H);
    const N = ['#16131c', '#221e2a', '#302a3a', '#403950', '#544c66', '#6c6482', '#8a82a0'];
    // un pli : un rectangle aux bords arrondis, des côtes verticales (une colonne claire, une sombre)
    const pli = (x0, y0, w, h, lum, decal) => {
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
        const bx = Math.min(x - x0, x0 + w - 1 - x), by = Math.min(y - y0, y0 + h - 1 - y); if (bx + by < 2 && bx < 2 && by < 2) continue;
        const cote = ((x + decal) % 4) < 2 ? 0.16 : -0.06, maille = ((y + (((x + decal) >> 2) % 2) * 2) % 4 === 0) ? -0.08 : 0;
        const l = lum + cote + maille - (y - y0) / h * 0.22 + (y === y0 ? 0.2 : 0) - (y >= y0 + h - 1 ? 0.25 : 0);
        P.px(x, y, ton(N, l));
      }
    };
    pli(8, 26, 40, 12, 0.34, 0); // le pli du dessous (un peu décalé)
    pli(6, 18, 40, 12, 0.42, 1);
    pli(4, 10, 40, 12, 0.52, 2); // le pli du dessus, le plus éclairé
    // les franges, des deux côtés
    for (let k = 0; k < 4; k++) { P.vline(44 + (k % 2), 12 + k * 3, 1, N[3]); P.hline(44, 12 + k * 3, 4, N[3]); P.px(47, 12 + k * 3, N[4]); }
    for (let k = 0; k < 4; k++) { P.hline(48, 28 + k * 3, 4, N[2]); P.px(51, 28 + k * 3, N[3]); }
    // le parfum
    for (let k = 0; k < 16; k++) { const t = k / 15, x = Math.round(24 + Math.sin(t * 6.5) * 4 + t * 4), y = Math.round(9 - t * 9); P.px(x, y, k % 3 ? '#f4a8c0' : '#ffd0e0'); }
    coeur(P, 34, 0, '#e8608a', '#ffc0d4');
    liseré(c, '#9a90b8');
    return c;
  }

  // ------------------------------------------------------------ 4. le ticket de car pour Montaigu
  function ticket() {
    const W = 58, H = 32, { c, P } = mk(W, H), g = c.getContext('2d');
    const x0 = 2, y0 = 3, w = 52, h = 25;
    // le papier, un peu gondolé (plus clair en haut à gauche), la bande bleue, le talon détachable
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) P.px(x, y + (x > 40 ? 1 : 0), ton(['#c8b890', '#dccca8', '#ece0c4', '#f6eedc', '#fffaee'], 0.75 - (x - x0) / w * 0.3 - (y - y0) / h * 0.25));
    P.rect(x0, y0, 38, 7, '#2c5a9a'); P.hline(x0, y0, 38, '#4a7ac0'); P.hline(x0, y0 + 6, 38, '#1e4278');
    Arendelle.texte(P, 'ALLER', x0 + 3, y0 + 1, '#ffffff');
    // le petit car, dans la bande
    P.rect(x0 + 26, y0 + 1, 9, 4, '#f6eedc'); P.rect(x0 + 27, y0 + 2, 2, 1, '#9ac8e8'); P.rect(x0 + 30, y0 + 2, 2, 1, '#9ac8e8'); P.px(x0 + 27, y0 + 5, '#1d1626'); P.px(x0 + 33, y0 + 5, '#1d1626');
    Arendelle.texte(P, 'MONTAIGU', x0 + 3, y0 + 10, '#1e3a6a');
    P.hline(x0 + 3, y0 + 17, 32, '#c8b890'); P.hline(x0 + 3, y0 + 20, 22, '#c8b890'); // les petites lignes imprimées
    // la ligne pointillée du talon, et le talon (son tampon rouge, le trou du composteur)
    for (let y = y0; y < y0 + h; y += 2) P.px(x0 + 39, y + 1, '#a89870');
    P.ellipse(x0 + 46, y0 + 15, 4, 4, '#c8343a'); P.ellipse(x0 + 46, y0 + 15, 3, 3, '#f6eedc'); P.ellipse(x0 + 46, y0 + 15, 2, 2, '#e05a5a'); P.px(x0 + 46, y0 + 15, '#f6eedc');
    g.clearRect(x0 + 47, y0 + 4, 3, 3); // le trou du composteur
    g.clearRect(x0 - 1, y0 + 10, 2, 4); g.clearRect(x0 + w - 1, y0 + 11, 2, 4); // les encoches
    // un pli en diagonale
    for (let k = 0; k < 14; k++) { P.px(x0 + 18 + k, y0 + 24 - k, '#d8c8a4'); P.px(x0 + 19 + k, y0 + 24 - k, '#fffaee'); }
    liseré(c, '#7a6440');
    return c;
  }

  // ------------------------------------------------------------ 5. le mini Paris-Brest
  // une couronne de pâte à choux vue de trois quarts (on voit bien le trou au milieu), coupée en deux :
  // la crème pralinée en rosaces entre les deux, des amandes effilées et du sucre glace sur le chapeau
  function chou() {
    const W = 56, H = 40, { c, P } = mk(W, H), cx = 28;
    const PATE = ['#6a3812', '#8a4c1a', '#a86424', '#c47e32', '#d89a48', '#eab866', '#f6d48c'], CREME = ['#a87a48', '#c4955e', '#d8b07a', '#e8c894', '#f4dcb0', '#fff0d0'];
    const RX = 23, RY = 9.5, rx = 10, ry = 4; // l'anneau : rayons extérieurs et du trou
    const dans = (x, y, yc, a, b) => ((x - cx) / a) ** 2 + ((y - yc) / b) ** 2 <= 1;
    // la dentelle de papier
    for (let y = 26; y < 40; y++) for (let x = 2; x < 54; x++) { const e = ((x - cx) / 26) ** 2 + ((y - 32) / 7.5) ** 2; if (e > 1) continue; if (!(e > 0.78 && (x + y) % 3 === 0)) P.px(x, y, e > 0.78 ? '#ece6dc' : '#fbf8f2'); }
    // un anneau de pâte (yc : son centre) : lumière en haut à gauche, un bourrelet plus clair au milieu de la bande
    const pate = (yc, lum) => {
      for (let y = Math.floor(yc - RY - 1); y <= yc + RY + 1; y++) for (let x = cx - RX - 1; x <= cx + RX + 1; x++) {
        if (!dans(x, y, yc, RX, RY) || dans(x, y, yc, rx, ry)) continue;
        const dO = Math.hypot((x - cx) / RX, (y - yc) / RY), dI = Math.hypot((x - cx) / rx, (y - yc) / ry), t = (dI - 1) / ((1 / dO) * dI - 1 + 1e-6);
        const bombe = Math.sin(clamp(1 - (1 - dO) / (1 - rx / RX), 0, 1) * Math.PI), l = lum + bombe * 0.28 - (y - yc) / RY * 0.2 - (x - cx) / RX * 0.12 - (dO > 0.93 ? 0.22 : 0);
        void t; P.px(x, y, ton(PATE, l));
      }
    };
    pate(28, 0.28); // le dessous
    // la crème : des rosaces tout autour, entre les deux couronnes (on voit celles de devant)
    for (let k = 0; k < 14; k++) { const a = Math.PI * 2 * k / 14, x = Math.round(cx + Math.cos(a) * (RX - 2)), y = Math.round(24.5 + Math.sin(a) * (RY - 1.5)); if (Math.sin(a) < -0.2) continue; P.ellipse(x, y, 3, 2, CREME[2]); P.ellipse(x - 1, y - 1, 2, 1, CREME[4]); P.px(x - 1, y - 1, CREME[5]); P.px(x + 1, y + 1, CREME[1]); }
    pate(21, 0.46); // le chapeau
    // le trou : la paroi intérieure dans l'ombre en haut, la dentelle tout au fond en bas
    for (let y = Math.floor(21 - ry); y <= 21 + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      if (!dans(x, y, 21, rx - 0.5, ry - 0.3)) continue;
      const fy = (y - (21 - ry)) / (2 * ry);
      P.px(x, y, fy < 0.55 ? ton(PATE, 0.05 + fy * 0.4) : (fy < 0.7 ? '#c8b8a8' : '#ece6dc'));
    }
    // les amandes effilées et le sucre glace, sur la bande du chapeau
    const r = PX.rng(11);
    for (let k = 0; k < 40; k++) {
      const a = r() * Math.PI * 2, d = 0.55 + r() * 0.38, x = Math.round(cx + Math.cos(a) * RX * d), y = Math.round(21 + Math.sin(a) * RY * d) - 1;
      if (dans(x, y, 21, rx + 1, ry + 1)) continue;
      if (k < 14) { P.px(x, y, '#f4e6c4'); P.px(x + 1, y, '#dcc290'); } else P.px(x, y, '#ffffff');
    }
    liseré(c, '#5a2c0c');
    return c;
  }

  // ------------------------------------------------------------ 6. le message : les cinq symboles sur un parchemin
  function message() {
    const ks = ['pansement', 'couronne', 'echarpe', 'ticket', 'chou'], W = 84, H = 30, { c, P } = mk(W, H);
    for (let y = 3; y < H - 3; y++) for (let x = 4; x < W - 4; x++) P.px(x, y, ton(['#b89868', '#d0b482', '#e2c89a', '#eedcb4', '#f8ecd0'], 0.7 - Math.abs(y - H / 2) / H - (x % 9 === 0 ? 0.05 : 0)));
    for (const x of [2, W - 6]) { P.rect(x, 1, 4, H - 2, '#a8845a'); P.vline(x, 1, H - 2, '#c8a478'); P.vline(x + 3, 1, H - 2, '#7a5a38'); P.ellipse(x + 2, 1, 2, 1, '#8a6a44'); P.ellipse(x + 2, H - 2, 2, 1, '#8a6a44'); }
    ks.forEach((k, i) => { const s = Grenier.symbole(k, '#3a2060', '#8a5ac8'); c.getContext('2d').drawImage(s, 10 + i * 14, 9); });
    liseré(c, '#6a4a2a');
    return c;
  }

  const DESSINS = { pansement, couronne, echarpe, ticket, chou, phrase: message };
  const cache = {};
  const illustration = (id) => cache['i' + id] || (cache['i' + id] = DESSINS[id]());
  // la même forme, en silhouette violette au liseré d'or (le dos, dans l'animation de découverte)
  const verso = (id) => cache['v' + id] || (cache['v' + id] = PX.outline(PX.silhouette(illustration(id), '#3a2560'), '#e8b54a'));

  // la carte de collection : velours prune, double cadre doré aux coins ornés, l'illustration au centre et
  // son ombre douce ; pour le message, une carte en largeur
  function carte(id) {
    const k = 'c' + id; if (cache[k]) return cache[k];
    const im = illustration(id), W = id === 'phrase' ? im.width + 16 : 72, H = id === 'phrase' ? im.height + 16 : 60, { c, P } = mk(W, H), g = c.getContext('2d');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - W / 2) / W, (y - H * 0.45) / H); P.px(x, y, ton(['#1e1030', '#2a163e', '#36204e', '#44295e', '#52346e'], 0.85 - d * 1.4 + (((x + y * 2) % 7 === 0) ? 0.08 : 0))); }
    const cadre = (m, col, clair) => { P.rect(m, m, W - 2 * m, 1, clair); P.rect(m, H - m - 1, W - 2 * m, 1, col); P.rect(m, m, 1, H - 2 * m, clair); P.rect(W - m - 1, m, 1, H - 2 * m, col); };
    cadre(0, '#7a5014', '#c8962e'); cadre(1, '#b8862a', '#f0cc6a'); cadre(3, '#8a5a1a', '#d8a83e');
    for (const [x, y] of [[4, 4], [W - 5, 4], [4, H - 5], [W - 5, H - 5]]) { P.px(x, y, '#fff0b0'); P.px(x + (x < W / 2 ? 1 : -1), y, '#e8b83e'); P.px(x, y + (y < H / 2 ? 1 : -1), '#e8b83e'); }
    // l'ombre sous l'objet, puis l'objet
    const ox = Math.round((W - im.width) / 2), oy = Math.round((H - im.height) / 2) - 1;
    g.globalAlpha = 0.45; g.drawImage(PX.silhouette(im, '#0a0612'), ox + 2, oy + 3); g.globalAlpha = 1;
    g.drawImage(im, ox, oy);
    return (cache[k] = c);
  }

  return { illustration, verso, carte, DESSINS };
})();
