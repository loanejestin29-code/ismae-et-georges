// =====================================================================
//  finale.js — LA FIN : le cadeau.
//   1. Dehors (carte-final.js), une brume épaisse ; Loane attend dans la clairière, près d'une vieille lanterne.
//   2. Le quiz de Loane (quiz()) : un classement de plats, un inventaire d'objets, des questions à choix. Il faut
//      « seuil » des points pour la fiche ; sinon, on refait les questions ratées.
//   3. La fiche de traduction (dechiffrer()) : le message des cinq symboles ; on retrouve chacun sur la fiche, et
//      ses lettres apparaissent : « Deux jours, deux mondes, une aventure à vivre ensemble… »
//   4. La cinématique (cinematique()) : la caméra recule, la brume se lève devant Ismae et Loane qui remontent
//      l'allée main dans la main (la forêt enchantée, la grande rue, les amis de l'aventure qui les acclament)
//      jusqu'à la place du château. Ils s'arrêtent, de dos ; le feu d'artifice commence ; au plus beau moment,
//      le texte final s'affiche (codé dans config.js → finale.fin).
//  Sauvegarde : localStorage 'jeu.finale' (le quiz réussi n'est pas à refaire).
//  Tous les textes : config.js → finale.
// =====================================================================
'use strict';

const Finale = (() => {
  const $ = (id) => document.getElementById(id);
  const K = () => CONFIG.finale;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const choix = (l) => l[Math.floor(Math.random() * l.length)];
  const CLE = 'jeu.finale';
  let S = { quiz: false };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(CLE)) || {}); } catch (_) { /* navigation privée */ }
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (_) { /* rien */ } };
  const ORDRE = ['pansement', 'couronne', 'echarpe', 'ticket', 'chou'];

  // ------------------------------------------------------------ l'arrivée dans la brume
  let J0 = null;
  function init(J) {
    J0 = J;
    $('qz-ok').addEventListener('click', () => boutonQuiz());
    $('dch-ok').addEventListener('click', () => fermerDechiffre());
  }
  function entree(J) {
    const C = J.carte;
    Musique.morceau('grenier'); Musique.etouffer(false);
    if (!C.pret) preparer(J, C);
    C.brume = 1; C.front = null; C.feu.actif = false; C.feu.parts = []; C.feu.fusees = [];
    if (!C.solides.includes(C.murBrume)) C.solides.push(C.murBrume);
    $('fin-ecran').hidden = true; document.body.classList.remove('cinema');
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
  // une seule fois par carte : Loane, la brume, le feu d'artifice, les amis de l'aventure
  function preparer(J, C) {
    C.pret = true;
    const tenue = Object.assign({}, CONFIG.loane, K().tenue);
    C.loane = new Entites.Perso({ id: 'loane', cfg: tenue, x: 440, y: 1330, dir: 'down', vitesse: 36, dialogue: () => (C.brume > 0.5 ? K().parler : null) });
    C.pnj.push(C.loane);
    C.feu = { actif: false, t: 0, fusees: [], parts: [], flashs: [], prochain: 0, rythme: 1.2 };
    C.dynamiques.push({ sortY: -1, update(dt) { majFeu(C, dt); if (C.front !== null && C.front !== undefined) C.front -= dt * C.vFront; }, draw() {} });
    // les amis de l'aventure, le long de la grande rue (ils acclament Ismae et Loane au passage)
    const P5 = CONFIG.caramel.persos, AP = CONFIG.arendelle.persos;
    const ami = (id, o) => { const e = new Entites.Perso(Object.assign({ id, dir: o.x < 440 ? 'right' : 'left', fixe: true }, o)); e.ami = true; C.pnj.push(e); return e; };
    C.amis = [
      ami('olaf', { spr: Neige.olaf(), x: 336, y: 612 }),
      ami('anna', { cfg: Object.assign({}, AP.anna, { modele: Neige.MODELES.anna }), x: 540, y: 600 }),
      ami('elsa', { cfg: Object.assign({}, AP.elsa, { modele: Neige.MODELES.elsa }), x: 556, y: 622 }),
      ami('robin', { cfg: CONFIG.animaux.robin, x: 336, y: 728 }),
      ami('linguini', { cfg: P5.linguini, x: 544, y: 740 }),
      ami('geppetto', { cfg: CONFIG.chasse.geppettoCfg, x: 336, y: 852 }),
    ];
    const lin = C.amis[4];
    C.remy = new Resto.Remy({ x: lin.x, y: lin.y + 0.5, h: 26, dir: 'left' }); C.pnj.push(C.remy); // Rémy, sur la tête de Linguini
    // Pinocchio et Jiminy, à côté de Geppetto
    C.petits = { x: 320, y: 864, saut: 0, get sortY() { return this.y; }, update(dt) { if (this.saut > 0) this.saut = Math.max(0, this.saut - dt); },
      draw(g) { const b = this.saut > 0 ? Math.round(Math.sin(this.saut / 0.4 * Math.PI) * 4) : 0, im = Atelier.pinocchio({}), ji = Atelier.jiminy(); Entites.ombre(g, this.x, this.y, 5); g.drawImage(im, Math.round(this.x - 8), Math.round(this.y - im.height + 1 - b)); g.drawImage(ji, Math.round(this.x + 6), Math.round(this.y - ji.height - 4 - b)); } };
    C.pnj.push(C.petits);
    // la foule des habitants de Montaigu sur la place, de dos, qui regarde le château
    C.foule = [];
    [['mamie', 300, 520], ['facteur', 262, 506], ['vendeuse', 590, 516], ['petitGarcon', 620, 530], ['monsieur', 330, 540], ['dameChien', 560, 540]].forEach(([id, x, y]) => {
      const e = new Entites.Perso({ id: 'foule-' + id, cfg: P5[id], x, y, dir: 'up', fixe: true }); C.pnj.push(e); C.foule.push(e);
    });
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
    // le feu d'artifice (sous la brume : on ne le voit que quand elle est levée)
    dessinFeu(g, C, sprLum);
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
  function cinematique(J) {
    const C = J.carte, p = J.joueur, L = C.loane, G = J.georges;
    J.cinematique = true; J.acteurs = [L]; document.body.classList.add('cinema');
    C.solides = C.solides.filter((s) => s !== C.murBrume);
    C.front = 1420; C.vFront = 46;
    J.zoomer(1.6, 2);
    const yStop = 408;
    // la caméra suit le couple, un peu devant eux
    J.regard = { get x() { return 440; }, get y() { return Math.max(300, p.y - 30); } };
    Musique.morceau('arendelle');
    const vus = new Set();
    J.jouerScript([
      { faire: () => { L.allerVers([{ x: 452, y: p.y - 2 }], 40, (l) => { l.dir = 'left'; }); p.dir = 'right'; } },
      { jusqua: () => !L.chemin },
      { faire: () => { L.dire('coeur', 1.4); } },
      { attendre: 1 },
      { faire: () => { p.allerVers([{ x: 432, y: p.y }, { x: 432, y: yStop }], 34); L.allerVers([{ x: 452, y: L.y }, { x: 452, y: yStop }], 34); } },
      { jusqua: () => {
        // les amis acclament le couple au passage
        for (const a of (C.amis || []).concat(C.petits ? [C.petits] : [], C.remy ? [C.remy] : [])) {
          if (vus.has(a) || Math.abs(a.y - p.y) > 28) continue;
          vus.add(a); a.saut = 0.4; if (a.dire) a.dire('coeur', 1.6); Musique.foule(0.5);
          for (let k = 0; k < 4; k++) J.particule('coeur', a.x + (k - 1.5) * 5, a.y - 30, { vy: -14 - k * 3, max: 1.4 });
        }
        if (p.y < 900 && L.dir !== 'up') { L.dir = 'up'; }
        return !p.chemin && !L.chemin;
      } },
      { faire: () => { p.dir = 'up'; L.dir = 'up'; if (G) { G.etat = 'assis'; G.dir = 'up'; } J.regard = { x: 440, y: 250 }; C.vFront = 400; } },
      { attendre: 2.2 },
      { faire: () => { C.brume = 0; C.feu.actif = true; C.feu.t = 0; C.feu.prochain = 0.2; } },
      { attendre: 12 },
      { faire: () => { C.feu.final = true; } },
      { attendre: 2.4 },
      { faire: () => ecranFinal() },
    ]);
  }

  // ------------------------------------------------------------ le feu d'artifice
  const TEINTES = [['#ff6a8a', '#ffd0dc'], ['#6ab0ff', '#d8ecff'], ['#ffd24a', '#fff4c0'], ['#7aff9a', '#e0ffe8'], ['#c08aff', '#f0e4ff'], ['#ffffff', '#fff8e0'], ['#ff9a4a', '#ffe0c0']];
  function fusee(C, x, cible, type) { C.feu.fusees.push({ x, y: 300, vx: (Math.random() - 0.5) * 10, cible, type, teinte: choix(TEINTES), trace: [] }); Musique.fusee(); }
  function eclate(C, f) {
    const F = C.feu, n = f.type === 'coeur' ? 90 : f.type === 'saule' ? 90 : f.type === 'anneau' ? 64 : 110;
    for (let k = 0; k < n; k++) {
      let vx, vy; const a = k / n * Math.PI * 2;
      if (f.type === 'coeur') { const t = a; vx = 16 * Math.sin(t) ** 3; vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); vx *= 3.4; vy *= 3.4; }
      else if (f.type === 'anneau') { vx = Math.cos(a) * 62; vy = Math.sin(a) * 62; }
      else { const v = 22 + Math.random() * 58; vx = Math.cos(a + Math.random() * 0.2) * v; vy = Math.sin(a + Math.random() * 0.2) * v; }
      F.parts.push({ x: f.x, y: f.y, vx, vy, t: 0, max: f.type === 'saule' ? 2.6 : 1.5 + Math.random() * 0.5, col: k % 3 ? f.teinte[0] : f.teinte[1], saule: f.type === 'saule', grav: f.type === 'saule' ? 22 : f.type === 'coeur' ? 4 : 14 });
    }
    F.flashs.push({ x: f.x, y: f.y, t: 0, col: f.teinte[0] });
    Musique.boum(f.type === 'coeur' ? 1.2 : 0.8);
  }
  function majFeu(C, dt) {
    const F = C.feu; if (!F) return;
    for (const f of F.fusees) { f.trace.push([f.x, f.y]); if (f.trace.length > 8) f.trace.shift(); f.y -= 150 * dt; f.x += f.vx * dt; if (f.y <= f.cible) { f.fini = true; eclate(C, f); } }
    F.fusees = F.fusees.filter((f) => !f.fini);
    for (const q of F.parts) { q.t += dt; q.vx *= 1 - dt * 1.4; q.vy *= 1 - dt * 1.4; q.vy += q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    F.parts = F.parts.filter((q) => q.t < q.max);
    for (const fl of F.flashs) fl.t += dt;
    F.flashs = F.flashs.filter((fl) => fl.t < 0.6);
    if (!F.actif) return;
    F.t += dt; F.prochain -= dt;
    if (F.prochain <= 0) {
      const crescendo = clamp(F.t / 12), cote = () => 440 + (Math.random() - 0.5) * 380, haut = () => 60 + Math.random() * 100;
      if (F.final && !F.coeurs) { F.coeurs = true; fusee(C, 440, 110, 'coeur'); setTimeout(() => { fusee(C, 330, 140, 'coeur'); fusee(C, 550, 140, 'coeur'); }, 500); F.prochain = 1.4; return; }
      const n = F.apres ? 1 + Math.floor(Math.random() * 2) : 1 + Math.floor(crescendo * 2 + (F.final ? 2 : 0));
      for (let k = 0; k < n; k++) fusee(C, cote(), haut(), choix(['sphere', 'sphere', 'anneau', 'saule', F.t > 6 ? 'coeur' : 'sphere']));
      F.prochain = F.apres ? 1 + Math.random() * 0.8 : F.final ? 0.6 + Math.random() * 0.5 : 1.3 - crescendo * 0.6 + Math.random() * 0.4;
    }
  }
  const LUEURS = {};
  function lueurDe(col) {
    if (LUEURS[col]) return LUEURS[col];
    const c = PX.canvas(10, 10), g = c.getContext('2d'), gr = g.createRadialGradient(5, 5, 0, 5, 5, 5);
    gr.addColorStop(0, PX.rgba(col, 0.9)); gr.addColorStop(1, PX.rgba(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, 10, 10);
    return (LUEURS[col] = c);
  }
  function dessinFeu(g, C, sprLum) {
    const F = C.feu; if (!F || (!F.parts.length && !F.fusees.length && !F.flashs.length)) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const fl of F.flashs) { const a = 1 - fl.t / 0.6; g.globalAlpha = a * 0.5; g.drawImage(sprLum(70, 'xmas'), Math.round(fl.x - 70), Math.round(fl.y - 70)); g.globalAlpha = a * 0.22; g.drawImage(sprLum(180, 'xmas'), Math.round(fl.x - 180), Math.round(fl.y - 180)); }
    for (const f of F.fusees) { f.trace.forEach(([x, y], k) => { g.globalAlpha = (k + 1) / f.trace.length * 0.8; g.fillStyle = '#ffe8b0'; g.fillRect(Math.round(x), Math.round(y), 1, 2); }); g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); }
    for (const q of F.parts) {
      const a = 1 - q.t / q.max, x = Math.round(q.x), y = Math.round(q.y);
      g.globalAlpha = Math.min(1, a * 1.4) * 0.7; g.drawImage(lueurDe(q.col), x - 4, y - 4); // un petit halo coloré
      g.globalAlpha = Math.min(1, a * 1.8); g.fillStyle = q.col; g.fillRect(x, y, 2, 2);
      g.globalAlpha = Math.min(1, a * 1.8) * 0.8; g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1);
      // la traînée (plus longue pour les saules dorés)
      const tr = q.saule ? 0.16 : 0.07; g.globalAlpha = a * 0.5; g.fillStyle = q.col; g.fillRect(Math.round(q.x - q.vx * tr), Math.round(q.y - q.vy * tr), 1, 1); g.fillRect(Math.round(q.x - q.vx * tr * 0.5), Math.round(q.y - q.vy * tr * 0.5), 1, 1);
      if (q.t > q.max * 0.6 && Math.random() < 0.08) { g.globalAlpha = a; g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1); } // le crépitement de la fin
    }
    g.restore(); g.globalCompositeOperation = 'source-over';
  }

  // ------------------------------------------------------------ l'écran final
  function decode(s) { try { return JSON.parse(decodeURIComponent(escape(atob(s.split('').reverse().join(''))))); } catch (_) { return []; } }
  function ecranFinal() {
    const L = decode(K().fin), el = $('fin-ecran'), C = J0 && J0.carte;
    if (C && C.feu) setTimeout(() => { C.feu.apres = true; }, 9000); // puis le feu d'artifice continue, plus doucement
    ['fin-l1', 'fin-l2', 'fin-l3', 'fin-l4'].forEach((id, k) => { const e = $(id); e.textContent = L[k] || ''; e.classList.remove('montre'); });
    el.hidden = false;
    Musique.fanfare();
    [0, 1600, 3400, 5600].forEach((d, k) => setTimeout(() => $(['fin-l1', 'fin-l2', 'fin-l3', 'fin-l4'][k]).classList.add('montre'), d));
  }

  return { init, entree, apresLumiere, dev: { quiz: () => quiz(J0), dechiffrer: () => dechiffrer(J0), cinematique: () => cinematique(J0), etat: () => ({ Z, D, S }), ecranFinal, decode } };
})();
