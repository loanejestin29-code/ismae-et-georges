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
  const A = Atelier, D = RestoDecor, line = Objets.line, INOX = RestoDecor.INOX;
  const T = () => CONFIG.chasse.jeux;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (x) => 1 - (1 - clamp(x)) ** 3;
  const doigt = () => matchMedia('(pointer: coarse)').matches;
  const dans = (p, r) => r && p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h;
  const texteC = (P, t, x, y, col) => Arendelle.texte(P, t, Math.round(x - Arendelle.largeurTexte(t) / 2), y, col);
  let G = null;

  // ------------------------------------------------------------ le cadre commun
  // intro : ce que Jiminy dit avant (dans l'atelier) ; avec ses explications, il le dit maintenant, le mini-jeu
  // déjà à l'écran (l'image rétrécit au-dessus de la boîte de dialogue : on voit toute l'épreuve en lisant)
  function lancer(id, J, fin, intro) {
    G = { id, J, fin, t: 0, doigts: new Map(), parts: [], pose: 'neutre', bulleT: 0, gagne: null, tGagne: 0 };
    J.vue = vue; J.cinematique = true;
    document.body.classList.add('cuisine', 'service');
    $('cuisine').hidden = false;
    $('cui-titre').textContent = T()[id].titre;
    JEUX[id].init();
    G.pose = 'parle';
    J.dire((intro || []).concat([['jiminy', T()[id].debut]]), () => { if (G) G.pose = 'neutre'; });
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
  // un bouton : une plaque en relief (bois ou émail), deux vis de laiton, le texte gravé
  // le plateau de l'établi de Geppetto, vu de dessus (lames de hêtre, copeaux, une gouge et un maillet posés)
  function plateauEtabli(L) {
    const cle = 'etabli' + L.w + 'x' + L.h;
    if (caches[cle]) return caches[cle];
    const c = PX.canvas(L.w, L.h), P = PX.painter(c), r = PX.rng(31);
    for (let y = 0, j = 0; y < L.h; y += 14, j++) { const col = A.PIN[3 + (j % 2)]; P.rect(0, y, L.w, 14, col); P.hline(0, y, L.w, PX.shade(col, 0.15)); P.hline(0, y + 13, L.w, PX.shade(col, -0.3)); for (let k = 0; k < L.w / 18; k++) P.hline(r.int(L.w), y + 3 + r.int(8), 6 + r.int(20), PX.shade(col, r.chance(0.5) ? -0.08 : 0.06)); for (let x = (j * 53) % 140; x < L.w; x += 140 + r.int(60)) P.vline(x, y, 14, PX.shade(col, -0.35)); }
    for (let k = 0; k < 60; k++) D.anneau(P, r.int(L.w), r.int(L.h), 2, 1, '#f0d8a8');
    // une gouge, à gauche ; un maillet, à droite
    P.rect(16, L.h - 74, 6, 30, A.PIN[1]); P.vline(16, L.h - 74, 30, A.PIN[2]); P.rect(17, L.h - 44, 4, 18, INOX[4]); P.px(18, L.h - 27, '#ffffff');
    P.rect(L.w - 44, 30, 26, 12, A.PIN[2]); P.hline(L.w - 44, 30, 26, A.PIN[4]); P.rect(L.w - 34, 42, 5, 32, A.PIN[1]); P.vline(L.w - 34, 42, 32, A.PIN[3]);
    return (caches[cle] = c);
  }
  function bouton(P, b, txt, actif = true, col = '#3a7a3a') {
    const base = actif ? col : '#5a5a66', ty = b.y + Math.round((b.h - 5) / 2);
    P.rect(b.x + 1, b.y + 2, b.w, b.h, '#120a06');
    P.rect(b.x, b.y, b.w, b.h, '#1d1626'); P.rect(b.x + 1, b.y + 1, b.w - 2, b.h - 2, PX.shade(base, -0.3));
    P.rect(b.x + 2, b.y + 2, b.w - 4, b.h - 4, base); P.hline(b.x + 2, b.y + 2, b.w - 4, PX.shade(base, 0.35)); P.vline(b.x + 2, b.y + 2, b.h - 4, PX.shade(base, 0.18));
    for (const vx of [b.x + 4, b.x + b.w - 5]) { P.px(vx, ty + 1, '#f0cc6a'); P.px(vx, ty + 2, '#8a5a1e'); }
    texteC(P, txt, b.x + b.w / 2 + 1, ty + 1, PX.shade(base, -0.45)); texteC(P, txt, b.x + b.w / 2, ty, '#fff6dc');
  }
  // RETOUR : un panneau de bois en forme de flèche, cloué au mur
  function panneauRetour(P, b) {
    const mid = (b.h - 1) / 2;
    P.rect(b.x + 6, b.y + 2, b.w - 4, b.h, '#120a06');
    for (let r = 0; r < b.h; r++) { const l = Math.round(Math.abs(r - mid) * 0.75); P.hline(b.x + l, b.y + r, b.w - l, r === 0 ? A.PIN[5] : r === b.h - 1 ? A.PIN[1] : r % 5 === 2 ? A.PIN[3] : A.PIN[4]); P.px(b.x + l, b.y + r, '#1d1626'); }
    P.vline(b.x + b.w - 1, b.y, b.h, '#1d1626'); P.hline(b.x + 8, b.y - 1 + 0, b.w - 8, '#1d1626'); P.hline(b.x + 8, b.y + b.h, b.w - 8, '#1d1626');
    P.px(b.x + b.w - 5, b.y + Math.round(mid), '#3a3e48'); P.px(b.x + b.w - 5, b.y + Math.round(mid) - 1, '#aab0bc');
    texteC(P, T().retour, b.x + b.w / 2 + 3, b.y + Math.round((b.h - 5) / 2) + 1, '#e0b478'); texteC(P, T().retour, b.x + b.w / 2 + 2, b.y + Math.round((b.h - 5) / 2), '#3a2208');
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
    panneauRetour(P, L.retour);
    for (const q of G.parts) { const a = 1 - q.t / q.max; g.globalAlpha = a; g.fillStyle = '#fff4c0'; g.fillRect(Math.round(q.x), Math.round(q.y) - 2, 1, 5); g.fillRect(Math.round(q.x) - 2, Math.round(q.y), 5, 1); g.globalAlpha = 1; }
    g.restore();
  }
  const vue = { update, draw, pointeur, action() {}, reduire: true };

  // ============================================================ 1. L'HORLOGE : LES ENGRENAGES
  // la plaque de laiton (coordonnées dans la plaque), le moteur (la manivelle) et la roue de la porte ;
  // les axes : deux chemins possibles, celui du haut (3 roues : la porte tourne à l'envers, c'est le piège) et
  // celui du bas, qui remonte vers la porte (les 4 roues : chacune sert)
  const HORLOGE = {
    M: { x: 60, y: 110, r: 22 }, D: { x: 212, y: 92, r: 18 },
    axes: [[89, 69], [134, 65], [176, 70], [74, 148], [119, 156], [169, 142], [162, 87]],
    roues: [32, 28, 24, 18],
    // la seule bonne solution (roue → axe), dans l'ordre depuis la manivelle, pour l'indice
    solution: [[3, 3], [1, 4], [2, 5], [0, 6]],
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
      const g = { roues: HORLOGE.roues.map((r, k) => ({ r, axe: -1, x: 0, y: 0, a: 0, k })), tenu: null, aM: 0, porte: 0, coince: 0, sens: 0, recit: {}, cranks: 0, manivelle: null, indice: null };
      G.h = g; H.ranger();
    },
    plaque(L) { const ox = Math.round((L.w - 470) / 2) + 66, oy = Math.max(26, Math.round(L.h * 0.5 - 92)); return { ox, oy, plateau: { x: ox + 270, y: oy + 6, w: 140, h: 150 }, indice: { x: ox + 278, y: oy + 176, w: 124, h: 18 } }; },
    // que donnerait une roue de rayon r posée sur cet axe ? 'frotte' (elle chevauche), 'engrene' (elle touche une roue
    // déjà reliée à la manivelle), ou 'seule'
    essai(axe, r, L) {
      if (!H.libre(axe, r, L)) return 'frotte';
      const p = H.pos(axe, L), n = H.reseau(L), { ox, oy } = H.plaque(L), M = HORLOGE.M;
      const relies = [{ x: ox + M.x, y: oy + M.y, r: M.r }].concat(G.h.roues.filter((o) => o.axe >= 0 && o !== G.h.tenu && n.sens[o.k] !== undefined).map((o) => Object.assign(H.pos(o.axe, L), { r: o.r })));
      return relies.some((q) => Math.abs(Math.hypot(q.x - p.x, q.y - p.y) - (q.r + r)) <= 3.5) ? 'engrene' : 'seule';
    },
    // l'indice : la prochaine roue à poser (ou à enlever), et où ; ou bien « tourne la manivelle »
    conseil() {
      const g = G.h;
      for (const [k, a] of HORLOGE.solution) {
        const r = g.roues[k];
        if (r.axe === a) continue;
        const gene = g.roues.find((o) => o.axe === a);
        return gene ? { roue: gene.k, axe: -1, t: 3 } : { roue: k, axe: a, t: 3 };
      }
      const intrus = g.roues.find((o) => o.axe >= 0 && !HORLOGE.solution.some(([k, a]) => k === o.k && a === o.axe));
      return intrus ? { roue: intrus.k, axe: -1, t: 3 } : { manivelle: true, t: 3 };
    },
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
      const { ox, oy, indice: bi } = H.plaque(L), M = HORLOGE.M;
      if (dans(pos, bi)) { G.h.indice = H.conseil(); jiminy('malin', G.h.indice.manivelle ? T().horloge.indiceManivelle : G.h.indice.axe < 0 ? T().horloge.indiceEnlever : T().horloge.indice, 3.5); Musique.bip(700, 0.03); return; }
      // la manivelle : on l'attrape par sa poignée, ou n'importe où sur la roue d'acier et tout autour
      const hx = ox + M.x + Math.cos(G.h.aM) * 30, hy = oy + M.y + Math.sin(G.h.aM) * 30;
      if (Math.hypot(pos.x - hx, pos.y - hy) < 16 || Math.hypot(pos.x - ox - M.x, pos.y - oy - M.y) < M.r + 16) { G.h.manivelle = { id, a: Math.atan2(pos.y - oy - M.y, pos.x - ox - M.x) }; return; }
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
      if (best >= 0) { r.axe = best; Musique.bip(700, 0.03); if (g.indice) g.indice = null; }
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
      if (n.sens.D > 0) { g.porte = Math.max(0, g.porte - da * 0.2); g.sens = 0.4; if (!g.recit.sens) { g.recit.sens = 1; jiminy('inquiet', T().horloge.sens, 5); Musique.oh(); } return; }
      g.porte = Math.min(1, g.porte + da / (Math.PI * 3));
      if (Math.random() < 0.2) Musique.bip(1200 + Math.random() * 300, 0.006);
      if (g.porte >= 1) { Musique.magie(); gagner(); }
    },
    update(dt) { const g = G.h; g.t = (g.t || 0) + dt; if (g.coince > 0) g.coince -= dt; if (g.sens > 0) g.sens -= dt; if (g.cliquet > 0) g.cliquet -= dt; if (g.indice && (g.indice.t -= dt) <= 0) g.indice = null; },
    draw(g, P, L, t) {
      const h = G.h, { ox, oy, plateau: pl } = H.plaque(L), M = HORLOGE.M, Dp = HORLOGE.D;
      g.drawImage(fond(L, 0.62), 0, 0);
      // la plaque de laiton, ses vis, ses gravures
      const px = ox - 16, py = oy - 18, pw = 258, ph = 204;
      P.rect(px - 4, py - 4, pw + 8, ph + 8, '#3e2416'); P.rect(px - 3, py - 3, pw + 6, ph + 6, '#6e4628');
      const LAITON = ['#d8a83e', '#d0a038', '#c89834', '#c09030', '#b8882c', '#b08028', '#a87824'];
      for (let y = 0; y < ph; y++) P.hline(px, py + y, pw, LAITON[Math.min(LAITON.length - 1, Math.floor(y / ph * LAITON.length))]);
      const rb = PX.rng(5); for (let k = 0; k < 120; k++) { const y = py + 2 + rb.int(ph - 4), x = px + rb.int(pw - 40); P.hline(x, y, 10 + rb.int(30), rb.chance(0.5) ? '#e0b44e' : '#a87824'); } // le brossage
      P.hline(px, py, pw, '#f0cc6a'); P.vline(px, py, ph, '#e8b54a'); P.hline(px, py + ph - 1, pw, '#7a4e1a'); P.vline(px + pw - 1, py, ph, '#8a5a1e');
      P.rect(px + 8, py + 8, pw - 16, 1, '#8a5a1e'); P.rect(px + 8, py + ph - 9, pw - 16, 1, '#8a5a1e'); P.rect(px + 8, py + 8, 1, ph - 16, '#8a5a1e'); P.rect(px + pw - 9, py + 8, 1, ph - 16, '#8a5a1e');
      P.rect(px + 9, py + 9, pw - 18, 1, '#e8c060'); P.rect(px + 9, py + 9, 1, ph - 18, '#e8c060');
      for (const [cx2, cy2] of [[px + 8, py + 8], [px + pw - 9, py + 8], [px + 8, py + ph - 9], [px + pw - 9, py + ph - 9]]) { D.anneau(P, cx2, cy2, 4, 4, '#8a5a1e'); P.px(cx2, cy2, '#f0cc6a'); }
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
      // la roue qu'on tient : son contour s'affiche sur l'axe le plus proche (vert : elle engrène ; blanc : elle
      // ne touche rien ; rouge : elle frotte, on ne pourra pas la poser là)
      if (h.tenu) {
        let best = -1, bd = 22; HORLOGE.axes.forEach((_, k) => { const p = H.pos(k, L), d = Math.hypot(p.x - h.tenu.x, p.y - h.tenu.y); if (d < bd) { bd = d; best = k; } });
        if (best >= 0) { const p = H.pos(best, L), e = H.essai(best, h.tenu.r, L), col = e === 'engrene' ? '#5ad07a' : e === 'frotte' ? '#e8301e' : '#f6ead2';
          for (let k = 0; k < 40; k++) if (k % 2 === 0) { const a = k / 40 * Math.PI * 2; P.rect(Math.round(p.x + Math.cos(a) * h.tenu.r) - 1, Math.round(p.y + Math.sin(a) * h.tenu.r) - 1, 2, 2, col); } }
      }
      // l'indice : l'axe visé clignote
      const clig = h.indice && Math.floor(t * 5) % 2 === 0;
      if (clig && h.indice.axe >= 0) { const p = H.pos(h.indice.axe, L), rr = HORLOGE.roues[h.indice.roue]; for (let k = 0; k < 48; k++) if (k % 2 === 0) { const a = k / 48 * Math.PI * 2; P.rect(Math.round(p.x + Math.cos(a) * rr) - 1, Math.round(p.y + Math.sin(a) * rr) - 1, 3, 3, '#fff4b0'); } }
      // les roues : posées sur un axe, ou libres ; au moyeu, une petite lampe verte si elle est reliée à la manivelle
      const n = H.reseau(L);
      for (const r of h.roues) {
        const p = r.axe >= 0 ? H.pos(r.axe, L) : r, tourne = r.axe >= 0 && n.sens[r.k] !== undefined;
        roue(P, Math.round(p.x), Math.round(p.y), r.r, r.a, tourne ? '#e8b54a' : '#d8a83e', tourne ? '#7a4e1a' : '#8a5a1e');
        if (r.axe >= 0) { P.ellipse(Math.round(p.x), Math.round(p.y), 3, 3, '#1d1626'); P.ellipse(Math.round(p.x), Math.round(p.y), 2, 2, tourne ? '#5ad07a' : '#7a6a60'); if (tourne) P.px(Math.round(p.x) - 1, Math.round(p.y) - 1, '#d8ffe0'); }
        if (clig && h.indice.roue === r.k) D.anneau(P, Math.round(p.x), Math.round(p.y), r.r + 3, r.r + 3, '#fff4b0');
      }
      if (h.coince > 0) for (let k = 0; k < 6; k++) P.px(ox + M.x + Math.round(Math.cos(k + t * 30) * 26), oy + M.y + Math.round(Math.sin(k + t * 30) * 26), '#e8301e');
      // la flèche peinte autour de la manivelle : le seul sens où elle tourne (elle clignote pour l'indice)
      if (!h.manivelle && (h.porte === 0 || (clig && h.indice.manivelle))) {
        const col = clig && h.indice.manivelle ? '#fff4b0' : '#f6ead2', a0 = -Math.PI * 0.85 + (t % 1.2) * 0.25;
        for (let k = 0; k < 26; k++) { const a = a0 + k * 0.07; P.rect(Math.round(ox + M.x + Math.cos(a) * 40) - 1, Math.round(oy + M.y + Math.sin(a) * 40) - 1, 3, 3, '#1d1626'); P.px(Math.round(ox + M.x + Math.cos(a) * 40), Math.round(oy + M.y + Math.sin(a) * 40), col); }
        const af = a0 + 26 * 0.07, fx = ox + M.x + Math.cos(af) * 40, fy = oy + M.y + Math.sin(af) * 40, tx = -Math.sin(af), ty = Math.cos(af);
        for (let k = 0; k < 6; k++) for (const s2 of [-1, 1]) P.px(Math.round(fx - tx * k + ty * s2 * (6 - k) * 0.6), Math.round(fy - ty * k - tx * s2 * (6 - k) * 0.6), col);
      }
      // la plaque d'indice, vissée sous le plateau des roues
      const bi = H.plaque(L).indice;
      P.rect(bi.x, bi.y, bi.w, bi.h, '#5a3a10'); P.rect(bi.x + 1, bi.y + 1, bi.w - 2, bi.h - 2, '#c8963a'); P.hline(bi.x + 1, bi.y + 1, bi.w - 2, '#f0cc6a'); P.hline(bi.x + 1, bi.y + bi.h - 2, bi.w - 2, '#8a5a1e');
      for (const vx of [bi.x + 4, bi.x + bi.w - 5]) { P.ellipse(vx, bi.y + bi.h / 2, 1, 1, '#5a3a10'); }
      texteC(P, T().horloge.bouton, bi.x + bi.w / 2, bi.y + 6, '#3a2208');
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
      if (th.etape === 'demo') { th.tP += dt; if (th.tP >= 0.8) { th.tP = 0; if (th.i < th.seq.length) { Th.bouger(th.seq[th.i]); th.i++; } else { th.etape = 'joue'; th.i = 0; aide(T().theatre.aide); } } }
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
      // (le membre qui bouge prend la couleur de sa poignée)
      const COUL = [A.ROUGE[2], A.BLEU[3], A.JAUNE[2], A.VERT[3]], cm = (m, c) => (lev(m) ? COUL[MEMBRES.indexOf(m)] : c);
      line(P, cx - 5, corpsY + 18, cx - 6, base - (lev('jg') ? 12 : 2), cm('jg', '#c8943a')); line(P, cx - 6, corpsY + 18, cx - 7, base - (lev('jg') ? 12 : 2), cm('jg', '#a8743a'));
      line(P, cx + 5, corpsY + 18, cx + 6, base - (lev('jd') ? 12 : 2), cm('jd', '#c8943a')); line(P, cx + 6, corpsY + 18, cx + 7, base - (lev('jd') ? 12 : 2), cm('jd', '#a8743a'));
      P.trap(cx - 10, 20, cx - 14, 28, corpsY, 22, A.ROUGE[1]); P.trap(cx - 8, 16, cx - 10, 20, corpsY, 20, A.ROUGE[2]); for (let x = cx - 13; x < cx + 14; x += 3) P.px(x, corpsY + 21, '#f4ecd8');
      line(P, cx - 9, corpsY + 4, cx - 16, corpsY + 6 - lev('bg') * 12 + (lev('bg') ? 0 : 8), cm('bg', '#c8943a'), lev('bg') ? 2 : 1); line(P, cx + 9, corpsY + 4, cx + 16, corpsY + 6 - lev('bd') * 12 + (lev('bd') ? 0 : 8), cm('bd', '#c8943a'), lev('bd') ? 2 : 1);
      for (const m of MEMBRES) if (lev(m) && th.etape !== 'salut') { const ex = cx + (m[1] === 'g' ? -1 : 1) * (m[0] === 'b' ? 17 : 7), ey = m[0] === 'b' ? corpsY - 7 : base - 13; for (let q = 0; q < 6; q++) { const a = t * 8 + q * 1.05; P.px(Math.round(ex + Math.cos(a) * 5), Math.round(ey + Math.sin(a) * 4), q % 2 ? '#ffffff' : COUL[MEMBRES.indexOf(m)]); } }
      // la tête de lion, sa crinière, la couronne
      const ty = corpsY - 12;
      // la crinière en mèches (un anneau de touffes ombrées), le visage clair, de grands yeux brillants, un museau
      // rond, un sourire : un roi lion de bois gentil
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, mx = Math.round(cx + Math.cos(a) * 10), my = Math.round(ty + Math.sin(a) * 9); P.ellipse(mx, my, 4, 4, k % 2 ? '#a8641e' : '#c47a2a'); P.px(mx - 1, my - 1, '#d8923a'); }
      P.ellipse(cx, ty, 9, 8, '#e8b860'); P.ellipse(cx - 1, ty - 1, 7, 6, '#f0c878'); P.ellipse(cx - 3, ty - 3, 3, 2, '#f8dca0');
      for (const ex of [cx - 4, cx + 3]) { P.rect(ex, ty - 2, 2, 3, '#2a1a10'); P.px(ex, ty - 2, '#ffffff'); }
      P.ellipse(cx, ty + 3, 3, 2, '#f8e8c8'); P.rect(cx - 1, ty + 1, 3, 2, '#5a2a14'); P.px(cx, ty + 1, '#8a4a2a');
      P.px(cx - 2, ty + 5, '#7a3a1a'); P.hline(cx - 1, ty + 6, 3, '#7a3a1a'); P.px(cx + 2, ty + 5, '#7a3a1a');
      P.px(cx - 6, ty + 2, '#f09a6a'); P.px(cx + 6, ty + 2, '#f09a6a');
      if (th.etape !== 'salut' || th.salut < 1.2) { P.rect(cx - 7, ty - 16, 14, 6, '#e8b830'); for (let k = 0; k < 5; k++) P.px(cx - 6 + k * 3, ty - 18, '#f8e070'); P.px(cx - 3, ty - 13, '#c8343a'); P.px(cx + 3, ty - 13, '#3a6aa8'); }
      else { const p = (th.salut - 1.2) / 0.4; P.rect(cx - 7 + Math.round(p * 30), ty - 16 - Math.round(Math.sin(p * Math.PI) * 30), 14, 6, '#e8b830'); }
      if (emm) for (let k = 0; k < 6; k++) P.px(cx + Math.round(Math.cos(t * 9 + k) * 16), ty + Math.round(Math.sin(t * 9 + k) * 8) - 8, '#e8e4dc');
      // le compteur des manches
      for (let k = 0; k < th.longueurs.length; k++) { P.ellipse(L.w - 20 - k * 12, 30, 4, 4, '#1d1626'); P.ellipse(L.w - 20 - k * 12, 30, 3, 3, k < th.manche ? '#e8b830' : '#5a4a40'); }
      // les quatre poignées
      // la figure à refaire : une pastille par mouvement, de la couleur de sa poignée ; pendant la démonstration
      // elles s'allument une à une, puis restent affichées (la prochaine à toucher clignote)
      { const n = th.seq.length, cwp = 20, gap = 3, x0 = 9, y0 = 28; // sous RETOUR, sur le mur à gauche de la scène
        P.rect(x0 - 5, y0 - 2, n * cwp + (n - 1) * gap + 10, cwp + 4, 'rgba(18,13,34,0.85)');
        for (let k = 0; k < n; k++) {
          const x = x0 + k * (cwp + gap), m = th.seq[k], vu = th.etape !== 'demo' || k < th.i, actu = th.etape === 'demo' ? k === th.i - 1 && th.poseT > 0 : th.etape === 'joue' && k === th.i;
          const fait = (th.etape === 'joue' && k < th.i) || th.etape === 'bravo' || th.etape === 'salut';
          P.rect(x, y0, cwp, cwp, actu && Math.floor(t * 6) % 2 === 0 ? '#fff4c0' : '#1d1626');
          P.rect(x + 2, y0 + 2, cwp - 4, cwp - 4, vu ? (fait ? PX.shade(COUL[m], -0.35) : COUL[m]) : '#3a3050');
          texteC(P, vu ? ['BG', 'BD', 'JG', 'JD'][m] : '?', x + cwp / 2, y0 + 8, vu ? '#ffffff' : '#8a80a8');
          if (fait) { P.px(x + cwp - 6, y0 + 5, '#ffffff'); P.px(x + cwp - 5, y0 + 6, '#ffffff'); P.px(x + cwp - 4, y0 + 5, '#ffffff'); P.px(x + cwp - 3, y0 + 4, '#ffffff'); }
        } }
      // la tringle de bois d'où pendent les quatre croix de marionnettiste
      const pg = Th.poignees(L);
      P.rect(pg[0].x - 6, pg[0].y - 4, pg[3].x + pg[3].w - pg[0].x + 12, 4, A.PIN[1]); P.hline(pg[0].x - 6, pg[0].y - 4, pg[3].x + pg[3].w - pg[0].x + 12, A.PIN[3]);
      pg.forEach((b) => {
        const act = th.pose === b.k && th.poseT > 0, cx = b.x + b.w / 2, y = b.y + 6 - (act ? 5 : 0), col = COUL[b.k];
        line(P, cx, b.y - 4, cx, y, '#e8e4dc'); // le fil (il remonte quand on tire)
        // la croix : une barre et un montant de bois tourné, deux boules aux bouts
        P.rect(cx - 16, y + 1, 32, 5, '#1d1626'); P.rect(cx - 15, y + 1, 30, 3, act ? A.PIN[5] : A.PIN[4]); P.hline(cx - 15, y + 1, 30, A.PIN[5]); P.hline(cx - 15, y + 4, 30, A.PIN[1]);
        for (const sx of [-17, 17]) { P.ellipse(cx + sx, y + 3, 3, 3, '#1d1626'); P.ellipse(cx + sx, y + 3, 2, 2, A.PIN[4]); P.px(cx + sx - 1, y + 2, A.PIN[5]); }
        P.rect(cx - 2, y - 2, 5, 14, '#1d1626'); P.rect(cx - 1, y - 1, 3, 12, A.PIN[3]); P.vline(cx - 1, y - 1, 12, A.PIN[5]);
        // le ruban de couleur noué au montant, et l'étiquette de papier
        P.trap(cx + 2, 2, cx + 2, 6, y + 7, 4, col); P.trap(cx - 3, 2, cx - 7, 6, y + 7, 4, col); P.rect(cx - 1, y + 7, 3, 3, PX.shade(col, -0.25));
        // l'étiquette : une vraie touche de la couleur de la poignée, qui s'illumine quand le fil est tiré
        P.rect(b.x + 1, b.y + b.h - 14, b.w - 2, 13, act ? '#fff4c0' : '#1d1626'); P.rect(b.x + 3, b.y + b.h - 12, b.w - 6, 9, act ? PX.shade(col, 0.35) : col);
        P.hline(b.x + 3, b.y + b.h - 12, b.w - 6, PX.shade(col, act ? 0.6 : 0.3));
        texteC(P, T().theatre.membres[b.k], cx, b.y + b.h - 10, '#ffffff');
        if (act) for (let q = 0; q < 8; q++) { const a = t * 6 + q * 0.785; P.px(Math.round(cx + Math.cos(a) * (b.w / 2 + 2)), Math.round(b.y + b.h - 8 + Math.sin(a) * 9), q % 2 ? '#ffffff' : col); }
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
      tr.N = N; tr.cases = {}; tr.train = null; tr.anim = {}; tr.pretDit = false;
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
        if (x + dx === N.c && y === N.sortie && vers === 1) return { chemin, ok: true, gare, sorti: true }; // arrivé à la gare
        x += dx; y += dy; de = (vers + 2) % 4;
        if (x < 0 || y < 0 || x >= N.c || y >= N.l) break;
      }
      return { chemin, ok: false, gare, sorti: false };
    },
    grille(L) { const N = G.tr.N, cs = Math.min(36, Math.floor((L.w - 170) / N.c)), ch = Math.round(cs * 0.8); return { cs, ch, x0: Math.round(L.w / 2 - (N.c * cs) / 2) + 16, y0: Math.round(L.h / 2 - (N.l * ch) / 2) - 6 }; },
    sifflet(L) { const g = Tr.grille(L), ey = g.y0 + G.tr.N.entree * g.ch + g.ch / 2; return { x: g.x0 - 70, y: Math.round(ey) + 16, w: 62, h: 20 }; },
    down(pos, id, L) {
      const tr = G.tr;
      if (tr.train) return;
      if (dans(pos, Tr.sifflet(L))) { Tr.partir(); return; }
      const g = Tr.grille(L), x = Math.floor((pos.x - g.x0) / g.cs), y = Math.floor((pos.y - g.y0) / g.ch), q = tr.cases[x + ',' + y];
      if (!q || q.gare || (q.type !== 'droite' && q.type !== 'courbe')) return;
      q.rot = (q.rot + 1) % 4; tr.anim[x + ',' + y] = 0.12; Musique.bip(620, 0.02);
      if (Tr.suivre().sorti && !tr.pretDit) { tr.pretDit = true; jiminy('content', T().train.pret, 3.5); Musique.trouve(); }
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
      if (tn.deraille > 0) { tn.deraille += dt; if (tn.deraille > 1.6) { tr.train = null; jiminy('inquiet', T().train.deraille, 4); } return; }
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
      const tr = G.tr, N = tr.N, gr = Tr.grille(L), s = Tr.suivre(), relies = new Set(s.chemin.map((c) => c.x + ',' + c.y));
      g.drawImage(fond(L, 0.2), 0, 0);
      const gx1 = gr.x0 + N.c * gr.cs, gy1 = gr.y0 + N.l * gr.ch;
      const ey = Math.round(gr.y0 + N.entree * gr.ch + gr.ch / 2), sy = Math.round(gr.y0 + N.sortie * gr.ch + gr.ch / 2);
      // la grande table du réseau miniature : cadre de bois, prairie de feutre (on dépasse la grille à gauche et à droite)
      const tx0 = gr.x0 - 80, tx1 = gx1 + 76, ty0 = gr.y0 - 14, ty1 = gy1 + 14;
      P.rect(tx0 - 4, ty0 - 2, tx1 - tx0 + 8, ty1 - ty0 + 8, '#120a06');
      P.rect(tx0 - 4, ty0 - 4, tx1 - tx0 + 8, ty1 - ty0 + 8, A.PIN[1]); P.hline(tx0 - 4, ty0 - 4, tx1 - tx0 + 8, A.PIN[3]);
      P.rect(tx0, ty0, tx1 - tx0, ty1 - ty0, '#3a6a3a'); P.dither(tx0, ty0, tx1 - tx0, ty1 - ty0, '#4a7a44', 4);
      // la grille : des cases de feutre un peu plus claires (les rails se tournent d'un toucher)
      for (let y = 0; y < N.l; y++) for (let x = 0; x < N.c; x++) P.rect(gr.x0 + x * gr.cs + 1, gr.y0 + y * gr.ch + 1, gr.cs - 2, gr.ch - 2, (x + y) % 2 ? '#467a44' : '#4c824a');
      // l'objectif, toujours affiché : une enseigne de bois au-dessus de la table
      const ox = Math.round((tx0 + tx1) / 2), oy = ty0 - 22, ow = 172;
      line(P, ox - 50, oy - 8, ox - 40, oy, '#3a2a24'); line(P, ox + 50, oy - 8, ox + 40, oy, '#3a2a24');
      P.rect(ox - ow / 2, oy, ow, 16, '#5a3a20'); P.rect(ox - ow / 2 + 1, oy + 1, ow - 2, 14, A.PIN[3]); P.hline(ox - ow / 2 + 1, oy + 1, ow - 2, A.PIN[5]);
      texteC(P, T().train.objectif, ox, oy + 5, '#3a2208');
      // la gare de DÉPART, à gauche : un quai, une marquise, un drapeau vert ; le train attend
      const dX = gr.x0 - 74;
      P.rect(dX, ey + 6, 72, 6, '#9a9488'); P.hline(dX, ey + 6, 72, '#c8c2b4');
      P.rect(dX + 4, ey - 24, 30, 18, '#e8d8b8'); P.vline(dX + 33, ey - 24, 18, '#c8b898'); P.trap(dX + 19, 1, dX + 1, 37, ey - 33, 9, A.VERT[1]); P.hline(dX + 1, ey - 25, 37, A.VERT[0]);
      P.rect(dX + 8, ey - 18, 6, 12, A.PIN[1]); P.rect(dX + 20, ey - 19, 8, 6, '#f6c870'); P.vline(dX + 24, ey - 19, 6, '#c8963a');
      P.vline(dX + 40, ey - 34, 28, '#3a2a24'); for (let y = 0; y < 8; y++) P.hline(dX + 41, ey - 34 + y, 11 + Math.round(Math.sin(t * 6 + y * 0.6)), y < 4 ? '#3a9a4a' : '#2c7a3a');
      P.rect(dX + 2, ey - 46, 40, 11, '#1d1626'); P.rect(dX + 3, ey - 45, 38, 9, '#f4ecd8'); texteC(P, T().train.depart, dX + 22, ey - 43, '#2c6a3a');
      for (let x = dX; x < gr.x0; x += 5) P.rect(x, ey - 1, 3, 3, '#6e4426');
      for (const o of [-2, 2]) P.hline(dX, ey + o, gr.x0 - dX, '#e0b478');
      // la GARE d'arrivée, à droite : un vrai bâtiment avec son horloge ; il s'allume quand les rails y arrivent
      const aX = gx1 + 4, arrive = s.sorti;
      for (let x = gx1; x < aX + 70; x += 5) P.rect(x, sy - 1, 3, 3, '#6e4426');
      for (const o of [-2, 2]) P.hline(gx1, sy + o, aX + 70 - gx1, arrive ? '#ffe08a' : '#c8a878');
      P.rect(aX + 6, sy + 6, 64, 6, '#9a9488'); P.hline(aX + 6, sy + 6, 64, '#c8c2b4');
      P.rect(aX + 14, sy - 34, 50, 28, '#e8d0a8'); P.vline(aX + 63, sy - 34, 28, '#c8b088'); P.trap(aX + 39, 2, aX + 10, 58, sy - 48, 14, A.ROUGE[1]); P.hline(aX + 10, sy - 35, 58, A.ROUGE[0]);
      for (const wx of [aX + 19, aX + 51]) { P.rect(wx, sy - 26, 8, 10, arrive ? '#ffd870' : '#5a6a8a'); P.vline(wx + 4, sy - 26, 10, '#3a2a24'); }
      P.rect(aX + 33, sy - 24, 12, 18, A.PIN[1]); P.px(aX + 42, sy - 15, D.OR[3]);
      P.ellipse(aX + 39, sy - 40, 5, 5, '#1d1626'); P.ellipse(aX + 39, sy - 40, 4, 4, '#f4ecd8'); P.vline(aX + 39, sy - 43, 3, '#1d1626'); P.hline(aX + 39, sy - 40, 3, '#1d1626');
      P.rect(aX + 16, sy - 60, 46, 11, '#1d1626'); P.rect(aX + 17, sy - 59, 44, 9, arrive ? '#fff4c0' : '#f4ecd8'); texteC(P, T().train.gare, aX + 39, sy - 57, '#a8343c');
      for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) P.px(aX + 6 + x, sy - 30 + y, (x + y) % 2 ? '#1d1626' : '#f4ecd8'); P.vline(aX + 5, sy - 30, 26, '#3a2a24'); // le drapeau à damier
      if (arrive) for (let k = 0; k < 6; k++) { const a = t * 3 + k; P.px(Math.round(aX + 39 + Math.cos(a) * 30), Math.round(sy - 22 + Math.sin(a) * 18), '#fff4b0'); }
      // les rails : ceux qui sont reliés au départ s'allument (on voit jusqu'où va le chemin)
      for (const k in tr.cases) {
        const [x, y] = k.split(',').map(Number), q = tr.cases[k], px = gr.x0 + x * gr.cs, py = gr.y0 + y * gr.ch, cx = px + gr.cs / 2, cy = py + gr.ch / 2;
        if (q.type === 'maison') { P.rect(cx - 7, cy - 4, 14, 10, '#e8d8b8'); P.trap(cx, 1, cx - 9, 19, cy - 12, 8, A.BLEU[2]); P.hline(cx - 9, cy - 5, 19, A.BLEU[1]); P.rect(cx - 2, cy + 1, 4, 5, A.PIN[1]); P.px(cx - 5, cy - 1, '#f6c870'); continue; }
        if (q.type === 'sapin') { for (let k2 = 0; k2 < 10; k2++) P.hline(cx - Math.floor(k2 / 2), cy - 10 + k2, Math.floor(k2 / 2) * 2 + 1, k2 % 3 ? '#2c6a3a' : '#1e4a2c'); P.rect(cx, cy, 1, 4, '#5a3a24'); continue; }
        const [a, b] = Tr.cotes(q), lie = relies.has(k), c = { x, y, de: a, vers: b };
        for (let u = 0.08; u < 1; u += 0.16) { const [qx, qy] = Tr.point(gr, c, u); P.rect(Math.round(qx) - 3, Math.round(qy) - 1, 6, 3, lie ? '#8a5a30' : '#5e3a22'); }
        for (const off of [-2, 2]) { let prev = null; for (let u = 0; u <= 1.001; u += 0.1) { const [qx, qy] = Tr.point(gr, c, u), dx = Math.abs(a - b) === 2 ? (a % 2 ? 0 : off) : off * 0.7, dy = Math.abs(a - b) === 2 ? (a % 2 ? off : 0) : off * 0.7; const p2 = [Math.round(qx + dx), Math.round(qy + dy)]; if (prev) line(P, prev[0], prev[1], p2[0], p2[1], lie ? '#ffe08a' : '#b89a70'); prev = p2; } }
        if (q.gare) for (const [bx2, by2] of [[px + 3, py + 3], [px + gr.cs - 4, py + 3], [px + 3, py + gr.ch - 4], [px + gr.cs - 4, py + gr.ch - 4]]) { P.rect(bx2 - 1, by2 - 1, 3, 3, '#3a3e48'); P.px(bx2, by2, '#aab0bc'); } // pièce fixe (boulonnée)
        if (tr.anim[k] > 0) P.dither(px + 1, py + 1, gr.cs - 2, gr.ch - 2, '#ffffff', 4);
      }
      // le bout du chemin : une petite étoile qui clignote là où les rails s'arrêtent (tant qu'on n'est pas arrivé)
      if (!s.sorti && !tr.train && Math.floor(t * 3) % 2) {
        const dern = s.chemin[s.chemin.length - 1];
        const [bxp, byp] = dern ? Tr.point(gr, dern, 1) : [gr.x0, ey];
        P.rect(Math.round(bxp) - 1, Math.round(byp) - 4, 3, 9, '#fff4b0'); P.rect(Math.round(bxp) - 4, Math.round(byp) - 1, 9, 3, '#fff4b0'); P.px(Math.round(bxp), Math.round(byp), '#ffffff');
      }
      // le train (le ticket sur le dernier wagon)
      const tn = tr.train;
      const pos = (p) => { const ch = tn.s.chemin; if (p < 0) return [gr.x0 + p * gr.cs, ey]; if (!ch.length) return [gr.x0 - 12, ey]; if (p >= ch.length) { const c = ch[ch.length - 1]; const [x, y] = Tr.point(gr, c, 1); return [x + Math.min(p - ch.length, 1.4) * gr.cs, y]; } const c = ch[Math.floor(p)]; return Tr.point(gr, c, p - Math.floor(p)); };
      const wagon = (x, y, w) => {
        const col = [A.ROUGE[2], A.BLEU[2], A.JAUNE[2]][w]; x = Math.round(x); y = Math.round(y);
        P.rect(x - 6, y - 5, 12, 9, '#1d1626'); P.rect(x - 5, y - 4, 10, 7, col); P.hline(x - 5, y - 4, 10, PX.shade(col, 0.35));
        P.ellipse(x - 3, y + 4, 2, 2, '#1d1626'); P.ellipse(x + 3, y + 4, 2, 2, '#1d1626');
        if (w === 0) { P.rect(x + 1, y - 10, 3, 6, '#1d1626'); P.rect(x - 5, y - 8, 5, 4, A.ROUGE[1]); if (Math.floor(t * 6) % 2) { P.px(x + 2, y - 13, '#e8e4f0'); P.px(x + 3, y - 15, '#d8d4e0'); } }
        if (w === 2) { P.rect(x - 4, y - 8, 8, 4, '#fbf8ee'); P.px(x, y - 7, '#c8343a'); }
      };
      if (tn) {
        const tete = tn.p - 0.6;
        for (let w = 2; w >= 0; w--) { const p = tete - w * 0.45; let [x, y] = pos(p); if (tn.deraille > 0) { x += w * 2; y += Math.min(8, tn.deraille * 12) * (w % 2 ? 1 : -1); } wagon(x, y, w); }
      } else for (let w = 0; w < 3; w++) wagon(gr.x0 - 14 - w * 13, ey, w); // il attend à quai
      // le niveau (en haut à droite), et la cloche du chef de gare pour siffler le départ, sur le quai
      texteC(P, (tr.niveau + 1) + '/' + NIVEAUX_TRAIN.length, L.w - 24, 28, '#f6ead2');
      const sf = Tr.sifflet(L), pulse = s.sorti && !tn && Math.floor(t * 4) % 2 === 0;
      P.rect(sf.x, sf.y, sf.w, sf.h, '#1d1626'); P.rect(sf.x + 1, sf.y + 1, sf.w - 2, sf.h - 2, pulse ? '#d8484c' : tn ? '#6a5a60' : '#a8343c'); P.hline(sf.x + 1, sf.y + 1, sf.w - 2, pulse ? '#ff8a8a' : '#c85a5e');
      P.ellipse(sf.x + 9, sf.y + 10, 5, 3, D.OR[2]); P.ellipse(sf.x + 9, sf.y + 9, 4, 2, D.OR[4]); P.rect(sf.x + 12, sf.y + 8, 5, 2, D.OR[3]);
      texteC(P, T().train.siffler, sf.x + sf.w / 2 + 6, sf.y + 7, '#fff6dc');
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
  // LA BOÎTE À MUSIQUE, façon « Piano Tiles » : la berceuse est perforée sur un carton qui défile vers le peigne
  // d'acier, en bas ; chaque note perforée arrive dans sa colonne (grave, médium, aigu) et on la touche
  // directement au moment où elle passe sur le peigne. La danseuse tourne à chaque note juste.
  const Bo = {
    BPM: 96, FENETRE: 0.2, DESCENTE: 1.7, TOURS: Math.PI * 2.5,
    init() { G.bo = { etape: 'cle', cle: 0, aCle: null, t: 0, notes: [], ok: 0, rate: 0, suite: 0, dans: 0, tour: 0, eclats: [], pouf: [0, 0, 0], faux: [0, 0, 0] }; aide(T().boite.aideCle); },
    disposition(L) {
      const lw = 46, x0 = Math.round(L.w / 2 - lw * 1.5) + 18, yT = 16, yH = L.h - 50;
      return { lw, x0, x1: x0 + lw * 3, yT, yH, vit: (yH - yT) / Bo.DESCENTE, cle: { x: x0 + lw * 3 + 62, y: Math.round(L.h * 0.36) }, scene: { x: x0 - 64, y: Math.round(L.h * 0.62) }, cadran: { x: x0 + lw * 3 + 62, y: Math.round(L.h * 0.74) } };
    },
    demarrer() { const bo = G.bo; bo.etape = 'joue'; bo.t = -1.9; bo.notes = BERCEUSE.map((n) => Object.assign({ etat: null, tEtat: 0 }, n)); bo.ok = 0; bo.rate = 0; bo.suite = 0; aide(T().boite.aide); Musique.bip(1047, 0.03); },
    down(pos, id, L) {
      const bo = G.bo, Ld = Bo.disposition(L);
      if (bo.etape === 'cle') { if (Math.hypot(pos.x - Ld.cle.x, pos.y - Ld.cle.y) < 40) bo.aCle = { id, a: Math.atan2(pos.y - Ld.cle.y, pos.x - Ld.cle.x) }; return; }
      if (bo.etape !== 'joue') return;
      // la colonne touchée (un peu de marge sur les côtés)
      const k = Math.floor((pos.x - Ld.x0) / Ld.lw);
      if (pos.x < Ld.x0 - 8 || pos.x > Ld.x1 + 8 || pos.y < Ld.yT) return;
      const v = clamp(k, 0, 2), s = 60 / Bo.BPM;
      let best = null, bd = 9;
      for (const n of bo.notes) { if (n.etat || n.v !== v) continue; const d = Math.abs(n.b * s - bo.t); if (d < bd) { bd = d; best = n; } }
      if (best && bd <= Bo.FENETRE) {
        best.etat = 'ok'; best.tEtat = 0; bo.ok++; bo.suite = 0; Musique.bip(best.f, 0.05); bo.dans = 0.6; bo.pouf[v] = 0.25;
        for (let q = 0; q < 6; q++) bo.eclats.push({ x: Ld.x0 + v * Ld.lw + Ld.lw / 2, y: Ld.yH, vx: (Math.random() - 0.5) * 50, vy: -30 - Math.random() * 40, t: 0 });
      } else { Musique.bip(180, 0.02); bo.faux[v] = 0.3; }
    },
    move(pos, id, L) {
      const bo = G.bo, Ld = Bo.disposition(L);
      if (bo.aCle && bo.aCle.id === id) {
        const a = Math.atan2(pos.y - Ld.cle.y, pos.x - Ld.cle.x); let da = a - bo.aCle.a; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; bo.aCle.a = a;
        if (Math.abs(da) < 1) { bo.cle += Math.abs(da); if (Math.floor(bo.cle / 1.2) !== Math.floor((bo.cle - Math.abs(da)) / 1.2)) Musique.bip(300 + Math.random() * 40, 0.02); }
        if (bo.cle > Bo.TOURS) { bo.aCle = null; Bo.demarrer(); }
      }
    },
    up(pos, id) { const bo = G.bo; if (bo.aCle && bo.aCle.id === id) bo.aCle = null; },
    update(dt) {
      const bo = G.bo;
      for (let v = 0; v < 3; v++) { bo.pouf[v] = Math.max(0, bo.pouf[v] - dt); bo.faux[v] = Math.max(0, bo.faux[v] - dt); }
      if (bo.dans > 0) bo.dans -= dt;
      for (const e of bo.eclats) { e.t += dt; e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 90 * dt; }
      bo.eclats = bo.eclats.filter((e) => e.t < 0.6);
      for (const n of bo.notes) n.tEtat += dt;
      if (bo.etape === 'stop') { bo.t += dt; if (bo.t > 2) { bo.etape = 'cle'; bo.cle = 0; aide(T().boite.aideCle); } return; }
      if (bo.etape !== 'joue') return;
      bo.t += dt; bo.tour += dt * (bo.dans > 0 ? 6 : 1.5);
      const s = 60 / Bo.BPM;
      for (const n of bo.notes) if (!n.etat && bo.t - n.b * s > Bo.FENETRE + 0.04) { n.etat = 'rate'; n.tEtat = 0; bo.rate++; bo.suite++; }
      if (bo.suite >= 6) { bo.etape = 'stop'; bo.t = 0; Musique.oh(); jiminy('inquiet', T().boite.stop, 4); return; }
      if (bo.t > BERCEUSE[BERCEUSE.length - 1].b * s + 0.8) {
        if (bo.ok / BERCEUSE.length >= 0.72) { bo.etape = 'fini'; gagner(); }
        else { bo.etape = 'stop'; bo.t = 0; Musique.oh(); jiminy('inquiet', T().boite.rate.replace('{n}', bo.ok).replace('{t}', BERCEUSE.length), 4.5); }
      }
    },
    draw(g, P, L, t) {
      const bo = G.bo, Ld = Bo.disposition(L), s = 60 / Bo.BPM, COUL = ['#e8742a', '#e8b830', '#f4e6a0'];
      g.drawImage(fond(L, 0.2), 0, 0);
      // la boîte ouverte, vue de dessus : noyer, filets de marqueterie, velours rouge
      const bx = Ld.x0 - 120, by = 6, bw = Ld.x1 - Ld.x0 + 236, bh = L.h - 12;
      P.rect(bx - 2, by + 3, bw + 4, bh, '#120a06');
      P.rect(bx, by, bw, bh, D.NOYER[2]); P.rect(bx + 3, by + 3, bw - 6, bh - 6, D.NOYER[3]); P.hline(bx, by, bw, D.NOYER[5]); P.vline(bx, by, bh, D.NOYER[4]);
      for (let x = bx + 6; x < bx + bw - 6; x += 6) { P.px(x, by + 1, D.OR[3]); P.px(x + 3, by + bh - 2, D.OR[2]); }
      const vx0 = bx + 8, vy0 = by + 8, vw = bw - 16, vh = bh - 16;
      P.rect(vx0, vy0, vw, vh, '#5a1020'); P.dither(vx0, vy0, vw, vh, '#6e1a2a', 3); P.hline(vx0, vy0, vw, '#2a0610'); P.vline(vx0, vy0, vh, '#2a0610');
      // à gauche : le miroir ovale et la scène tournante de la danseuse
      const sc = Ld.scene;
      P.ellipse(sc.x, sc.y - 52, 30, 40, D.OR[1]); P.ellipse(sc.x, sc.y - 52, 28, 38, D.OR[3]); P.ellipse(sc.x, sc.y - 52, 25, 35, '#9ab0c8'); P.ellipse(sc.x - 6, sc.y - 60, 14, 22, '#b8cce0'); line(P, sc.x - 16, sc.y - 70, sc.x - 4, sc.y - 82, '#e8f4ff'); line(P, sc.x - 12, sc.y - 64, sc.x - 2, sc.y - 76, '#d8e8f8');
      P.ellipse(sc.x, sc.y + 4, 24, 7, '#1d1626'); P.ellipse(sc.x, sc.y + 2, 23, 6, D.OR[1]); P.ellipse(sc.x, sc.y, 21, 5, D.OR[3]); P.ellipse(sc.x - 4, sc.y - 1, 12, 2, D.OR[4]);
      if (bo.dans > 0) for (let q = 0; q < 5; q++) { const a = t * 6 + q * 1.26; P.px(Math.round(sc.x + Math.cos(a) * 18), Math.round(sc.y - 14 + Math.sin(a) * 6), '#fff4b0'); }
      ballerine(P, sc.x, sc.y, bo.etape === 'joue' ? Math.floor(bo.tour) : bo.etape === 'fini' ? Math.floor(t * 8) : 0);
      // au milieu : le carton perforé, qui défile vers le peigne
      const { x0, x1, lw, yT, yH, vit } = Ld;
      P.rect(x0 - 4, yT - 6, x1 - x0 + 8, yH - yT + 30, '#2a0610');
      P.rect(x0, yT - 4, x1 - x0, yH - yT + 26, '#efe2c2');
      const decal = bo.etape === 'joue' ? (bo.t * vit) % (s * vit) : 0;
      for (let y = yH - s * vit + decal; y > yT - 4; y -= s * vit) P.hline(x0, Math.round(y), x1 - x0, '#ddcca4'); // un trait par temps
      for (let k = 1; k < 3; k++) P.vline(x0 + k * lw, yT - 4, yH - yT + 26, '#cdb88a');
      for (let y = yT; y < yH + 20; y += 7) { P.px(x0 + 2, y, '#bca878'); P.px(x1 - 3, y, '#bca878'); } // les trous d'entraînement
      // la bande lumineuse où l'on touche, au-dessus du peigne
      for (let k = 0; k < 3; k++) { const fx = x0 + k * lw; P.dither(fx + 1, yH - 13, lw - 2, 26, bo.faux[k] > 0 ? '#e8301e' : '#ffe8a0', bo.pouf[k] > 0 ? 8 : 3); }
      P.hline(x0, yH - 13, x1 - x0, '#c8963a'); P.hline(x0, yH + 12, x1 - x0, '#c8963a');
      // les notes perforées : des tuiles de noyer, une note de laiton dessus
      if (bo.etape === 'joue' || bo.etape === 'fini') for (const n of bo.notes) {
        const y = Math.round(yH - (n.b * s - bo.t) * vit), x = x0 + n.v * lw + 4, w = lw - 8, h = 18;
        if (y < yT - 10 || y > yH + 40) continue;
        if (n.etat === 'ok') { if (n.tEtat < 0.2) { P.rect(x - 1, yH - h / 2 - 1, w + 2, h + 2, '#fff8d8'); } continue; }
        const rate = n.etat === 'rate', top = Math.max(yT - 4, y - h / 2);
        P.rect(x, top, w, y + h / 2 - top, rate ? '#8a7a68' : '#3a2416'); P.hline(x, top, w, rate ? '#a89880' : COUL[n.v]); P.hline(x, top + 1, w, rate ? '#a89880' : PX.shade(COUL[n.v], -0.2));
        if (!rate) { const nx = x + w / 2 - 1, ny = y - 3; P.rect(nx, ny, 1, 6, D.OR[3]); P.ellipse(nx - 1, ny + 6, 2, 1, D.OR[3]); P.rect(nx + 1, ny, 2, 1, D.OR[3]); P.px(nx + 3, ny + 1, D.OR[3]); }
      }
      // le peigne d'acier, en bas : une dent par colonne (elle vibre quand la note sonne)
      P.rect(x0 - 10, yH + 14, x1 - x0 + 20, 10, '#3a3e48'); P.rect(x0 - 9, yH + 15, x1 - x0 + 18, 8, '#6a7080'); P.hline(x0 - 9, yH + 15, x1 - x0 + 18, '#aab0bc');
      for (let x = x0 - 6; x < x1 + 6; x += 4) P.vline(x, yH + 11, 4, '#9aa0ac');
      for (let k = 0; k < 3; k++) { const vib = bo.pouf[k] > 0 ? Math.round(Math.sin(t * 70)) : 0, cx = x0 + k * lw + lw / 2; P.rect(cx - 3 + vib, yH + 6, 6, 10, '#e6e9f0'); P.vline(cx - 3 + vib, yH + 6, 10, '#ffffff'); P.rect(cx - 2, yH + 17, 4, 4, COUL[k]); }
      for (const e of bo.eclats) { g.fillStyle = '#fff4c0'; g.fillRect(Math.round(e.x), Math.round(e.y), 2, 2); }
      // à droite : la clé de remontage (papillon de laiton), et le cadran des notes justes
      const k = Ld.cle, a = bo.cle;
      P.ellipse(k.x, k.y, 9, 9, '#2a0610'); P.ellipse(k.x, k.y, 7, 7, D.OR[1]);
      for (let j = -1; j <= 1; j += 2) { const ex = Math.round(k.x + Math.cos(a) * 14 * j), ey = Math.round(k.y + Math.sin(a) * 14 * j); line(P, k.x, k.y, ex, ey, D.OR[2]); P.ellipse(ex, ey, 7, 7, '#5a3a10'); P.ellipse(ex, ey, 6, 6, D.OR[3]); P.ellipse(ex, ey, 3, 3, D.OR[1]); P.px(ex - 2, ey - 2, D.OR[4]); }
      P.ellipse(k.x, k.y, 3, 3, D.OR[4]);
      if (bo.etape === 'cle') {
        const f = clamp(bo.cle / Bo.TOURS);
        for (let j = 0; j < 40; j++) { const b = -Math.PI / 2 + j / 40 * Math.PI * 2; P.rect(Math.round(k.x + Math.cos(b) * 26) - 1, Math.round(k.y + Math.sin(b) * 26) - 1, 2, 2, j / 40 < f ? '#5ad07a' : '#4a2a20'); }
        for (let j = 0; j < 8; j++) { const b = j * 0.32 + (t % 1) * 1.2; P.px(Math.round(k.x + Math.cos(b) * 32), Math.round(k.y + Math.sin(b) * 32), j === 7 ? '#ffffff' : '#f6ead2'); }
      }
      const c = Ld.cadran, f = BERCEUSE.length;
      P.ellipse(c.x, c.y, 22, 22, '#2a0610'); P.ellipse(c.x, c.y, 20, 20, D.OR[2]); P.ellipse(c.x, c.y, 17, 17, '#f4ecd8');
      for (let j = 0; j <= 10; j++) { const b = Math.PI * 0.75 + j / 10 * Math.PI * 1.5; P.px(Math.round(c.x + Math.cos(b) * 14), Math.round(c.y + Math.sin(b) * 14), '#5a4a40'); }
      const bG = Math.PI * 0.75 + 0.72 * Math.PI * 1.5; P.rect(Math.round(c.x + Math.cos(bG) * 14) - 1, Math.round(c.y + Math.sin(bG) * 14) - 1, 3, 3, '#3a8a4a'); // il faut dépasser ce trait vert
      const bA = Math.PI * 0.75 + Math.min(1, bo.ok / f) * Math.PI * 1.5; line(P, c.x, c.y, Math.round(c.x + Math.cos(bA) * 13), Math.round(c.y + Math.sin(bA) * 13), '#a8343a'); P.ellipse(c.x, c.y, 2, 2, D.OR[1]);
      texteC(P, bo.ok + '/' + f, c.x, c.y + 6, '#3a2a24');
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
      g.drawImage(plateauEtabli(L), 0, 0);
      P.rect(gr.x0 - 12, gr.y0 - 8, 6 * c + 26, 6 * c + 24, '#2a160c'); // l'ombre du tiroir sur l'établi
      // le cadre de marqueterie (le tiroir), la fente de sortie à droite de la ligne de la clé
      P.rect(gr.x0 - 12, gr.y0 - 12, 6 * c + 24, 6 * c + 24, D.NOYER[1]); P.rect(gr.x0 - 9, gr.y0 - 9, 6 * c + 18, 6 * c + 18, D.NOYER[3]);
      for (let k = 0; k < 6 * c + 18; k += 6) { P.px(gr.x0 - 9 + k, gr.y0 - 11, D.OR[3]); P.px(gr.x0 - 9 + k, gr.y0 + 6 * c + 10, D.OR[3]); }
      P.rect(gr.x0, gr.y0, 6 * c, 6 * c, '#2a1a10');
      for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { P.rect(gr.x0 + x * c + 1, gr.y0 + y * c + 1, c - 2, c - 2, (x + y) % 2 ? '#4a3020' : '#56382a'); }
      // la sortie de la clé : une fente dans le cadre, et la serrure de laiton qui l'attend
      const fy = gr.y0 + 2 * c, fx = gr.x0 + 6 * c;
      P.rect(fx, fy + 2, 14, c - 4, '#120a06');
      P.rect(fx + 13, fy - 4, 16, c + 8, '#5a3a10'); P.rect(fx + 14, fy - 3, 14, c + 6, D.OR[3]); P.hline(fx + 14, fy - 3, 14, D.OR[4]); P.vline(fx + 27, fy - 3, c + 6, D.OR[1]);
      P.ellipse(fx + 21, fy + c / 2 - 2, 3, 3, '#1d1626'); P.rect(fx + 20, fy + c / 2, 3, 6, '#1d1626');
      for (const vy of [fy - 1, fy + c + 1]) { P.px(fx + 21, vy, '#5a3a10'); }
      for (let k = 0; k < 3; k++) P.px(fx + 31 + k * 3, fy + c / 2, Math.floor(t * 3) % 3 === k ? '#f0cc6a' : '#7a5a3a');
      // les blocs de bois (la clé : en laiton)
      ti.blocs.forEach((b, i) => {
        let x = gr.x0 + b.x * c + 2, y = gr.y0 + b.y * c + 2; const w = (b.s === 'h' ? b.l * c : c) - 4, h = (b.s === 'v' ? b.l * c : c) - 4;
        if (i === 0 && ti.sort) x += Math.round(ti.sort * 3 * c);
        const cle = i === 0, col = cle ? D.OR[3] : [A.PIN[3], A.PIN[4], D.NOYER[4], A.PIN[2]][i % 4];
        P.rect(x + 1, y + 2, w, h, '#1d1626'); P.rect(x, y, w, h, col); P.hline(x + 1, y, w - 2, PX.shade(col, 0.25)); P.vline(x, y + 1, h - 2, PX.shade(col, 0.15)); P.hline(x + 1, y + h - 1, w - 2, PX.shade(col, -0.3)); P.vline(x + w - 1, y + 1, h - 2, PX.shade(col, -0.2));
        for (const [qx, qy] of [[x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]]) P.px(qx, qy, '#2a1a10'); // les coins adoucis
        if (!cle) for (const [qx, qy] of b.s === 'h' ? [[x + 4, y + h / 2], [x + w - 5, y + h / 2]] : [[x + w / 2, y + 4], [x + w / 2, y + h - 5]]) { P.ellipse(Math.round(qx), Math.round(qy), 1, 1, PX.shade(col, -0.35)); P.px(Math.round(qx) - 1, Math.round(qy) - 1, PX.shade(col, 0.3)); } // les chevilles
        for (let k = 3; k < (b.s === 'h' ? w : h) - 3; k += 7) { if (b.s === 'h') P.vline(x + k, y + 3, h - 6, PX.shade(col, -0.12)); else P.hline(x + 3, y + k, w - 6, PX.shade(col, -0.12)); }
        if (cle) { P.ellipse(x + 8, y + h / 2, 5, 5, D.OR[1]); P.ellipse(x + 8, y + h / 2, 2, 2, D.OR[4]); P.rect(x + 13, y + h / 2 - 1, w - 18, 3, D.OR[1]); P.rect(x + w - 8, y + h / 2 + 2, 3, 4, D.OR[1]); }
        if (ti.indice && ti.indice.bloc === i && Math.sin(t * 10) > 0) { P.rect(x - 1, y - 1, w + 2, 1, '#5ad07a'); P.rect(x - 1, y + h, w + 2, 1, '#5ad07a'); P.rect(x - 1, y, 1, h, '#5ad07a'); P.rect(x + w, y, 1, h, '#5ad07a'); }
      });
      const B = Ti.boutons(L); bouton(P, B.remettre, T().tiroir.remettre, true, '#7a5a3a'); bouton(P, B.indice, T().tiroir.bouton, true, '#3a6aa8');
      const cp = { x: B.indice.x, y: B.indice.y - 44, w: B.indice.w, h: 13 }; P.rect(cp.x, cp.y, cp.w, cp.h, '#5a3a10'); P.rect(cp.x + 1, cp.y + 1, cp.w - 2, cp.h - 2, '#c8963a'); P.hline(cp.x + 1, cp.y + 1, cp.w - 2, '#f0cc6a');
      texteC(P, T().tiroir.coups + ' ' + ti.coups, cp.x + cp.w / 2, cp.y + 4, '#3a2208');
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
      if (ma.etape === 'cle') { const k = { x: L.w * 0.5 + 70, y: L.h * 0.3 }; if (Math.hypot(pos.x - k.x, pos.y - k.y) < 34) { ma.cle++; Musique.bip(260 + ma.cle * 40, 0.03); if (ma.cle >= 3) Ma.manche(); } return; }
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
      // la tête de bois peint, ronde et gaie : des yeux plissés de rire, de grosses joues roses, une petite moustache
      // en croc qui remonte, un grand sourire (l'automate a l'air d'un vieux magicien bienveillant)
      const VIS = ['#c88a5a', '#e0a878', '#f0c49a', '#f8dcbc'];
      P.ellipse(ax, ay - 16, 12, 12, VIS[0]); P.ellipse(ax - 1, ay - 17, 11, 11, VIS[1]); P.ellipse(ax - 2, ay - 18, 9, 9, VIS[2]); P.ellipse(ax - 4, ay - 21, 4, 3, VIS[3]);
      for (const sx of [-1, 1]) { const ex = ax + sx * 5; P.px(ex - 1, ay - 19, '#3a2a24'); P.px(ex, ay - 20, '#3a2a24'); P.px(ex + 1, ay - 19, '#3a2a24'); line(P, ex - 2, ay - 23, ex + 2, ay - 24, '#8a8a92'); } // yeux rieurs, sourcils gris
      P.ellipse(ax - 8, ay - 14, 2, 2, '#f09a8a'); P.ellipse(ax + 7, ay - 14, 2, 2, '#f09a8a'); P.px(ax - 9, ay - 15, '#ffc8b8');
      P.ellipse(ax, ay - 15, 2, 2, VIS[0]); P.px(ax - 1, ay - 16, VIS[3]); // le nez rond
      for (const sx of [-1, 1]) { line(P, ax + sx, ay - 12, ax + sx * 6, ay - 13, '#e8e4dc'); P.px(ax + sx * 7, ay - 14, '#e8e4dc'); } // la moustache blanche en croc
      P.hline(ax - 4, ay - 10, 9, '#8a3a30'); P.px(ax - 5, ay - 11, '#8a3a30'); P.px(ax + 5, ay - 11, '#8a3a30'); P.hline(ax - 3, ay - 9, 7, '#c8505a'); // le sourire
      P.vline(ax - 7, ay - 9, 4, VIS[0]); P.vline(ax + 7, ay - 9, 4, VIS[0]); // les charnières de la mâchoire, discrètes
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
      if (ma.etape === 'cle') {
        for (let j = 0; j < 3; j++) { P.ellipse(kx - 10 + j * 10, ky + 24, 3, 3, '#1d1626'); P.ellipse(kx - 10 + j * 10, ky + 24, 2, 2, j < ma.cle ? '#5ad07a' : '#5a4a40'); }
        // l'appel : la clé brille, une flèche tourne autour d'elle, une main la montre et une étiquette dit quoi faire
        const pu = Math.round(Math.abs(Math.sin(t * 4)) * 3);
        D.anneau(P, kx, ky, 15 + pu, 15 + pu, '#fff4b0'); D.anneau(P, kx, ky, 16 + pu, 16 + pu, '#e8b830');
        for (let k = 0; k < 16; k++) { const a = t * 3 + k * 0.2; P.rect(Math.round(kx + Math.cos(a) * 22) - 1, Math.round(ky + Math.sin(a) * 22) - 1, 2, 2, k > 12 ? '#ffffff' : '#fff4b0'); }
        { const a = t * 3 + 16 * 0.2, fx = kx + Math.cos(a) * 22, fy = ky + Math.sin(a) * 22, tx = -Math.sin(a), ty2 = Math.cos(a); for (let k = 0; k < 5; k++) for (const s2 of [-1, 1]) P.px(Math.round(fx - tx * k + Math.cos(a) * s2 * (5 - k) * 0.7), Math.round(fy - ty2 * k + Math.sin(a) * s2 * (5 - k) * 0.7), '#ffffff'); }
        const mx = kx + 30 + Math.round(Math.abs(Math.sin(t * 6)) * 6);
        for (let k = 0; k < 9; k++) P.vline(mx + k, ky - Math.floor((9 - k) / 2.2), Math.floor((9 - k) / 1.1) + 1, k < 5 ? '#fff4b0' : '#f6ead2'); // la flèche qui montre la clé
        P.rect(mx + 8, ky - 2, 12, 5, '#f6ead2');
        const txt = T().magicien.cle, lw = Arendelle.largeurTexte(txt) + 10, lx = Math.min(L.w - lw - 4, kx + 24), ly = ky + 30;
        P.rect(lx, ly, lw, 13, '#1d1626'); P.rect(lx + 1, ly + 1, lw - 2, 11, '#e8b830'); P.hline(lx + 1, ly + 1, lw - 2, '#f8e070');
        Arendelle.texte(P, txt, lx + 5, ly + 4, '#3a2208');
      }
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
