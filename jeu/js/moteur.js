// =====================================================================
//  moteur.js — boucle de jeu : affichage pixel, caméra, commandes
//  clavier et tactiles, collisions, interactions, dialogues, portes,
//  éclairage du soir, eau animée, fumées, particules.
// =====================================================================
'use strict';

const Jeu = (() => {
  const J = { input: { x: 0, y: 0, run: false, analog: false }, trace: [], particules: [], pnj: [] };
  const V = { w: 320, h: 200, s: 3 };
  const cam = { x: 0, y: 0 };
  const fabriques = {}; // id de carte -> fonction qui construit la carte
  const cache = {};
  let ecran, eg, buf, bg, lum, lg, vignette;
  let carte = null, dialogue = null, transition = null, cible = null, t = 0, last = 0, actif = false;
  const debug = location.hash === '#debug';
  // #test : la boucle continue même quand la page est en arrière-plan (sert aux vérifications)
  const image = location.hash.startsWith('#test') ? (f) => setTimeout(() => f(performance.now()), 16) : (f) => requestAnimationFrame(f);
  const $ = (id) => document.getElementById(id);

  // ------------------------------------------------------------ écran
  // zoom : 1 = vue normale ; plus grand = on voit plus loin (dézoom de la course-poursuite)
  let zoom = 1, zoomAnim = null;
  const echelle = (cw, ch, z) => Math.max(z > 1 ? 2 : 1, Math.round(Math.min(cw, ch) / (250 * z)));
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cw = Math.round(innerWidth * dpr), ch = Math.round(innerHeight * dpr);
    ecran.width = cw; ecran.height = ch;
    V.s = echelle(cw, ch, zoom);
    V.w = Math.ceil(cw / V.s); V.h = Math.ceil(ch / V.s);
    buf.width = V.w; buf.height = V.h; lum.width = V.w; lum.height = V.h;
    eg.imageSmoothingEnabled = false; bg.imageSmoothingEnabled = false;
    vignette = PX.canvas(V.w, V.h);
    const vg = vignette.getContext('2d');
    const gr = vg.createRadialGradient(V.w / 2, V.h / 2, Math.min(V.w, V.h) * 0.35, V.w / 2, V.h / 2, Math.max(V.w, V.h) * 0.75);
    gr.addColorStop(0, 'rgba(10,6,20,0)'); gr.addColorStop(1, 'rgba(10,6,20,0.45)');
    vg.fillStyle = gr; vg.fillRect(0, 0, V.w, V.h);
    if (carte) camera(true);
  }

  // ------------------------------------------------------------ commandes
  const keys = new Set();
  const KEYMAP = {
    up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'], left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'],
  };
  const touch = { x: 0, y: 0, run: false };
  function initCommandes() {
    addEventListener('keydown', (e) => {
      if (J.overlay) return; // une fenêtre (carnet, victoire…) gère son propre clavier
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      keys.add(e.code);
      if (['Space', 'Enter', 'KeyE', 'NumpadEnter'].includes(e.code)) action();
    });
    addEventListener('keyup', (e) => keys.delete(e.code));
    addEventListener('blur', () => keys.clear());

    // joystick flottant : on pose le pouce n'importe où sur l'écran de jeu
    // (le clavier ci-dessus ne sert qu'aux tests sur ordinateur)
    const base = $('joy'), knob = $('joy-knob');
    let jid = null, ox = 0, oy = 0;
    // position d'un doigt (ou de la souris) en pixels du jeu
    const versJeu = (e) => ({ x: (e.clientX * ecran.width) / innerWidth / V.s, y: (e.clientY * ecran.height) / innerHeight / V.s });
    J.versJeu = versJeu;
    ecran.addEventListener('pointerdown', (e) => {
      if (retrait > 0.05 && !dialogue) return; // l'image du mini-jeu reprend sa place après les explications
      // un mini-jeu qui se manipule au doigt ou à la souris (l'assemblage du bonhomme de neige)
      if (J.vue && J.vue.pointeur && !dialogue) {
        try { ecran.setPointerCapture(e.pointerId); } catch (_) { /* rien */ }
        J.vue.pointeur('down', versJeu(e), e); return;
      }
      if (dialogue || (J.vue && !J.vue.joystick)) { action(); return; } // pendant le tir à l'arc, toucher l'écran = tirer (une vue « joystick » garde le joystick)
      // à l'horizontale, le pouce gauche marche et le pouce droit reste sur les boutons
      if (jid !== null || e.clientX > innerWidth * 0.62) return;
      jid = e.pointerId; ox = e.clientX; oy = e.clientY;
      base.style.left = ox + 'px'; base.style.top = oy + 'px'; base.hidden = false;
      knob.style.transform = 'translate(-50%,-50%)';
      try { ecran.setPointerCapture(jid); } catch (_) { /* rien */ }
    });
    ecran.addEventListener('pointermove', (e) => {
      if (J.vue && J.vue.pointeur) { J.vue.pointeur('move', versJeu(e), e); return; }
      if (e.pointerId !== jid) return;
      let dx = e.clientX - ox, dy = e.clientY - oy;
      const R = 46, d = Math.hypot(dx, dy);
      if (d > R) { dx = (dx / d) * R; dy = (dy / d) * R; }
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      if (d < 7) { touch.x = touch.y = 0; } else { touch.x = dx / R; touch.y = dy / R; }
    });
    const fin = (e) => {
      if (J.vue && J.vue.pointeur) J.vue.pointeur('up', versJeu(e), e);
      if (e.pointerId !== jid) return;
      jid = null; base.hidden = true; touch.x = touch.y = 0;
    };
    ecran.addEventListener('pointerup', fin);
    ecran.addEventListener('pointercancel', fin);
    J.relacher = () => { jid = null; base.hidden = true; touch.x = touch.y = 0; keys.clear(); };
    const btnA = $('btn-a'), btnB = $('btn-b');
    btnA.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); btnA.classList.add('appui'); action(); });
    btnA.addEventListener('pointerup', () => btnA.classList.remove('appui'));
    btnA.addEventListener('pointerleave', () => btnA.classList.remove('appui'));
    btnB.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); touch.run = !touch.run; btnB.classList.toggle('actif', touch.run); });
    $('dialogue').addEventListener('pointerdown', (e) => { e.preventDefault(); action(); });
    const son = $('btn-son');
    const majSon = () => { son.classList.toggle('coupe', !Musique.actif()); son.setAttribute('aria-label', Musique.actif() ? 'Couper la musique' : 'Remettre la musique'); };
    son.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); Musique.basculer(); majSon(); });
    majSon();
  }
  function lireCommandes() {
    const k = (n) => KEYMAP[n].some((c) => keys.has(c));
    let x = (k('right') ? 1 : 0) - (k('left') ? 1 : 0), y = (k('down') ? 1 : 0) - (k('up') ? 1 : 0);
    const i = J.input;
    if (x || y) { i.x = x; i.y = y; i.analog = false; i.run = keys.has('ShiftLeft') || keys.has('ShiftRight'); }
    else { i.x = touch.x; i.y = touch.y; i.analog = false; i.run = touch.run; }
    if (J.sprint) i.run = true; // pendant la course-poursuite, Ismae court tout seul
  }

  // ------------------------------------------------------------ collisions
  function bloqueRect(x, y, w, h, ent) {
    if (x < 0 || y < 0 || x + w > carte.w || y + h > carte.h) return true;
    for (const s of carte.solides) if (x < s.x + s.w && x + w > s.x && y < s.y + s.h && y + h > s.y) return true;
    // les habitants bloquent le passage d'Ismae (pas celui de Georges)
    if (ent === J.joueur) for (const e of J.pnj) {
      if (!e.bloquant) continue;
      if (x < e.x + 5 && x + w > e.x - 5 && y < e.y + 1 && y + h > e.y - 4) return true;
    }
    return false;
  }
  const bloqueEnt = (e, x, y) => bloqueRect(x - e.hb.w / 2, y - e.hb.h + 1, e.hb.w, e.hb.h, e);
  J.libre = (x, y) => !bloqueRect(x - 5, y - 5, 10, 6, null); // un personnage tiendrait-il debout ici ?
  J.deplacer = (e, dx, dy) => {
    if (dx) {
      if (!bloqueEnt(e, e.x + dx, e.y)) e.x += dx;
      else if (!dy) for (let k = 1; k <= 5; k++) { // glisse le long des coins
        if (!bloqueEnt(e, e.x + dx, e.y - k)) { e.y -= Math.min(k, Math.abs(dx)); break; }
        if (!bloqueEnt(e, e.x + dx, e.y + k)) { e.y += Math.min(k, Math.abs(dx)); break; }
      }
    }
    if (dy) {
      if (!bloqueEnt(e, e.x, e.y + dy)) e.y += dy;
      else if (!dx) for (let k = 1; k <= 6; k++) {
        if (!bloqueEnt(e, e.x - k, e.y + dy)) { e.x -= Math.min(k, Math.abs(dy)); break; }
        if (!bloqueEnt(e, e.x + k, e.y + dy)) { e.x += Math.min(k, Math.abs(dy)); break; }
      }
    }
  };
  J.bloque = () => !!dialogue || !!transition || !!script || !!J.cinematique;
  J.surEscalier = (e) => (carte.escaliers || []).some((s) => e.x > s.x && e.x < s.x + s.w && e.y > s.y && e.y < s.y + s.h);
  // la glace (lac gelé) : rectangles { x, y, w, h } ou ellipses { cx, cy, rx, ry } ; on y glisse
  J.surGlace = (e) => (carte.glaces || []).some((z) => (z.rx ? ((e.x - z.cx) / z.rx) ** 2 + ((e.y - z.cy) / z.ry) ** 2 < 1 : e.x > z.x && e.x < z.x + z.w && e.y > z.y && e.y < z.y + z.h));
  J.particule = (type, x, y, o = {}) => J.particules.push(Object.assign({ type, x, y, vx: 0, vy: 0, life: 0, max: 1.5 }, o));

  // ------------------------------------------------------------ dialogues
  // src : clé de CONFIG.textes, ou tableau de lignes ('texte' ou ['qui', 'texte'])
  function ouvrirDialogue(src, fin) {
    let lignes = typeof src === 'string' ? CONFIG.textes[src] : src;
    if (!lignes || !lignes.length) { if (fin) fin(); return; }
    // (jamais d'émoji dans une bulle : ça fait tache à côté du pixel art)
    const net = (t) => String(t).replace(/\s*\p{Extended_Pictographic}\uFE0F?/gu, '');
    lignes = lignes.map((l) => (Array.isArray(l) ? { qui: l[0], texte: net(l[1]) } : { qui: null, texte: net(l) }));
    dialogue = { lignes, i: 0, n: 0, fin };
    $('dialogue').hidden = false; document.body.classList.add('parle');
    majLigne();
  }
  function majLigne() {
    const l = dialogue.lignes[dialogue.i];
    const p = l.qui && CONFIG.personnages[l.qui];
    const nom = $('dlg-nom'), por = $('dlg-portrait');
    nom.hidden = !p;
    if (p) { nom.textContent = p.nom; nom.style.setProperty('--teinte', p.couleur); }
    const img = l.qui && Entites.portrait(l.qui);
    por.hidden = !img;
    if (img) {
      // on cadre la tête et le buste (le haut de l'image) et on remplit le cadre
      const grand = img.height > 24;
      const sy = grand ? Math.max(0, img.height - 32) : 0, h = grand ? Math.min(20, img.height - sy) : img.height;
      const marge = 2;
      por.width = img.width + marge * 2; por.height = Math.round((img.width + marge * 2) * 0.88);
      const g = por.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, por.width, por.height);
      g.drawImage(img, 0, sy, img.width, h, marge, por.height - h, img.width, h);
    }
    $('dialogue').classList.toggle('narration', !p);
    dialogue.qui = l.qui;
    majDialogue();
  }
  // La boîte de dialogue reste toujours en bas de l'écran. Si elle recouvre Ismae, Georges, celui qui parle
  // ou un acteur de la scène (J.acteurs), c'est la scène qui remonte un peu (la caméra descend, voir vise()).
  J.acteurs = null;
  function acteursVus() {
    const liste = [J.joueur, J.georges].concat(J.acteurs || []);
    if (dialogue && dialogue.qui) for (const e of J.pnj || []) if (e.id === dialogue.qui) liste.push(e);
    return liste.filter((e) => e && e.visible !== false && e.x !== undefined);
  }
  // la boîte de dialogue, en pixels du jeu (null si elle est fermée)
  function boiteJeu() {
    const el = $('dialogue');
    if (!dialogue || el.hidden) return null;
    const r = el.getBoundingClientRect(), k = ecran.height / innerHeight / V.s;
    return { l: r.left * k, r: r.right * k, t: r.top * k };
  }
  function majDialogue() {
    const l = dialogue.lignes[dialogue.i].texte;
    $('dlg-texte').textContent = l.slice(0, Math.floor(dialogue.n));
    $('dlg-suite').hidden = dialogue.n < l.length;
  }
  function fermerDialogue() {
    const f = dialogue.fin;
    dialogue = null;
    $('dialogue').hidden = true; document.body.classList.remove('parle');
    if (f) f();
  }
  function action() {
    if (!actif || transition || J.overlay) return;
    if (dialogue) {
      const l = dialogue.lignes[dialogue.i].texte;
      if (dialogue.n < l.length) dialogue.n = l.length;
      else if (++dialogue.i >= dialogue.lignes.length) { fermerDialogue(); return; }
      else { dialogue.n = 0; majLigne(); return; }
      majDialogue();
      return;
    }
    if (J.vue) { if (J.vue.action) J.vue.action(J); return; }
    if (script || J.cinematique) return;
    if (cible) {
      if (cible.chat) {
        for (let k = 0; k < 3; k++) J.particule('coeur', cible.chat.x + (k - 1) * 5, cible.chat.y - 14, { vy: -14 - k * 3, max: 1.2 });
        if (cible.chat === J.georges) J.georges.reaction = 1.5;
        Musique.miaou(cible.chat.aigu || 1);
      }
      if (cible.action) cible.action(J);
      const lignes = cible.dialogue ? cible.dialogue(J) : cible.texte;
      if (lignes) ouvrirDialogue(lignes);
    }
  }
  J.dire = ouvrirDialogue;

  // ------------------------------------------------------------ scènes scriptées
  // étapes : { dire: lignes } { attendre: secondes } { faire: fn } { jusqua: fn -> bool }
  let script = null;
  J.jouerScript = (etapes, fin) => { script = { etapes, i: 0, t: 0, fin, attente: false }; };
  function majScript(dt) {
    while (script) {
      const e = script.etapes[script.i];
      if (!e) { const f = script.fin; script = null; if (f) f(J); return; }
      if (e.dire) {
        if (!script.attente) { script.attente = true; const s = script; ouvrirDialogue(e.dire, () => { s.attente = false; s.i++; }); }
        return;
      }
      if (e.attendre !== undefined) { script.t += dt; if (script.t < e.attendre) return; script.t = 0; script.i++; continue; }
      if (e.faire) { e.faire(J); script.i++; continue; }
      if (e.jusqua) { if (!e.jusqua(J)) return; script.i++; continue; }
      script.i++;
    }
  }
  J.systemes = [];

  // ------------------------------------------------------------ cartes et portes
  J.enregistrerCarte = (id, fn) => { fabriques[id] = fn; };
  function obtenirCarte(id) { return cache[id] || (cache[id] = fabriques[id]()); }
  function placer(id, arrivee) {
    carte = obtenirCarte(id);
    J.carte = carte;
    const a = carte.arrivees[arrivee];
    const p = J.joueur;
    p.x = a.x; p.y = a.y; p.dir = a.dir;
    const back = { down: [0, -1], up: [0, 1], left: [1, 0], right: [-1, 0] }[a.dir];
    let gx = a.x + back[0] * 16, gy = a.y + back[1] * 16;
    if (bloqueEnt(J.georges, gx, gy)) { gx = a.x; gy = a.y; }
    J.georges.x = gx; J.georges.y = gy; J.georges.etat = 'marche';
    J.trace = [{ x: gx, y: gy }, { x: a.x, y: a.y }];
    J.pnj = carte.pnj;
    J.particules = []; J.acteurs = null;
    Musique.etouffer(carte.ambiance === 'interieur' || carte.ambiance === 'magasin');
    camera(true);
    if (J.onCarte) J.onCarte(carte);
    if (carte.onEntree) carte.onEntree(J);
  }
  J.teleporter = (id, arrivee) => placer(id, arrivee); // sans fondu (reprise d'une partie)
  J.allerA = (id, arrivee) => {
    if (transition) return;
    transition = { t: 0, phase: 'out', cb: () => placer(id, arrivee) };
  };
  function verifierPortes() {
    const p = J.joueur;
    for (const d of carte.portes) {
      if (p.x > d.x && p.x < d.x + d.w && p.y > d.y && p.y < d.y + d.h && p.dir === d.sens && p.moving) {
        if (d.condition && !d.condition()) continue;
        J.allerA(d.vers, d.arrivee);
        return;
      }
    }
  }

  // ------------------------------------------------------------ caméra
  // vue (w × h) centrée sur Ismae (ou sur J.regard pendant une scène), sans sortir de la carte
  J.regard = null;
  function vise(w, h) {
    const p = J.regard || J.joueur;
    let tx = p.x - w / 2, ty = p.y - 24 - h / 2;
    tx = carte.w <= w ? (carte.w - w) / 2 : Math.max(0, Math.min(carte.w - w, tx));
    ty = carte.h <= h ? (carte.h - h) / 2 : Math.max(0, Math.min(carte.h - h, ty));
    // pendant un dialogue : la scène remonte juste assez pour que personne ne soit caché par la boîte
    const B = !J.vue && boiteJeu();
    if (B) {
      let bas = -1e9, haut = 1e9;
      for (const e of acteursVus()) {
        const sol = e.y - (e.h || 0), l = e.largeur || 12; // (Rémy, Jiminy : perchés sur un meuble)
        if (e.x + l - tx < B.l || e.x - l - tx > B.r) continue; // pas au-dessus de la boîte
        if (sol < ty - 20 || sol > ty + h + 40) continue; // loin de l'écran : il ne compte pas
        bas = Math.max(bas, sol + 4); haut = Math.min(haut, sol - (e.hauteur || 36));
      }
      const besoin = bas - (B.t - 6);
      if (besoin > ty) ty = Math.max(ty, Math.min(besoin, haut - 4, carte.h - B.t)); // sans couper une tête, ni montrer sous la carte plus que la boîte ne cache
    }
    return { x: tx, y: ty };
  }
  function camera(snap) {
    const v = vise(V.w, V.h);
    if (snap) { cam.x = v.x; cam.y = v.y; return; }
    const k = Math.min(1, J.dt * 7);
    cam.x += (v.x - cam.x) * k; cam.y += (v.y - cam.y) * k;
  }
  // changement de zoom en douceur : on calcule toujours l'image à la plus petite échelle
  // (la plus large) et on en recadre une partie qui s'agrandit ou se resserre
  J.zoomer = (z, duree = 0.8) => {
    if (z === zoom && !zoomAnim) return;
    if (zoomAnim && zoomAnim.z !== undefined) { zoom = zoomAnim.z; resize(); }
    zoomAnim = null;
    const s = echelle(ecran.width, ecran.height, z);
    if (s < V.s) { const de = { x: cam.x, y: cam.y, s: V.s }; zoom = z; resize(); zoomAnim = { de, t: 0, duree }; }
    else if (s > V.s) zoomAnim = { vers: s, z, t: 0, duree };
    else zoom = z;
  };
  J.secousse = 0;     // secousse de l'écran (secondes restantes)
  J.reperes = [];     // personnages signalés par une flèche quand ils sortent de l'écran

  // ------------------------------------------------------------ mise à jour
  function update(dt) {
    t += dt; J.t = t; J.dt = dt;
    lireCommandes();
    const p = J.joueur;
    const ox = p.x, oy = p.y;
    p.update(dt, J);
    const last = J.trace[J.trace.length - 1];
    if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 0.75) { J.trace.push({ x: p.x, y: p.y }); if (J.trace.length > 400) J.trace.shift(); }
    void ox; void oy;
    J.georges.update(dt, J);
    for (const e of J.pnj) e.update && e.update(dt, J);
    for (const d of carte.dynamiques) d.update && d.update(dt, J);
    for (const s of J.systemes) s(dt, J);
    if (J.vue && J.vue.update && !(dialogue && J.vue.reduire)) J.vue.update(dt, J); // un mini-jeu attend qu'on ait lu ses explications
    majScript(dt);
    if (dialogue) {
      const l = dialogue.lignes[dialogue.i].texte;
      if (dialogue.n < l.length) {
        const avant = Math.floor(dialogue.n);
        dialogue.n = Math.min(l.length, dialogue.n + dt * 46);
        if (Math.floor(dialogue.n / 3) > Math.floor(avant / 3)) Musique.bip(dialogue.qui ? (CONFIG.personnages[dialogue.qui] || {}).bip || 620 : 480);
        majDialogue();
      }
    }
    // la musique est plus forte près de la scène des chats musiciens (on peut la suivre dans la rue)
    if (carte.sourceMusique) {
      const d = Math.hypot(p.x - carte.sourceMusique.x, p.y - carte.sourceMusique.y);
      Musique.proximite(Math.max(0, Math.min(1, 1 - (d - 60) / 640)));
    } else Musique.proximite(0);
    if (!J.bloque()) verifierPortes();
    if (transition) {
      transition.t += dt;
      if (transition.phase === 'out' && transition.t > 0.32) { transition.cb(); transition.phase = 'in'; transition.t = 0; }
      else if (transition.phase === 'in' && transition.t > 0.32) transition = null;
    }
    // cible d'interaction devant Ismae
    cible = null;
    if (!J.bloque() && !J.sprint) { // pendant la course-poursuite, on ne s'arrête pas pour regarder les rayons
      const f = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[p.dir];
      const pr = { x: p.x + f[0] * 9 - 7, y: p.y + f[1] * 8 - 9, w: 14, h: 14 };
      let best = 1e9;
      const zones = carte.zones.concat(J.pnj.filter((e) => (e.texte || e.dialogue) && e.zone).map((e) => e.zone()), [J.georges.zone()]).filter(Boolean);
      for (const z of zones) {
        if (pr.x < z.x + z.w && pr.x + pr.w > z.x && pr.y < z.y + z.h && pr.y + pr.h > z.y) {
          const d = Math.hypot(z.x + z.w / 2 - p.x, z.y + z.h / 2 - p.y);
          if (d < best) { best = d; cible = z; }
        }
      }
    }
    $('btn-a').classList.toggle('dispo', !!cible || !!dialogue);
    // particules
    if (carte.ambiance !== 'interieur') {
      for (const f of carte.fumees) {
        f.t -= dt;
        if (f.t < 0) { f.t = 0.5 + Math.random() * 0.4; if (Math.abs(f.x - cam.x - V.w / 2) < V.w && Math.abs(f.y - cam.y - V.h / 2) < V.h) J.particule('fumee', f.x, f.y, { vx: f.vx !== undefined ? f.vx + Math.random() * 2 - 1 : 5 + Math.random() * 3, vy: f.vy || -9, max: 3.2 }); }
      }
      // neige : partout dans la rue ; dans la forêt, seulement près du chemin des montagnes (carte.neige(J) = 0 à 1)
      const kn = carte.neige === undefined ? 1 : typeof carte.neige === 'function' ? carte.neige(J) : +carte.neige;
      if (CONFIG.neige && kn > 0 && Math.random() < dt * 40 * kn) J.particule('neige', cam.x + Math.random() * (V.w + 60) - 30, cam.y - 4, { vx: -4 + Math.random() * 3, vy: 14 + Math.random() * 10, max: 30 });
      // feuilles qui tombent des arbres (forêt)
      if (carte.feuilles && Math.random() < dt * carte.feuilles) {
        const col = ['#d8892e', '#e8b54a', '#b85a2a', '#8fae4a', '#c8702e'][Math.floor(Math.random() * 5)];
        J.particule('feuille', cam.x + Math.random() * (V.w + 40) - 20, cam.y - 4, { vx: 3 + Math.random() * 6, vy: 9 + Math.random() * 6, max: 30, col, ph: Math.random() * 6 });
      }
    }
    for (const q of J.particules) {
      q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.type === 'neige') q.x += Math.sin(t * 2 + q.y * 0.1) * 0.15;
      else if (q.type === 'feuille') q.x += Math.sin(t * 2.6 + q.ph) * 0.45;
    }
    J.particules = J.particules.filter((q) => q.life < q.max && !((q.type === 'neige' || q.type === 'feuille') && q.y > cam.y + V.h + 4));
    camera(false);
  }

  // ------------------------------------------------------------ dessin
  const LUM = {
    lamp: '#ffc874', halo: '#ffe2a0', shop: '#ffb05a', win: '#ffc66a', neon: '#cfe6ff', tree: '#ffd58a', xmas: '#ffdf9a', boat: '#ffc870', rose: '#ff7ab8',
    feu: '#ffa048', luciole: '#e8ff90',
  };
  const lumCache = {};
  function sprLum(r, k) {
    const key = r + k;
    if (lumCache[key]) return lumCache[key];
    const c = PX.canvas(r * 2, r * 2), g = c.getContext('2d');
    const gr = g.createRadialGradient(r, r, 0, r, r, r);
    const col = LUM[k] || LUM.lamp;
    gr.addColorStop(0, PX.rgba(col, 1)); gr.addColorStop(0.45, PX.rgba(col, 0.55)); gr.addColorStop(1, PX.rgba(col, 0));
    g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2);
    return (lumCache[key] = c);
  }
  // crepuscule : la forêt en fin de journée, plus claire que la rue le soir, avec les mêmes lumières chaudes
  // chaud : la salle du restaurant, aux bougies ; cuisine : sa cuisine, sous les lampes (les deux ont leurs lumières)
  const AMB = { soir: '#a39fcb', jour: '#fff6ea', interieur: '#f1f3fb', foret: '#f6ecd6', crepuscule: '#c7a9c3', chaud: '#b0948e', cuisine: '#d2c2ba', magasin: '#d9dbe8', nuit: '#7e7cb8' };

  let eauTiles = null;
  function tuilesEau() {
    const r = PX.rng(42);
    return [0, 1].map((k) => {
      const c = PX.canvas(160, 48), P = PX.painter(c);
      for (let n = 0; n < 34; n++) {
        const x = r.int(160), y = r.int(16) * 3, l = 2 + r.int(5);
        P.rect(x, y, l, 1, k ? 'rgba(160,205,240,0.35)' : 'rgba(110,160,210,0.45)');
        if (r.chance(0.3)) P.rect(x + 1, y + 1, Math.max(1, l - 2), 1, 'rgba(40,70,120,0.5)');
      }
      return c;
    });
  }

  function render() {
    const g = bg;
    let cx = Math.round(cam.x), cy = Math.round(cam.y);
    if (J.secousse > 0) { cx += Math.round((Math.random() - 0.5) * 4); cy += Math.round((Math.random() - 0.5) * 3); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = carte.fond; g.fillRect(0, 0, V.w, V.h);
    g.setTransform(1, 0, 0, 1, -cx, -cy);
    g.drawImage(carte.sol, 0, 0);
    // quand la scène remonte pour un dialogue et qu'on voit sous le bas de la carte : le sol continue (en miroir)
    // plutôt qu'une bande noire
    const sous = cy + V.h - carte.h;
    if (sous > 0) { const k = Math.min(carte.h, sous + 2); g.save(); g.translate(0, 2 * carte.h); g.scale(1, -1); g.drawImage(carte.sol, 0, carte.h - k, carte.w, k, 0, carte.h - k, carte.w, k); g.restore(); }
    // eau animée
    if (!eauTiles) eauTiles = tuilesEau();
    for (const e of carte.eaux) {
      const x0 = Math.max(e.x, cx), x1 = Math.min(e.x + e.w, cx + V.w), y0 = Math.max(e.y, cy), y1 = Math.min(e.y + e.h, cy + V.h);
      if (x1 <= x0 || y1 <= y0) continue;
      g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
      eauTiles.forEach((tile, k) => {
        const off = Math.floor((t * (k ? -7 : 5)) % 160);
        for (let yy = e.y + Math.floor((y0 - e.y) / 48) * 48; yy < y1; yy += 48)
          for (let xx = e.x + off - 160 + Math.floor((x0 - e.x) / 160) * 160; xx < x1; xx += 160) g.drawImage(tile, xx, yy + k * 1);
      });
      g.restore();
    }
    // objets + personnages triés en profondeur
    const vis = carte.objets.filter((o) => o.x < cx + V.w && o.x + o.img.width > cx && o.y < cy + V.h && o.y + o.img.height > cy);
    const list = vis.concat(J.pnj, carte.dynamiques, [J.joueur, J.georges]);
    list.sort((a, b) => a.sortY - b.sortY);
    for (const o of list) { if (o.draw) o.draw(g, J); else g.drawImage(o.img, o.x, o.y); }
    // silhouettes visibles derrière les bâtiments
    g.globalAlpha = 0.32; J.georges.draw(g); J.joueur.draw(g); g.globalAlpha = 1;
    // ampoules qui scintillent
    for (let i = 0; i < carte.scintille.length; i++) {
      const [x, y] = carte.scintille[i];
      if (x < cx - 2 || x > cx + V.w + 2 || y < cy - 2 || y > cy + V.h + 2) continue;
      const on = Math.sin(t * 2.2 + i * 1.7) > -0.2;
      g.fillStyle = on ? '#fff3c0' : '#c98a3c'; g.fillRect(x, y, 1, 1);
    }
    for (const d of carte.dessus) g.drawImage(d.img, d.x, d.y);
    // particules
    for (const q of J.particules) {
      const a = 1 - q.life / q.max;
      if (q.type === 'coeur') { g.globalAlpha = Math.min(1, a * 2); Entites.poser(g, Entites.SPR.coeur, q.x, q.y); }
      else if (q.type === 'note') { g.globalAlpha = Math.min(1, a * 2.5); g.drawImage(Entites.SPR.notes[q.v || 0], Math.round(q.x + Math.sin(q.life * 4 + q.y) * 2), Math.round(q.y)); }
      else if (q.type === 'etoile') { g.globalAlpha = a; g.drawImage(Entites.SPR.etoile, Math.round(q.x + Math.cos(q.life * 9) * 6), Math.round(q.y + Math.sin(q.life * 9) * 2)); }
      else if (q.type === 'goutte') { g.globalAlpha = a; g.fillStyle = q.col || '#bfe6f4'; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); }
      else if (q.type === 'grosCoeur') { g.globalAlpha = Math.min(1, a * 2); Entites.poser(g, Entites.SPR.grosCoeur, q.x, q.y + Math.round(Math.sin(q.life * 6))); }
      else if (q.type === 'z') { g.globalAlpha = a; g.drawImage(Entites.SPR.z, Math.round(q.x + Math.sin(q.life * 3) * 2), Math.round(q.y - q.life * 8)); }
      else if (q.type === 'fumee') {
        g.globalAlpha = a * 0.55; g.fillStyle = '#c9c4d6';
        const r = 1 + Math.floor(q.life * 1.2);
        g.fillRect(Math.round(q.x - r), Math.round(q.y - r + 1), r * 2, r * 2 - 1); g.fillRect(Math.round(q.x - r + 1), Math.round(q.y - r), r * 2 - 2, r * 2 + 1);
      } else if (q.type === 'feuille') {
        g.globalAlpha = 0.95; g.fillStyle = q.col;
        const fx = Math.round(q.x), fy = Math.round(q.y), k = Math.floor(q.life * 4 + q.ph) % 3;
        g.fillRect(fx, fy, k === 1 ? 1 : 2, k === 1 ? 2 : 1);
      } else if (q.type === 'neige') { g.globalAlpha = 0.9; g.fillStyle = '#f4f6ff'; g.fillRect(Math.round(q.x), Math.round(q.y), q.vy > 20 ? 2 : 1, q.vy > 20 ? 2 : 1); }
      g.globalAlpha = 1;
    }
    // éclairage : on assombrit la scène puis on rallume autour des sources de lumière
    const amb = CONFIG.ambiance === 'jour' && carte.ambiance === 'soir' ? 'jour' : carte.ambiance;
    lg.setTransform(1, 0, 0, 1, 0, 0);
    lg.globalCompositeOperation = 'source-over';
    lg.fillStyle = AMB[amb]; lg.fillRect(0, 0, V.w, V.h);
    if (amb === 'soir' || amb === 'crepuscule' || amb === 'chaud' || amb === 'cuisine' || amb === 'magasin' || amb === 'nuit') {
      lg.globalCompositeOperation = 'lighter';
      lg.setTransform(1, 0, 0, 1, -cx, -cy);
      for (let i = 0; i < carte.lumieres.length; i++) {
        const L = carte.lumieres[i];
        if (L.x + L.r < cx || L.x - L.r > cx + V.w || L.y + L.r < cy || L.y - L.r > cy + V.h) continue;
        const fl = L.k === 'lamp' ? Math.sin(t * 9 + i) * 0.6 : L.k === 'feu' ? Math.sin(t * 13 + i) * 2 + Math.sin(t * 7.3) * 1.5 : 0;
        const r = Math.round(L.r + fl);
        lg.globalAlpha = L.k === 'win' ? 0.55 : 0.8;
        lg.drawImage(sprLum(r, L.k), Math.round(L.x - r), Math.round(L.y - r));
      }
      lg.globalAlpha = 1;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'multiply';
      g.drawImage(lum, 0, 0);
      // halos et reflets dans l'eau (ajout de lumière)
      g.globalCompositeOperation = 'lighter';
      g.setTransform(1, 0, 0, 1, -cx, -cy);
      for (const L of carte.lumieres) {
        if (L.k !== 'halo' && L.k !== 'neon' && L.k !== 'xmas' && L.k !== 'rose' && L.k !== 'feu') continue;
        if (Math.abs(L.x - cx - V.w / 2) > V.w || Math.abs(L.y - cy - V.h / 2) > V.h) continue;
        g.globalAlpha = 0.28; const r = L.k === 'halo' ? 12 : L.k === 'feu' ? 22 + Math.round(Math.sin(t * 11) * 1.5) : 16;
        g.drawImage(sprLum(r, L.k), Math.round(L.x - r), Math.round(L.y - r));
      }
      for (const e of carte.eaux) for (const L of carte.lumieres) {
        if (L.k !== 'halo' || L.y > e.y || L.y < e.y - 260 || L.x < cx - 10 || L.x > cx + V.w + 10) continue;
        const dist = e.y - L.y;
        for (let i = 0; i < 9; i++) {
          const yy = e.y + 4 + i * 4 + Math.floor(dist / 12);
          const xx = Math.round(L.x + Math.sin(t * 2.5 + i * 1.3) * 2);
          g.globalAlpha = 0.5 - i * 0.05; g.fillStyle = '#ffcf80';
          g.fillRect(xx - 2 + (i % 2), yy, 4 - (i % 2) * 2, 1);
        }
      }
      for (let i = 0; i < carte.scintille.length; i++) {
        const [x, y] = carte.scintille[i];
        if (x < cx || x > cx + V.w || y < cy || y > cy + V.h || Math.sin(t * 2.2 + i * 1.7) < 0.3) continue;
        g.globalAlpha = 0.5; g.drawImage(sprLum(3, 'xmas'), x - 3, y - 3);
      }
      g.globalAlpha = 1;
    } else if (amb !== 'interieur') {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(lum, 0, 0);
    }
    g.globalCompositeOperation = 'source-over';
    g.setTransform(1, 0, 0, 1, 0, 0);
    // ce qui brille par-dessus l'éclairage (les lucioles de la forêt…)
    if (carte.apresLumiere) { g.setTransform(1, 0, 0, 1, -cx, -cy); carte.apresLumiere(g, J, sprLum); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    if (amb !== 'interieur') g.drawImage(vignette, 0, 0);
    // bulle « ! » au-dessus d'Ismae quand on peut interagir
    g.setTransform(1, 0, 0, 1, -cx, -cy);
    if (cible && !J.bloque()) Entites.poser(g, Entites.SPR.bulle, J.joueur.x, J.joueur.y - Entites.SPR.ismae.down.idle.height + 1 - Math.round(Math.abs(Math.sin(t * 4)) * 2));
    if (debug) {
      g.lineWidth = 1;
      g.strokeStyle = 'rgba(255,60,60,0.8)'; carte.solides.forEach((s) => g.strokeRect(s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1));
      g.strokeStyle = 'rgba(60,255,120,0.8)'; carte.zones.forEach((s) => g.strokeRect(s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1));
      g.strokeStyle = 'rgba(80,160,255,0.9)'; carte.portes.forEach((s) => g.strokeRect(s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1));
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    // flèches vers les personnages hors de l'écran (Loane pendant la poursuite)
    for (const e of J.reperes) {
      if (!e.visible) continue;
      const ex = e.x - cx, ey = e.y - 14 - cy;
      if (ex > 4 && ex < V.w - 4 && ey > 4 && ey < V.h - 4) continue;
      const mx = Math.max(10, Math.min(V.w - 10, ex)), my = Math.max(12, Math.min(V.h - 12, ey));
      const a = Math.atan2(ey - my, ex - mx), pulse = Math.sin(t * 8) > 0 ? 1 : 0;
      g.fillStyle = '#2a1a2e';
      for (let k = 0; k < 4; k++) g.fillRect(Math.round(mx + Math.cos(a) * (7 + k + pulse)), Math.round(my + Math.sin(a) * (7 + k + pulse)) - 1, 3, 3);
      g.fillStyle = '#ff6f9a';
      for (let k = 0; k < 4; k++) g.fillRect(Math.round(mx + Math.cos(a) * (7 + k + pulse)) + 1, Math.round(my + Math.sin(a) * (7 + k + pulse)), 1, 1);
      Entites.poser(g, Entites.SPR.coeur, mx, my + 4);
    }
    if (J.vue && J.vue.draw) J.vue.draw(g, V, t);
    if (transition) {
      const a = transition.phase === 'out' ? transition.t / 0.32 : 1 - transition.t / 0.32;
      g.fillStyle = `rgba(10,6,18,${Math.max(0, Math.min(1, a))})`; g.fillRect(0, 0, V.w, V.h);
    }
    if (zoomAnim) recadrer();
    else if (retrait > 0.002) reduire();
    // (une vue qui sait se dessiner en plus fin, directement à l'écran, le fait ici : la grande rue de la fin)
    else if (!(J.vue && J.vue.ecran && J.vue.ecran(eg, V.w * V.s, V.h * V.s))) eg.drawImage(buf, 0, 0, V.w * V.s, V.h * V.s);
  }

  // Pendant les explications d'un mini-jeu (J.vue.reduire), l'image rétrécit au-dessus de la boîte de dialogue :
  // on voit toute l'épreuve en lisant. Puis elle reprend toute la place.
  let retrait = 0, hautBoite = 1, flou1 = null, flou2 = null;
  function majRetrait(dt) {
    const cible = dialogue && J.vue && J.vue.reduire ? 1 : 0;
    if (cible) hautBoite = $('dialogue').getBoundingClientRect().top / innerHeight;
    retrait += (cible - retrait) * Math.min(1, dt * 9);
    if (Math.abs(cible - retrait) < 0.003) retrait = cible;
  }
  function reduire() {
    const cw = ecran.width, ch = ecran.height, f = 1 - retrait * (1 - Math.max(0.45, hautBoite - 0.035));
    const w = Math.round(cw * f), h = Math.round(ch * f), x = Math.round((cw - w) / 2), y = Math.round(ch * 0.012 * retrait);
    // tout autour, pas de noir : l'épreuve elle-même, en grand, floue et un peu assombrie
    const w1 = Math.max(16, Math.round(V.w / 3)), h1 = Math.max(8, Math.round(V.h / 3)), w2 = Math.max(8, Math.round(V.w / 12)), h2 = Math.max(4, Math.round(V.h / 12));
    if (!flou1 || flou1.width !== w1 || flou1.height !== h1) { flou1 = PX.canvas(w1, h1); flou2 = PX.canvas(w2, h2); }
    const f1 = flou1.getContext('2d'), f2 = flou2.getContext('2d');
    f1.imageSmoothingEnabled = true; f1.drawImage(buf, 0, 0, w1, h1); f2.imageSmoothingEnabled = true; f2.drawImage(flou1, 0, 0, w2, h2);
    eg.imageSmoothingEnabled = true; eg.drawImage(flou2, 0, 0, cw, ch); eg.imageSmoothingEnabled = false;
    eg.fillStyle = 'rgba(20,14,34,0.32)'; eg.fillRect(0, 0, cw, ch);
    // l'épreuve, en petit et bien nette, posée dessus avec une ombre douce
    const o = Math.max(2, Math.round(ch * 0.012));
    eg.fillStyle = 'rgba(10,6,22,0.35)'; eg.fillRect(x + o, y + o, w, h);
    eg.drawImage(buf, 0, 0, V.w, V.h, x, y, w, h);
  }

  // pendant un changement de zoom : on n'affiche qu'une partie de l'image, qui s'agrandit ou se resserre
  function recadrer() {
    const a = zoomAnim, cw = ecran.width, ch = ecran.height;
    a.t += Math.min(0.05, J.dt || 0.016);
    const p = Math.min(1, a.t / a.duree), q = p * p * (3 - 2 * p);
    let A, B; // { x, y, s } : coin haut-gauche de la vue (en pixels du jeu) et échelle
    if (a.de) { A = a.de; B = { x: cam.x, y: cam.y, s: V.s }; } else { A = { x: cam.x, y: cam.y, s: V.s }; const v = vise(cw / a.vers, ch / a.vers); B = { x: v.x, y: v.y, s: a.vers }; }
    const s = A.s + (B.s - A.s) * q, w = cw / s, h = ch / s;
    // on interpole le centre de la vue, puis on recadre dans l'image calculée
    const mx = A.x + cw / A.s / 2 + (B.x + cw / B.s / 2 - (A.x + cw / A.s / 2)) * q;
    const my = A.y + ch / A.s / 2 + (B.y + ch / B.s / 2 - (A.y + ch / A.s / 2)) * q;
    const sx = Math.max(0, Math.min(V.w - w, mx - w / 2 - Math.round(cam.x)));
    const sy = Math.max(0, Math.min(V.h - h, my - h / 2 - Math.round(cam.y)));
    eg.drawImage(buf, sx, sy, Math.min(w, V.w), Math.min(h, V.h), 0, 0, cw, ch);
    if (p >= 1) {
      zoomAnim = null;
      if (a.z !== undefined) { zoom = a.z; resize(); }
    }
  }

  function boucle(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (J.secousse > 0) J.secousse = Math.max(0, J.secousse - dt);
    if (actif && !J.enPause && !J.overlay) update(dt);
    majRetrait(dt);
    if (!J.enPause) render();
    image(boucle);
  }

  // ------------------------------------------------------------ démarrage
  J.init = (carteId, arrivee) => {
    ecran = $('ecran'); eg = ecran.getContext('2d');
    buf = PX.canvas(10, 10); bg = buf.getContext('2d');
    lum = PX.canvas(10, 10); lg = lum.getContext('2d');
    Entites.init();
    J.joueur = new Entites.Joueur(0, 0);
    J.georges = new Entites.Georges(0, 0);
    resize();
    addEventListener('resize', () => {
      if (zoomAnim && zoomAnim.z !== undefined) zoom = zoomAnim.z;
      zoomAnim = null;
      resize();
    });
    initCommandes();
    placer(carteId, arrivee);
    image((n) => { last = n; image(boucle); });
  };
  J.demarrer = () => { actif = true; ecran.focus && ecran.focus(); };
  J.enPause = false;
  J.pause = (oui) => { J.enPause = oui; if (oui && J.relacher) J.relacher(); };
  // (mode d'essai #test seulement) faire avancer le jeu de n images d'un coup, sans attendre l'horloge du navigateur
  if (location.hash.startsWith('#test')) J.pas = (n = 1, dt = 1 / 30) => { for (let k = 0; k < n; k++) { if (actif && !J.enPause && !J.overlay) update(dt); majRetrait(dt); } render(); };
  J.V = V; J.cam = cam;
  return J;
})();
