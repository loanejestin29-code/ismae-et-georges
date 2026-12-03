// =====================================================================
//  epreuve-chasse.js — ÉPREUVE 6 : « L'atelier de Geppetto » (au-dessus de sa boutique, à Montaigu)
//
//  État (Scenes.quete.chasse) : 'aVenir' → 'quete' (dans l'atelier) → 'final' → 'gagne'
//  1. Après le caramel, Geppetto (l'horloger qui fabrique des jouets) attend Ismae dans la rue, en face
//     du restaurant, et le fait monter dans son atelier.
//  2. En avançant, Ismae trébuche sur un jouet poussé par Figaro : il tombe, son sac s'ouvre, et les
//     cinq souvenirs de son voyage s'envolent chacun dans un trésor de Geppetto ; Georges file derrière
//     Figaro et disparaît. Jiminy Cricket sort d'une boîte d'allumettes : il sera son guide.
//  3. Chaque endroit qui scintille (la grande horloge, le théâtre de marionnettes, le petit train, la
//     boîte à musique, le tiroir à secret de l'établi, l'automate magicien) lance son mini-jeu
//     (jeux-atelier.js), dans l'ordre qu'on veut. Réussi : le souvenir s'envole vers Ismae, apparaît en
//     grand, se retourne comme une carte et montre au dos un symbole d'une langue inconnue ; il rejoint
//     la collection (en haut à gauche, un toucher l'ouvre). Georges, lui, n'a pas de symbole.
//  4. Les six retrouvés : les objets se retournent, et leurs cinq symboles forment une phrase… illisible.
//     Alors la marionnette de l'étagère s'éclaire de bleu : Pinocchio s'anime, saute devant Ismae et
//     lui annonce que le vrai boss final n'est pas encore vaincu… c'est Loane ! Le quiz final traduira
//     le message (annoncé).
//  Les souvenirs retrouvés restent sur le téléphone (localStorage « jeu.chasse »).
//  Tous les textes sont dans config.js → chasse.
// =====================================================================
'use strict';

const Chasse = (() => {
  const Q = Scenes.quete, K = () => CONFIG.chasse, CLE = 'jeu.chasse';
  const $ = (id) => document.getElementById(id);
  const ORDRE = ['pansement', 'couronne', 'echarpe', 'ticket', 'chou']; // l'ordre des épreuves : celui de la phrase
  const TOUS = [...ORDRE, 'georges'];
  // ce que cache chaque trésor de Geppetto
  const CONTENU = { horloge: 'echarpe', theatre: 'couronne', train: 'ticket', boite: 'chou', tiroir: 'pansement', magicien: 'georges' };
  let S = { trouves: [], commencee: false };
  try {
    const v = JSON.parse(localStorage.getItem(CLE) || 'null');
    if (v && Array.isArray(v.trouves)) S = { trouves: v.trouves.filter((k) => TOUS.includes(k)), commencee: !!v.commencee };
  } catch (_) { /* rien */ }
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (_) { /* navigation privée */ } }
  const trouve = (k) => Q.chasse === 'gagne' || S.trouves.includes(k);
  const nb = () => TOUS.filter(trouve).length;
  const doigt = () => matchMedia('(pointer: coarse)').matches;
  const ease = (x) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;

  function init(J) {
    if (!Q.chasse) Q.chasse = 'aVenir';
    if (location.hash === '#reset') effacer();
    Entites.portraits.jiminy = Atelier.portraitJiminy(); Entites.portraits.pinocchio = Atelier.portraitPinocchio();
    $('chasse-btn').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (ouverte === null && !J.bloque()) collection(); });
    $('col-ok').addEventListener('click', fermerCollection);
    addEventListener('keydown', (e) => {
      if (ouverte !== null) { if (['Escape', 'Enter', 'NumpadEnter', 'Space'].includes(e.code)) { e.preventDefault(); fermerCollection(); } return; }
      if (e.code === 'KeyC' && !$('chasse').hidden && !J.bloque() && !J.overlay) collection();
    });
    J.systemes.push(majAtelier);
  }
  // nouvelle partie, ou l'épreuve rejouée depuis le carnet : la chasse repart de zéro
  function effacer() { S = { trouves: [], commencee: false }; sauver(); }
  // une chasse commencée : on reprend directement dans l'atelier
  const enCours = () => S.commencee;

  // ------------------------------------------------------------ Montaigu : Geppetto, dans la rue
  function montaigu(J) {
    const a = J.carte.antiquaire;
    if (!a) return;
    a.visible = Q.caramel === 'gagne';
    if (Q.caramel === 'gagne' && Q.chasse !== 'gagne' && !J.reperes.length) J.reperes = [a];
    if (Q.chasse === 'quete' && !trouve('georges')) cacherGeorges(J);
  }
  function antiquaire(J) {
    const A2 = K().geppetto;
    if (Q.chasse === 'gagne') return A2.apres;
    J.jouerScript([{ dire: Q.chasse === 'aVenir' ? A2.avant : A2.pendant }, { faire: () => { Musique.porte(); J.allerA('atelier', 'entree'); } }]);
    return null;
  }

  // ------------------------------------------------------------ l'atelier
  function cacherGeorges(J) { const G = J.georges; G.visible = false; G.mode = 'script'; G.chemin = null; G.x = -200; G.y = -200; }
  function entree(J) {
    const C = J.carte;
    Musique.morceau('grenier');
    C.jiminy.visible = Q.chasse !== 'aVenir';
    const pin = C.pinocchio; pin.vivant = Q.chasse === 'gagne'; pin.chemin = null; pin.nez = 0;
    if (pin.vivant) { pin.x = 330; pin.y = 300; } else { pin.x = 265; pin.y = 44; } // dans l'atelier, ou sur son étagère
    if (Q.chasse === 'aVenir') { if (S.commencee) { Q.chasse = 'quete'; C.jiminy.visible = true; } else return intro(J); }
    if (!trouve('georges')) cacherGeorges(J);
  }
  // la première fois : Geppetto accueille Ismae ; Figaro pousse un jouet, Ismae tombe, les souvenirs s'envolent ;
  // Georges file derrière Figaro ; Jiminy sort de sa boîte d'allumettes
  function intro(J) {
    const C = J.carte, G = J.georges, p = J.joueur, fig = C.figaro, gep = C.geppetto, BANC = { x: gep.x, y: gep.y };
    J.cinematique = true;
    const canard = { x: 250, y: 330, visible: false, get sortY() { return this.y; }, update() {}, draw(g) { if (!this.visible) return; const P = PX.painter(g.canvas); Atelier.jouet(P, 'canard', Math.round(this.x) - 6, Math.round(this.y), PX.rng(1)); } };
    const chute = { actif: false, t: 0, vols: [], get sortY() { return p.y + 0.5; }, update(dt) { if (this.actif) this.t += dt; },
      draw(g, J2) {
        if (!this.actif) return;
        const im = Entites.SPR.ismae.down.idle;
        g.save(); g.translate(Math.round(p.x), Math.round(p.y - 4)); g.rotate(-Math.PI / 2 * Math.min(1, this.t / 0.25)); g.drawImage(im, -Math.round(im.width / 2), -im.height + 4); g.restore();
        if (this.t < 2.5) for (let k = 0; k < 4; k++) { const a = J2.t * 6 + k * 1.57; g.fillStyle = k % 2 ? '#f2c230' : '#fff4b0'; g.fillRect(Math.round(p.x - 14 + Math.cos(a) * 9), Math.round(p.y - 14 + Math.sin(a) * 3), 2, 2); }
        for (const v of this.vols) { const q = Math.min(1, Math.max(0, (this.t - v.d) / 1.1)); if (q <= 0 || q >= 1) continue; const e = q, x = v.x0 + (v.x1 - v.x0) * e, y = v.y0 + (v.y1 - v.y0) * e - Math.sin(e * Math.PI) * v.h, im2 = Grenier.objet(v.k); g.drawImage(im2, Math.round(x - im2.width / 2), Math.round(y - im2.height / 2)); }
      } };
    C.dynamiques.push(canard, chute);
    J.jouerScript([
      { attendre: 0.5 },
      { dire: K().arrivee },
      { faire: () => { p.allerVers([{ x: 300, y: 302 }], 40); } },
      { jusqua: () => !p.chemin },
      { faire: () => { canard.visible = true; canard.x = p.x - 76; canard.y = p.y + 4; fig.x = p.x - 92; fig.y = p.y + 4; fig.mode = 'script'; Musique.miaou(1.3, 0.06); } },
      { jusqua: (j) => { canard.x += 120 * j.dt; fig.x += 60 * j.dt; return canard.x >= p.x - 8; } },
      { faire: () => { p.visible = false; chute.actif = true; Musique.choc ? Musique.choc() : Musique.oh(); J.secousse = 0.3;
        const postes = C.postes, ks = Object.keys(CONTENU).filter((id) => CONTENU[id] !== 'georges');
        ks.forEach((id, i) => { const [ex, ey] = postes[id].etincelle; chute.vols.push({ k: CONTENU[id], x0: p.x, y0: p.y - 16, x1: ex, y1: ey, h: 50 + i * 12, d: 0.35 + i * 0.18 }); });
        for (let k = 0; k < 10; k++) J.particule('fumee', p.x + (Math.random() - 0.5) * 20, p.y - 4, { vx: (Math.random() - 0.5) * 30, vy: -6, max: 1 });
      } },
      { attendre: 1.6 },
      { faire: () => { G.surprendre && G.surprendre('!'); Musique.miaou(1.2, 0.1); G.allerVers([{ x: 470, y: 304 }, { x: 610, y: 290 }], 140); fig.mode = 'script'; fig.x = p.x + 20; } },
      { jusqua: (j) => { fig.x += 150 * j.dt; fig.y += 40 * j.dt; return !G.chemin || !G.chemin.length; } },
      { faire: () => { cacherGeorges(J); fig.x = 300; fig.y = 298; fig.mode = 'promeneur'; canard.visible = false; } },
      { dire: K().chute },
      { faire: () => { chute.actif = false; p.visible = true; p.dir = 'left'; gep.allerVers([{ x: 246, y: gep.y }, { x: 246, y: p.y - 2 }, { x: p.x - 20, y: p.y - 2 }], 70); } },
      { jusqua: () => !gep.chemin },
      { faire: () => { gep.dir = 'right'; } },
      { dire: K().geppettoChute },
      { faire: () => { C.jiminy.visible = true; C.jiminy.saut = 0.4; Musique.couic(); gep.dir = 'up'; p.dir = 'up'; } },
      { dire: K().jiminy },
    ], () => {
      gep.allerVers([{ x: 246, y: p.y - 2 }, { x: 246, y: BANC.y }, BANC], 60, () => { gep.dir = 'right'; });
      J.cinematique = false;
      Q.chasse = 'quete'; S.commencee = true; sauver();
      majHud();
      const h = $('chasse'); h.hidden = false; h.classList.remove('arrive'); void h.offsetWidth; h.classList.add('arrive');
    });
  }
  // à chaque image : la collection en haut à gauche (dans l'atelier) ; à Montaigu, Geppetto fait signe
  let hudVu = null, appelT = 0;
  function majAtelier(dt, J) {
    const a = J.carte.antiquaire;
    if (a && a.visible && Q.chasse === 'aVenir' && !J.bloque() && (appelT -= dt) < 0) { appelT = 2.4; a.dire('!', 1.3); }
    const ici = J.carte.id === 'atelier' && Q.chasse !== 'aVenir';
    if (ici !== hudVu) { hudVu = ici; $('chasse').hidden = !ici; if (ici) { majHud(); $('aide').hidden = true; } }
  }

  // ------------------------------------------------------------ les trésors de Geppetto : un mini-jeu chacun
  function poste(id, J) {
    const k = CONTENU[id], P2 = K().postes[id];
    if (Q.chasse !== 'quete') return P2.avant;
    if (trouve(k)) return P2.fait;
    JeuxAtelier.lancer(id, J, (ok) => {
      if (!ok) { J.cinematique = false; return; }
      const ca = J.carte.postes[id];
      if (k === 'georges') trouverGeorges(J, ca); else decouvrir(k, J, ca);
    }, P2.intro);
    return null;
  }
  // ce que montre chaque trésor sur la carte, selon que son souvenir a été retrouvé ou non
  function dessinPoste(id, g, J, x, y) {
    const t = J.t || 0, P = PX.painter(g.canvas), fait = trouve(CONTENU[id]);
    if (id === 'theatre') { // le roi lion de bois, sur la scène (avec la couronne tant qu'il ne l'a pas rendue)
      const sw = Math.round(Math.sin(t * 1.4) * 1.5);
      Objets.line(P, x - 8, y - 46, x - 6 + sw, y - 22, '#e8e4dc'); Objets.line(P, x + 8, y - 46, x + 6 + sw, y - 22, '#e8e4dc');
      P.trap(x - 4 + sw, 8, x - 6 + sw, 12, y - 16, 12, '#b8343a'); P.ellipse(x + sw, y - 20, 6, 5, '#a8641e'); P.ellipse(x + sw, y - 20, 4, 4, '#e8b860'); P.px(x - 2 + sw, y - 21, '#1d1626'); P.px(x + 2 + sw, y - 21, '#1d1626');
      if (!fait) { P.rect(x - 3 + sw, y - 28, 7, 3, '#e8b830'); P.px(x - 3 + sw, y - 29, '#f8e070'); P.px(x + sw, y - 29, '#f8e070'); P.px(x + 3 + sw, y - 29, '#f8e070'); }
      P.vline(x - 3 + sw, y - 4, 4, '#c8943a'); P.vline(x + 3 + sw, y - 4, 4, '#c8943a');
    } else if (id === 'train') { // arrêté et renversé… ou qui tourne gaiement autour du village
      const items = [];
      if (fait) { for (let w = 0; w < 3; w++) { const a = t * 0.9 - w * 0.22; items.push([x + Math.cos(a) * 74, y + Math.sin(a) * 34, w]); } }
      else items.push([x - 30, y + 34, 0], [x - 18, y + 33, 1], [x - 4, y + 36, 2]);
      for (const [wx, wy, w] of items) { const col = ['#b8343a', '#3a6aa8', '#e8b830'][w]; g.fillStyle = '#1d1626'; g.fillRect(Math.round(wx) - 5, Math.round(wy) - 6, 10, 8); g.fillStyle = col; g.fillRect(Math.round(wx) - 4, Math.round(wy) - 5, 8, 6); if (w === 0) { g.fillStyle = '#1d1626'; g.fillRect(Math.round(wx) - 2, Math.round(wy) - 9, 3, 4); } }
      if (fait && Math.floor(t * 3) % 2) { g.fillStyle = '#e8e4f0'; g.fillRect(Math.round(items[0][0]) - 1, Math.round(items[0][1]) - 12, 2, 2); }
    } else if (id === 'boite') { // la danseuse : immobile, ou qui tourne
      const im = Atelier.danseuse(fait ? Math.floor(t * 6) : 0); g.drawImage(im, Math.round(x - 4), Math.round(y - 14));
    }
  }
  // les répliques des personnages de l'atelier
  function parler(qui, J) {
    const L = K().parler[qui];
    if (qui === 'geppetto' && Q.chasse === 'gagne') return CONFIG.finale.geppettoApres;
    if (qui === 'jiminy' && Q.chasse === 'gagne') { phrase(J, false, () => J.dire(K().relire, () => { J.cinematique = false; })); return null; }
    if (!L) return null;
    return Q.chasse === 'gagne' ? L.apres : Q.chasse === 'quete' ? L.pendant : L.avant;
  }

  // ------------------------------------------------------------ l'animation par-dessus le jeu (découverte, Georges, la phrase)
  let A = null;
  const vue = {
    update(dt, J) { if (A) majAnim(dt, J); },
    draw(g, V, t) { if (A) dessinAnim(g, V, t); },
    pointeur(type) { if (type === 'down') suite(); },
    action() { suite(); },
  };
  function ouvrir(J, a) {
    J.cinematique = true;
    A = Object.assign({ t: 0, parts: [], J }, a);
    J.vue = vue;
    document.body.classList.add('trouvaille');
  }
  function fermer() {
    const J = A.J, f = A.fin;
    A = null; J.vue = null;
    document.body.classList.remove('trouvaille');
    legende(null);
    if (f) f();
  }
  function phase(p) { A.phase = p; A.t = 0; }
  const aideSuite = () => K().continuer[doigt() ? 0 : 1];
  // la légende (nom, texte, aide), en lettres du jeu par-dessus l'image ; null pour tout cacher
  function legende(o) {
    const L = $('trouvaille');
    if (!o) { L.hidden = true; return; }
    L.hidden = false;
    for (const [k, id] of [['nom', 'trv-nom'], ['texte', 'trv-texte'], ['aide', 'trv-aide']]) if (o[k] !== undefined) { $(id).textContent = o[k]; $(id).hidden = !o[k]; }
    if (o.bas !== undefined) L.className = o.bas ? 'bas' : '';
  }
  function suite() {
    if (!A) return;
    if (A.phase === 'symbole') { phase('range'); legende({ aide: '' }); Musique.bip(880, 0.03); }
    else if (A.phase === 'coeurs') { phase('saute'); legende({ aide: '' }); }
    else if (A.phase === 'phrase') fermer();
  }

  // un objet : il arrive du meuble, grossit, se retourne (le symbole), puis file dans la collection
  function decouvrir(k, J, ca) {
    const cam = J.cam, o = K().objets[k];
    ouvrir(J, { type: 'objet', k, phase: 'arrive', de: { x: ca.x - Math.round(cam.x), y: ca.y - ca.h / 2 - Math.round(cam.y) } });
    legende({ nom: o.nom, texte: o.texte, aide: '', bas: false });
    Musique.trouve();
    A.fin = () => {
      if (!S.trouves.includes(k)) S.trouves.push(k);
      sauver(); majHud(k);
      J.dire(o.trouve, () => { J.cinematique = false; verifierFin(J); });
    };
  }
  // Georges : il surgit, secoue sa poussière, éternue… puis saute rejoindre Ismae
  function trouverGeorges(J, ca) {
    ouvrir(J, { type: 'georges', phase: 'arrive', ca });
    legende({ nom: K().objets.georges.nom, texte: '', aide: '', bas: false });
    Musique.miaou(1.3, 0.12);
    A.fin = () => {
      if (!S.trouves.includes('georges')) S.trouves.push('georges');
      sauver(); majHud('georges');
      const p = J.joueur, G = J.georges;
      G.visible = true; G.x = p.x + (p.dir === 'left' ? 14 : -14); G.y = p.y + 3; G.reprendreSuivi(J); G.reaction = 1.6;
      J.dire(K().objets.georges.trouve, () => { J.cinematique = false; verifierFin(J); });
    };
  }
  // la phrase : les cinq objets sur le présentoir, qui se retournent ; les symboles montent et s'alignent
  function phrase(J, anime, fin) {
    ouvrir(J, { type: 'phrase', phase: anime ? 'pose' : 'phrase', fin });
    legende(anime ? { nom: '', texte: '', aide: '', bas: true } : { nom: '', texte: K().finale.legende, aide: aideSuite(), bas: true });
  }

  function majAnim(dt, J) {
    A.t += dt;
    for (const q of A.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 0) * dt; }
    A.parts = A.parts.filter((q) => q.t < q.max);
    const t = A.t;
    if (A.type === 'objet') {
      if (A.phase === 'arrive' && t > 0.55) phase('montre');
      else if (A.phase === 'montre' && t > 0.9) phase('retourne');
      else if (A.phase === 'retourne') {
        if (!A.son && t > 0.4) { A.son = true; Musique.magie(); A.eclat = 1; }
        if (t > 0.9) { phase('symbole'); legende({ texte: K().symbole, aide: aideSuite() }); }
      } else if (A.phase === 'range' && t > 0.65) fermer();
      if (A && A.eclat > 0) A.eclat = Math.max(0, A.eclat - dt * 1.6);
      if (A && (A.phase === 'montre' || A.phase === 'symbole') && Math.random() < dt * 12) etincelle(J.V);
    } else if (A.type === 'georges') {
      if (A.phase === 'arrive' && t > 0.5) { phase('secoue'); Musique.porte(); }
      else if (A.phase === 'secoue') {
        if (Math.random() < dt * 30) { const V = J.V; A.parts.push({ type: 'poussiere', x: V.w / 2 + (Math.random() - 0.5) * 70, y: V.h * 0.5 + (Math.random() - 0.5) * 40, vx: (Math.random() - 0.5) * 90, vy: -20 - Math.random() * 40, g: 60, t: 0, max: 0.9 }); }
        if (t > 1) { phase('atchoum'); Musique.miaou(1.5, 0.12); }
      } else if (A.phase === 'atchoum' && t > 0.8) { phase('coeurs'); legende({ texte: K().objets.georges.texte, aide: aideSuite() }); Musique.miaou(1.05, 0.1); }
      else if (A.phase === 'coeurs' && Math.random() < dt * 4) { const V = J.V, c = Math.random() < 0.5 ? -1 : 1; A.parts.push({ type: 'coeur', x: V.w / 2 + c * (40 + Math.random() * 40), y: V.h * 0.42, vx: c * 8, vy: -28, t: 0, max: 1.6 }); }
      else if (A.phase === 'saute' && t > 0.5) fermer();
    } else if (A.type === 'phrase') {
      if (A.phase === 'pose') { if (Math.floor(t / 0.35) !== Math.floor((t - dt) / 0.35) && t < 1.75) Musique.bip(520 + Math.floor(t / 0.35) * 90, 0.03); if (t > 1.9) phase('retourne'); }
      else if (A.phase === 'retourne') { if (Math.floor(t / 0.45) !== Math.floor((t - dt) / 0.45) && t < 2.25) Musique.magie(); if (t > 2.5) phase('monte'); }
      else if (A.phase === 'monte' && t > 1.5) { phase('phrase'); Musique.trouve(); legende({ texte: K().finale.legende, aide: aideSuite() }); }
      if (A && A.phase === 'phrase' && Math.random() < dt * 6) etincelle(J.V, true);
    }
  }
  function etincelle(V, haut) {
    const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * Math.min(V.w, V.h) * 0.3;
    A.parts.push({ type: 'etincelle', x: V.w / 2 + Math.cos(a) * d * 1.4, y: (haut ? V.h * 0.24 : V.h * 0.47) + Math.sin(a) * d * (haut ? 0.3 : 0.7), vx: 0, vy: -6, t: 0, max: 0.7 });
  }

  // ------------------------------------------------------------ dessin de l'animation
  let halo = null;
  function lueur(g, x, y, r, a) { // un halo doré, ajouté à l'image
    if (!halo) { halo = PX.canvas(64, 64); const hg = halo.getContext('2d'), gr = hg.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,214,120,0.9)'); gr.addColorStop(0.5, 'rgba(255,190,90,0.35)'); gr.addColorStop(1, 'rgba(255,190,90,0)'); hg.fillStyle = gr; hg.fillRect(0, 0, 64, 64); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(halo, Math.round(x - r), Math.round(y - r), r * 2, r * 2); g.restore();
  }
  function rayons(g, cx, cy, R, t, a = 0.14) {
    g.save(); g.translate(cx, cy); g.rotate(t * 0.35); g.globalAlpha = a; g.fillStyle = '#ffd27a';
    for (let k = 0; k < 12; k++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(R, -R * 0.1); g.lineTo(R, R * 0.1); g.closePath(); g.fill(); }
    g.restore();
  }
  // une image posée en (x, y) (son centre), à l'échelle s, aplatie horizontalement (sx : -1 à 1, le signe choisit la face)
  function carte(g, recto, verso, x, y, s, sx) {
    const im = sx >= 0 ? recto : verso;
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(Math.max(0.03, Math.abs(sx)) * s, s); g.drawImage(im, -im.width / 2, -im.height / 2); g.restore();
  }
  // le symbole d'un objet, centré en (x, y), avec son ombre et une lueur qui pulse
  function dessinSymbole(g, k, x, y, gs, sx = 1, eclat = 0.5) {
    const sym = Grenier.symbole(k), ombre = Grenier.symbole(k, '#120a20', '#120a20');
    lueur(g, x, y, Math.round(gs * 9), eclat);
    for (const [im, d] of [[ombre, Math.max(1, Math.round(gs / 2))], [sym, 0]]) {
      g.save(); g.translate(Math.round(x) + d, Math.round(y) + d); g.scale(Math.max(0.03, Math.abs(sx)) * gs, gs); g.drawImage(im, -sym.width / 2, -sym.height / 2); g.restore();
    }
  }
  function dessinAnim(g, V, t) {
    const w = V.w, h = V.h;
    let voile = 0.8;
    if (A.phase === 'arrive') voile *= ease(A.t / 0.4);
    if (A.phase === 'range' || A.phase === 'saute') voile *= 1 - ease(A.t / 0.6);
    g.fillStyle = `rgba(10,6,22,${voile.toFixed(3)})`; g.fillRect(0, 0, w, h);
    if (A.type === 'objet') dessinObjet(g, V, t);
    else if (A.type === 'georges') dessinGeorges(g, V, t);
    else dessinPhrase(g, V, t);
    for (const q of A.parts) {
      const a = Math.max(0, 1 - q.t / q.max);
      if (q.type === 'etincelle') { g.globalAlpha = Math.sin(a * Math.PI); g.fillStyle = '#fff6c0'; g.fillRect(Math.round(q.x), Math.round(q.y) - 2, 1, 5); g.fillRect(Math.round(q.x) - 2, Math.round(q.y), 5, 1); }
      else if (q.type === 'poussiere') { g.globalAlpha = a * 0.8; g.fillStyle = '#b8b0a8'; g.fillRect(Math.round(q.x), Math.round(q.y), 3, 3); }
      else if (q.type === 'coeur') { g.globalAlpha = Math.min(1, a * 2); const c = Entites.SPR.grosCoeur; g.drawImage(c, Math.round(q.x - c.width), Math.round(q.y - c.height), c.width * 2, c.height * 2); }
      g.globalAlpha = 1;
    }
  }
  function dessinObjet(g, V, t) {
    const k = A.k, img = Souvenirs.illustration(k), dos = Souvenirs.verso(k), w = V.w, h = V.h;
    const S = Math.max(2, Math.floor(Math.min(w * 0.34 / img.width, h * 0.5 / img.height)));
    const cx = Math.round(w / 2), cy = Math.round(h * 0.47);
    let x = cx, y = cy, s = S, angle = 0;
    if (A.phase === 'arrive') { const p = ease(A.t / 0.55); x = A.de.x + (cx - A.de.x) * p; y = A.de.y + (cy - A.de.y) * p; s = 1 + (S - 1) * p; }
    else if (A.phase === 'montre') y = cy + Math.round(Math.sin(A.t * 5) * 2);
    else if (A.phase === 'retourne') { const p = Math.min(1, A.t / 0.9); angle = Math.PI * (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2); }
    else angle = Math.PI;
    if (A.phase === 'symbole') y = cy + Math.round(Math.sin(A.t * 3) * 2);
    if (A.phase === 'range') { const p = ease(A.t / 0.6), c = cibleHud(k); x = cx + (c.x - cx) * p; y = cy + (c.y - cy) * p; s = S + (1 - S) * p; }
    const sx = Math.cos(angle);
    if (A.phase !== 'range') { rayons(g, cx, cy, Math.max(img.width, img.height) * S, t); lueur(g, cx, cy, Math.round(Math.max(img.width, img.height) * S * 0.75), 0.35 + (A.eclat || 0) * 0.6); }
    carte(g, img, dos, x, y, s, sx);
    if (sx < 0) dessinSymbole(g, k, x, y, Math.max(1, Math.round(s * 2)), sx, A.phase === 'symbole' ? 0.45 + Math.sin(A.t * 4) * 0.2 : 0.3);
  }
  function dessinGeorges(g, V, t) {
    const sp = Entites.SPR.georges, w = V.w, h = V.h, cx = Math.round(w / 2), base = Math.round(h * 0.68);
    const img = A.phase === 'coeurs' && Math.floor(A.t * 1.5) % 4 === 3 ? sp.sitBlink : sp.sit[Math.floor(t * 2) % 2];
    const S = Math.max(4, Math.floor(h * 0.42 / img.height));
    let x = cx, y = base, sxs = 1, sys = 1, tremble = 0;
    if (A.phase === 'arrive') { const p = Math.min(1, A.t / 0.5); y = h + img.height * S - (h + img.height * S - base) * ease(p) - Math.round(Math.sin(p * Math.PI) * 18); }
    else if (A.phase === 'secoue') tremble = Math.floor(A.t * 30) % 2 ? 2 : -2;
    else if (A.phase === 'atchoum') { const p = A.t / 0.8; if (p < 0.4) { sxs = 1 + p * 0.3; sys = 1 - p * 0.3; } else if (p < 0.6) { sxs = 0.85; sys = 1.2; } }
    else if (A.phase === 'saute') { const p = ease(A.t / 0.5), J = A.J, cam = J.cam, px = J.joueur.x - Math.round(cam.x), py = J.joueur.y - Math.round(cam.y); x = cx + (px - cx) * p; y = base + (py - base) * p - Math.round(Math.sin(p * Math.PI) * 30); sxs = sys = 1 - p * (1 - 1 / S); }
    if (A.phase !== 'saute') { // un rond de lumière derrière lui : un chat tout noir, ça se voit mal dans le noir
      const my = base - img.height * S / 2;
      rayons(g, cx, my, img.height * S * 1.1, t, 0.12);
      g.fillStyle = 'rgba(90,70,140,0.55)'; g.beginPath(); g.ellipse(cx, my, img.width * S * 0.62, img.height * S * 0.58, 0, 0, Math.PI * 2); g.fill();
      lueur(g, cx, my, img.height * S * 0.75, 0.5);
    }
    const s = S, bord = contour(img);
    g.save(); g.translate(Math.round(x + tremble), Math.round(y)); g.scale(s * sxs, s * sys); g.drawImage(bord, -bord.width / 2, -bord.height + 1); g.drawImage(img, -img.width / 2, -img.height); g.restore();
    // une toile d'araignée sur l'oreille, jusqu'à ce qu'il se secoue
    if (A.phase === 'arrive' || (A.phase === 'secoue' && A.t < 0.6)) { g.fillStyle = 'rgba(230,230,240,0.85)'; const ox = Math.round(x + tremble - img.width * s * 0.3), oy = Math.round(y - img.height * s * 0.95); for (let k = 0; k < 5; k++) { g.fillRect(ox + k * 3, oy + k, 1, 6); g.fillRect(ox, oy + k * 2, 12, 1); } }
    if (A.phase === 'atchoum' || (A.phase === 'coeurs' && A.t < 0.6)) {
      const mot = motPixel('ATCHOUM !'), ms = 3, p = Math.min(1, (A.phase === 'atchoum' ? A.t : 0.8) / 0.25);
      g.save(); g.translate(cx, Math.round(base - img.height * S - 22)); g.scale(ms * p, ms * p); g.drawImage(mot, -mot.width / 2, -mot.height / 2); g.restore();
    }
  }
  const contours = new Map(); // Georges, avec un bord clair tout autour
  function contour(im) { if (!contours.has(im)) contours.set(im, PX.outline(PX.silhouette(im, '#d8c8ff'), '#d8c8ff')); return contours.get(im); }
  const mots = {};
  function motPixel(m) {
    if (mots[m]) return mots[m];
    const c = PX.canvas(Arendelle.largeurTexte(m) + 2, 7), P = PX.painter(c);
    Arendelle.texte(P, m, 1, 1, '#fff6dc');
    return (mots[m] = PX.outline(c, '#1d1626'));
  }
  // les cinq objets sur le velours, qui se retournent ; les symboles qui montent et forment la phrase
  function dessinPhrase(g, V, t) {
    const w = V.w, h = V.h, imgs = ORDRE.map((k) => Grenier.objet(k)), gap = 10;
    const S = Math.max(2, Math.min(3, Math.floor((w - 24 - gap * 4) / imgs.reduce((a, im) => a + im.width, 0))));
    const total = imgs.reduce((a, im) => a + im.width * S, 0) + gap * 4, by = Math.round(h * 0.74);
    let x = Math.round(w / 2 - total / 2);
    // le présentoir : une bande de velours rouge, frangée d'or
    g.fillStyle = '#1d1626'; g.fillRect(x - 18, by - 2, total + 36, 18); g.fillStyle = '#6a1a2a'; g.fillRect(x - 16, by, total + 32, 14); g.fillStyle = '#9a2a3a'; g.fillRect(x - 16, by, total + 32, 3);
    g.fillStyle = '#e8b54a'; for (let fx = x - 16; fx < x + total + 16; fx += 3) g.fillRect(fx, by + 14, 1, 3);
    // la ligne des symboles (la phrase)
    const gs = Math.max(2, Math.min(4, Math.floor(h * 0.2 / 11))), pas = 9 * gs + Math.round(gs * 3), ligneY = Math.round(h * 0.25);
    const ligneX = (i) => Math.round(w / 2 - (pas * 4) / 2 + i * pas);
    if (A.phase === 'phrase') { // le bandeau d'encre derrière la phrase, souligné d'or
      g.fillStyle = 'rgba(30,18,50,0.85)'; g.fillRect(ligneX(0) - 9 * gs, ligneY - 8 * gs, pas * 4 + 18 * gs, 16 * gs);
      g.fillStyle = '#e8b54a'; g.fillRect(ligneX(0) - 7 * gs, ligneY + 7 * gs, pas * 4 + 14 * gs, 1); g.fillRect(ligneX(0) - 7 * gs, ligneY - 7 * gs, pas * 4 + 14 * gs, 1);
    }
    ORDRE.forEach((k, i) => {
      const im = imgs[i], iw = im.width * S, cx = x + iw / 2, cy = by - im.height * S / 2;
      x += iw + gap;
      let s = S, angle = Math.PI;
      if (A.phase === 'pose') { const p = (A.t - i * 0.35) / 0.3; if (p <= 0) return; s = S * (p < 1 ? 0.5 + 0.5 * ease(p) + Math.sin(Math.min(1, p) * Math.PI) * 0.15 : 1); angle = 0; }
      else if (A.phase === 'retourne') { const p = Math.min(1, Math.max(0, (A.t - i * 0.45) / 0.4)); angle = Math.PI * p; }
      const sx = Math.cos(angle);
      carte(g, im, Grenier.verso(k), cx, cy, s, sx);
      // le symbole : d'abord sur le dos de l'objet, puis il monte prendre sa place dans la phrase
      if (A.phase === 'pose' || (A.phase === 'retourne' && sx >= 0)) return;
      if (A.phase === 'retourne') { dessinSymbole(g, k, cx, cy, Math.max(1, S - 1), sx, 0.3); return; }
      const p = A.phase === 'monte' ? ease((A.t - i * 0.12) / 0.9) : 1, sg = Math.max(1, S - 1) + (gs - Math.max(1, S - 1)) * p;
      const gx = cx + (ligneX(i) - cx) * p, gy = cy + (ligneY - cy) * p - Math.round(Math.sin(p * Math.PI) * 16);
      dessinSymbole(g, k, gx, gy + (A.phase === 'phrase' ? Math.round(Math.sin(t * 2.2 + i) * 1.5) : 0), Math.round(sg), 1, A.phase === 'phrase' ? 0.4 + Math.sin(t * 3 + i) * 0.15 : 0.35);
    });
  }

  // les petites lueurs, par-dessus l'éclairage : les trésors qui gardent un souvenir scintillent ; la phrase, à la fin
  function lueurs(g, J, sprLum) {
    const C = J.carte, p = J.joueur;
    if (Q.chasse === 'quete') {
      for (const [id, k] of Object.entries(CONTENU)) {
        if (trouve(k)) continue;
        const ca = C.postes[id], [ex, ey] = ca.etincelle, pres = Math.hypot(p.x - ca.x, p.y - ca.y) < 90;
        const ph = (J.t * (pres ? 1.1 : 0.6) + ca.x * 0.013) % 1;
        if (ph > 0.3) continue;
        const a = Math.sin(ph / 0.3 * Math.PI);
        g.globalAlpha = a * (pres ? 0.8 : 0.5); g.drawImage(sprLum(pres ? 10 : 7, 'xmas'), ex - (pres ? 10 : 7), ey - (pres ? 10 : 7));
        g.globalAlpha = a; g.fillStyle = '#fff6c0'; g.fillRect(ex, ey - 3, 1, 7); g.fillRect(ex - 3, ey, 7, 1); g.fillStyle = '#ffffff'; g.fillRect(ex, ey, 1, 1);
        g.globalAlpha = 1;
      }
    }
    const pin = C.pinocchio;
    if (pin && pin.lueur > 0) { const r = 14 + Math.round(Math.sin(J.t * 6) * 2); g.globalAlpha = Math.min(1, pin.lueur); g.drawImage(sprLum(r, 'neon'), Math.round(pin.x - r), Math.round(pin.y - 12 - r)); for (let k = 0; k < 6; k++) { const a = J.t * 4 + k; g.fillStyle = '#cfe6ff'; g.fillRect(Math.round(pin.x + Math.cos(a) * 12), Math.round(pin.y - 12 + Math.sin(a) * 10), 1, 1); } g.globalAlpha = 1; }
    if (Q.chasse === 'gagne') { // la phrase flotte au-dessus de l'établi
      ORDRE.forEach((k, i) => {
        const sym = Grenier.symbole(k), x = 156 + i * 17, y = 184 + Math.round(Math.sin(J.t * 2 + i) * 1.5);
        g.globalAlpha = 0.55; g.drawImage(sprLum(9, 'xmas'), x - 5, y - 4); g.globalAlpha = 1;
        g.drawImage(sym, x - 4, y - 5);
      });
    }
  }

  // ------------------------------------------------------------ la fin : la phrase, Pinocchio, la boss finale
  function verifierFin(J) {
    if (Q.chasse !== 'quete' || !TOUS.every(trouve)) return;
    Q.chasse = 'final';
    J.cinematique = true;
    const C = J.carte, pin = C.pinocchio, p = J.joueur, R = K().pinocchio;
    J.jouerScript([{ attendre: 0.3 }, { dire: K().finale.debut }], () => {
      phrase(J, true, () => J.jouerScript([
        { attendre: 0.2 },
        { dire: K().finale.apres },
        { faire: () => { pin.lueur = 3; Musique.magie(); } },
        { attendre: 1.4 },
        { faire: () => { pin.vivant = true; pin.chemin = [{ x: pin.x, y: 150, v: 160 }, { x: p.x + 18, y: p.y + 2, v: 110 }]; Musique.couic(); } },
        { jusqua: () => !pin.chemin },
        { faire: () => { p.dir = p.x < pin.x ? 'right' : 'left'; } },
        { dire: R.debut },
        { faire: () => { pin.nez = 6; Musique.bip(300, 0.05); Musique.bip(200, 0.05); } },
        { dire: R.nez },
        { faire: () => { pin.nez = 0; } },
        { dire: R.fin },
      ], () => {
        Musique.victoire();
        Indices.gagner(5, () => {
          Q.chasse = 'gagne'; majHud();
          // Geppetto : quelqu'un attend Ismae dehors… le cadeau (finale.js)
          const gep = J.carte.geppetto; gep.dir = 'right';
          J.jouerScript([{ attendre: 0.4 }, { dire: CONFIG.finale.geppetto }], () => Indices.suite(CONFIG.finale.suite, () => { J.cinematique = false; J.reperes = [{ visible: true, x: 320, y: 352 }]; }));
        });
      }));
    });
  }

  // ------------------------------------------------------------ la collection : en haut à gauche, et sa fenêtre
  const icone = (k) => (k === 'georges' ? Entites.SPR.georges.sit[0] : Grenier.objet(k));
  function toile(im, cls) { const cv = document.createElement('canvas'); cv.className = 'pixel ' + cls; cv.width = im.width; cv.height = im.height; cv.getContext('2d').drawImage(im, 0, 0); return cv; }
  function majHud(nouveau) {
    const boite = $('chasse-cases');
    if (!boite.childElementCount) for (const k of TOUS) { const s = document.createElement('span'); s.className = 'inv-case'; s.dataset.k = k; s.append(toile(icone(k), '')); boite.append(s); }
    for (const s of boite.children) s.classList.toggle('ok', trouve(s.dataset.k));
    $('chasse-nb').textContent = `${nb()}/${TOUS.length}`;
    if (nouveau) { const s = boite.querySelector(`[data-k="${nouveau}"]`); if (s) { s.classList.remove('nouveau'); void s.offsetWidth; s.classList.add('nouveau'); } }
  }
  function cibleHud(k) {
    const el = document.querySelector(`#chasse-cases [data-k="${k}"]`);
    if (!el || $('chasse').hidden) return { x: 24, y: 18 };
    const r = el.getBoundingClientRect();
    return Jeu.versJeu({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
  }
  // la phrase en petit (pour la fenêtre de la collection)
  function toilePhrase() {
    const c = PX.canvas(5 * 9 + 4 * 4, 11), g = c.getContext('2d');
    ORDRE.forEach((k, i) => g.drawImage(Grenier.symbole(k), i * 13, 0));
    c.className = 'pixel col-phrase-cv';
    return c;
  }
  let ouverte = null;
  function collection() {
    const liste = $('col-liste');
    liste.textContent = '';
    for (const k of TOUS) {
      const ok = trouve(k), li = document.createElement('li'), o = K().objets[k];
      li.className = ok ? 'obtenu' : 'cache';
      const nom = document.createElement('span'); nom.className = 'col-nom'; nom.textContent = ok ? o.nom : '???';
      const fig = document.createElement('span'); fig.className = 'col-figure';
      const grand = k === 'georges' ? icone(k) : Souvenirs.illustration(k);
      fig.append(toile(ok ? grand : PX.silhouette(grand, '#4a3f6e'), 'col-objet'));
      if (k !== 'georges') fig.append(ok ? toile(Grenier.symbole(k), 'col-symbole') : Object.assign(document.createElement('b'), { className: 'col-inconnu', textContent: '?' }));
      li.append(fig, nom);
      liste.append(li);
    }
    const tous = ORDRE.every(trouve), ph = $('col-phrase');
    ph.hidden = !tous;
    if (tous) { const ancien = ph.querySelector('canvas'); if (ancien) ancien.remove(); ph.append(toilePhrase()); }
    $('col-titre').textContent = `Objets retrouvés · ${nb()}/${TOUS.length}`;
    ouverte = performance.now();
    Jeu.overlay = true;
    if (Jeu.relacher) Jeu.relacher();
    $('collection').hidden = false;
    setTimeout(() => $('col-ok').focus(), 50);
  }
  function fermerCollection() {
    if (ouverte === null || performance.now() - ouverte < 500) return;
    ouverte = null;
    $('collection').hidden = true;
    Jeu.overlay = false;
  }

  return {
    init, effacer, enCours, montaigu, antiquaire, entree, poste, dessinPoste, parler, lueurs,
    dev: { trouver: (k) => { if (!S.trouves.includes(k)) S.trouves.push(k); sauver(); majHud(k); }, etat: () => S, decouvrir: (k) => decouvrir(k, Jeu, Jeu.carte.postes[Object.keys(CONTENU).find((c) => CONTENU[c] === k)]), finale: () => verifierFin(Jeu) },
  };
})();
