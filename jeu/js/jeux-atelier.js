// =====================================================================
//  jeux-atelier.js — les six mini-jeux de l'atelier de Geppetto (épreuve 6)
//
//  Chaque souvenir tombé du sac d'Ismae est coincé dans un trésor de Geppetto ; pour le récupérer, il
//  faut réussir le mini-jeu de cet endroit. Tous se jouent d'un seul doigt à la fois (toucher, glisser,
//  tourner) ou à la souris ; Jiminy Cricket, en bas à gauche, conseille et réagit. RETOUR, en haut à
//  gauche, ramène dans l'atelier (on pourra revenir).
//   · horloge  : LES ENGRENAGES. Glisser des roues dentées sur les axes de la grande horloge pour relier
//     la manivelle à la porte du coucou ; la manivelle ne tourne que dans un sens, et la porte ne s'ouvre
//     que si sa roue tourne dans le bon sens (le chemin le plus court est un piège). → l'écharpe de Jack.
//   · theatre  : LA CHORÉGRAPHIE. Le roi lion de bois danse une figure (bras, jambes ; chaque fil sa note),
//     on la refait en touchant les quatre poignées. Quatre manches, de 3 à 6 mouvements. → la couronne.
//   · train    : LE CIRCUIT. Faire pivoter les rails (un toucher = un quart de tour) pour relier la gare au
//     tunnel en passant par la petite gare du village, puis siffler. Deux circuits. → le ticket de car.
//   · boite    : LE RYTHME. Remonter la clé (en tournant le doigt), puis toucher la bonne touche quand
//     chaque picot du cylindre passe le peigne. Assez de notes justes : le tiroir s'ouvre. → le Paris-Brest.
//   · tiroir   : LE CASSE-TÊTE. Faire glisser les blocs de bois (chacun dans son sens) pour sortir la
//     clé du cadre ; un indice si l'on cale (le chemin le plus court est calculé). → le pansement.
//   · magicien : OÙ EST GEORGES ? L'automate cache Georges sous un chapeau et les mélange ; trois manches,
//     de plus en plus rapides (la dernière avec quatre chapeaux). → Georges.
//  Les textes sont dans config.js → chasse.jeux.
// =====================================================================
'use strict';

const JeuxAtelier = (() => {
  const $ = (id) => document.getElementById(id);
  const A = Atelier, D = RestoDecor, line = Objets.line;
  const T = () => CONFIG.chasse.jeux;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (x) => 1 - (1 - clamp(x)) ** 3;
  const doigt = () => matchMedia('(pointer: coarse)').matches;
  const dans = (p, r) => r && p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h;
  const texteC = (P, t, x, y, col) => Arendelle.texte(P, t, Math.round(x - Arendelle.largeurTexte(t) / 2), y, col);
  let G = null;

  // ------------------------------------------------------------ le cadre commun
  function lancer(id, J, fin) {
    G = { id, J, fin, t: 0, doigts: new Map(), parts: [], pose: 'neutre', bulleT: 0, gagne: null, tGagne: 0 };
    J.vue = vue; J.cinematique = true;
    document.body.classList.add('cuisine', 'service');
    $('cuisine').hidden = false;
    $('cui-titre').textContent = T()[id].titre;
    JEUX[id].init();
    jiminy('parle', T()[id].debut, 6);
    aide(T()[id].aide);
  }
  function fermer(gagne) {
    const f = G.fin, J = G.J;
    G = null; J.vue = null; J.cinematique = false;
    document.body.classList.remove('cuisine', 'service');
    $('cuisine').hidden = true; $('cui-bulle').hidden = true; $('cui-message').hidden = true; $('cui-aide').hidden = true;
    $('cui-bulle').style.left = ''; $('cui-bulle').style.bottom = ''; $('cui-aide').style.bottom = '';
    if (f) f(gagne);
  }
  function aide(a) { const el = $('cui-aide'); const t = a ? a[doigt() ? 0 : 1] : ''; el.textContent = t; el.hidden = !t; }
  function message(t, k = '') { const m = $('cui-message'); m.hidden = !t; if (!t) return; m.textContent = t; m.className = k; m.classList.remove('arrive'); void m.offsetWidth; m.classList.add('arrive'); G.messageT = 1.8; }
  function jiminy(pose, texte, duree = 4.5) {
    G.pose = pose;
    if (!texte) return;
    const b = $('cui-bulle'); b.textContent = texte; b.hidden = false; b.classList.remove('arrive'); void b.offsetWidth; b.classList.add('arrive'); G.bulleT = duree; Musique.bip(1500, 0.015);
  }
  function gagner() {
    if (G.gagne) return;
    G.gagne = true; G.tGagne = 0;
    aide(null); message(T().bravo[Math.floor(Math.random() * T().bravo.length)], 'bon'); jiminy('joie', T()[G.id].gagne, 3);
    Musique.trouve();
    const L = mise(G.J.V);
    for (let k = 0; k < 30; k++) G.parts.push({ type: 'etoile', x: L.w / 2 + (Math.random() - 0.5) * 160, y: L.h / 2 + (Math.random() - 0.5) * 80, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 40, t: 0, max: 1.2 + Math.random() });
  }
  const mise = (V) => ({ w: V.w, h: V.h, retour: { x: 4, y: 3, w: 56, h: 16 }, jx: 18, jy: V.h - 4 });
  function placerBulle(L) {
    const k = G.J.V.s / Math.min(window.devicePixelRatio || 1, 3);
    $('cui-bulle').style.left = Math.round(6 * k) + 'px'; $('cui-bulle').style.bottom = Math.round(48 * k) + 'px';
    $('cui-aide').style.bottom = Math.round(4 * k) + 'px';
    void L;
  }
  function pointeur(type, pos, e) {
    if (!G) return;
    const id = e && e.pointerId !== undefined ? e.pointerId : 0, L = mise(G.J.V);
    if (type === 'down') {
      if (dans(pos, L.retour)) { Musique.bip(400); fermer(false); return; }
      if (G.gagne) return;
      G.doigts.set(id, { x: pos.x, y: pos.y, x0: pos.x, y0: pos.y });
      JEUX[G.id].down(pos, id, L);
      return;
    }
    const d = G.doigts.get(id);
    if (!d) return;
    if (type === 'up') { G.doigts.delete(id); if (!G.gagne) JEUX[G.id].up(pos, id, L, d); return; }
    const px = d.x, py = d.y; d.x = pos.x; d.y = pos.y;
    if (!G.gagne) JEUX[G.id].move(pos, id, L, d, px, py);
  }
  function update(dt) {
    if (!G) return;
    G.t += dt;
    if (G.bulleT > 0 && (G.bulleT -= dt) <= 0) $('cui-bulle').hidden = true;
    if (G.messageT > 0 && (G.messageT -= dt) <= 0) $('cui-message').hidden = true;
    for (const q of G.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 40 * dt; }
    G.parts = G.parts.filter((q) => q.t < q.max);
    JEUX[G.id].update(dt, mise(G.J.V));
    if (!G) return;
    if (G.gagne) { G.tGagne += dt; if (G.tGagne > 2.4) { fermer(true); return; } }
    placerBulle(mise(G.J.V));
  }
  // la lumière chaude de l'atelier, la pénombre sur les bords
  const caches = {};
  function eclairage(L) {
    const cle = L.w + 'x' + L.h;
    if (caches[cle]) return caches[cle];
    const c = PX.canvas(L.w, L.h), g = c.getContext('2d'), gr = g.createRadialGradient(L.w * 0.52, L.h * 0.45, Math.min(L.w, L.h) * 0.2, L.w * 0.52, L.h * 0.45, Math.max(L.w, L.h) * 0.7);
    gr.addColorStop(0, 'rgba(255,200,120,0.10)'); gr.addColorStop(0.6, 'rgba(30,14,8,0.10)'); gr.addColorStop(1, 'rgba(14,6,4,0.55)');
    g.fillStyle = gr; g.fillRect(0, 0, L.w, L.h);
    return (caches[cle] = c);
  }
  // le fond commun : le mur de l'atelier en gros plan, un plan de travail en bois
  function fond(L, plan = 0.5) {
    const cle = 'fond' + L.w + 'x' + L.h + plan;
    if (caches[cle]) return caches[cle];
    const { c, P } = (() => { const cc = PX.canvas(L.w, L.h); return { c: cc, P: PX.painter(cc) }; })(), y0 = Math.round(L.h * plan), r = PX.rng(L.w);
    A.mur(P, L.w, y0, 3);
    for (let x = -4; x < L.w; x += 130) A.poteau(P, x, 15, y0 - 38);
    for (let y = y0, j = 0; y < L.h; y += 8, j++) for (let x = -((j * 41) % 80); x < L.w;) { const l = 60 + r.int(50), col = r.pick(A.PIN.slice(2, 5)); P.rect(x, y, l, 8, col); P.hline(x, y, l, PX.shade(col, 0.15)); P.hline(x, y + 7, l, PX.shade(col, -0.25)); P.vline(x, y, 8, A.PIN[0]); x += l; }
    P.dither(0, y0, L.w, 6, '#1a0a06', 6);
    return (caches[cle] = c);
  }
  function bouton(P, b, txt, actif = true, col = '#3a7a3a') {
    P.rect(b.x, b.y, b.w, b.h, '#1d1626'); P.rect(b.x + 1, b.y + 1, b.w - 2, b.h - 3, actif ? col : '#5a5a66'); P.hline(b.x + 2, b.y + 1, b.w - 4, actif ? PX.shade(col, 0.35) : '#7a7a86');
    texteC(P, txt, b.x + b.w / 2, b.y + Math.round((b.h - 7) / 2), '#fff6dc');
  }
  function draw(g, V, t) {
    if (!G) return;
    const L = mise(V), P = PX.painter(g.canvas);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    JEUX[G.id].draw(g, P, L, t);
    g.drawImage(eclairage(L), 0, 0);
    // Jiminy, en bas à gauche
    const im = A.jiminyGrand(G.pose, Math.floor(t * 4) % 2), bond = G.pose === 'joie' ? Math.round(Math.abs(Math.sin(t * 7)) * 4) : 0;
    g.drawImage(im, L.jx - Math.round(im.width / 2), L.jy - im.height - bond);
    bouton(P, L.retour, T().retour, true, '#5a3a24');
    for (const q of G.parts) { const a = 1 - q.t / q.max; g.globalAlpha = a; g.fillStyle = '#fff4c0'; g.fillRect(Math.round(q.x), Math.round(q.y) - 2, 1, 5); g.fillRect(Math.round(q.x) - 2, Math.round(q.y), 5, 1); g.globalAlpha = 1; }
    g.restore();
  }
  const vue = { update, draw, pointeur, action() {} };

  // ============================================================ 1. L'HORLOGE : LES ENGRENAGES
  // la plaque de laiton (coordonnées dans la plaque), le moteur (la manivelle) et la roue de la porte ;
  // les axes : deux chemins possibles, celui du haut (2 roues : la porte tourne à l'envers) et celui du bas (3 roues)
  const HORLOGE = {
    M: { x: 60, y: 110, r: 22 }, D: { x: 212, y: 92, r: 18 },
    axes: [[109, 87], [168, 78], [98, 136], [140, 133], [186, 130], [140, 28], [30, 166]],
    roues: [32, 28, 24, 18],
  };
  function roue(P, x, y, r, a, col, col2) {
    const n = Math.max(8, Math.round(r / 2.3));
    for (let k = 0; k < n; k++) { const b = a + k / n * Math.PI * 2; P.rect(Math.round(x + Math.cos(b) * (r - 1)) - 1, Math.round(y + Math.sin(b) * (r - 1)) - 1, 3, 3, col2); }
    P.ellipse(x, y, r - 2, r - 2, col2); P.ellipse(x, y, r - 3, r - 3, col); P.ellipse(x - 1, y - 1, Math.max(1, r - 7), Math.max(1, r - 7), PX.shade(col, 0.12));
    D.anneau(P, x, y, Math.max(2, r - 7), Math.max(2, r - 7), col2);
    for (let k = 0; k < 4; k++) { const b = a + k * Math.PI / 2; line(P, x, y, Math.round(x + Math.cos(b) * (r - 8)), Math.round(y + Math.sin(b) * (r - 8)), col2); }
    P.ellipse(x, y, 3, 3, col2); P.ellipse(x, y, 2, 2, '#fff0b8');
  }
  const H = {
    init() {
      const g = { roues: HORLOGE.roues.map((r, k) => ({ r, axe: -1, x: 0, y: 0, a: 0, k })), tenu: null, aM: 0, porte: 0, coince: 0, sens: 0, recit: {}, cranks: 0, manivelle: null };
      G.h = g; H.ranger();
    },
    plaque(L) { const ox = Math.round((L.w - 470) / 2) + 66, oy = Math.max(26, Math.round(L.h * 0.5 - 92)); return { ox, oy, plateau: { x: ox + 270, y: oy + 6, w: 140, h: 150 } }; },
    ranger() { // les roues libres, sur le plateau à droite
      const L = mise(G.J.V), { plateau: pl } = H.plaque(L);
      G.h.roues.forEach((r, k) => { if (r.axe >= 0) return; r.x = pl.x + 35 + (k % 2) * 70; r.y = pl.y + 38 + Math.floor(k / 2) * 74; });
    },
    pos(axe, L) { const { ox, oy } = H.plaque(L); return { x: ox + HORLOGE.axes[axe][0], y: oy + HORLOGE.axes[axe][1] }; },
    // le réseau : qui engrène qui, et dans quel sens tout tourne quand la manivelle tourne (sens horaire)
    reseau(L) {
      const { ox, oy } = H.plaque(L), M = HORLOGE.M, Dp = HORLOGE.D;
      const n = [{ x: ox + M.x, y: oy + M.y, r: M.r, id: 'M' }, ...G.h.roues.filter((r) => r.axe >= 0).map((r) => Object.assign(H.pos(r.axe, L), { r: r.r, id: r.k })), { x: ox + Dp.x, y: oy + Dp.y, r: Dp.r, id: 'D' }];
      const sens = { M: 1 }, file = [n[0]];
      let coince = false;
      while (file.length) {
        const a = file.shift();
        for (const b of n) {
          if (b === a) continue;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (Math.abs(d - (a.r + b.r)) > 3.5) continue;
          const s = -sens[a.id] * a.r / b.r;
          if (sens[b.id] === undefined) { sens[b.id] = s; file.push(b); } else if (Math.sign(sens[b.id]) !== Math.sign(s)) coince = true;
        }
      }
      return { sens, coince };
    },
    libre(axe, r, L) { // une roue de rayon r peut-elle aller sur cet axe ? (pas d'autre roue dessus, ne chevauche rien)
      const p = H.pos(axe, L), { ox, oy } = H.plaque(L);
      if (G.h.roues.some((o) => o.axe === axe)) return false;
      for (const o of G.h.roues) if (o.axe >= 0 && o !== G.h.tenu && Math.hypot(H.pos(o.axe, L).x - p.x, H.pos(o.axe, L).y - p.y) < o.r + r - 3.5) return false;
      for (const f of [HORLOGE.M, HORLOGE.D]) if (Math.hypot(ox + f.x - p.x, oy + f.y - p.y) < f.r + r - 3.5) return false;
      return true;
    },
    down(pos, id, L) {
      const { ox, oy } = H.plaque(L), M = HORLOGE.M;
      // la manivelle (sa poignée, au bout du bras)
      const hx = ox + M.x + Math.cos(G.h.aM) * 30, hy = oy + M.y + Math.sin(G.h.aM) * 30;
      if (Math.hypot(pos.x - hx, pos.y - hy) < 14 || Math.hypot(pos.x - ox - M.x, pos.y - oy - M.y) < M.r) { G.h.manivelle = { id, a: Math.atan2(pos.y - oy - M.y, pos.x - ox - M.x) }; return; }
      for (const r of G.h.roues.slice().reverse()) {
        const p = r.axe >= 0 ? H.pos(r.axe, L) : r;
        if (Math.hypot(pos.x - p.x, pos.y - p.y) < r.r) { G.h.tenu = r; r.dx = p.x - pos.x; r.dy = p.y - pos.y; r.axe = -1; r.x = p.x; r.y = p.y; Musique.bip(500, 0.02); return; }
      }
    },
    move(pos, id, L) {
      const g = G.h, { ox, oy } = H.plaque(L), M = HORLOGE.M;
      if (g.manivelle && g.manivelle.id === id) {
        const a = Math.atan2(pos.y - oy - M.y, pos.x - ox - M.x);
        let da = a - g.manivelle.a; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
        g.manivelle.a = a;
        if (da > 0 && da < 1) H.tourner(da, L); else if (da < -0.05) { g.cliquet = 0.25; Musique.bip(220, 0.01); } // le cliquet : elle ne tourne que dans un sens
        return;
      }
      if (g.tenu) { g.tenu.x = pos.x + g.tenu.dx; g.tenu.y = pos.y + g.tenu.dy; }
    },
    up(pos, id, L) {
      const g = G.h;
      if (g.manivelle && g.manivelle.id === id) { g.manivelle = null; return; }
      if (!g.tenu) return;
      const r = g.tenu; g.tenu = null;
      let best = -1, bd = 18;
      HORLOGE.axes.forEach((_, k) => { const p = H.pos(k, L), d = Math.hypot(p.x - r.x, p.y - r.y); if (d < bd && H.libre(k, r.r, L)) { bd = d; best = k; } });
      if (best >= 0) { r.axe = best; Musique.bip(700, 0.03); }
      else { const pr = HORLOGE.axes.findIndex((_, k) => Math.hypot(H.pos(k, L).x - r.x, H.pos(k, L).y - r.y) < 18); if (pr >= 0) jiminy('inquiet', T().horloge.chevauche, 3); }
      H.ranger();
      const n = H.reseau(L);
      if (n.sens.D !== undefined && !n.coince && !g.recit.relie) { g.recit.relie = true; jiminy('content', T().horloge.relie, 4); }
    },
    tourner(da, L) {
      const g = G.h, n = H.reseau(L);
      if (n.coince) { g.coince = 0.4; if (!g.recit.coince || g.t - g.recit.coince > 4) { g.recit.coince = g.t || 1; jiminy('inquiet', T().horloge.coince, 3); Musique.oh(); } return; }
      g.aM += da;
      g.roues.forEach((r) => { if (r.axe >= 0 && n.sens[r.k] !== undefined) r.a += da * n.sens[r.k]; });
      if (n.sens.D === undefined) { if (!g.recit.manque) { g.recit.manque = 1; jiminy('parle', T().horloge.manque, 3.5); } return; }
      g.aD = (g.aD || 0) + da * n.sens.D;
      if (n.sens.D < 0) { g.porte = Math.max(0, g.porte - da * 0.2); g.sens = 0.4; if (!g.recit.sens) { g.recit.sens = 1; jiminy('inquiet', T().horloge.sens, 5); Musique.oh(); } return; }
      g.porte = Math.min(1, g.porte + da / (Math.PI * 3));
      if (Math.random() < 0.2) Musique.bip(1200 + Math.random() * 300, 0.006);
      if (g.porte >= 1) { Musique.magie(); gagner(); }
    },
    update(dt) { const g = G.h; g.t = (g.t || 0) + dt; if (g.coince > 0) g.coince -= dt; if (g.sens > 0) g.sens -= dt; if (g.cliquet > 0) g.cliquet -= dt; },
    draw(g, P, L, t) {
      const h = G.h, { ox, oy, plateau: pl } = H.plaque(L), M = HORLOGE.M, Dp = HORLOGE.D;
      g.drawImage(fond(L, 0.62), 0, 0);
      // la plaque de laiton, ses vis, ses gravures
      const px = ox - 16, py = oy - 18, pw = 258, ph = 204;
      P.rect(px - 4, py - 4, pw + 8, ph + 8, '#3e2416'); P.rect(px - 3, py - 3, pw + 6, ph + 6, '#6e4628');
      P.rect(px, py, pw, ph, '#b8862e'); P.dither(px, py, pw, ph, '#d8a83e', 5); P.hline(px, py, pw, '#f0cc6a'); P.vline(px, py, ph, '#e8b54a'); P.hline(px, py + ph - 1, pw, '#7a4e1a');
      for (const [vx, vy] of [[px + 6, py + 6], [px + pw - 7, py + 6], [px + 6, py + ph - 7], [px + pw - 7, py + ph - 7]]) { P.ellipse(vx, vy, 3, 3, '#7a4e1a'); P.hline(vx - 2, vy, 5, '#4a2a0e'); }
      for (let k = 0; k < 5; k++) D.anneau(P, px + pw / 2, py + ph / 2, 40 + k * 18, 30 + k * 14, k % 2 ? '#c8963a' : '#a8762a');
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; P.ellipse(Math.round(px + pw / 2 + Math.cos(a) * 22), Math.round(py + ph / 2 + Math.sin(a) * 16), 2, 1, '#a8762a'); }
      texteC(P, 'GEPPETTO', px + pw / 2, py + ph - 14, '#8a5a1e');
      // le chalet du coucou, en haut à droite : ses deux battants s'ouvrent avec la roue de la porte
      const cx = ox + 214, cy = oy + 8, cw = 40, chh = 34;
      for (let k = 0; k < 16; k++) { const w = Math.round((k + 1) * (cw + 12) / 16); P.hline(cx - Math.round(w / 2), cy - 15 + k, w, k % 3 === 0 ? A.POUTRE[2] : A.POUTRE[3]); }
      line(P, cx, cy - 16, cx - (cw + 12) / 2, cy, A.PIN[4]); line(P, cx, cy - 15, cx - (cw + 12) / 2 + 1, cy, A.PIN[2]); line(P, cx, cy - 16, cx + (cw + 12) / 2, cy, A.PIN[4]);
      P.ellipse(cx, cy - 18, 2, 2, A.PIN[4]); P.px(cx + 2, cy - 19, A.PIN[5]);
      P.rect(cx - cw / 2, cy, cw, chh, A.PIN[3]); P.vline(cx - cw / 2, cy, chh, A.PIN[4]); P.vline(cx + cw / 2 - 1, cy, chh, A.PIN[1]); for (let y = cy + 4; y < cy + chh; y += 5) P.hline(cx - cw / 2 + 1, y, cw - 2, A.PIN[2]);
      for (let k = 0; k < 6; k++) { P.ellipse(cx - 18 + k * 7, cy + chh, 4, 2, A.VERT[1]); P.px(cx - 18 + k * 7, cy + chh - 1, A.VERT[3]); }
      const dw = 16, dh = 18, dxp = cx - dw / 2, dyp = cy + 7;
      P.rect(dxp - 2, dyp - 2, dw + 4, dh + 3, A.PIN[1]); P.rect(dxp, dyp, dw, dh, '#120a0c');
      const ouv = h.porte, bw = Math.round((dw / 2) * (1 - ouv));
      if (ouv > 0.12) { // le coucou sort sur sa tige, l'écharpe noire de Jack autour du cou
        const bx = cx + Math.round(ouv * 12), by = dyp + 10;
        P.hline(cx - 6, by + 3, bx - cx + 2, A.PIN[1]);
        P.trap(bx - 9, 4, bx - 12, 5, by - 2, 4, '#7a4a1a');
        P.ellipse(bx, by, 7, 5, '#a86a2a'); P.ellipse(bx - 1, by - 1, 6, 4, '#c88a3a'); P.ellipse(bx + 4, by - 6, 4, 4, '#c88a3a'); P.px(bx + 3, by - 8, '#e0aa5a');
        P.rect(bx + 8, by - 6, 3, 2, '#e8b830'); P.px(bx + 5, by - 7, '#1d1626'); P.px(bx + 4, by - 8, '#ffffff');
        P.rect(bx - 1, by - 3, 9, 3, '#1d1a22'); P.rect(bx - 1, by, 3, 6, '#1d1a22'); P.px(bx + 1, by - 2, '#4e4a5a'); P.px(bx + 5, by - 2, '#4e4a5a'); P.px(bx, by + 3, '#4e4a5a');
      }
      P.rect(dxp, dyp, bw, dh, A.PIN[2]); P.rect(dxp + dw - bw, dyp, bw, dh, A.PIN[2]);
      if (bw > 1) { P.vline(dxp + bw - 1, dyp, dh, A.PIN[1]); P.vline(dxp + dw - bw, dyp, dh, A.PIN[4]); P.px(dxp + bw - 2, dyp + 9, D.OR[3]); P.px(dxp + dw - bw + 1, dyp + 9, D.OR[3]); }
      if (h.sens > 0) { P.rect(dxp - 3, dyp - 4, dw + 6, 1, '#e8301e'); P.rect(dxp - 3, dyp + dh + 2, dw + 6, 1, '#e8301e'); }
      // les axes
      HORLOGE.axes.forEach((_, k) => { const p = H.pos(k, L); P.ellipse(p.x, p.y + 1, 6, 5, '#5a3a10'); P.ellipse(p.x, p.y, 5, 5, '#7a4e1a'); P.ellipse(p.x, p.y, 3, 3, '#c8963a'); P.px(p.x, p.y, '#2a1a08'); P.px(p.x - 2, p.y - 2, '#f0cc6a'); });
      // la roue de la porte, le moteur, la manivelle
      roue(P, ox + Dp.x, oy + Dp.y, Dp.r, h.aD || 0, '#c87236', '#6e3014');
      line(P, ox + Dp.x, oy + Dp.y, cx, cy + chh + 2, '#7a4e1a'); line(P, ox + Dp.x + 1, oy + Dp.y, cx + 1, cy + chh + 2, '#a8762a');
      roue(P, ox + M.x, oy + M.y, M.r, h.aM, '#a0a6b4', '#40444f');
      const hx = Math.round(ox + M.x + Math.cos(h.aM) * 30), hy = Math.round(oy + M.y + Math.sin(h.aM) * 30);
      for (let k = 0; k < 3; k++) line(P, ox + M.x, oy + M.y + k - 1, hx, hy + k - 1, k === 1 ? '#7a4a22' : '#4e2a18');
      P.ellipse(hx, hy, 6, 6, '#1d1626'); P.ellipse(hx, hy, 5, 5, h.cliquet > 0 ? '#c8343a' : '#a8743e'); P.px(hx - 2, hy - 2, '#e0b478');
      // le plateau des roues libres
      P.rect(pl.x - 5, pl.y - 5, pl.w + 10, pl.h + 10, D.NOYER[1]); P.rect(pl.x - 3, pl.y - 3, pl.w + 6, pl.h + 6, D.NOYER[3]); P.hline(pl.x - 3, pl.y - 3, pl.w + 6, D.NOYER[5]); P.rect(pl.x, pl.y, pl.w, pl.h, '#1e3a2a'); P.dither(pl.x, pl.y, pl.w, pl.h, '#2a4a36', 4); P.hline(pl.x, pl.y, pl.w, '#122a1c');
      texteC(P, T().horloge.plateau, pl.x + pl.w / 2, pl.y + pl.h + 4, '#f6ead2');
      // les roues : posées sur un axe, ou libres
      const n = H.reseau(L);
      for (const r of h.roues) {
        const p = r.axe >= 0 ? H.pos(r.axe, L) : r, tourne = r.axe >= 0 && n.sens[r.k] !== undefined;
        roue(P, Math.round(p.x), Math.round(p.y), r.r, r.a, tourne ? '#e8b54a' : '#d8a83e', tourne ? '#7a4e1a' : '#8a5a1e');
      }
      if (h.coince > 0) for (let k = 0; k < 6; k++) P.px(ox + M.x + Math.round(Math.cos(k + t * 30) * 26), oy + M.y + Math.round(Math.sin(k + t * 30) * 26), '#e8301e');
      // une flèche autour de la manivelle (le bon sens)
      if (!h.manivelle && h.porte === 0) for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * 0.25 + (t % 1) * 0.6; P.px(Math.round(ox + M.x + Math.cos(a) * 38), Math.round(oy + M.y + Math.sin(a) * 38), k === 9 ? '#ffffff' : '#f6ead2'); }
    },
  };

  // ============================================================ 2. LE THÉÂTRE : LA CHORÉGRAPHIE
  const NOTES = [523, 659, 784, 1047]; // do, mi, sol, do
  const MEMBRES = ['bg', 'bd', 'jg', 'jd'];
  const Th = {
    init() { G.th = { manche: 0, longueurs: [3, 4, 5, 6], seq: [], etape: 'demo', i: 0, tP: 0, pose: null, poseT: 0, emmele: 0, salut: 0 }; Th.nouvelle(); },
    nouvelle() { const th = G.th; th.seq = Array.from({ length: th.longueurs[th.manche] }, () => Math.floor(Math.random() * 4)); Th.demo(); },
    demo() { const th = G.th; th.etape = 'demo'; th.i = 0; th.tP = -0.6; aide(T().theatre.regarde); },
    bouger(m) { const th = G.th; th.pose = m; th.poseT = 0.4; Musique.bip(NOTES[m], 0.04); },
    poignees(L) { const w = Math.min(70, Math.round((L.w - 120) / 4)), y = L.h - 40, x0 = Math.round(L.w / 2 - (w * 4 + 18) / 2) + 20; return MEMBRES.map((m, k) => ({ x: x0 + k * (w + 6), y, w, h: 34, k })); },
    down(pos, id, L) {
      const th = G.th;
      if (th.etape !== 'joue') return;
      const b = Th.poignees(L).find((p) => dans(pos, p));
      if (!b) return;
      Th.bouger(b.k);
      if (b.k === th.seq[th.i]) { th.i++; if (th.i >= th.seq.length) { th.manche++; if (th.manche >= th.longueurs.length) { th.etape = 'salut'; th.salut = 0; Musique.victoireCourte && Musique.victoireCourte(); return; } th.etape = 'bravo'; th.tP = 0; jiminy('content', T().theatre.manche[Math.min(th.manche - 1, T().theatre.manche.length - 1)], 2.5); } }
      else { th.etape = 'emmele'; th.emmele = 1.4; Musique.oh(); jiminy('inquiet', T().theatre.erreur, 3); }
    },
    move() {}, up() {},
    update(dt) {
      const th = G.th;
      if (th.poseT > 0) th.poseT -= dt;
      if (th.etape === 'demo') { th.tP += dt; if (th.tP >= 0.62) { th.tP = 0; if (th.i < th.seq.length) { Th.bouger(th.seq[th.i]); th.i++; } else { th.etape = 'joue'; th.i = 0; aide(T().theatre.aide); } } }
      else if (th.etape === 'bravo') { th.tP += dt; if (th.tP > 1.2) Th.nouvelle(); }
      else if (th.etape === 'emmele') { th.emmele -= dt; if (th.emmele <= 0) Th.demo(); }
      else if (th.etape === 'salut') { th.salut += dt; if (th.salut > 1.6) gagner(); }
    },
    draw(g, P, L, t) {
      const th = G.th;
      g.drawImage(fond(L, 0.8), 0, 0);
      // la scène : cadre sculpté, rideaux rouges, décor peint
      const sx = Math.round(L.w / 2 - 110) + 20, sy = 22, sw = 220, sh = L.h - 76;
      P.rect(sx - 10, sy - 6, sw + 20, sh + 14, A.POUTRE[2]); P.rect(sx - 8, sy - 4, sw + 16, sh + 10, A.POUTRE[3]);
      // le décor peint : un ciel du soir, la lune, un village italien, des collines, deux cyprès de carton
      const ciel = ['#1a2250', '#222c60', '#2c3870', '#3a4680', '#4e5690', '#6a6498', '#8a7098', '#b07a8e', '#d08a7e'], hc = Math.round(sh * 0.8);
      ciel.forEach((c, i) => P.rect(sx, sy + Math.floor(i * hc / ciel.length), sw, Math.ceil(hc / ciel.length) + 1, c));
      P.rect(sx, sy + hc, sw, sh - hc, ciel[ciel.length - 1]);
      const rs = PX.rng(7); for (let k = 0; k < 46; k++) P.px(sx + rs.int(sw), sy + 12 + rs.int(Math.round(hc * 0.45)), rs.chance(0.3) ? '#ffffff' : '#aab4e0');
      const lx = sx + sw - 64, ly = sy + 36, fondLune = ciel[Math.min(ciel.length - 1, Math.floor((ly - 2 - sy) * ciel.length / hc))];
      P.ellipse(lx, ly, 11, 11, '#f8f0c8'); P.ellipse(lx - 3, ly - 3, 4, 3, '#fffbe8'); P.ellipse(lx + 6, ly - 3, 10, 10, fondLune);
      const vb = sy + sh - 22;
      for (const [x, w, hh, toit] of [[44, 18, 22, 1], [60, 14, 30, 0], [76, 20, 18, 1], [104, 12, 46, 2], [118, 22, 20, 1], [142, 16, 26, 0], [160, 20, 16, 1]]) {
        const X0 = sx + x; P.rect(X0, vb - hh, w, hh, '#4a3a6a'); P.vline(X0 + w - 1, vb - hh, hh, '#3a2c58'); P.hline(X0, vb - hh, w, '#5e4c80');
        if (toit === 1) P.trap(X0 + Math.round(w / 2) - 1, 2, X0 - 2, w + 4, vb - hh - 6, 6, '#7a4458');
        if (toit === 2) { P.trap(X0 + Math.round(w / 2), 1, X0, w, vb - hh - 12, 12, '#6a3a52'); P.ellipse(X0 + Math.round(w / 2), vb - hh + 8, 3, 3, '#f8e0a0'); }
        for (let k = 0; k < 3; k++) if (rs.chance(0.65)) P.rect(X0 + 3 + rs.int(Math.max(1, w - 6)), vb - hh + 5 + rs.int(Math.max(1, hh - 10)), 2, 3, '#f8d878');
      }
      for (let x = sx; x < sx + sw; x++) {
        const u = (x - sx) / sw, h1 = Math.round(24 + Math.sin(u * 5.2 + 0.4) * 7), h2 = Math.round(12 + Math.sin(u * 7.3 + 2) * 5);
        P.vline(x, sy + sh - h1, h1, '#3a7a4a'); P.px(x, sy + sh - h1, '#6ab060'); P.vline(x, sy + sh - h2, h2, '#2c6a3a'); P.px(x, sy + sh - h2, '#4a9a50');
      }
      for (const cxp of [sx + 48, sx + sw - 48]) {
        for (let k = 0; k < 42; k++) { const w = Math.round(Math.sin((k + 2) / 46 * Math.PI) * 6); P.hline(cxp - w, sy + sh - 50 + k, w * 2 + 1, k % 4 ? '#1e4a2c' : '#2c6a3a'); P.px(cxp - w, sy + sh - 50 + k, '#3a7a4a'); }
        P.rect(cxp - 1, sy + sh - 8, 3, 8, A.PIN[1]);
      }
      for (const sens of [-1, 1]) { const x0 = sens < 0 ? sx : sx + sw - 34; for (let k = 0; k < 34; k++) P.vline(x0 + k, sy, sh - (sens < 0 ? k : 33 - k) * 2, [A.ROUGE[0], A.ROUGE[2], A.ROUGE[1]][k % 3]); }
      P.rect(sx, sy, sw, 10, A.ROUGE[1]); for (let x = sx; x < sx + sw; x += 5) P.px(x + 2, sy + 10, D.OR[3]);
      P.rect(sx - 4, sy + sh, sw + 8, 8, A.PIN[3]); P.hline(sx - 4, sy + sh, sw + 8, A.PIN[5]);
      for (let k = 0; k < 7; k++) { const fx = Math.round(sx + 16 + k * (sw - 32) / 6); P.dither(fx - 7, sy + sh - 10, 15, 10, '#ffe8a0', 2); P.ellipse(fx, sy + sh + 2, 3, 2, D.OR[2]); P.ellipse(fx, sy + sh + 1, 2, 1, '#fff4b0'); }
      // le croisillon et les fils
      const cx = Math.round(sx + sw / 2), base = sy + sh - 4, emm = th.etape === 'emmele';
      P.rect(cx - 36, sy + 12, 72, 4, A.PIN[2]); P.rect(cx - 2, sy + 10, 4, 18, A.PIN[2]);
      // le roi lion de bois : une couronne, une cape rouge, quatre membres articulés
      const lev = (m) => (th.pose === m && th.poseT > 0) || (th.etape === 'salut' && m[0] === 'b') ? 1 : 0;
      const sw2 = emm ? Math.sin(t * 25) * 3 : th.etape === 'salut' ? Math.min(1, th.salut) * 8 : 0;
      const corpsY = base - 46 + Math.round(sw2 > 0 && th.etape === 'salut' ? sw2 : 0);
      const fils = [[cx - 34, sy + 16, cx - 16, corpsY + 6 - lev('bg') * 12], [cx + 34, sy + 16, cx + 16, corpsY + 6 - lev('bd') * 12], [cx - 20, sy + 16, cx - 6, base - (lev('jg') ? 12 : 2)], [cx + 20, sy + 16, cx + 6, base - (lev('jd') ? 12 : 2)], [cx, sy + 26, cx, corpsY - 22]];
      for (const [x1, y1, x2, y2] of fils) line(P, x1 + (emm ? Math.round(Math.sin(t * 20 + x1) * 3) : 0), y1, x2, y2, '#e8e4dc');
      // les jambes, le corps, la cape, les bras
      line(P, cx - 5, corpsY + 18, cx - 6, base - (lev('jg') ? 12 : 2), '#c8943a'); line(P, cx - 6, corpsY + 18, cx - 7, base - (lev('jg') ? 12 : 2), '#a8743a');
      line(P, cx + 5, corpsY + 18, cx + 6, base - (lev('jd') ? 12 : 2), '#c8943a'); line(P, cx + 6, corpsY + 18, cx + 7, base - (lev('jd') ? 12 : 2), '#a8743a');
      P.trap(cx - 10, 20, cx - 14, 28, corpsY, 22, A.ROUGE[1]); P.trap(cx - 8, 16, cx - 10, 20, corpsY, 20, A.ROUGE[2]); for (let x = cx - 13; x < cx + 14; x += 3) P.px(x, corpsY + 21, '#f4ecd8');
      line(P, cx - 9, corpsY + 4, cx - 16, corpsY + 6 - lev('bg') * 12 + (lev('bg') ? 0 : 8), '#c8943a'); line(P, cx + 9, corpsY + 4, cx + 16, corpsY + 6 - lev('bd') * 12 + (lev('bd') ? 0 : 8), '#c8943a');
      // la tête de lion, sa crinière, la couronne
      const ty = corpsY - 12;
      P.ellipse(cx, ty, 12, 11, '#a8641e'); P.ellipse(cx, ty, 9, 8, '#e8b860'); P.ellipse(cx - 2, ty - 2, 5, 4, '#f0c878');
      P.px(cx - 4, ty - 1, '#1d1626'); P.px(cx + 3, ty - 1, '#1d1626'); P.rect(cx - 1, ty + 2, 3, 2, '#5a2a14'); P.hline(cx - 3, ty + 5, 7, '#7a3a1a');
      if (th.etape !== 'salut' || th.salut < 1.2) { P.rect(cx - 7, ty - 16, 14, 6, '#e8b830'); for (let k = 0; k < 5; k++) P.px(cx - 6 + k * 3, ty - 18, '#f8e070'); P.px(cx - 3, ty - 13, '#c8343a'); P.px(cx + 3, ty - 13, '#3a6aa8'); }
      else { const p = (th.salut - 1.2) / 0.4; P.rect(cx - 7 + Math.round(p * 30), ty - 16 - Math.round(Math.sin(p * Math.PI) * 30), 14, 6, '#e8b830'); }
      if (emm) for (let k = 0; k < 6; k++) P.px(cx + Math.round(Math.cos(t * 9 + k) * 16), ty + Math.round(Math.sin(t * 9 + k) * 8) - 8, '#e8e4dc');
      // le compteur des manches
      for (let k = 0; k < th.longueurs.length; k++) { P.ellipse(L.w - 20 - k * 12, 30, 4, 4, '#1d1626'); P.ellipse(L.w - 20 - k * 12, 30, 3, 3, k < th.manche ? '#e8b830' : '#5a4a40'); }
      // les quatre poignées
      const COUL = [A.ROUGE[2], A.BLEU[2], A.JAUNE[2], A.VERT[2]];
      Th.poignees(L).forEach((b) => {
        const act = th.pose === b.k && th.poseT > 0, y = b.y + (act ? 2 : 0);
        P.rect(b.x, y, b.w, b.h - 2, '#1d1626'); P.rect(b.x + 1, y + 1, b.w - 2, b.h - 4, act ? PX.shade(COUL[b.k], 0.3) : A.PIN[3]); P.hline(b.x + 2, y + 1, b.w - 4, A.PIN[5]);
        P.rect(b.x + b.w / 2 - 6, y + 6, 12, 6, COUL[b.k]); P.hline(b.x + b.w / 2 - 6, y + 6, 12, PX.shade(COUL[b.k], 0.35));
        texteC(P, T().theatre.membres[b.k], b.x + b.w / 2, y + 18, '#f6ead2');
        line(P, b.x + b.w / 2, y, b.x + b.w / 2, y - 6, '#e8e4dc');
      });
    },
  };

  // ============================================================ 3. LE PETIT TRAIN : LE CIRCUIT
  // les côtés : 0 nord, 1 est, 2 sud, 3 ouest ; une pièce relie deux côtés ; 'gare' : la petite gare du village (droite, fixe)
  const NIVEAUX_TRAIN = [
    { c: 5, l: 3, entree: 1, sortie: 1, chemin: [[0, 1, 3, 1], [1, 1, 3, 0], [1, 0, 2, 1, 0], [2, 0, 3, 1, 'gare'], [3, 0, 3, 2], [3, 1, 0, 2], [3, 2, 0, 1], [4, 2, 3, 0], [4, 1, 2, 1]], deco: { '0,0': 'maison', '0,2': 'sapin', '2,2': 'maison', '4,0': 'sapin' } },
    { c: 6, l: 4, entree: 0, sortie: 3, chemin: [[0, 0, 3, 1], [1, 0, 3, 2], [1, 1, 0, 2], [1, 2, 0, 1], [2, 2, 3, 1, 'gare'], [3, 2, 3, 0], [3, 1, 2, 1], [4, 1, 3, 2], [4, 2, 0, 2], [4, 3, 0, 1], [5, 3, 3, 1]], deco: { '0,3': 'maison', '2,0': 'sapin', '5,0': 'maison', '0,1': 'sapin', '3,3': 'maison' } },
  ];
  const Tr = {
    init() { G.tr = { niveau: 0 }; Tr.charger(); },
    charger() {
      const tr = G.tr, N = NIVEAUX_TRAIN[tr.niveau];
      tr.N = N; tr.cases = {}; tr.train = null; tr.anim = {};
      for (const [x, y, a, b, quoi] of N.chemin) {
        const droite = Math.abs(a - b) === 2;
        const rot = quoi === 'gare' ? 0 : Math.floor(Math.random() * 4);
        tr.cases[x + ',' + y] = { type: droite ? 'droite' : 'courbe', base: droite ? (a % 2) : Tr.rotCourbe(a, b), rot, gare: quoi === 'gare' };
      }
      for (let y = 0; y < N.l; y++) for (let x = 0; x < N.c; x++) {
        const k = x + ',' + y;
        if (tr.cases[k]) continue;
        if (N.deco[k]) tr.cases[k] = { type: N.deco[k] };
        else tr.cases[k] = { type: Math.random() < 0.5 ? 'droite' : 'courbe', base: 0, rot: Math.floor(Math.random() * 4) };
      }
      // jamais déjà résolu au départ
      if (Tr.suivre().ok) { const c = Object.values(tr.cases).find((q) => (q.type === 'courbe' || q.type === 'droite') && !q.gare); if (c) c.rot = (c.rot + 1) % 4; }
      aide(T().train.aide);
    },
    rotCourbe(a, b) { // la rotation de base d'une courbe : 0 = nord-est, 1 = est-sud, 2 = sud-ouest, 3 = ouest-nord
      const s = [a, b].sort().join(''); return { '01': 0, '12': 1, '23': 2, '03': 3 }[s];
    },
    cotes(q) { // les deux côtés reliés par une pièce, selon sa rotation
      if (q.type === 'droite') return (q.base + q.rot) % 2 === 0 ? [0, 2] : [1, 3];
      if (q.type === 'courbe') { const r = (q.base + q.rot) % 4; return [r, (r + 1) % 4]; }
      return [];
    },
    // on suit les rails depuis la gare de départ : jusqu'où va le train, et passe-t-il par la petite gare ?
    suivre() {
      const tr = G.tr, N = tr.N, chemin = [];
      let x = 0, y = N.entree, de = 3, gare = false;
      for (let k = 0; k < 40; k++) {
        const q = tr.cases[x + ',' + y];
        if (!q) break;
        const c = Tr.cotes(q);
        if (!c.includes(de)) break;
        const vers = c[0] === de ? c[1] : c[0];
        chemin.push({ x, y, de, vers });
        if (q.gare) gare = true;
        const dx = [0, 1, 0, -1][vers], dy = [-1, 0, 1, 0][vers];
        if (x + dx === N.c && y === N.sortie && vers === 1) return { chemin, ok: gare, gare, sorti: true };
        x += dx; y += dy; de = (vers + 2) % 4;
        if (x < 0 || y < 0 || x >= N.c || y >= N.l) break;
      }
      return { chemin, ok: false, gare, sorti: false };
    },
    grille(L) { const N = G.tr.N, cs = Math.min(36, Math.floor((L.w - 170) / N.c)), ch = Math.round(cs * 0.8); return { cs, ch, x0: Math.round(L.w / 2 - (N.c * cs) / 2) + 16, y0: Math.round(L.h / 2 - (N.l * ch) / 2) - 6 }; },
    sifflet(L) { const g = Tr.grille(L); return { x: g.x0 + G.tr.N.c * g.cs - 70, y: g.y0 + G.tr.N.l * g.ch + 18, w: 84, h: 20 }; },
    down(pos, id, L) {
      const tr = G.tr;
      if (tr.train) return;
      if (dans(pos, Tr.sifflet(L))) { Tr.partir(); return; }
      const g = Tr.grille(L), x = Math.floor((pos.x - g.x0) / g.cs), y = Math.floor((pos.y - g.y0) / g.ch), q = tr.cases[x + ',' + y];
      if (!q || q.gare || (q.type !== 'droite' && q.type !== 'courbe')) return;
      q.rot = (q.rot + 1) % 4; tr.anim[x + ',' + y] = 0.12; Musique.bip(620, 0.02);
    },
    move() {}, up() {},
    partir() {
      const tr = G.tr, s = Tr.suivre();
      tr.train = { s, p: 0, deraille: 0 }; Musique.klaxon ? Musique.klaxon() : Musique.bip(880, 0.05);
    },
    update(dt) {
      const tr = G.tr;
      for (const k in tr.anim) { tr.anim[k] -= dt; if (tr.anim[k] <= 0) delete tr.anim[k]; }
      if (!tr.train) return;
      const tn = tr.train;
      if (tn.deraille > 0) { tn.deraille += dt; if (tn.deraille > 1.6) { tr.train = null; jiminy('inquiet', tn.s.sorti ? T().train.gare : T().train.deraille, 4); } return; }
      tn.p += dt * 2.2;
      if (tn.p >= tn.s.chemin.length + (tn.s.sorti ? 1 : 0)) {
        if (tn.s.ok) { if (tr.niveau + 1 < NIVEAUX_TRAIN.length) { tr.niveau++; jiminy('content', T().train.niveau, 3); Musique.trouve(); Tr.charger(); } else gagner(); }
        else { tn.deraille = 0.01; Musique.oh(); }
      }
    },
    // la position du train sur une case (t de 0 à 1 le long de la pièce)
    point(g, c, u) {
      const cx = g.x0 + c.x * g.cs + g.cs / 2, cy = g.y0 + c.y * g.ch + g.ch / 2, bord = (s) => [cx + [0, g.cs / 2, 0, -g.cs / 2][s], cy + [-g.ch / 2, 0, g.ch / 2, 0][s]];
      const [ax, ay] = bord(c.de), [bx, by] = bord(c.vers);
      if (Math.abs(c.de - c.vers) === 2) return [ax + (bx - ax) * u, ay + (by - ay) * u];
      const mx = cx, my = cy, k = 1 - u; return [k * k * ax + 2 * k * u * mx + u * u * bx, k * k * ay + 2 * k * u * my + u * u * by];
    },
    draw(g, P, L, t) {
      const tr = G.tr, N = tr.N, gr = Tr.grille(L);
      g.drawImage(fond(L, 0.25), 0, 0);
      // la table verte du village miniature
      P.rect(gr.x0 - 14, gr.y0 - 12, N.c * gr.cs + 28, N.l * gr.ch + 24, A.PIN[1]); P.rect(gr.x0 - 10, gr.y0 - 8, N.c * gr.cs + 20, N.l * gr.ch + 16, '#3a6a3a'); P.dither(gr.x0 - 10, gr.y0 - 8, N.c * gr.cs + 20, N.l * gr.ch + 16, '#4a7a44', 5);
      // la gare de départ (à gauche) et le tunnel (à droite)
      const ey = gr.y0 + N.entree * gr.ch + gr.ch / 2, sy = gr.y0 + N.sortie * gr.ch + gr.ch / 2;
      P.rect(gr.x0 - 30, ey - 12, 20, 18, '#e8d8b8'); P.trap(gr.x0 - 20, 1, gr.x0 - 33, 27, ey - 20, 8, A.ROUGE[2]); P.hline(gr.x0 - 33, ey - 13, 27, A.ROUGE[1]); P.rect(gr.x0 - 26, ey - 6, 6, 12, A.PIN[1]);
      P.ellipse(gr.x0 + N.c * gr.cs + 12, sy, 12, 14, '#5a5a6a'); P.ellipse(gr.x0 + N.c * gr.cs + 12, sy + 2, 8, 10, '#120a0c'); P.ellipse(gr.x0 + N.c * gr.cs + 12, sy - 12, 14, 6, '#3a6a3a');
      for (const k in tr.cases) {
        const [x, y] = k.split(',').map(Number), q = tr.cases[k], px = gr.x0 + x * gr.cs, py = gr.y0 + y * gr.ch, cx = px + gr.cs / 2, cy = py + gr.ch / 2;
        P.rect(px + 1, py + 1, gr.cs - 2, gr.ch - 2, (x + y) % 2 ? '#3e6e3c' : '#447642');
        if (q.type === 'maison') { P.rect(cx - 7, cy - 4, 14, 10, '#e8d8b8'); P.trap(cx, 1, cx - 9, 19, cy - 12, 8, A.BLEU[2]); P.hline(cx - 9, cy - 5, 19, A.BLEU[1]); P.rect(cx - 2, cy + 1, 4, 5, A.PIN[1]); P.px(cx - 5, cy - 1, '#f6c870'); continue; }
        if (q.type === 'sapin') { for (let k2 = 0; k2 < 10; k2++) P.hline(cx - Math.floor(k2 / 2), cy - 10 + k2, Math.floor(k2 / 2) * 2 + 1, k2 % 3 ? '#2c6a3a' : '#1e4a2c'); P.rect(cx, cy, 1, 4, '#5a3a24'); continue; }
        const [a, b] = Tr.cotes(q), tourne = tr.anim[k] > 0 ? 1 : 0;
        const bord = (s) => [cx + [0, gr.cs / 2, 0, -gr.cs / 2][s], cy + [-gr.ch / 2, 0, gr.ch / 2, 0][s]];
        // les traverses, puis les deux rails de bois
        for (let u = 0.08; u < 1; u += 0.16) { const c = { x, y, de: a, vers: b }, [tx, ty] = Tr.point(gr, c, u); P.rect(Math.round(tx) - 3, Math.round(ty) - 1, 6, 3, '#6e4426'); }
        for (const off of [-2, 2]) { let prev = null; for (let u = 0; u <= 1.001; u += 0.1) { const [tx, ty] = Tr.point(gr, { x, y, de: a, vers: b }, u), dx = Math.abs(a - b) === 2 ? (a % 2 ? 0 : off) : off * 0.7, dy = Math.abs(a - b) === 2 ? (a % 2 ? off : 0) : off * 0.7; const pt = [Math.round(tx + dx), Math.round(ty + dy)]; if (prev) line(P, prev[0], prev[1], pt[0], pt[1], '#e0b478'); prev = pt; } }
        if (q.gare) { P.rect(cx - 10, py + 2, 20, 4, '#c8b898'); P.trap(cx - 9, 18, cx - 12, 24, py - 4, 6, A.ROUGE[2]); P.hline(cx - 12, py + 1, 24, A.ROUGE[1]); P.px(cx, py + 3, '#f6c870'); }
        if (tourne) P.dither(px + 1, py + 1, gr.cs - 2, gr.ch - 2, '#ffffff', 4);
        void bord;
      }
      // le train (avec le ticket sur le dernier wagon)
      const tn = tr.train;
      const pos = (p) => { const s = tn.s.chemin; if (!s.length) return [gr.x0 - 12, ey]; if (p >= s.length) { const c = s[s.length - 1]; const [x, y] = Tr.point(gr, c, 1); return [x + (p - s.length) * gr.cs, y]; } const c = s[Math.floor(p)]; return Tr.point(gr, c, p - Math.floor(p)); };
      if (tn) {
        const tete = Math.max(0, tn.p);
        for (let w = 2; w >= 0; w--) {
          const p = tete - w * 0.45; if (p < 0) continue;
          let [x, y] = pos(p); if (tn.deraille > 0) { x += w * 2; y += Math.min(8, tn.deraille * 12) * (w % 2 ? 1 : -1); }
          const col = [A.ROUGE[2], A.BLEU[2], A.JAUNE[2]][w];
          P.rect(Math.round(x) - 5, Math.round(y) - 5, 10, 8, '#1d1626'); P.rect(Math.round(x) - 4, Math.round(y) - 4, 8, 6, col); P.hline(Math.round(x) - 4, Math.round(y) - 4, 8, PX.shade(col, 0.35));
          if (w === 0) { P.rect(Math.round(x) - 2, Math.round(y) - 9, 3, 5, '#1d1626'); if (Math.floor(t * 6) % 2) P.px(Math.round(x) - 1, Math.round(y) - 12, '#e8e4f0'); }
          if (w === 2) { P.rect(Math.round(x) - 3, Math.round(y) - 7, 7, 3, '#fbf8ee'); P.px(Math.round(x), Math.round(y) - 6, '#c8343a'); }
        }
      } else {
        // le train attend en gare
        for (let w = 0; w < 3; w++) { const x = gr.x0 - 20 - w * 11, col = [A.ROUGE[2], A.BLEU[2], A.JAUNE[2]][w]; P.rect(x - 5, ey - 2, 10, 8, '#1d1626'); P.rect(x - 4, ey - 1, 8, 6, col); if (w === 2) { P.rect(x - 3, ey - 4, 7, 3, '#fbf8ee'); P.px(x, ey - 3, '#c8343a'); } }
      }
      // le niveau, le sifflet
      texteC(P, (tr.niveau + 1) + '/' + NIVEAUX_TRAIN.length, L.w - 24, 28, '#f6ead2');
      const sf = Tr.sifflet(L); bouton(P, sf, T().train.siffler, !tn, '#a8343c');
      P.ellipse(sf.x - 10, sf.y + 10, 6, 4, D.OR[2]); P.ellipse(sf.x - 10, sf.y + 9, 5, 3, D.OR[4]); P.rect(sf.x - 6, sf.y + 8, 6, 2, D.OR[3]);
    },
  };

  // ============================================================ 4. LA BOÎTE À MUSIQUE : LE RYTHME
  // une berceuse originale : [temps (en battements), hauteur (Hz)] ; les couloirs : grave (≤ 600 Hz), médium, aigu (≥ 780 Hz)
  const N_ = { C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, C6: 1047 };
  const BERCEUSE = [
    [0, 'C5'], [1, 'E5'], [2, 'G5'], [3, 'E5'], [4, 'F5'], [5, 'A5'], [6, 'G5'],
    [8, 'E5'], [9, 'G5'], [10, 'C6'], [11, 'G5'], [12, 'A5'], [13, 'G5'], [14, 'E5'],
    [16, 'D5'], [17, 'F5'], [18, 'A5'], [19, 'F5'], [20, 'G5'], [20.5, 'F5'], [21, 'E5'], [21.5, 'D5'],
    [22, 'C5'], [23, 'E5'], [24, 'G5'], [25, 'E5'], [26, 'D5'], [27, 'G5'], [28, 'C5'],
  ].map(([b, n]) => ({ b, f: N_[n], v: N_[n] <= 600 ? 0 : N_[n] >= 780 ? 2 : 1 }));
  // la ballerine de la boîte à musique : en pointe, tutu rose ; elle tourne (quatre poses)
  function ballerine(P, x, y, ph) {
    const f = ((ph % 4) + 4) % 4, s = f === 1 || f === 2 ? -1 : 1, profil = f === 1 || f === 3;
    P.vline(x, y - 12, 12, '#f4e0d8'); P.px(x, y - 1, '#e88aa8'); P.px(x, y, '#e88aa8');
    if (profil) { line(P, x, y - 11, x + 4 * s, y - 7, '#f4e0d8'); line(P, x + 4 * s, y - 7, x + 1 * s, y - 5, '#f4e0d8'); } else { line(P, x + 1, y - 11, x + 3, y - 6, '#f4e0d8'); line(P, x + 3, y - 6, x + 1, y - 4, '#f4e0d8'); }
    P.ellipse(x, y - 13, 9, 3, '#f8c8d8'); P.ellipse(x, y - 14, 8, 2, '#ffe0ea'); for (let k = -8; k <= 8; k += 2) P.px(x + k, y - 11 + (Math.abs(k) > 6 ? -1 : 0), '#e8a0b8');
    P.rect(x - 2, y - 20, 5, 7, '#e88aa8'); P.hline(x - 2, y - 20, 5, '#f8b0c8'); P.px(x, y - 17, '#ffffff');
    P.ellipse(x, y - 24, 3, 3, '#f0c8a0'); P.ellipse(x + (profil ? -s : 0), y - 27, 2, 1, '#5a3a24'); P.px(x + (profil ? -2 * s : 0), y - 28, '#5a3a24');
    if (!profil) { P.px(x - 1, y - 24, '#1d1626'); P.px(x + 1, y - 24, '#1d1626'); } else P.px(x + s, y - 24, '#1d1626');
    if (f % 2 === 0) { line(P, x - 2, y - 19, x - 6, y - 24, '#f0c8a0'); line(P, x - 6, y - 24, x - 2, y - 29, '#f0c8a0'); line(P, x + 2, y - 19, x + 6, y - 24, '#f0c8a0'); line(P, x + 6, y - 24, x + 2, y - 29, '#f0c8a0'); }
    else { line(P, x - 2, y - 19, x - 9, y - 21, '#f0c8a0'); line(P, x + 2, y - 19, x + 9, y - 21, '#f0c8a0'); }
  }
  const Bo = {
    init() { G.bo = { etape: 'cle', cle: 0, aCle: null, t: 0, notes: [], ok: 0, rate: 0, suite: 0, dans: 0, tour: 0 }; aide(T().boite.aideCle); },
    BPM: 96,
    disposition(L) { const ly = [L.h * 0.42, L.h * 0.55, L.h * 0.68].map(Math.round), x0 = Math.round(L.w * 0.3), w = Math.min(84, Math.round((L.w - 140) / 3)); return { ly, x0, x1: L.w - 20, touches: [0, 1, 2].map((k) => ({ x: Math.round(L.w / 2 - (w * 3 + 12) / 2) + 22 + k * (w + 6), y: L.h - 34, w, h: 30, k })), cle: { x: L.w - 70, y: Math.round(L.h * 0.34) } }; },
    demarrer() { const bo = G.bo; bo.etape = 'joue'; bo.t = -1.6; bo.notes = BERCEUSE.map((n) => Object.assign({ etat: null }, n)); bo.ok = 0; bo.rate = 0; bo.suite = 0; aide(T().boite.aide); Musique.bip(1047, 0.03); },
    down(pos, id, L) {
      const bo = G.bo, Ld = Bo.disposition(L);
      if (bo.etape === 'cle') { if (Math.hypot(pos.x - Ld.cle.x, pos.y - Ld.cle.y) < 34) bo.aCle = { id, a: Math.atan2(pos.y - Ld.cle.y, pos.x - Ld.cle.x) }; return; }
      if (bo.etape !== 'joue') return;
      const k = Ld.touches.find((b) => dans(pos, b));
      if (!k) return;
      bo.appui = { k: k.k, t: 0.15 };
      const s = 60 / Bo.BPM, fen = 0.2;
      let best = null, bd = 9;
      for (const n of bo.notes) { if (n.etat || n.v !== k.k) continue; const d = Math.abs(n.b * s - bo.t); if (d < bd) { bd = d; best = n; } }
      if (best && bd <= fen) { best.etat = 'ok'; bo.ok++; bo.suite = 0; Musique.bip(best.f, 0.05); bo.dans = 0.6; }
      else { Musique.bip(180, 0.02); bo.faux = 0.3; }
    },
    move(pos, id, L) {
      const bo = G.bo, Ld = Bo.disposition(L);
      if (bo.aCle && bo.aCle.id === id) {
        const a = Math.atan2(pos.y - Ld.cle.y, pos.x - Ld.cle.x); let da = a - bo.aCle.a; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; bo.aCle.a = a;
        if (Math.abs(da) < 1) { bo.cle += Math.abs(da); if (Math.floor(bo.cle / 1.2) !== Math.floor((bo.cle - Math.abs(da)) / 1.2)) Musique.bip(300 + Math.random() * 40, 0.02); }
        if (bo.cle > Math.PI * 4) { bo.aCle = null; Bo.demarrer(); }
      }
    },
    up(pos, id) { const bo = G.bo; if (bo.aCle && bo.aCle.id === id) bo.aCle = null; },
    update(dt) {
      const bo = G.bo;
      if (bo.appui && (bo.appui.t -= dt) <= 0) bo.appui = null;
      if (bo.faux > 0) bo.faux -= dt; if (bo.dans > 0) bo.dans -= dt;
      if (bo.etape === 'stop') { bo.t += dt; if (bo.t > 2) { bo.etape = 'cle'; bo.cle = 0; aide(T().boite.aideCle); } return; }
      if (bo.etape !== 'joue') return;
      bo.t += dt; bo.tour += dt * (bo.dans > 0 ? 6 : 2);
      const s = 60 / Bo.BPM;
      for (const n of bo.notes) if (!n.etat && bo.t - n.b * s > 0.22) { n.etat = 'rate'; bo.rate++; bo.suite++; }
      if (bo.suite >= 6) { bo.etape = 'stop'; bo.t = 0; Musique.oh(); jiminy('inquiet', T().boite.stop, 4); return; }
      if (bo.t > BERCEUSE[BERCEUSE.length - 1].b * s + 0.8) {
        if (bo.ok / BERCEUSE.length >= 0.72) { bo.etape = 'fini'; gagner(); }
        else { bo.etape = 'stop'; bo.t = 0; Musique.oh(); jiminy('inquiet', T().boite.rate.replace('{n}', bo.ok).replace('{t}', BERCEUSE.length), 4.5); }
      }
    },
    draw(g, P, L, t) {
      const bo = G.bo, Ld = Bo.disposition(L), s = 60 / Bo.BPM, vit = 70;
      g.drawImage(fond(L, 0.3), 0, 0);
      // l'intérieur de la boîte : velours, cylindre de laiton, peigne d'acier
      const bx = 40, by = Math.round(L.h * 0.3), bw = L.w - 70, bh = Math.round(L.h * 0.48);
      P.rect(bx - 6, by - 6, bw + 12, bh + 12, D.NOYER[2]); P.rect(bx - 4, by - 4, bw + 8, bh + 8, D.NOYER[4]); for (let x = bx; x < bx + bw; x += 8) P.px(x, by - 5, D.OR[4]);
      P.rect(bx, by, bw, bh, '#4a1018'); P.dither(bx, by, bw, bh, '#5a1420', 3);
      // le cylindre de laiton : il tourne (ses génératrices défilent) ; trois rangées de picots, une par note
      const cy0 = Ld.ly[0] - 14, cy1 = Ld.ly[2] + 14, BAND = ['#5a3a10', '#7a4e1a', '#a8762a', '#c8963a', '#e0b44e', '#f0cc6a', '#f8e090', '#f0cc6a', '#e0b44e', '#c8963a', '#a8762a', '#7a4e1a', '#5a3a10'];
      for (let y = cy0; y < cy1; y++) P.hline(Ld.x0 - 10, y, Ld.x1 - Ld.x0 + 10, BAND[Math.floor((y - cy0) / (cy1 - cy0) * BAND.length)]);
      for (let x = Ld.x1 - ((Math.max(0, bo.t) * vit) % 16); x > Ld.x0 - 10; x -= 16) P.vline(Math.round(x), cy0 + 2, cy1 - cy0 - 4, '#a8762a');
      P.rect(Ld.x1 - 2, cy0 - 5, 8, cy1 - cy0 + 10, D.OR[1]); P.hline(Ld.x1 - 2, cy0 - 5, 8, D.OR[3]); P.rect(Ld.x0 - 14, cy0 - 5, 6, cy1 - cy0 + 10, D.OR[1]);
      const COUL = ['#e8742a', '#e8b830', '#f8e070'];
      Ld.ly.forEach((y) => P.hline(Ld.x0 - 8, y + 5, Ld.x1 - Ld.x0 + 8, '#8a5a1e'));
      // le peigne d'acier : des dizaines de dents ; les trois qui chantent sont marquées de leur couleur
      const px0 = Ld.x0 - 40; P.rect(px0, cy0 - 6, 26, cy1 - cy0 + 12, '#5c6270'); P.hline(px0, cy0 - 6, 26, '#8a90a0'); P.vline(px0, cy0 - 6, cy1 - cy0 + 12, '#7a8090');
      for (const vy of [cy0 - 2, cy1 + 1]) { P.ellipse(px0 + 6, vy, 2, 2, '#3a3e48'); P.px(px0 + 5, vy - 1, '#aab0bc'); }
      for (let y = cy0 - 3; y < cy1 + 3; y += 3) { P.hline(px0 + 26, y, 12, '#9aa0ac'); P.px(px0 + 37, y, '#c8ccd6'); }
      Ld.ly.forEach((y, k) => { const vib = bo.appui && bo.appui.k === k ? Math.round(Math.sin(t * 60)) : 0; P.rect(px0 + 26, y - 1 + vib, 14, 3, '#e6e9f0'); P.hline(px0 + 26, y - 1 + vib, 14, '#ffffff'); P.rect(px0 + 16, y - 2, 7, 5, '#1d1626'); P.rect(px0 + 17, y - 1, 5, 3, COUL[k]); });
      P.vline(Ld.x0 + 1, cy0, cy1 - cy0, 'rgba(255,255,255,0.45)');
      // les picots qui arrivent
      if (bo.etape === 'joue') for (const n of bo.notes) {
        if (n.etat === 'ok') continue;
        const x = Math.round(Ld.x0 + (n.b * s - bo.t) * vit); if (x > Ld.x1 + 6 || x < Ld.x0 - 20) continue;
        const y = Ld.ly[n.v], col = n.etat === 'rate' ? '#5a4a40' : ['#e8742a', '#e8b830', '#f8e070'][n.v];
        P.ellipse(x + 1, y + 2, 3, 2, '#4a2a0e'); P.ellipse(x, y, 4, 4, '#1d1626'); P.ellipse(x, y, 3, 3, col); P.px(x - 1, y - 1, '#ffffff');
      }
      // la danseuse, sur le couvercle, et la clé de remontage
      const dx = Math.round(L.w * 0.62), dy = by - 10;
      P.ellipse(dx, dy + 2, 15, 4, D.OR[1]); P.ellipse(dx, dy + 1, 13, 3, D.OR[3]); P.hline(dx - 9, dy, 18, D.OR[4]);
      ballerine(P, dx, dy, bo.etape === 'joue' ? Math.floor(bo.tour) : bo.etape === 'fini' ? Math.floor(t * 8) : 0);
      const k = Ld.cle, a = bo.cle * 1.0;
      P.rect(k.x - 22, k.y - 2, 14, 4, D.OR[2]); P.ellipse(k.x, k.y, 14, 14, 'rgba(0,0,0,0)');
      for (let j = -1; j <= 1; j += 2) { const ex = Math.round(k.x + Math.cos(a) * 12 * j), ey = Math.round(k.y + Math.sin(a) * 12 * j); line(P, k.x, k.y, ex, ey, D.OR[2]); P.ellipse(ex, ey, 6, 6, D.OR[3]); P.ellipse(ex, ey, 3, 3, D.OR[1]); }
      P.ellipse(k.x, k.y, 3, 3, D.OR[4]);
      if (bo.etape === 'cle') { for (let j = 0; j < 12; j++) { const b = j * 0.4 + (t % 1) * 0.8; P.px(Math.round(k.x + Math.cos(b) * 22), Math.round(k.y + Math.sin(b) * 22), j === 11 ? '#ffffff' : '#f6ead2'); } const f = clamp(bo.cle / (Math.PI * 4)); P.rect(k.x - 20, k.y + 26, 40, 4, '#1d1626'); P.rect(k.x - 19, k.y + 27, Math.round(38 * f), 2, '#5ad07a'); }
      // les touches, et le compteur
      Ld.touches.forEach((b) => { const act = bo.appui && bo.appui.k === b.k, col = ['#e8742a', '#e8b830', '#f8e070'][b.k]; P.rect(b.x, b.y + (act ? 2 : 0), b.w, b.h - 2, '#1d1626'); P.rect(b.x + 1, b.y + 1 + (act ? 2 : 0), b.w - 2, b.h - 4, act ? PX.shade(col, 0.2) : '#f4ecd8'); P.rect(b.x + 1, b.y + b.h - 8 + (act ? 2 : 0), b.w - 2, 4, col); texteC(P, T().boite.touches[b.k], b.x + b.w / 2, b.y + 8 + (act ? 2 : 0), '#3a2a24'); });
      if (bo.etape === 'joue' || bo.etape === 'fini') { texteC(P, bo.ok + '/' + BERCEUSE.length, L.w - 26, 28, '#f6ead2'); }
      if (bo.faux > 0) P.dither(0, 0, L.w, L.h, '#c8343a', 1);
    },
  };

  // ============================================================ 5. LE TIROIR À SECRET : LE CASSE-TÊTE
  // les blocs : [colonne, ligne, longueur, sens ('h' / 'v')] ; le premier est la clé (sortie à droite de sa ligne)
  // (vérifié par recherche exhaustive : 12 coups au minimum)
  const TIROIR = [[0, 2, 2, 'h'], [2, 0, 2, 'h'], [4, 2, 2, 'v'], [2, 1, 3, 'h'], [1, 3, 3, 'h'], [0, 3, 3, 'v'], [4, 0, 2, 'h'], [3, 4, 3, 'h'], [5, 1, 3, 'v'], [1, 4, 2, 'h'], [3, 5, 3, 'h'], [1, 5, 2, 'h']];
  const Ti = {
    init() { Ti.remettre(); G.ti.coups = 0; G.ti.indice = null; },
    remettre() { G.ti = Object.assign(G.ti || {}, { blocs: TIROIR.map(([x, y, l, s], k) => ({ x, y, l, s, k })), tenu: null, sort: 0, coups: 0 }); },
    occupe(blocs, sauf) { const o = new Set(); for (const b of blocs) if (b !== sauf) for (let i = 0; i < b.l; i++) o.add(b.s === 'h' ? (b.x + i) + ',' + b.y : b.x + ',' + (b.y + i)); return o; },
    grille(L) { const c = Math.min(28, Math.floor((L.h - 70) / 6)); return { c, x0: Math.round(L.w / 2 - 3 * c) + 20, y0: Math.round(L.h / 2 - 3 * c) - 2 }; },
    boutons(L) { const g = Ti.grille(L); return { remettre: { x: g.x0 + 6 * g.c + 22, y: g.y0 + 6 * g.c - 44, w: 90, h: 18 }, indice: { x: g.x0 + 6 * g.c + 22, y: g.y0 + 6 * g.c - 20, w: 90, h: 18 } }; },
    // le plus court chemin (recherche en largeur) : il sert pour l'indice
    resoudre() {
      const etat = (bl) => bl.map((b) => b.x + ',' + b.y).join('|'), depart = G.ti.blocs.map((b) => Object.assign({}, b)), vus = new Map([[etat(depart), null]]), file = [depart];
      while (file.length) {
        const bl = file.shift();
        if (bl[0].x === 4) { let e = etat(bl), m = null; while (vus.get(e)) { m = vus.get(e); e = m.de; } return m; }
        const o = Ti.occupe(bl);
        bl.forEach((b, i) => {
          for (const d of [-1, 1]) for (let n = 1; n < 6; n++) {
            const nx = b.x + (b.s === 'h' ? d * n : 0), ny = b.y + (b.s === 'v' ? d * n : 0);
            const tete = b.s === 'h' ? (d > 0 ? nx + b.l - 1 : nx) : (d > 0 ? ny + b.l - 1 : ny);
            if (tete < 0 || tete > 5) break;
            const cle = b.s === 'h' ? tete + ',' + b.y : b.x + ',' + tete;
            if (o.has(cle)) break;
            const nb = bl.map((q) => Object.assign({}, q)); nb[i].x = nx; nb[i].y = ny;
            const e = etat(nb);
            if (!vus.has(e)) { vus.set(e, { de: etat(bl), bloc: i, x: nx, y: ny }); file.push(nb); }
          }
        });
        if (vus.size > 40000) break;
      }
      return null;
    },
    down(pos, id, L) {
      const ti = G.ti, g = Ti.grille(L), B = Ti.boutons(L);
      if (ti.sort) return;
      if (dans(pos, B.remettre)) { Ti.remettre(); Musique.bip(400); return; }
      if (dans(pos, B.indice)) { const m = Ti.resoudre(); if (m) { ti.indice = { bloc: m.bloc, x: m.x, y: m.y, t: 2.5 }; jiminy('malin', T().tiroir.indice, 3); } return; }
      const cx = Math.floor((pos.x - g.x0) / g.c), cy = Math.floor((pos.y - g.y0) / g.c);
      const b = ti.blocs.find((q) => (q.s === 'h' ? cy === q.y && cx >= q.x && cx < q.x + q.l : cx === q.x && cy >= q.y && cy < q.y + q.l));
      if (b) ti.tenu = { b, id, x0: b.x, y0: b.y, px: pos.x, py: pos.y };
    },
    move(pos, id, L) {
      const ti = G.ti, tn = ti.tenu; if (!tn || tn.id !== id) return;
      const g = Ti.grille(L), b = tn.b, o = Ti.occupe(ti.blocs, b), d = Math.round(((b.s === 'h' ? pos.x - tn.px : pos.y - tn.py)) / g.c);
      // on avance case par case tant que c'est libre
      let pos2 = b.s === 'h' ? tn.x0 : tn.y0;
      const pas = Math.sign(d);
      for (let k = 0; k < Math.abs(d); k++) {
        const n = pos2 + pas, tete = pas > 0 ? n + b.l - 1 : n;
        if (tete < 0 || tete > 5) break;
        if (o.has(b.s === 'h' ? tete + ',' + b.y : b.x + ',' + tete)) break;
        pos2 = n;
      }
      if (b.s === 'h') b.x = pos2; else b.y = pos2;
    },
    up(pos, id) {
      const ti = G.ti, tn = ti.tenu; if (!tn || tn.id !== id) return;
      ti.tenu = null;
      if (tn.b.x !== tn.x0 || tn.b.y !== tn.y0) { ti.coups++; Musique.bip(520, 0.02); ti.indice = null; }
      if (ti.blocs[0].x === 4) { ti.sort = 0.01; Musique.porte(); }
      else if (ti.coups === 18 && !ti.aide18) { ti.aide18 = true; jiminy('parle', T().tiroir.cale, 4); }
    },
    update(dt) { const ti = G.ti; if (ti.indice && (ti.indice.t -= dt) <= 0) ti.indice = null; if (ti.sort) { ti.sort += dt; if (ti.sort > 1) gagner(); } },
    draw(g, P, L, t) {
      const ti = G.ti, gr = Ti.grille(L), c = gr.c;
      g.drawImage(fond(L, 0.7), 0, 0);
      // le cadre de marqueterie (le tiroir), la fente de sortie à droite de la ligne de la clé
      P.rect(gr.x0 - 12, gr.y0 - 12, 6 * c + 24, 6 * c + 24, D.NOYER[1]); P.rect(gr.x0 - 9, gr.y0 - 9, 6 * c + 18, 6 * c + 18, D.NOYER[3]);
      for (let k = 0; k < 6 * c + 18; k += 6) { P.px(gr.x0 - 9 + k, gr.y0 - 11, D.OR[3]); P.px(gr.x0 - 9 + k, gr.y0 + 6 * c + 10, D.OR[3]); }
      P.rect(gr.x0, gr.y0, 6 * c, 6 * c, '#2a1a10');
      for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { P.rect(gr.x0 + x * c + 1, gr.y0 + y * c + 1, c - 2, c - 2, (x + y) % 2 ? '#4a3020' : '#56382a'); }
      P.rect(gr.x0 + 6 * c, gr.y0 + 2 * c + 2, 14, c - 4, '#120a06'); for (let k = 0; k < 3; k++) P.px(gr.x0 + 6 * c + 16 + k * 3, gr.y0 + 2 * c + c / 2, Math.floor(t * 3) % 3 === k ? '#f0cc6a' : '#7a5a3a');
      // les blocs de bois (la clé : en laiton)
      ti.blocs.forEach((b, i) => {
        let x = gr.x0 + b.x * c + 2, y = gr.y0 + b.y * c + 2; const w = (b.s === 'h' ? b.l * c : c) - 4, h = (b.s === 'v' ? b.l * c : c) - 4;
        if (i === 0 && ti.sort) x += Math.round(ti.sort * 3 * c);
        const cle = i === 0, col = cle ? D.OR[3] : [A.PIN[3], A.PIN[4], D.NOYER[4], A.PIN[2]][i % 4];
        P.rect(x, y + 2, w, h, '#1d1626'); P.rect(x, y, w, h, col); P.hline(x, y, w, PX.shade(col, 0.25)); P.vline(x, y, h, PX.shade(col, 0.15)); P.hline(x, y + h - 1, w, PX.shade(col, -0.3));
        for (let k = 3; k < (b.s === 'h' ? w : h) - 3; k += 7) { if (b.s === 'h') P.vline(x + k, y + 3, h - 6, PX.shade(col, -0.12)); else P.hline(x + 3, y + k, w - 6, PX.shade(col, -0.12)); }
        if (cle) { P.ellipse(x + 8, y + h / 2, 5, 5, D.OR[1]); P.ellipse(x + 8, y + h / 2, 2, 2, D.OR[4]); P.rect(x + 13, y + h / 2 - 1, w - 18, 3, D.OR[1]); P.rect(x + w - 8, y + h / 2 + 2, 3, 4, D.OR[1]); }
        if (ti.indice && ti.indice.bloc === i && Math.sin(t * 10) > 0) { P.rect(x - 1, y - 1, w + 2, 1, '#5ad07a'); P.rect(x - 1, y + h, w + 2, 1, '#5ad07a'); P.rect(x - 1, y, 1, h, '#5ad07a'); P.rect(x + w, y, 1, h, '#5ad07a'); }
      });
      const B = Ti.boutons(L); bouton(P, B.remettre, T().tiroir.remettre, true, '#7a5a3a'); bouton(P, B.indice, T().tiroir.bouton, true, '#3a6aa8');
      Arendelle.texte(P, T().tiroir.coups + ' ' + ti.coups, B.indice.x, B.indice.y - 40, '#f6ead2');
    },
  };

  // ============================================================ 6. L'AUTOMATE MAGICIEN : OÙ EST GEORGES ?
  const MANCHES = [{ n: 3, echanges: 5, d: 0.6 }, { n: 3, echanges: 8, d: 0.45 }, { n: 4, echanges: 10, d: 0.38 }];
  const Ma = {
    init() { G.ma = { manche: 0, etape: 'cle', cle: 0 }; aide(T().magicien.aideCle); },
    places(L, n) { const w = Math.min(80, Math.round((L.w - 160) / n)); return Array.from({ length: n }, (_, k) => ({ x: Math.round(L.w / 2 + 16 + (k - (n - 1) / 2) * w), y: Math.round(L.h * 0.66) })); },
    manche() {
      const ma = G.ma, M = MANCHES[ma.manche];
      ma.n = M.n; ma.chapeaux = Array.from({ length: M.n }, (_, k) => k); ma.georges = Math.floor(Math.random() * M.n);
      ma.echanges = []; let last = -1;
      for (let k = 0; k < M.echanges; k++) { let a, b; do { a = Math.floor(Math.random() * M.n); b = Math.floor(Math.random() * M.n); } while (a === b || a * 10 + b === last); last = a * 10 + b; ma.echanges.push([a, b]); }
      ma.etape = 'montre'; ma.t = 0; ma.i = 0; ma.choix = null; aide(T().magicien.regarde);
    },
    down(pos, id, L) {
      const ma = G.ma;
      if (ma.etape === 'cle') { const k = { x: L.w * 0.5 + 70, y: L.h * 0.3 }; if (Math.hypot(pos.x - k.x, pos.y - k.y) < 26) { ma.cle++; Musique.bip(260 + ma.cle * 40, 0.03); if (ma.cle >= 3) Ma.manche(); } return; }
      if (ma.etape !== 'choix') return;
      const pl = Ma.places(L, ma.n);
      // le chapeau touché : celui qui est à cette place (les chapeaux ont bougé)
      for (let k = 0; k < ma.n; k++) { const p = pl[ma.chapeaux.indexOf(k)]; if (Math.abs(pos.x - p.x) < 24 && pos.y > p.y - 50 && pos.y < p.y + 14) { ma.choix = k; ma.etape = 'revele'; ma.t = 0; Musique.bip(600, 0.03); return; } }
    },
    move() {}, up() {},
    update(dt) {
      const ma = G.ma, M = MANCHES[ma.manche];
      if (ma.etape === 'cle') return;
      ma.t += dt;
      if (ma.etape === 'montre' && ma.t > 2) { ma.etape = 'melange'; ma.t = 0; ma.i = 0; }
      else if (ma.etape === 'melange' && ma.t > M.d) { // un échange terminé
        const [a, b] = ma.echanges[ma.i], ia = ma.chapeaux.indexOf(a), ib = ma.chapeaux.indexOf(b);
        ma.chapeaux[ia] = b; ma.chapeaux[ib] = a; ma.i++; ma.t = 0; Musique.bip(400 + ma.i * 20, 0.015);
        if (ma.i >= ma.echanges.length) { ma.etape = 'choix'; aide(T().magicien.aide); }
      } else if (ma.etape === 'revele' && ma.t > 1.6) {
        if (ma.choix === ma.georges) { ma.manche++; if (ma.manche >= MANCHES.length) { ma.etape = 'fini'; gagner(); } else { jiminy('content', T().magicien.manche[ma.manche - 1], 2.5); Ma.manche(); } }
        else { jiminy('inquiet', T().magicien.figaro, 3); Ma.manche(); }
      }
      if (ma.etape === 'revele' && ma.t < dt * 1.5) { if (ma.choix === ma.georges) Musique.miaou(1.2, 0.08); else { Musique.miaou(1.6, 0.06); } }
    },
    draw(g, P, L, t) {
      const ma = G.ma;
      g.drawImage(fond(L, 0.72), 0, 0);
      // l'automate : un magicien de bois (buste), cape rouge, chapeau haut-de-forme, moustache, baguette
      const ax = Math.round(L.w / 2 + 16), ay = Math.round(L.h * 0.36);
      // le rideau de velours derrière l'automate, et son lambrequin doré
      const rx0 = ax - 124, rw = 248, ry0 = 16, ty0 = Math.round(L.h * 0.66);
      for (let x = rx0; x < rx0 + rw; x++) { const f = (x - rx0) % 12; P.vline(x, ry0, ty0 - ry0, f < 2 ? A.ROUGE[0] : f < 5 ? A.ROUGE[1] : f < 8 ? A.ROUGE[2] : A.ROUGE[1]); }
      P.rect(rx0 - 4, ry0 - 4, rw + 8, 12, '#5a1018'); P.hline(rx0 - 4, ry0 - 4, rw + 8, D.OR[3]); P.hline(rx0 - 4, ry0 + 7, rw + 8, D.OR[2]);
      for (let x = rx0 - 4; x < rx0 + rw; x += 12) { P.ellipse(x + 6, ry0 + 9, 6, 4, A.ROUGE[2]); P.hline(x + 2, ry0 + 9, 8, A.ROUGE[3]); P.vline(x + 6, ry0 + 13, 4, D.OR[2]); P.px(x + 6, ry0 + 17, D.OR[3]); }
      // le meuble de l'automate (bois sombre, filets dorés) sous le buste
      P.rect(ax - 30, ay + 30, 60, ty0 - ay - 26, D.NOYER[2]); P.hline(ax - 30, ay + 30, 60, D.OR[3]); P.rect(ax - 24, ay + 36, 48, ty0 - ay - 40, D.NOYER[1]); P.rect(ax - 22, ay + 38, 44, ty0 - ay - 44, D.NOYER[3]);
      D.anneau(P, ax, Math.round((ay + 38 + ty0 - 6) / 2), 12, 7, D.OR[2]); P.ellipse(ax, Math.round((ay + 38 + ty0 - 6) / 2), 3, 3, D.OR[3]);
      // la cape : doublure dorée, plis, col montant
      P.trap(ax - 30, 60, ax - 46, 92, ay - 2, 36, D.OR[2]); P.trap(ax - 28, 56, ax - 42, 84, ay - 2, 35, A.ROUGE[1]); P.trap(ax - 24, 48, ax - 34, 68, ay, 32, A.ROUGE[2]);
      for (const dx of [-32, -22, 20, 30]) P.vline(ax + dx, ay + 10, 22, A.ROUGE[0]);
      P.trap(ax - 20, 7, ax - 23, 10, ay - 12, 12, A.ROUGE[1]); P.trap(ax + 13, 7, ax + 13, 10, ay - 12, 12, A.ROUGE[1]);
      // l'habit noir, le plastron, le nœud papillon, les boutons d'or
      P.rect(ax - 14, ay - 4, 28, 36, '#1d1626'); P.trap(ax - 4, 9, ax - 3, 7, ay - 4, 26, '#f4ecd8'); line(P, ax - 6, ay - 4, ax - 3, ay + 14, '#3a3446'); line(P, ax + 5, ay - 4, ax + 2, ay + 14, '#3a3446');
      P.rect(ax - 5, ay - 4, 4, 3, A.ROUGE[2]); P.rect(ax + 1, ay - 4, 4, 3, A.ROUGE[2]); P.px(ax, ay - 3, A.ROUGE[1]);
      for (const yb of [ay + 6, ay + 12, ay + 18]) P.px(ax, yb, D.OR[3]);
      // la tête de bois peint : joues roses, moustache en guidon, mâchoire de pantin
      P.ellipse(ax, ay - 16, 13, 13, A.PIN[3]); P.ellipse(ax - 1, ay - 17, 12, 12, '#e8c8a0'); P.ellipse(ax - 4, ay - 21, 5, 4, '#f4dcb8');
      P.px(ax - 5, ay - 18, '#1d1626'); P.px(ax + 4, ay - 18, '#1d1626'); P.px(ax - 5, ay - 19, '#ffffff'); P.hline(ax - 7, ay - 22, 4, '#3a2a24'); P.hline(ax + 3, ay - 22, 4, '#3a2a24');
      P.ellipse(ax - 8, ay - 13, 2, 1, '#e8908a'); P.ellipse(ax + 7, ay - 13, 2, 1, '#e8908a');
      P.hline(ax - 6, ay - 11, 13, '#3a2a24'); P.px(ax - 7, ay - 12, '#3a2a24'); P.px(ax + 7, ay - 12, '#3a2a24'); P.px(ax - 8, ay - 13, '#3a2a24'); P.px(ax + 8, ay - 13, '#3a2a24');
      P.hline(ax - 3, ay - 8, 7, '#a8343a'); P.vline(ax - 6, ay - 9, 6, '#b8905a'); P.vline(ax + 6, ay - 9, 6, '#b8905a');
      // le haut-de-forme et son ruban rouge
      P.rect(ax - 11, ay - 48, 22, 20, '#1d1626'); P.rect(ax - 9, ay - 47, 4, 17, '#3a3446'); P.rect(ax - 17, ay - 30, 34, 4, '#1d1626'); P.hline(ax - 16, ay - 30, 32, '#3a3446'); P.rect(ax - 11, ay - 34, 22, 3, A.ROUGE[2]); P.hline(ax - 11, ay - 34, 22, A.ROUGE[3]);
      for (const sg of [-1, 1]) { P.ellipse(ax + sg * 14, ay - 2, 2, 2, D.OR[2]); P.px(ax + sg * 14, ay - 2, D.OR[4]); }
      const bras = ma.etape === 'montre' || ma.etape === 'revele' ? -10 : Math.round(Math.sin(t * 8) * 4);
      line(P, ax + 14, ay + 4, ax + 32, ay + 14 + bras, '#1d1626'); P.ellipse(ax + 33, ay + 15 + bras, 4, 3, '#f4f2ec'); line(P, ax + 35, ay + 14 + bras, ax + 48, ay + bras, '#1d1626'); P.px(ax + 48, ay - 1 + bras, '#ffffff');
      line(P, ax - 14, ay + 4, ax - 30, ay + 16, '#1d1626'); P.ellipse(ax - 31, ay + 17, 4, 3, '#f4f2ec');
      // la grosse clé dans son dos
      const kx = Math.round(L.w * 0.5 + 70), ky = Math.round(L.h * 0.3), ka = ma.cle * 0.9 + (ma.etape !== 'cle' ? t * 2 : 0);
      for (const j of [-1, 1]) { const ex = Math.round(kx + Math.cos(ka) * 10 * j), ey = Math.round(ky + Math.sin(ka) * 10 * j); line(P, kx, ky, ex, ey, D.OR[2]); P.ellipse(ex, ey, 5, 5, D.OR[3]); }
      P.ellipse(kx, ky, 3, 3, D.OR[4]); line(P, kx - 4, ky, ax + 14, ay + 6, D.OR[2]);
      if (ma.etape === 'cle') { for (let j = 0; j < 3; j++) { P.ellipse(kx - 10 + j * 10, ky + 24, 3, 3, '#1d1626'); P.ellipse(kx - 10 + j * 10, ky + 24, 2, 2, j < ma.cle ? '#5ad07a' : '#5a4a40'); } }
      // la table au tapis vert
      const ty = Math.round(L.h * 0.66), trx = Math.round(L.w * 0.32);
      P.rect(ax - trx + 8, ty + 14, trx * 2 - 16, 30, D.NOYER[1]); P.rect(ax - trx + 8, ty + 14, 6, 30, D.NOYER[2]);
      P.ellipse(ax, ty + 14, trx, 22, D.NOYER[2]); P.ellipse(ax, ty + 11, trx - 2, 20, '#1e5a3a'); P.ellipse(ax - 6, ty + 9, trx - 22, 14, '#2c7a4a'); P.ellipse(ax - 20, ty + 6, trx - 70, 7, '#3a8a54');
      for (let k = 0; k < 48; k++) { const a = Math.PI * (k / 47), fx = Math.round(ax - Math.cos(a) * trx), fy = Math.round(ty + 14 + Math.sin(a) * 22); P.vline(fx, fy, 4, D.OR[2]); P.px(fx, fy + 4, D.OR[3]); }
      if (ma.etape === 'cle') return;
      // les chapeaux : à leur place, ou en train d'échanger leurs places
      const pl = Ma.places(L, ma.n), M = MANCHES[ma.manche] || MANCHES[MANCHES.length - 1];
      const posChapeau = (k) => {
        let i = ma.chapeaux.indexOf(k), x = pl[i].x, y = pl[i].y;
        if (ma.etape === 'melange' && ma.echanges[ma.i]) {
          const [a, b] = ma.echanges[ma.i], p = ease(ma.t / M.d);
          if (k === a || k === b) { const autre = k === a ? b : a, j = ma.chapeaux.indexOf(autre); x = pl[i].x + (pl[j].x - pl[i].x) * p; y = pl[i].y - Math.round(Math.sin(p * Math.PI) * (k === a ? 16 : -6)); }
        }
        return [Math.round(x), Math.round(y)];
      };
      // Georges sous son chapeau (quand on soulève), Figaro sous les autres
      const leve = (k) => (ma.etape === 'montre' && k === ma.georges ? Math.min(1, ma.t / 0.4) * (ma.t < 1.5 ? 1 : Math.max(0, 1 - (ma.t - 1.5) / 0.4)) : ma.etape === 'revele' && (k === ma.choix || (ma.t > 0.8 && k === ma.georges)) ? Math.min(1, ma.t / 0.3) : 0);
      for (let k = 0; k < ma.n; k++) {
        const [x, y] = posChapeau(k), h = leve(k);
        if (h > 0) {
          if (k === ma.georges) { const sp = Entites.SPR.georges.sit[Math.floor(t * 2) % 2]; g.drawImage(sp, x - Math.round(sp.width / 2), y - sp.height + 4); }
          else { const sp = Entites.chat('smoking').sit[Math.floor(t * 4) % 2]; g.drawImage(sp, x - Math.round(sp.width / 2), y - sp.height + 4); if (Math.floor(t * 6) % 2) Arendelle.texte(P, 'HI HI', x - 9, y - 30, '#f6ead2'); }
        }
        const hy = y - Math.round(h * 26);
        P.ellipse(x, hy + 2, 16, 4, '#120a14'); P.rect(x - 11, hy - 26, 22, 26, '#1d1626'); P.rect(x - 10, hy - 25, 6, 24, '#3a3446'); P.ellipse(x, hy - 26, 11, 3, '#2a2632'); P.hline(x - 11, hy - 8, 22, A.ROUGE[2]); P.hline(x - 11, hy - 7, 22, A.ROUGE[1]);
        P.ellipse(x, hy, 16, 4, '#2a2632'); P.ellipse(x, hy - 1, 15, 3, '#3a3446');
      }
      // le compteur des manches
      for (let k = 0; k < MANCHES.length; k++) { P.ellipse(L.w - 20 - k * 12, 30, 4, 4, '#1d1626'); P.ellipse(L.w - 20 - k * 12, 30, 3, 3, k < ma.manche ? '#e8b830' : '#5a4a40'); }
    },
  };

  const JEUX = { horloge: H, theatre: Th, train: Tr, boite: Bo, tiroir: Ti, magicien: Ma };
  return { lancer, dev: { etat: () => G, gagner: () => gagner(), JEUX, NIVEAUX_TRAIN, TIROIR } };
})();
