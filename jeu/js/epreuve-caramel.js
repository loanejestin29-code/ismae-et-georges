// =====================================================================
//  epreuve-caramel.js — ÉPREUVE 5 : « Le caramel raté » (Montaigu, le restaurant du chef Gusteau)
//
//  Une petite histoire de serveur, puis de pâtissier :
//  · À la descente du car, Linguini vient chercher Ismae (Loane a appelé le restaurant) puis rentre
//    l'attendre au restaurant (Scenes.quete.linguini : 'attend', puis 'dedans') ; voir bus.js.
//  · Dans la salle, Linguini, terrifié, confie son tablier et son carnet à Ismae : un seul client attend
//    encore son dessert, Anton Ego. Ismae va prendre sa commande (un Paris-Brest, avec toutes ses
//    exigences) et la note lui-même sur le carnet (Service.carnet).
//  · En cuisine, il rencontre Rémy, qui l'aide à préparer le dessert (le mini-jeu : service.js).
//  · Ismae porte lui-même l'assiette sous cloche à Anton Ego, qui goûte et donne sa note (Service.note).
//    Raté : Ego renvoie l'assiette et on la refait en cuisine. Réussi : la salle applaudit, Rémy se
//    montre, et c'est le cinquième indice.
//  État (Scenes.quete.caramel) : 'aVenir' → 'commande' (Ismae a le carnet) → 'cuisine' (commande notée)
//    → 'prepa' (Rémy l'aide) → 'servir' (l'assiette à la main) → 'deguste' → 'gagne'
//    (ou 'refaire' si Ego renvoie l'assiette, puis de nouveau 'prepa').
//  Tous les textes sont dans config.js → caramel.
// =====================================================================
'use strict';

const EpreuveCaramel = (() => {
  const Q = Scenes.quete, K = () => CONFIG.caramel;
  const EN_COURS = ['commande', 'cuisine', 'prepa', 'servir', 'deguste', 'refaire'];

  function init() { if (!Q.caramel) Q.caramel = 'aVenir'; Entites.portraits.remy = Resto.portraitRemy(); }
  // les répliques des habitants et des gens du restaurant ; Anton Ego et Linguini suivent l'histoire
  function repliques(id, J) {
    if (id === 'ego') return parlerEgo(J);
    if (id === 'linguini' && EN_COURS.includes(Q.caramel)) return K().linguini[Q.caramel === 'commande' ? 'commande' : Q.caramel === 'servir' ? 'servir' : 'cuisine'];
    const p = K().pnj[id];
    if (!p) return null;
    return Q.caramel === 'gagne' ? p.apres : p.avant;
  }

  // la musique du restaurant n'est pas étouffée : on est dedans
  function musiqueResto() { Musique.morceau('resto'); Musique.etouffer(false); }
  // le tablier de serveur, tant que l'histoire est en cours ; les flèches vers ce qu'il faut faire
  function tenue(J) { J.joueur.tenue = EN_COURS.includes(Q.caramel) ? 'serveur' : null; J.joueur.porte = Q.caramel === 'servir' ? 'cloche' : null; }
  const versCuisine = { visible: true, x: 522, y: 108 }, versSalle = { visible: true, x: 288, y: 344 };
  function reperes(J) {
    const C = J.carte;
    if (C.id === 'restaurant') J.reperes = Q.caramel === 'commande' || Q.caramel === 'servir' ? [C.ego] : Q.caramel === 'cuisine' || Q.caramel === 'refaire' ? [versCuisine] : [];
    else if (C.id === 'cuisine') J.reperes = Q.caramel === 'servir' ? [versSalle] : [];
  }
  const cuisineOuverte = () => !['aVenir', 'commande'].includes(Q.caramel);
  const portesCuisine = () => (cuisineOuverte() ? K().portes.ouvert : K().portes.ferme);

  // ------------------------------------------------------------ la salle : Linguini confie son carnet à Ismae
  function entreeSalle(J) {
    musiqueResto();
    if (Q.linguini === 'attend') Q.linguini = 'dedans';
    tenue(J); reperes(J);
    if (Q.caramel !== 'aVenir') return;
    const C = J.carte, lin = C.linguini, p = J.joueur, S = K().salle;
    J.cinematique = true;
    lin.pauseT = 999; lin.chemin = null; lin.x = p.x + 46; lin.y = p.y - 40;
    J.jouerScript([
      { attendre: 0.3 },
      { dire: S.debut.slice(0, 1) },
      { faire: () => { J.acteurs = [lin]; lin.allerVers([{ x: p.x + 18, y: p.y - 4 }], 90); } },
      { jusqua: () => !lin.chemin },
      { faire: () => { lin.dir = 'left'; p.dir = 'right'; } },
      { dire: S.debut.slice(1) },
      // le tablier, sans texte par-dessus : Linguini le tend, Ismae le prend et l'enfile
      { faire: () => { J.regard = { x: (p.x + lin.x) / 2, y: p.y }; J.zoomer(0.6, 0.6); } }, // gros plan (environ 1,5 fois plus près)
      { attendre: 0.7 },
      { faire: () => tablier.debut(J, lin) },
      { jusqua: () => tablier.fini },
      { attendre: 0.3 },
      { faire: () => { J.zoomer(1, 0.6); J.regard = null; } },
      { dire: S.tablier },
      { dire: S.fin },
    ], () => { J.cinematique = false; J.acteurs = null; Q.caramel = 'commande'; reperes(J); lin.pauseT = 0.5; });
  }
  // Le tablier qui change de mains (2,9 s) : Linguini le sort et le tend à bout de bras (petit saut),
  // il passe dans les mains d'Ismae, qui tourne sur lui-même pour l'enfiler (le tablier apparaît sur lui
  // dans une pluie d'étoiles), puis se retourne vers Linguini, tout fier.
  let imgTablier = null;
  function dessinTablier() {
    if (imgTablier) return imgTablier;
    const rows = ['.s.....s.', '.sWWWWWs.', 's.WWWWW.s', '.WWWWWWW.', '.WWWWWWww', '.WWpppWWw', '.WWpWpWWw', '.WWWWWWWw', '..wwwww..'];
    imgTablier = PX.outline(PX.fromRows(rows, { W: '#f6f4ee', w: '#c8c4bc', s: '#8a8478', p: '#d8d4cc' }), '#1d1626');
    return imgTablier;
  }
  const tablier = {
    actif: false, fini: false, t: 0, lin: null, J: null,
    get sortY() { return this.J ? this.J.joueur.y + 1 : 0; },
    debut(J, lin) {
      Object.assign(this, { actif: true, fini: false, t: 0, lin, J, mis: false });
      if (!J.carte.dynamiques.includes(this)) J.carte.dynamiques.push(this);
      lin.saut = 0.35; Musique.bip(660, 0.03);
    },
    update(dt, J) {
      if (!this.actif) return;
      const t0 = this.t; this.t += dt;
      const p = J.joueur, passe = (s) => t0 < s && this.t >= s;
      if (passe(0.75)) { Musique.bip(880, 0.03); }
      if (this.t > 1.35 && this.t < 2.2) p.dir = ['down', 'left', 'up', 'right'][Math.floor((this.t - 1.35) / 0.11) % 4];
      if (passe(1.95)) { p.tenue = 'serveur'; this.mis = true; Musique.trouve(); for (let k = 0; k < 10; k++) J.particule('etoile', p.x + (k - 5) * 3, p.y - 10 - (k % 3) * 4, { vy: -12 - k, max: 1 }); }
      if (passe(2.25)) { p.dir = 'right'; p.saut = 0.35; this.lin.saut = 0.3; }
      if (this.t > 2.9) { this.actif = false; this.fini = true; }
    },
    draw(g, J) {
      if (!this.actif || this.mis) return;
      const im = dessinTablier(), p = J.joueur, lin = this.lin, t = this.t;
      // de la main de Linguini (bras tendu) à celle d'Ismae, en petit arc
      const a = { x: lin.x - 7, y: lin.y - 15 }, b = { x: p.x + 5, y: p.y - 13 };
      const u = Math.min(1, Math.max(0, (t - 0.45) / 0.5)), e = u * u * (3 - 2 * u);
      let x = a.x + (b.x - a.x) * e, y = a.y + (b.y - a.y) * e - Math.sin(e * Math.PI) * 6;
      if (t > 1.35) { const k = Math.min(1, (t - 1.35) / 0.5); x = b.x + (p.x - b.x) * k; y = b.y + (p.y - 12 - b.y) * k; } // il l'enfile
      if (t < 0.95) { const P = PX.painter(g.canvas); Objets.line(P, lin.x - 3, lin.y - 15, Math.round(x) + 2, Math.round(y) + 1, '#f0c8a0'); } // le bras de Linguini
      g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height / 2));
    },
  };

  // ------------------------------------------------------------ Anton Ego : la commande, l'attente, le dessert
  function parlerEgo(J) {
    if (Q.caramel === 'commande') { prendreCommande(J); return null; }
    if (Q.caramel === 'servir') { servirEgo(J); return null; }
    if (Q.caramel === 'gagne') return K().pnj.ego.apres;
    if (Q.caramel === 'aVenir') return K().pnj.ego.avant;
    return K().ego.attend;
  }
  function prendreCommande(J) {
    const v = Q.vrai || (Q.vrai = PX.rng(Date.now() % 9973).pick(K().commande.variantes));
    J.joueur.dir = 'up';
    J.jouerScript([{ dire: K().commande.intro }, { dire: v.dit.map((l) => ['ego', l]) }], () => {
      Service.carnet(J, { vrai: v.cmd, dit: v.dit, fin: (r) => {
        Q.commande = r; Q.caramel = 'cuisine'; reperes(J);
        J.dire(K().commande.apres);
      } });
    });
  }
  function servirEgo(J) {
    const C = J.carte, ego = C.ego, p = J.joueur;
    J.cinematique = true; p.dir = 'up';
    J.jouerScript([
      { dire: K().table.pose.slice(0, 2) },
      { faire: () => { p.porte = null; Q.caramel = 'deguste'; J.reperes = []; } },
      { dire: K().table.pose.slice(2) },
      { faire: () => ego.dire('?', 1.6) },
      { attendre: 1.8 },
    ], () => Service.note(J, Q.resultat, { fin: (r) => (r.niveau === 'rate' ? renvoi(J) : victoire(J, r)) }));
  }
  function renvoi(J) {
    J.jouerScript([{ dire: K().table.rate }], () => { J.cinematique = false; Q.caramel = 'refaire'; reperes(J); });
  }

  // ------------------------------------------------------------ la cuisine : la rencontre avec Rémy, le dessert
  function entreeCuisine(J) {
    musiqueResto();
    tenue(J); reperes(J);
    const C = J.carte, remy = C.remy, p = J.joueur, R = K().rencontre;
    remy.visible = true;
    if (Q.caramel === 'refaire') { J.jouerScript([{ attendre: 0.3 }, { dire: K().cuisine.refaire }], () => { Q.caramel = 'prepa'; lancerJeu(J); }); return; }
    if (Q.caramel !== 'cuisine') return;
    remy.visible = false;
    J.cinematique = true;
    J.jouerScript([
      { attendre: 0.4 },
      { dire: R.debut },
      { faire: () => { remy.visible = true; remy.saut = 0.4; Musique.couic(); p.allerVers([{ x: remy.x - 2, y: remy.y + 16 }], 46); } },
      { jusqua: () => !p.chemin },
      { faire: () => { p.dir = 'up'; remy.pose = 'parle'; } },
      { dire: R.remy },
      { faire: () => { remy.regarder(J.georges.x); remy.pose = null; } },
      { dire: R.georges },
      { faire: () => { remy.dir = 'down'; remy.pose = 'parle'; Q.caramel = 'prepa'; } },
      { dire: R.pret },
    ], () => { J.cinematique = false; remy.pose = null; lancerJeu(J); });
  }
  function parlerRemy(J) {
    const remy = J.carte.remy;
    if (Q.caramel === 'gagne') return K().apres;
    if (Q.caramel === 'servir') return K().cuisine.servir;
    if (Q.caramel === 'prepa' || Q.caramel === 'refaire') { J.jouerScript([{ dire: K().cuisine.pendant }], () => { Q.caramel = 'prepa'; lancerJeu(J); }); return null; }
    remy.saut = 0.3;
    return null;
  }
  function lancerJeu(J) {
    J.carte.remy.pose = null;
    Service.lancer(J, { cmd: Q.commande.cmd, vrai: Q.vrai.cmd, repete: Q.commande.repete, fin: (r) => {
      Q.resultat = r; Q.caramel = 'servir'; tenue(J); reperes(J);
      J.dire(K().cuisine.apres);
    } });
  }

  // ------------------------------------------------------------ la victoire, dans la salle
  function victoire(J, r) {
    const C = J.carte, remy = C.remy, lin = C.linguini, V = K().victoire;
    J.cinematique = true;
    J.jouerScript([
      { dire: [['ego', K().table.reactions[r.niveau]]] },
      { dire: V.debut },
      { faire: () => { remy.visible = true; remy.saut = 0.4; remy.pose = 'parle'; Musique.couic(); } },
      { dire: V.remy },
      { faire: () => {
        remy.pose = 'joie'; Musique.foule(1);
        for (const e of C.pnj) if (e.visible !== false && e.fixe) for (let k = 0; k < 3; k++) J.particule('coeur', e.x + (k - 1) * 5, e.y - 30, { vy: -12 - k * 3, max: 1.6 });
        if (lin) { lin.pauseT = 999; lin.chemin = null; lin.allerVers([{ x: J.joueur.x + 18, y: J.joueur.y + 6 }], 90); }
      } },
      { attendre: 1.2 },
      { dire: V.salle },
      { faire: () => { remy.pose = null; Musique.victoire(); Indices.gagner(4, () => apres(J)); } },
    ]);
  }
  function apres(J) {
    Q.caramel = 'gagne';
    J.cinematique = false;
    tenue(J); reperes(J);
    const lin = J.carte.linguini;
    if (lin) lin.pauseT = 0.5;
    J.dire(K().apres, () => Indices.suite(K().suite));
  }

  return { init, repliques, entreeSalle, entreeCuisine, parlerRemy, lancerJeu, cuisineOuverte, portesCuisine, dev: { victoire, servirEgo } };
})();
