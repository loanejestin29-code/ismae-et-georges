// =====================================================================
//  carte-atelier.js — l'atelier de Geppetto, au-dessus de sa boutique de Montaigu (épreuve 6)
//
//  Le mur du fond, de gauche à droite : le mur des horloges à coucou (la grande horloge au milieu),
//  les étagères de jouets (Pinocchio, encore marionnette, assis tout en haut), le poêle en fonte,
//  la grande fenêtre sur les toits enneigés, le panneau d'outils. Au plafond, des marionnettes
//  suspendues qui se balancent. Dans la pièce : l'établi de Geppetto (et son tiroir à secret), le
//  théâtre de marionnettes, le circuit du petit train et son village miniature, la boîte à musique,
//  l'automate magicien, le bocal de Cléo, le fauteuil à bascule, le cheval à bascule… La pièce est petite et
//  bien remplie (pas de grand vide au milieu) : juste un tapis tressé pour circuler.
//  Les six endroits où les souvenirs sont tombés (C.postes) lancent chacun leur mini-jeu
//  (epreuve-chasse.js → jeux-atelier.js). Les dessins sont dans decor-atelier.js.
// =====================================================================
'use strict';

Jeu.enregistrerCarte('atelier', () => {
  const W = 640, H = 370, FOND = 132, A = Atelier, D = RestoDecor, TX = W / 2 - 26; // TX : la trappe de l'escalier
  const C = new Carte('atelier', W, H, { ambiance: 'chaud', fond: '#140c08', arrivees: { entree: { x: W / 2, y: H - 32, dir: 'up' } } });
  C.neige = 0;
  const P = C.P, r = PX.rng(1883);
  const poser = (def, x, y, o) => poserResto(C, def, x, y, o);

  // ---- le plancher : de longues lames de pin (joints décalés, deux clous à chaque joint) ;
  // ombres douces sous les meubles (peintes avant eux)
  const LAMES = ['#8e5c34', '#966438', '#8a5832', '#92603a'];
  for (let y = FOND, j = 0; y < H; y += 8, j++) {
    for (let x = -r.int(150), n = 0; x < W; n++) {
      const l = 110 + r.int(110), col = LAMES[(j * 3 + n) % LAMES.length];
      P.rect(x, y, l, 8, col); P.hline(x, y, l, PX.shade(col, 0.12)); P.hline(x, y + 7, l, '#4a2c18'); P.vline(x, y, 8, '#4a2c18');
      for (let k = 0; k < l / 18; k++) P.hline(x + 4 + r.int(l - 10), y + 2 + r.int(4), 8 + r.int(22), PX.shade(col, r.chance(0.5) ? -0.07 : 0.06)); // le fil du bois
      if (r.chance(0.3)) { const nx = x + 10 + r.int(l - 20); P.ellipse(nx, y + 4, 2, 1, PX.shade(col, -0.22)); P.px(nx, y + 4, PX.shade(col, -0.4)); }
      P.px(x + 3, y + 2, '#3a2416'); P.px(x + 3, y + 5, '#3a2416'); // les clous
      x += l;
    }
  }
  const ombreSol = (cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const d = (x * x) / (rx * rx) + (y * y) / (ry * ry); if (d > 1) continue; if (d < 0.45 ? (x + y) % 2 === 0 : d < 0.8 ? (x % 2 === 0 && y % 2 === 0) : (x % 4 === 0 && y % 2 === 0)) P.px(cx + x, cy + y, '#2a160c'); } };
  P.dither(0, FOND, W, 16, '#1a0a06', 9); P.dither(0, FOND + 16, W, 12, '#1a0a06', 4);
  P.dither(0, FOND, 14, H - FOND, '#1a0a06', 6); P.dither(W - 14, FOND, 14, H - FOND, '#1a0a06', 6); P.dither(0, H - 14, W, 14, '#1a0a06', 5);
  // le rayon de lune qui tombe de la grande fenêtre sur le plancher (avec l'ombre de la croisée)
  for (let y = FOND + 2; y < 262; y++) {
    const t = (y - FOND) / 130, x0 = Math.round(504 + t * 46), x1 = Math.round(580 + t * 74), mx = Math.round((x0 + x1) / 2), lv = Math.max(1, Math.round(5 - t * 4));
    if (Math.abs(y - 196) < 2) continue;
    P.dither(x0, y, mx - 2 - x0, 1, '#b8cdf0', lv); P.dither(mx + 2, y, x1 - mx - 2, 1, '#b8cdf0', lv);
  }
  // les ombres des grands meubles, et la sciure sous l'établi (seulement là où Geppetto travaille)
  // le tapis tressé du milieu (là où l'on passe)
  for (let k = 0; k < 9; k++) { const rx = 50 - k * 5, ry = 17 - Math.round(k * 1.7); P.ellipse(316, 286, rx, Math.max(1, ry), ['#7a2a24', '#a8583a', '#c8943a', '#5a6a3a', '#a8583a', '#e8c890', '#7a2a24', '#c8943a', '#a8583a'][k]); }
  for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; P.px(Math.round(316 + Math.cos(a) * 46), Math.round(286 + Math.sin(a) * 15), '#4a1a14'); }
  for (const [cx, cy, rx, ry] of [[190, 254, 70, 10], [420, 266, 52, 9], [470, 339, 32, 7], [570, 276, 34, 7], [40, 192, 26, 6], [312, 216, 22, 4], [616, 148, 12, 3], [588, 354, 30, 5], [422, 144, 18, 4], [520, 188, 15, 4]]) ombreSol(cx, cy, rx, ry);
  for (let k = 0; k < 300; k++) { const a = r() * 6.28, d = Math.sqrt(r()); P.px(Math.round(160 + Math.cos(a) * d * 70), Math.round(270 + Math.sin(a) * d * 14), r.pick(['#e8c890', '#d8b078', '#f0d8a8'])); }
  for (let k = 0; k < 22; k++) { const x = 100 + r.int(130), y = 258 + r.int(22); D.anneau(P, x, y, 2, 1, '#e8c890'); }
  // la trappe de l'escalier (vers la boutique)
  P.rect(TX, H - 30, 52, 30, '#120a06'); P.rect(TX + 2, H - 28, 48, 28, '#1e120a'); for (let y = H - 24; y < H; y += 6) { P.rect(TX + 6, y, 40, 2, '#5a3a20'); P.hline(TX + 6, y, 40, '#7a5230'); }
  P.rect(TX - 4, H - 32, 60, 3, '#3e2416'); P.rect(TX - 8, H - 34, 8, 30, '#55351f');

  // ---- le mur du fond : plâtre et colombages
  A.mur(P, W, FOND, 7);
  for (const x of [0, 236, 364, 480, 604, W - 8]) A.poteau(P, x, 15, FOND - 38);
  // le mur des horloges à coucou
  const horloges = [
    ['chalet', 44, 26], ['soleil', 44, 82], ['hibou', 196, 28], ['rond', 196, 82],
  ];
  const pendules = [];
  for (const [st, x, y] of horloges) { const b = A.coucou(P, x, y, st, false, x * 7 + y); if (st === 'chalet' || st === 'hibou') pendules.push({ x: b.x, y: b.y, l: 14 + (x % 3) * 3, coucou: st === 'chalet' ? [x, y - 3] : null }); }
  const grande = A.coucou(P, 120, 32, 'chalet', true, 42);
  pendules.push({ x: grande.x, y: grande.y, l: 34, grand: true, coucou: [120, 32 - 6] });
  // les étagères de jouets, entre deux poteaux
  A.etageres(P, 246, 18, 116, [26, 52, 78], 9, [0, 252, 278]);
  // le poêle a son coin de mur : une étagère à casseroles et une croix de Saint-André
  A.croix(P, 372, 20, 476, 90);
  // la grande fenêtre et ses volets ; le panneau d'outils
  const fen = A.fenetre(P, 506, 24, 72, 58, 3);
  C.solide(0, 0, W, FOND + 4); C.solide(0, 0, 8, H); C.solide(W - 8, 0, 8, H);
  C.solide(0, H - 4, W, 4); C.solide(TX - 8, H - 34, 8, 34); C.solide(TX + 52, H - 34, 8, 34); // le bas de la pièce, les deux montants de l'escalier
  C.lumiere(fen.lune[0], fen.lune[1], 40, 'neon'); C.lumiere(fen.bougie[0], fen.bougie[1], 20, 'feu');
  C.lumiere(542, 140, 70, 'neon');
  C.zone(500, FOND, 84, 10, 'fenetreAtelier'); C.zone(246, FOND, 116, 10, 'jouetsAtelier');

  // ---- les balanciers et les coucous des horloges (animés)
  C.dynamiques.push({ sortY: 1, draw(g, J) {
    const t = J.t || 0, P2 = PX.painter(g.canvas);
    pendules.forEach((p, k) => {
      const a = Math.sin(t * (p.grand ? 2.2 : 3 + (k % 3) * 0.4) + k) * 0.35, ex = Math.round(p.x + Math.sin(a) * p.l), ey = Math.round(p.y + Math.cos(a) * p.l);
      Objets.line(P2, p.x, p.y, ex, ey, '#a8782a'); P2.ellipse(ex, ey, p.grand ? 4 : 2, p.grand ? 4 : 2, '#d8a83e'); P2.px(ex - 1, ey - 1, '#fff0b8');
      // les poids en pomme de pin, au bout de leurs chaînes
      for (const dx of [-4, 4]) { const ly = p.y + (p.grand ? 40 : 16) + (k % 2) * 3 + (dx > 0 ? 4 : 0); for (let y = p.y; y < ly; y += 2) P2.px(p.x + dx, y, '#7a4e1a'); P2.rect(p.x + dx - 1, ly, 3, p.grand ? 7 : 4, '#4e2a18'); P2.px(p.x + dx - 1, ly, '#8a5030'); }
      // de temps en temps, le coucou sort
      if (p.coucou) { const ph = (t * 0.13 + k * 0.37) % 1; if (ph < 0.06) { const [cx, cy] = p.coucou, s = p.grand ? 2 : 1; P2.ellipse(cx, cy - 1, 2 * s, 2 * s, '#e8b830'); P2.px(cx + 2 * s, cy - 1, '#e8742a'); P2.px(cx, cy - 2, '#1d1626'); } }
    });
  } });
  C.zone(96, FOND, 48, 10, null, { dialogue: (J) => Chasse.poste('horloge', J) });

  // ---- le poêle, son feu, sa bouilloire ; le panier de bûches
  const poe = poser(A.poele(), 422, FOND + 10, { solide: [-14, -12, 28, 12], texte: 'poeleAtelier', zw: 30 });
  C.dynamiques.push({ sortY: FOND + 10.5, draw(g, J) {
    const t = J.t || 0, [fx, fy] = poe.def.feu, x0 = poe.x + fx, y0 = poe.y + fy;
    for (let k = 0; k < 5; k++) { const h = 3 + Math.round(Math.abs(Math.sin(t * 8 + k * 1.9)) * 5); g.fillStyle = k % 2 ? '#ffd27a' : '#f08a24'; g.fillRect(x0 - 7 + k * 3, y0 + 5 - h, 2, h); }
  } });
  C.lumiere(poe.x + poe.def.feu[0], poe.y + poe.def.feu[1], 64, 'feu');
  C.fumees.push({ x: poe.x + poe.def.vapeur[0], y: poe.y + poe.def.vapeur[1], t: 0, vx: 1, vy: -9 });
  // contre le mur : le coin chaud près du poêle (les bûches, le panier de Figaro, le fauteuil sous la fenêtre,
  // le bocal de Cléo), l'horloge comtoise, la maison de poupée sous les outils, le cheval à bascule sous les
  // étagères, l'armoire de l'horloger dans le coin.
  poser(A.buches(), 452, FOND + 16, { solide: [-11, -4, 22, 4] });
  poser(A.litFigaro(), 476, 176, { solide: [-9, -3, 18, 3], texte: 'litFigaro', zw: 22 });
  poser(A.fauteuil(), 520, 186, { solide: [-12, -5, 24, 5], texte: 'fauteuilAtelier', zw: 24 });
  const com = poser(A.comtoise(), 616, FOND + 14, { solide: [-10, -6, 20, 6], texte: 'comtoise', zw: 20 });
  C.dynamiques.push({ sortY: FOND + 14.5, draw(g, J) { const t = J.t || 0, [bx, by] = com.def.balancier, x = com.x + bx, y = com.y + by, a = Math.sin(t * 2) * 0.3, ex = Math.round(x + Math.sin(a) * 22), ey = Math.round(y + Math.cos(a) * 22); Objets.line(PX.painter(g.canvas), x, y, ex, ey, '#a8782a'); g.fillStyle = '#d8a83e'; g.fillRect(ex - 3, ey - 3, 6, 6); g.fillStyle = '#fff0b8'; g.fillRect(ex - 2, ey - 2, 2, 2); } });
  const boc = poser(A.bocal(), 556, 186, { solide: [-6, -3, 12, 3], texte: 'cleo', zw: 22 });
  C.dynamiques.push({ sortY: 186.5, draw(g, J) {
    const t = J.t || 0, [ex, ey] = boc.def.eau, x = Math.round(boc.x + ex + Math.sin(t * 0.9) * 5), y = Math.round(boc.y + ey + Math.sin(t * 1.7) * 2), s = Math.cos(t * 0.9) > 0 ? 1 : -1;
    g.fillStyle = '#f08a24'; g.fillRect(x - 2, y - 1, 5, 3); g.fillStyle = '#ffb070'; g.fillRect(x - 1, y - 1, 2, 1); g.fillStyle = '#e8742a'; g.fillRect(x - 3 * s, y - 2, 1, 5); g.fillStyle = '#1d1626'; g.fillRect(x + 2 * s, y, 1, 1);
    if ((t % 2.4) < 0.8) { g.fillStyle = '#e8f6ff'; g.fillRect(x + 3 * s, Math.round(y - 3 - (t % 2.4) * 8), 1, 1); }
  } });
  poser(A.chevalBascule(), 312, 214, { solide: [-18, -4, 36, 4], texte: 'chevalBascule', zw: 34 });
  poser(A.armoire(), 40, 190, { solide: [-22, -8, 44, 8], texte: 'armoireAtelier', zw: 40 });
  poser(A.maisonPoupee(), 588, 352, { solide: [-26, -8, 52, 8], texte: 'maisonPoupee', zw: 48 });

  // ---- l'établi de Geppetto, et son tiroir à secret
  const eta = poser(A.etabli(), 190, 250, { solide: [-62, -18, 124, 18] });
  C.lumiere(eta.x + eta.def.bougie[0], eta.y + eta.def.bougie[1], 26, 'feu');
  C.zone(150, 244, 80, 14, null, { dialogue: (J) => Chasse.poste('tiroir', J) });
  // ---- le théâtre de marionnettes (le roi lion, et sa couronne)
  const the = poser(A.theatre(), 420, 262, { solide: [-46, -18, 92, 18] });
  C.zone(384, 256, 72, 14, null, { dialogue: (J) => Chasse.poste('theatre', J) });
  C.dynamiques.push({ sortY: 262.5, draw(g, J) { Chasse.dessinPoste('theatre', g, J, the.x + the.def.scene[0], the.y + the.def.scene[1]); } });
  // ---- le circuit du petit train, son village miniature et le train arrêté
  A.circuit(P, 130, 316, 74, 34, 5);
  for (const [x, y, s] of [[98, 308, 1], [126, 302, 2], [156, 312, 3], [112, 328, 4], [146, 330, 5]]) poser(A.maisonMini(s), x, y, { solide: [-7, -3, 14, 3] });
  // de petits sapins de bois, dans le village miniature
  for (const [x, y] of [[84, 318], [176, 318], [130, 296]]) { for (let k = 0; k < 8; k++) P.hline(x - Math.floor(k / 2), y - 10 + k, Math.floor(k / 2) * 2 + 1, k % 3 ? '#2c6a3a' : '#1e4a2c'); P.rect(x, y - 2, 1, 3, '#5a3a24'); P.px(x, y - 11, '#e8eeff'); }
  C.dynamiques.push({ sortY: 352, draw(g, J) { Chasse.dessinPoste('train', g, J, 130, 316); } });
  C.zone(80, 350, 100, 14, null, { dialogue: (J) => Chasse.poste('train', J) });
  C.solide(50, 284, 160, 68);
  // ---- la boîte à musique et sa danseuse
  const boi = poser(A.boiteMusique(), 470, 336, { solide: [-27, -12, 54, 12] });
  C.dynamiques.push({ sortY: 336.5, draw(g, J) { Chasse.dessinPoste('boite', g, J, boi.x + boi.def.danseuse[0], boi.y + boi.def.danseuse[1]); } });
  C.zone(446, 332, 50, 12, null, { dialogue: (J) => Chasse.poste('boite', J) });
  // ---- l'automate magicien et ses trois chapeaux
  poser(A.magicien(), 570, 272, { solide: [-28, -10, 56, 10] });
  C.zone(544, 268, 52, 12, null, { dialogue: (J) => Chasse.poste('magicien', J) });

  // ---- les marionnettes suspendues au plafond, qui se balancent (par-dessus tout)
  const suspendues = [['clown', 214, 0.3], ['danseuse', 300, 1.7], ['soldat', 580, 2.9]];
  C.dynamiques.push({ sortY: 99999, draw(g, J) {
    const t = J.t || 0;
    for (const [type, x, ph] of suspendues) { const a = Math.sin(t * 1.1 + ph) * 0.06, im = A.marionnette(type, Math.floor(t * 1.5 + ph) % 2); g.save(); g.translate(x, 12); g.rotate(a); g.drawImage(im, -im.width / 2, 0); g.restore(); }
  } });
  // les lampes à huile suspendues
  // les lampes à huile suspendues : chacune éclaire un coin de l'atelier (l'établi, le centre, le théâtre)
  for (const [x, sol] of [[140, 240], [330, 280], [560, 262]]) {
    const lp = PX.canvas(12, 40), Q = PX.painter(lp); Q.vline(6, 0, 26, '#3a2a24'); Q.rect(3, 26, 7, 2, D.OR[2]); Q.rect(4, 28, 5, 7, '#f6e2a0'); Q.vline(4, 28, 7, '#fff4c8'); Q.rect(3, 35, 7, 2, D.OR[1]); Q.px(6, 31, '#fff0b0');
    C.dessusImg(PX.outline(lp, '#1d1626'), x - 7, 8); C.lumiere(x, 40, 70, 'lamp'); C.lumiere(x + 40, sol, 96, 'lamp');
  }
  C.lumiere(130, 316, 70, 'lamp'); C.lumiere(470, 336, 70, 'lamp');

  // ---- les personnages : Geppetto à son établi, Figaro qui se promène, Jiminy, Pinocchio sur l'étagère
  C.geppetto = new Entites.Perso({ id: 'geppetto', cfg: CONFIG.chasse.geppettoCfg, x: 112, y: 260, dir: 'right', fixe: true, dialogue: (J) => Chasse.parler('geppetto', J) });
  C.geppetto.zone = () => ({ x: 96, y: 250, w: 32, h: 18, dialogue: C.geppetto.dialogue });
  C.pnj.push(C.geppetto);
  C.dynamiques.push({ sortY: 260.5, draw(g, J) { // le couteau à sculpter de Geppetto
    if (!C.geppetto.visible || C.geppetto.dir !== 'right' || Math.hypot(C.geppetto.x - 112, C.geppetto.y - 260) > 2) return;
    const t = J.t || 0, x = 118, y = 246 - Math.round(Math.abs(Math.sin(t * 5)) * 2);
    g.fillStyle = '#e6e9f0'; g.fillRect(x, y, 4, 1); g.fillStyle = '#8a5a32'; g.fillRect(x + 4, y, 3, 1);
    if (Math.sin(t * 5) > 0.95) J.particule('feuille', x + 2, y, { vx: (Math.random() - 0.5) * 20, vy: -10, max: 0.6, col: '#e8c890', ph: 0 });
  } });
  C.figaro = new Entites.ChatPNJ({ nom: 'smoking', x: 300, y: 298, mode: 'promeneur', x1: 250, x2: 372, vitesse: 18 });
  C.figaro.dialogue = () => CONFIG.chasse.figaro;
  C.figaro.zone = () => ({ x: C.figaro.x - 10, y: C.figaro.y - 10, w: 20, h: 16, dialogue: C.figaro.dialogue });
  C.pnj.push(C.figaro);
  C.jiminy = { id: 'jiminy', hauteur: 14, x: 222, y: 251, h: 26, visible: false, saut: 0, get sortY() { return this.y + 0.6; }, update(dt) { if (this.saut > 0) this.saut = Math.max(0, this.saut - dt); },
    draw(g) { if (!this.visible) return; const im = A.jiminy(), b = this.saut > 0 ? Math.round(Math.sin(this.saut / 0.4 * Math.PI) * 4) : 0; Entites.ombre(g, this.x, this.y - this.h, 3); g.drawImage(im, Math.round(this.x - im.width / 2), Math.round(this.y - this.h - im.height + 1 - b)); },
    zone() { return this.visible ? { x: this.x - 10, y: this.y - 6, w: 20, h: 14, dialogue: (J) => Chasse.parler('jiminy', J) } : null; } };
  C.pnj.push(C.jiminy);
  // Pinocchio : la marionnette sur l'étagère du haut… qui s'animera à la fin
  C.pinocchio = { id: 'pinocchio', hauteur: 24, x: 265, y: 44, vivant: false, nez: 0, visible: true, chemin: null, dir: 'down', lueur: 0, get sortY() { return this.vivant ? this.y : 2; },
    update(dt) { if (this.lueur > 0) this.lueur = Math.max(0, this.lueur - dt * 0.5); if (this.chemin) { const c = this.chemin[0], dx = c.x - this.x, dy = c.y - this.y, d = Math.hypot(dx, dy), v = (c.v || 70) * dt; if (d <= v) { this.x = c.x; this.y = c.y; this.chemin.shift(); if (!this.chemin.length) this.chemin = null; } else { this.x += dx / d * v; this.y += dy / d * v; } } },
    draw(g, J) {
      if (!this.visible) return;
      const im = A.pinocchio({ nez: this.nez, marionnette: !this.vivant, yeux: this.vivant || Math.floor((J.t || 0) / 3) % 4 !== 0 });
      if (this.vivant) Entites.ombre(g, this.x, this.y, 5);
      g.drawImage(im, Math.round(this.x - 8), Math.round(this.y - im.height + 1));
    },
    zone() { return this.vivant ? { x: this.x - 10, y: this.y - 8, w: 20, h: 16, dialogue: (J) => Chasse.parler('pinocchio', J) } : null; } };
  C.pnj.push(C.pinocchio);
  C.zone(250, FOND - 2, 30, 8, null, { dialogue: (J) => Chasse.parler('marionnette', J) });

  // ---- la trappe vers la boutique, l'arrivée ; les lueurs des endroits où les souvenirs sont tombés
  C.porte(TX + 2, H - 24, 48, 20, 'montaigu', 'antiquaire', 'down'); C.portes[C.portes.length - 1].condition = () => Scenes.quete.chasse !== 'gagne';
  C.porte(TX + 2, H - 24, 48, 20, 'final', 'entree', 'down'); C.portes[C.portes.length - 1].condition = () => Scenes.quete.chasse === 'gagne';
  C.postes = {
    horloge: { x: 120, y: 112, h: 80, etincelle: [120, 54] },
    tiroir: { x: 190, y: 250, h: 30, etincelle: [eta.x + eta.def.tiroir[0], eta.y + eta.def.tiroir[1]] },
    theatre: { x: 420, y: 262, h: 90, etincelle: [420, 208] },
    train: { x: 130, y: 324, h: 30, etincelle: [130, 350] },
    boite: { x: 470, y: 336, h: 44, etincelle: [boi.x + boi.def.danseuse[0], boi.y + boi.def.danseuse[1] - 6] },
    magicien: { x: 570, y: 272, h: 60, etincelle: [570, 214] },
  };
  C.onEntree = (J) => Chasse.entree(J);
  C.apresLumiere = (g, J, sprLum) => Chasse.lueurs(g, J, sprLum);
  C.finaliser(0.3);
  return C;
});
