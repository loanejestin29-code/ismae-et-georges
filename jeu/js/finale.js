// =====================================================================
//  finale.js — LA FIN : le cadeau.
//   1. Dehors (carte-final.js), une brume épaisse ; Loane attend dans la clairière, près d'une vieille lanterne.
//   2. Le quiz de Loane (quiz()) : un classement de plats, un inventaire d'objets, des questions à choix. Il faut
//      « seuil » des points pour la fiche ; sinon, on refait les questions ratées.
//   3. La fiche de traduction (dechiffrer()) : le message des cinq symboles ; on retrouve chacun sur la fiche, et
//      ses lettres apparaissent : « Deux jours, deux mondes, une aventure à vivre ensemble… »
//   4. La fin (cinematique()) : Loane rejoint Ismae ; c'est le joueur qui remonte l'allée de la forêt enchantée,
//      Loane à côté de lui, et la brume s'ouvre devant eux… puis un éclair de magie, et c'est le parc (parc.js) :
//      le joueur remonte la grande rue jusqu'à l'arche, et c'est la découverte du château, le feu d'artifice ;
//      au plus beau moment, le texte final s'affiche (codé dans config.js → finale.fin).
//  Sauvegarde : localStorage 'jeu.finale.2' (le quiz réussi n'est pas à refaire si la page se recharge avant la
//  fin) ; elle s'efface quand on voit l'écran final, quand on recommence depuis le début et quand on rejoue
//  l'épreuve 6 : la fin rejouée repasse toujours par le quiz.
//  Tous les textes : config.js → finale.
// =====================================================================
'use strict';

const Finale = (() => {
  const $ = (id) => document.getElementById(id);
  const K = () => CONFIG.finale;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const choix = (l) => l[Math.floor(Math.random() * l.length)];
  const CLE = 'jeu.finale.2'; // (l'ancienne clé, 'jeu.finale', n'est plus lue : le quiz revient)
  let S = { quiz: false };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(CLE)) || {}); } catch (_) { /* navigation privée */ }
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (_) { /* rien */ } };
  function effacer() { S = { quiz: false }; sauver(); }
  const ORDRE = ['pansement', 'couronne', 'echarpe', 'ticket', 'chou'];

  // ------------------------------------------------------------ l'arrivée dans la brume
  let J0 = null;
  function init(J) {
    J0 = J;
    if (location.hash === '#reset') effacer();
    $('qz-ok').addEventListener('click', () => boutonQuiz());
    $('dch-ok').addEventListener('click', () => fermerDechiffre());
  }
  function entree(J) {
    const C = J.carte;
    Musique.morceau('grenier'); Musique.etouffer(false);
    if (!C.pret) preparer(J, C);
    C.brume = 1; C.front = null; C.ensemble = false; C.magie = false;
    if (!C.solides.includes(C.murBrume)) C.solides.push(C.murBrume);
    $('fin-ecran').hidden = true; document.body.classList.remove('cinema', 'balade'); Parc.arreter();
    const p = J.joueur, L = C.loane;
    Object.assign(L, { x: 440, y: 1330, dir: 'down', visible: true, chemin: null });
    J.cinematique = true; J.acteurs = [L];
    J.jouerScript([
      { attendre: 0.6 },
      { dire: K().arrivee },
      { faire: () => p.allerVers([{ x: 440, y: 1366 }], 40) },
      { jusqua: () => !p.chemin },
      { faire: () => { p.dir = 'up'; L.saut = 0.35; L.dire('coeur', 1.4); Musique.couic(); } },
      { attendre: 0.5 },
      { dire: S.quiz ? K().revoir : K().loane },
    ], () => { if (S.quiz) apresQuiz(J, true); else quiz(J); });
  }
  // une seule fois par carte : Loane, et le front de la brume
  function preparer(J, C) {
    C.pret = true;
    const tenue = Object.assign({}, CONFIG.loane, K().tenue);
    C.loane = new Entites.Perso({ id: 'loane', cfg: tenue, x: 440, y: 1330, dir: 'down', vitesse: 36, dialogue: () => (C.brume > 0.5 && !C.ensemble ? K().parler : null) });
    C.pnj.push(C.loane);
    C.dynamiques.push({ sortY: -1, update(dt) { if (C.front !== null && C.front !== undefined) C.front -= dt * C.vFront; }, draw() {} });
  }

  // ------------------------------------------------------------ la brume (dessinée par-dessus l'éclairage)
  let brumeTuile = null;
  function tuileBrume() {
    if (brumeTuile) return brumeTuile;
    const c = PX.canvas(256, 128), g = c.getContext('2d'), r = PX.rng(77);
    for (let k = 0; k < 46; k++) {
      const x = r() * 256, y = r() * 128, rr = 18 + r() * 34;
      for (const dx of [-256, 0, 256]) for (const dy of [-128, 0, 128]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rr); gr.addColorStop(0, 'rgba(206,210,236,0.5)'); gr.addColorStop(1, 'rgba(206,210,236,0)'); g.fillStyle = gr; g.fillRect(x + dx - rr, y + dy - rr, rr * 2, rr * 2); }
    }
    return (brumeTuile = c);
  }
  // la densité de la brume à la hauteur y du monde : légère dans la clairière, épaisse au-delà ; pendant la
  // cinématique, elle se lève devant Ismae et Loane (C.front avance vers le nord) puis disparaît (C.brume → 0)
  function densite(C, y) {
    let d = y > 1240 ? 0.42 : 0.42 + clamp((1240 - y) / 60) * 0.58;
    if (C.front !== null && C.front !== undefined) d *= 1 - clamp((y - (C.front - 220)) / 220);
    return d * C.brume;
  }
  function apresLumiere(g, J, sprLum) {
    const C = J.carte, V = J.V, cx = Math.round(J.cam.x), cy = Math.round(J.cam.y);
    if (!(C.brume > 0.01)) return;
    const T = tuileBrume(), t = J.t || 0;
    for (let y = cy - (cy % 4); y < cy + V.h + 4; y += 4) {
      const d = densite(C, y); if (d < 0.02) continue;
      if (d > 0.62) { g.globalAlpha = Math.min(1, (d - 0.62) * 2.6); g.fillStyle = '#b8bcdc'; g.fillRect(cx, y, V.w, 4); }
      for (const [vit, dec, al] of [[6, 0, 1], [-4, 60, 0.7]]) {
        g.globalAlpha = Math.min(1, d * al * 1.25);
        const ox = ((t * vit + dec) % 256 + 256) % 256, ty = ((y + dec + Math.round(t * 2)) % 128 + 128) % 128, h1 = Math.min(4, 128 - ty);
        for (let x = cx - ox - 256; x < cx + V.w; x += 256) { g.drawImage(T, 0, ty, 256, h1, x, y, 256, h1); if (h1 < 4) g.drawImage(T, 0, 0, 256, 4 - h1, x, y + h1, 256, 4 - h1); }
      }
    }
    g.globalAlpha = 1;
  }

  // ------------------------------------------------------------ le quiz
  const Z = { J: null, file: [], i: 0, scores: {}, etat: 'question', sel: null, rep: null };
  const Qs = () => K().quiz.questions;
  const maxDe = (q) => (q.type === 'classement' ? q.items.length * 3 : q.type === 'inventaire' ? q.bons.length * 2 : 3);
  const total = () => Qs().reduce((a, q) => a + maxDe(q), 0);
  const seuil = () => Math.ceil(total() * K().quiz.seuil);
  const marque = () => Object.values(Z.scores).reduce((a, b) => a + b, 0);
  function quiz(J, file) {
    Z.J = J; Z.file = file || Qs().map((_, k) => k); Z.i = 0;
    if (!file) Z.scores = {};
    J.overlay = true; if (J.relacher) J.relacher();
    $('quiz').hidden = false;
    portraitLoane($('qz-portrait'));
    afficher();
  }
  function portraitLoane(cv) {
    const im = Entites.portrait('loane'); if (!im) return;
    cv.width = im.width; cv.height = Math.min(im.height, 20); const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0);
  }
  function afficher() {
    const k = Z.file[Z.i], q = Qs()[k];
    Z.etat = 'question'; Z.rep = null;
    $('qz-num').textContent = `Question ${Z.i + 1} / ${Z.file.length}`;
    $('qz-titre').textContent = q.titre; $('qz-question').textContent = q.q;
    $('qz-aide').textContent = q.aide || ''; $('qz-aide').hidden = !q.aide;
    $('qz-reaction').hidden = true; $('qz-reaction').className = 'qz-reaction';
    const zone = $('qz-zone'); zone.textContent = ''; zone.className = 'qz-zone qz-' + q.type;
    const ok = $('qz-ok'); ok.hidden = q.type === 'qcm'; ok.disabled = false; ok.textContent = K().quiz.boutons.valider;
    if (q.type === 'classement') {
      Z.sel = null; Z.ordre = q.depart.slice();
      const rendre = () => {
        zone.textContent = '';
        Z.ordre.forEach((id, pos) => {
          const it = q.items.find((o) => o.id === id), b = document.createElement('button');
          b.type = 'button'; b.className = 'qz-carte' + (Z.sel === pos ? ' choisi' : ''); b.dataset.pos = pos;
          const rang = document.createElement('span'); rang.className = 'qz-rang'; rang.textContent = pos === 0 ? '1er' : `${pos + 1}e`;
          b.append(rang, icone(id), Object.assign(document.createElement('span'), { className: 'qz-nom', textContent: it.nom }));
          b.addEventListener('click', () => {
            if (Z.etat !== 'question') return;
            if (Z.sel === null) Z.sel = pos;
            else if (Z.sel === pos) Z.sel = null;
            else { const a = Z.ordre[Z.sel]; Z.ordre[Z.sel] = Z.ordre[pos]; Z.ordre[pos] = a; Z.sel = null; Musique.bip(620, 0.02); }
            rendre();
          });
          zone.append(b);
        });
      };
      Z.rendre = rendre; rendre();
    } else if (q.type === 'inventaire') {
      Z.choix = new Set();
      q.objets.forEach((o) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'qz-objet'; b.dataset.id = o.id;
        b.append(icone(o.id), Object.assign(document.createElement('span'), { className: 'qz-nom', textContent: o.nom }));
        b.addEventListener('click', () => {
          if (Z.etat !== 'question') return;
          if (Z.choix.has(o.id)) Z.choix.delete(o.id); else if (Z.choix.size < q.bons.length) Z.choix.add(o.id); else return;
          b.classList.toggle('choisi', Z.choix.has(o.id)); Musique.bip(Z.choix.has(o.id) ? 700 : 500, 0.02);
          ok.disabled = Z.choix.size !== q.bons.length;
        });
        zone.append(b);
      });
      ok.disabled = true;
    } else {
      q.choix.forEach((txt, n) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'qz-choix';
        b.append(Object.assign(document.createElement('span'), { className: 'qz-lettre', textContent: 'ABCD'[n] }), Object.assign(document.createElement('span'), { textContent: txt }));
        b.addEventListener('click', () => { if (Z.etat === 'question') { Z.rep = n; valider(); } });
        zone.append(b);
      });
    }
  }
  function valider() {
    const k = Z.file[Z.i], q = Qs()[k], zone = $('qz-zone');
    let pts = 0;
    if (q.type === 'classement') {
      Z.ordre.forEach((id, pos) => { const vrai = q.ordre.indexOf(id), d = Math.abs(vrai - pos), p = d === 0 ? 3 : d === 1 ? 1 : 0; pts += p; zone.children[pos].classList.add(d === 0 ? 'juste' : d === 1 ? 'presque' : 'faux'); });
    } else if (q.type === 'inventaire') {
      for (const b of zone.children) { const id = b.dataset.id; if (!Z.choix.has(id)) continue; const bon = q.bons.includes(id); if (bon) pts += 2; b.classList.add(bon ? 'juste' : 'faux'); }
    } else {
      pts = Z.rep === q.bon ? 3 : 0; zone.children[Z.rep].classList.add(pts ? 'juste' : 'faux');
    }
    Z.scores[k] = pts; Z.etat = 'reponse';
    const parfait = pts === maxDe(q), R = $('qz-reaction');
    R.hidden = false; R.className = 'qz-reaction ' + (parfait ? 'bon' : pts > 0 ? 'moyen' : 'rate');
    R.textContent = (parfait ? choix(K().quiz.bon) : choix(K().quiz.rate)) + (q.type !== 'qcm' ? `  (${pts} / ${maxDe(q)})` : '');
    if (parfait) Musique.trouve(); else Musique.oh();
    $('qz-aide').hidden = true;
    const ok = $('qz-ok'); ok.hidden = false; ok.disabled = false; ok.textContent = Z.i + 1 < Z.file.length ? K().quiz.boutons.suivant : K().quiz.boutons.fin;
  }
  function boutonQuiz() {
    if (Z.etat === 'question') { valider(); return; }
    if (Z.etat === 'reponse') { if (Z.i + 1 < Z.file.length) { Z.i++; afficher(); } else bilan(); return; }
    if (Z.etat === 'bilan') {
      const n = marque();
      if (n >= seuil()) { fermerQuiz(); S.quiz = true; sauver(); Z.J.jouerScript([{ dire: K().reussi }], () => dechiffrer(Z.J)); }
      else { const rates = Qs().map((q, k) => k).filter((k) => Z.scores[k] < maxDe(Qs()[k])); rates.forEach((k) => { Z.scores[k] = 0; }); fermerQuiz(); Z.J.jouerScript([{ dire: K().rate }], () => quiz(Z.J, rates)); }
    }
  }
  function bilan() {
    Z.etat = 'bilan';
    const n = marque(), ok = n >= seuil();
    $('qz-num').textContent = ''; $('qz-titre').textContent = ok ? 'BRAVO !' : 'PRESQUE…';
    $('qz-question').textContent = K().quiz.score.replace('{n}', n).replace('{t}', total());
    $('qz-aide').hidden = false; $('qz-aide').textContent = K().quiz.seuilTexte.replace('{s}', seuil());
    $('qz-reaction').hidden = true;
    const zone = $('qz-zone'); zone.textContent = ''; zone.className = 'qz-zone qz-bilan';
    const barre = document.createElement('div'); barre.className = 'qz-jauge'; barre.style.setProperty('--f', (n / total()).toFixed(3)); barre.style.setProperty('--s', (seuil() / total()).toFixed(3)); zone.append(barre);
    $('qz-ok').textContent = ok ? K().quiz.boutons.fiche : K().quiz.boutons.reessayer;
    if (ok) Musique.fanfare(); else Musique.oh();
  }
  function fermerQuiz() { $('quiz').hidden = true; Z.J.overlay = false; }

  // les petites icônes du quiz (24 × 24, au pixel près)
  const ICONES = {};
  function icone(id) {
    const cv = document.createElement('canvas'); cv.className = 'qz-icone';
    const im = ICONES[id] || (ICONES[id] = dessinIcone(id));
    cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0);
    return cv;
  }
  const coeurIcone = (P, x, y) => { for (const [r, s] of [['.X.X.', 0], ['XXXXX', 1], ['.XXX.', 2], ['..X..', 3]]) [...r].forEach((ch, i) => { if (ch === 'X') P.px(x + i, y + s, '#e8608a'); }); };
  function dessinIcone(id) {
    if (id === 'georges') { const s = Entites.SPR.georges.sit[0], c = PX.canvas(26, 26); c.getContext('2d').drawImage(s, Math.round(13 - s.width / 2), 25 - s.height); return c; }
    const c = PX.canvas(24, 24), P = PX.painter(c), line = Objets.line;
    const f = {
      sushi() { P.ellipse(12, 15, 9, 5, '#2a2a2e'); P.ellipse(12, 13, 9, 5, '#3a3a40'); P.ellipse(12, 12, 7, 4, '#f6f4ee'); P.ellipse(12, 11, 5, 3, '#f08a5a'); P.hline(9, 10, 6, '#ffc0a0'); P.px(10, 12, '#c84a3a'); P.ellipse(4, 20, 2, 1, '#2a8a4a'); line(P, 16, 4, 22, 9, '#c89a6a'); line(P, 18, 3, 23, 7, '#c89a6a'); },
      lasagnes() { P.ellipse(12, 18, 11, 4, '#f4f2ee'); P.ellipse(12, 17, 10, 3, '#dcdad4'); for (let k = 0; k < 4; k++) { P.rect(5, 15 - k * 3, 14, 2, '#f0d08a'); P.rect(5, 14 - k * 3, 14, 1, k % 2 ? '#c8402a' : '#f4ecc8'); } P.rect(5, 4, 14, 2, '#e8a040'); P.px(8, 4, '#c87a2a'); P.px(14, 5, '#c87a2a'); P.vline(19, 5, 11, '#c89a50'); },
      fajitas() { P.ellipse(12, 14, 10, 7, '#e8c890'); P.ellipse(11, 13, 9, 6, '#f4dcaa'); for (const [x, y, col] of [[8, 12, '#c8343a'], [12, 11, '#3a8a3a'], [15, 13, '#f0c040'], [10, 15, '#c8343a'], [14, 16, '#3a8a3a'], [7, 15, '#8a5a3a']]) { P.rect(x, y, 3, 1, col); } P.hline(4, 13, 3, '#d8b070'); P.hline(17, 15, 3, '#d8b070'); },
      sandwich() { P.trap(3, 18, 2, 20, 6, 4, '#e8b060'); P.hline(3, 6, 18, '#f4cc80'); P.rect(2, 10, 20, 2, '#5aa04a'); P.px(5, 12, '#3a8a3a'); P.px(16, 12, '#3a8a3a'); P.rect(2, 12, 20, 2, '#e86a5a'); P.rect(3, 14, 18, 2, '#f4d070'); P.trap(2, 20, 3, 18, 16, 4, '#d89a48'); P.hline(3, 19, 18, '#b8783a'); for (const x of [7, 12, 17]) P.px(x, 7, '#fff4d8'); coeurIcone(P, 9, 1); },
      frites() { for (let k = 0; k < 7; k++) { const x = 6 + k * 2; P.rect(x, 3 + (k % 3), 2, 10, k % 2 ? '#f8d850' : '#f0c040'); P.px(x, 3 + (k % 3), '#fff0a0'); } P.trap(5, 14, 7, 10, 11, 11, '#c8343a'); P.hline(5, 11, 14, '#e85a50'); P.rect(10, 15, 4, 3, '#f8d850'); },
      mac() { P.rect(4, 4, 16, 11, '#a8acb8'); P.rect(5, 5, 14, 9, '#2a3a5a'); P.rect(6, 6, 7, 4, '#5a8ad0'); P.hline(6, 11, 10, '#3a4a6a'); P.trap(2, 20, 1, 22, 15, 4, '#c8ccd6'); P.hline(1, 18, 22, '#8a8e9a'); P.rect(10, 16, 4, 1, '#8a8e9a'); },
      guitare() { P.ellipse(10, 16, 6, 6, '#c8843a'); P.ellipse(13, 10, 4, 4, '#c8843a'); P.ellipse(10, 16, 2, 2, '#3a2a1a'); line(P, 13, 10, 21, 2, '#5a3a20', 2); P.rect(19, 1, 4, 3, '#3a2a1a'); line(P, 10, 16, 20, 3, '#e8e4dc'); },
      lapin() { P.ellipse(12, 16, 6, 6, '#f2e6d4'); P.ellipse(12, 10, 5, 4, '#f2e6d4'); P.ellipse(8, 11, 2, 6, '#e8d8c0'); P.ellipse(16, 11, 2, 6, '#e8d8c0'); P.ellipse(8, 13, 1, 4, '#f0c0c8'); P.ellipse(16, 13, 1, 4, '#f0c0c8'); P.px(10, 10, '#3a2a2a'); P.px(14, 10, '#3a2a2a'); P.px(12, 12, '#e8909a'); P.ellipse(9, 21, 2, 1, '#e8d8c0'); P.ellipse(15, 21, 2, 1, '#e8d8c0'); },
      appareil() { P.rect(3, 8, 18, 12, '#2a2a32'); P.rect(4, 9, 16, 2, '#4a4a56'); P.rect(6, 5, 6, 3, '#2a2a32'); P.ellipse(12, 14, 4, 4, '#5a5a66'); P.ellipse(12, 14, 3, 3, '#1a2a4a'); P.px(11, 13, '#9ac8ff'); P.rect(17, 9, 2, 2, '#f0c050'); },
      pates() { P.ellipse(12, 16, 10, 5, '#f4f2ee'); P.ellipse(12, 15, 9, 4, '#e8e4dc'); for (let k = 0; k < 9; k++) { const x = 5 + (k * 7) % 14, y = 12 + (k * 3) % 5; P.rect(x, y, 4, 2, '#f0c860'); P.px(x, y, '#f8e090'); } P.ellipse(12, 12, 3, 2, '#c8402a'); P.px(11, 11, '#e86a4a'); },
      skate() { P.rect(3, 10, 18, 4, '#3a6aa8'); P.ellipse(3, 12, 2, 2, '#3a6aa8'); P.ellipse(20, 12, 2, 2, '#3a6aa8'); P.hline(3, 10, 18, '#6a9ad8'); for (const x of [6, 17]) { P.ellipse(x, 16, 2, 2, '#f0c050'); P.px(x, 16, '#8a6a20'); } },
      plante() { P.trap(7, 10, 8, 8, 15, 8, '#c8643a'); P.hline(6, 15, 12, '#e8844a'); for (const [x, y, a] of [[12, 14, -2.2], [12, 14, -1.6], [12, 14, -1], [12, 14, -0.6], [12, 14, -2.6]]) { const x2 = Math.round(x + Math.cos(a) * 9), y2 = Math.round(y + Math.sin(a) * 9); line(P, x, y, x2, y2, '#2a7a3a', 2); P.ellipse(x2, y2, 2, 1, '#4aa05a'); } },
      boucles() { for (const x of [8, 16]) { P.ellipse(x, 6, 1, 1, '#f0c050'); line(P, x, 7, x, 10, '#f0c050'); P.ellipse(x, 14, 3, 4, '#f0c050'); P.ellipse(x, 14, 2, 3, 'rgba(0,0,0,0)'); P.ellipse(x, 18, 2, 2, '#f4f0ec'); P.px(x - 1, 17, '#ffffff'); } },
      manette() { P.ellipse(7, 13, 5, 5, '#3a3a46'); P.ellipse(17, 13, 5, 5, '#3a3a46'); P.rect(7, 9, 10, 8, '#3a3a46'); P.rect(5, 12, 5, 1, '#8a8e9a'); P.rect(7, 10, 1, 5, '#8a8e9a'); for (const [x, y, col] of [[17, 10, '#5ad07a'], [19, 12, '#e84a4a'], [15, 12, '#4a8ae8'], [17, 14, '#f0c050']]) P.px(x, y, col); },
    }[id];
    if (f) f();
    return PX.outline(c, '#1d1626');
  }

  // ------------------------------------------------------------ la fiche de traduction : le déchiffrage
  // trois symboles « leurres » de plus sur la fiche (même style que ceux de decor-grenier.js)
  const LEURRES = [
    ['.XXXXXXX.', 'X.......X', 'X..XXX..X', 'X.X...X.X', 'X.X...X.X', 'X..XXX..X', 'X.......X', '.X.....X.', '..X...X..', '...X.X...', '....o....'],
    ['X.......X', '.X.....X.', '..X...X..', '...X.X...', '....X....', '...X.X...', '..X...X..', '.X..o..X.', 'X.......X', '.XXXXXXX.', '.........'],
    ['....X....', '....X....', 'XXXXXXXXX', '....X....', '...X.X...', '..X...X..', '.X.....X.', 'X..XXX..X', '...X.X...', '..X...X..', '.o.....o.'],
  ];
  const D = { J: null, i: 0, tape: null };
  function symboleCanvas(k, col, cls) {
    const im = typeof k === 'number' ? PX.fromRows(LEURRES[k], { X: col, o: '#c89a50' }) : Grenier.symbole(k, col, '#c89a50');
    const cv = document.createElement('canvas'); cv.className = cls; cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0);
    return cv;
  }
  function dechiffrer(J) {
    D.J = J; D.i = 0;
    J.overlay = true; if (J.relacher) J.relacher();
    const T = K().dechiffre, msg = $('dch-message'), fiche = $('dch-fiche');
    $('dch-titre').textContent = T.titre; $('dch-aide').textContent = T.aide; $('dch-aide').className = 'qz-aide';
    $('dch-phrase').hidden = true; $('dch-ok').hidden = true; $('dch-ok').textContent = T.bouton;
    msg.textContent = ''; fiche.textContent = '';
    ORDRE.forEach((k) => { const cell = document.createElement('div'); cell.className = 'dch-case'; cell.dataset.k = k; cell.append(symboleCanvas(k, '#3a2060', 'dch-symbole'), Object.assign(document.createElement('span'), { className: 'dch-mot', textContent: '· · ·' })); msg.append(cell); });
    const entrees = ORDRE.map((k) => ({ k, mot: T.mots[k] })).concat(T.leurres.map((mot, n) => ({ k: n, mot })));
    for (let n = entrees.length - 1; n > 0; n--) { const m = Math.floor(Math.random() * (n + 1)); [entrees[n], entrees[m]] = [entrees[m], entrees[n]]; }
    entrees.forEach((e) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'dch-entree'; b.dataset.k = e.k;
      b.append(symboleCanvas(e.k, '#2a1a10', 'dch-symbole'), Object.assign(document.createElement('span'), { className: 'dch-egal', textContent: '=' }), Object.assign(document.createElement('span'), { className: 'dch-def', textContent: e.mot }));
      b.addEventListener('click', () => toucherFiche(b, e)); b.addEventListener('animationend', () => b.classList.remove('secoue'));
      fiche.append(b);
    });
    $('dechiffre').hidden = false;
    majCourant();
  }
  function majCourant() { [...$('dch-message').children].forEach((c, n) => c.classList.toggle('actif', n === D.i)); }
  function toucherFiche(b, e) {
    if (D.tape || D.i >= ORDRE.length || b.classList.contains('fait')) return;
    const k = ORDRE[D.i];
    if (e.k !== k) { b.classList.remove('secoue'); void b.offsetWidth; b.classList.add('secoue'); Musique.bip(180, 0.03); $('dch-aide').textContent = choix(K().dechiffre.faux); return; }
    b.classList.add('fait'); Musique.magie();
    const cell = $('dch-message').children[D.i], span = cell.querySelector('.dch-mot'), mot = e.mot;
    cell.classList.remove('actif'); cell.classList.add('fait'); span.textContent = '';
    let n = 0;
    D.tape = setInterval(() => {
      n++; span.textContent = mot.slice(0, n); if (n % 2) Musique.bip(900 + n * 20, 0.015);
      if (n >= mot.length) { clearInterval(D.tape); D.tape = null; D.i++; $('dch-aide').textContent = K().dechiffre.aide; if (D.i >= ORDRE.length) fini(); else majCourant(); }
    }, 70);
  }
  function fini() {
    Musique.victoireCourte();
    $('dch-aide').textContent = '';
    const ph = $('dch-phrase'); ph.textContent = `« ${K().dechiffre.phrase} »`; ph.hidden = false; ph.classList.remove('arrive'); void ph.offsetWidth; ph.classList.add('arrive');
    setTimeout(() => { $('dch-ok').hidden = false; $('dch-ok').focus(); }, 1200);
  }
  function fermerDechiffre() {
    if (D.i < ORDRE.length) return;
    $('dechiffre').hidden = true; D.J.overlay = false;
    apresQuiz(D.J, false);
  }
  function apresQuiz(J, deja) {
    J.jouerScript([{ dire: deja ? K().apres.slice(2) : K().apres }], () => cinematique(J));
  }

  // ------------------------------------------------------------ la cinématique, jusqu'au château
  // la cinématique : Loane rejoint Ismae, ils partent ensemble vers le nord ; la brume s'ouvre juste devant eux
  // dans la forêt aux lanternes… puis un éclair de magie, et c'est le parc (parc.js)
  function cinematique(J) {
    const C = J.carte, p = J.joueur, L = C.loane;
    J.cinematique = true; J.acteurs = [L]; C.ensemble = true; document.body.classList.add('cinema');
    C.solides = C.solides.filter((s) => s !== C.murBrume);
    C.front = p.y - 30; C.vFront = 0;
    Musique.morceau('arendelle');
    const yStop = Math.max(1060, p.y - 180);
    J.jouerScript([
      { faire: () => { L.allerVers([{ x: p.x + 20, y: p.y - 2 }], 40, (l) => { l.dir = 'left'; }); p.dir = 'right'; } },
      { jusqua: () => !L.chemin },
      { faire: () => { L.dire('coeur', 1.4); } },
      { attendre: 0.6 },
    ], () => {
      // à toi de jouer : Ismae remonte l'allée, Loane à côté de lui ; la brume s'ouvre devant eux, et au bout de
      // quelques pas, la magie
      J.cinematique = false; document.body.classList.remove('cinema'); p.dir = 'up';
      const suivre = (dt, J2) => {
        if (J2.carte !== C || C.magie) return;
        const tx = p.x + 18, ty = p.y + 1;
        if (Math.hypot(L.x - tx, L.y - ty) > 2) L.allerVers([{ x: tx, y: ty }], Math.max(46, Math.hypot(L.x - tx, L.y - ty) * 3), (l) => { l.dir = p.dir; });
        C.front = Math.min(C.front, p.y - 40);
        if (p.y < yStop + 30) { C.magie = true; J2.systemes.splice(J2.systemes.indexOf(suivre), 1); J2.cinematique = true; document.body.classList.add('cinema'); magie(J2); }
      };
      J.systemes.push(suivre);
    });
  }
  // l'éclair de magie : l'écran se remplit d'étincelles et de blanc, puis le parc apparaît
  function magie(J) {
    Musique.magie();
    let t = 0;
    const etincelles = Array.from({ length: 70 }, () => ({ x: Math.random(), y: 0.4 + Math.random() * 0.7, v: 0.12 + Math.random() * 0.3, ph: Math.random() * 6 }));
    J.vue = {
      update(dt) {
        t += dt;
        if (t > 1.8) { J.vue = null; Parc.lancer(J, { fin: ecranFinal }); }
      },
      draw(g, V) {
        g.fillStyle = `rgba(255,250,240,${clamp((t - 0.3) / 1.1).toFixed(3)})`; g.fillRect(0, 0, V.w, V.h);
        for (const e of etincelles) { const x = Math.round(e.x * V.w + Math.sin(t * 3 + e.ph) * 4), y = Math.round((e.y - t * e.v) * V.h); g.fillStyle = Math.sin(t * 12 + e.ph) > 0 ? '#fff4b0' : '#ffd0e8'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
      },
      pointeur() {}, action() {},
    };
  }

  // ------------------------------------------------------------ l'écran final
  function decode(s) { try { return JSON.parse(decodeURIComponent(escape(atob(s.split('').reverse().join(''))))); } catch (_) { return []; } }
  function ecranFinal() {
    const L = decode(K().fin), el = $('fin-ecran');
    effacer(); // une prochaine fois, la fin repassera par le quiz
    const ids = ['fin-l1', 'fin-l2', 'fin-l3', 'fin-l4'];
    ids.forEach((id, k) => { const e = $(id); e.textContent = L[k] || ''; e.hidden = !L[k]; e.classList.remove('montre'); });
    el.hidden = false;
    Musique.fanfare();
    [0, 1600, 3600, 5600].forEach((d, k) => { if (L[k]) setTimeout(() => $(ids[k]).classList.add('montre'), d); });
  }

  return { init, entree, apresLumiere, effacer, dev: { quiz: () => quiz(J0), dechiffrer: () => dechiffrer(J0), cinematique: () => cinematique(J0), etat: () => ({ Z, D, S }), ecranFinal, decode } };
})();
