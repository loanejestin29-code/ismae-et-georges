// =====================================================================
//  config.js — TOUT CE QUI SE PERSONNALISE FACILEMENT EST ICI
//  Les couleurs sont au format '#rrggbb' (ex. '#3a2a22').
//
//  Dialogues : une ligne simple = une bulle de narration ;
//  ['qui', 'texte'] = une réplique dite par un personnage (voir PERSONNAGES).
//  Ne jamais écrire le nom de la ville de destination : c'est une surprise !
// =====================================================================
'use strict';

const CONFIG = {
  // ------------------------------------------------------------------
  //  ISMAE — apparence
  // ------------------------------------------------------------------
  ismae: {
    modele: 'inspire',        // petits yeux, pas de bouche, silhouette fine (dessin dans characters.js)
    peau: '#e6b08a',          // teint
    cheveux: '#6b4631',       // brun, en bataille
    tenue: 'blouson',         // perfecto ouvert sur un t-shirt
    veste: '#2b2a33',         // cuir noir
    reflets: '#46455a',       // reflets sur le cuir
    zips: '#a9a8b8',          // zips argentés
    tshirt: '#1c1b22',
    pantalon: '#2a2931',      // pantalon large
    chaussures: '#8e8c9c',    // baskets grises…
    semelles: '#eeedf4',      // …à semelle blanche
  },

  // ------------------------------------------------------------------
  //  GEORGES — chat entièrement noir (pas de tache blanche)
  // ------------------------------------------------------------------
  georges: {
    pelage: '#25212f',
    reflet: '#4a4563',
    yeux: '#d8e35c',
  },

  // ------------------------------------------------------------------
  //  TOM (le meilleur ami, boucher) et LOANE — même style qu'Ismae
  // ------------------------------------------------------------------
  tom: {
    modele: 'tom',             // calot de boucher, veste blanche, tablier rayé
    peau: '#d9a07a',
    cheveux: '#2e2222',
    couleurChapeau: '#f4f2ec', // le calot
    veste: '#efede6', reflets: '#ffffff', zips: '#b8b4c4',
    tablier: '#fbfaf6', rayures: '#3a4a7e',
    pantalon: '#2c2b38', chaussures: '#3a3846', semelles: '#d8d6e0',
  },
  loane: {
    modele: 'loane',           // chignon, frange ; polaire Carrefour (dessin dans characters.js)
    peau: '#f0c4a4',
    cheveux: '#5a3424',
    veste: '#2452c8',          // polaire bleu roi…
    echarpe: '#18224e',        // …épaules et manches bleu nuit
    zips: '#0f1530',           // fermeture éclair
    logo: '#121216',           // logo Carrefour en noir, sur le cœur
    pantalon: '#2a2931',       // le même pantalon large qu'Ismae
    chaussures: '#141418', semelles: '#141418', // chaussures toutes noires
  },

  // ------------------------------------------------------------------
  //  LES ANIMAUX DE SHERWOOD (épreuve 2) — dessins dans betes.js
  //  peau = pelage, cheveux = crinière / oreilles, couleurBarbe = museau,
  //  couleurLunettes = nez (ou corne), couleurChapeau = chapeau, couronne ou casque
  // ------------------------------------------------------------------
  animaux: {
    roi: { espece: 'roi', peau: '#e0b060', cheveux: '#c8642a', couleurBarbe: '#f6dcb0', couleurLunettes: '#5a2a1a', couleurChapeau: '#f2c230', ruban: '#d8323a', fleur: '#3a6ad8',
      yeux: '#8fd0f4', veste: '#a8283a', reflets: '#c8404e', zips: '#e8b54a', tablier: '#f6f2ea', rayures: '#1d1626', pantalon: '#a8283a', chaussures: '#c89048' },
    garde: { espece: 'garde', peau: '#8a8a98', cheveux: '#6a6a78', couleurBarbe: '#a8a8b6', couleurLunettes: '#efe6cc', couleurChapeau: '#a2aabb', veste: '#6a6e80', reflets: '#8a90a4',
      tshirt: '#a8323a', zips: '#e8b54a', pantalon: '#4a4a5a', chaussures: '#2e2a36', semelles: '#1d1a24' },
    robin: { espece: 'robin', peau: '#d8782e', cheveux: '#4a2414', couleurBarbe: '#f6ead6', couleurLunettes: '#1d1626', couleurChapeau: '#4f8a3a', ruban: '#d8323a',
      veste: '#4f8a3a', reflets: '#6aa84a', zips: '#3a6a2a', ceinture: '#6a4428', pantalon: '#a85a24', chaussures: '#5a3a24', semelles: '#3a2418' },
    marianne: { espece: 'marianne', peau: '#e08a3e', cheveux: '#5a2a14', couleurBarbe: '#fbf0e0', couleurLunettes: '#1d1626', couleurChapeau: '#f4e2a0', fleur: '#ff8ab0',
      veste: '#8a5ac8', reflets: '#a87ae0', zips: '#6a3aa8', pantalon: '#8a5ac8', chaussures: '#5a3a8a' },
    sherif: { espece: 'sherif', peau: '#8a8494', cheveux: '#5a5462', couleurBarbe: '#c8c2cc', couleurLunettes: '#1d1626', couleurChapeau: '#6a4428', ruban: '#e8b54a',
      veste: '#5a4a3a', reflets: '#7a6a54', zips: '#3a2e24', pantalon: '#3a3440', chaussures: '#2a2026', semelles: '#1d1626' },
    petitJean: { espece: 'petitJean', peau: '#8a5a34', cheveux: '#5a3a22', couleurBarbe: '#d8b088', couleurLunettes: '#1d1626', couleurChapeau: '#5a7a3a', ruban: '#d8323a',
      tshirt: '#4e6a38', veste: '#4e6a38', ceinture: '#3a2618', pantalon: '#4e6a38', chaussures: '#4a3020' }, // gros ours au petit chapeau, haut et pantalon verts
    tuck: { espece: 'tuck', peau: '#6e6458', cheveux: '#2a2228', couleurBarbe: '#ece4d4', couleurLunettes: '#1d1626', veste: '#7a5a3a', reflets: '#94704a', zips: '#5a4028',
      ceinture: '#e8d8a8', pantalon: '#7a5a3a', chaussures: '#4a3020' },
  },
  // petits figurants : pelage, habit, chapeau, bec, crête…
  figurants: {
    lapin1: { pelage: '#c8b8a8', habit: '#c8484a' },
    lapin2: { pelage: '#9a8070', habit: '#4a7ab8' },
    lapin3: { pelage: '#ece6dc', habit: '#e8b54a' },
    lapereau: { pelage: '#b89a80', habit: '#6aa84a', chapeau: '#4f8a3a', bec: '#d8323a', bois: '#a8743e' },
    gertrude: { pelage: '#f4efe6', habit: '#5a7ac8', chapeau: '#f6f2ea', bec: '#e8a83a', crete: '#d8323a' },
    tortue: { pelage: '#b8c87a', habit: '#6a8a3a', motif: '#94b05a' },
    adam: { pelage: '#e8a83a', habit: '#4f8a3a', bec: '#f2c230', crete: '#d8323a', bois: '#8a5a2e', bois2: '#d8a058' },
  },

  // ------------------------------------------------------------------
  //  CARNET D'INDICES — un indice par épreuve réussie (6 en tout)
  //  Ne jamais y écrire la destination !
  // ------------------------------------------------------------------
  indices: [
    // chaque épreuve rapporte un souvenir (son dessin s'affiche à côté : objet = son nom dans decor-grenier.js) ;
    // ce sont eux qui s'envolent du sac d'Ismae dans l'atelier de Geppetto, et leurs symboles forment le message
    { epreuve: 'Le bisou magique', objet: 'pansement', nom: 'Le pansement',
      texte: 'Celui du doigt coupé chez le boucher, avec le bisou magique de Loane par-dessus. Ismae le range précieusement dans son sac.' },
    { epreuve: 'Le tournoi de Sherwood', objet: 'couronne', nom: 'La mini-couronne du Prince Jean',
      texte: 'Le souvenir du tournoi de Sherwood. Toujours trop grande pour lui… Elle file dans le sac d\'Ismae.' },
    { epreuve: 'Le bonhomme de neige', objet: 'echarpe', nom: 'L\'écharpe de Jack',
      texte: 'L\'écharpe de Loane, celle que portait Jack Snow. Elle sent encore son parfum. Ismae la plie dans son sac.' },
    { epreuve: 'En route vers Montaigu', objet: 'ticket', nom: 'Le ticket de car pour Montaigu',
      texte: 'Tamponné et tout froissé, comme tous ceux qu\'Ismae a pris pour venir voir Loane. Il le garde dans son sac.' },
    { epreuve: 'Le caramel raté', objet: 'chou', nom: 'Le mini Paris-Brest',
      texte: 'La recette de Rémy, avec le caramel au beurre salé enfin réussi. Il voyage dans le sac d\'Ismae, bien emballé.' },
    { epreuve: 'L\'atelier de Geppetto', objet: 'phrase', nom: 'Le message mystérieux',
      texte: 'Au dos des cinq souvenirs, cinq symboles forment une phrase dans une langue inconnue. Seule Loane peut la traduire… au quiz final.' },
  ],

  // ------------------------------------------------------------------
  //  AMBIANCE ET RÉGLAGES
  // ------------------------------------------------------------------
  ambiance: 'soir',           // 'soir' (lampadaires allumés) ou 'jour'
  neige: true,                // petits flocons de Noël
  musique: true,              // musique jazz (le bouton ♪ en jeu la coupe aussi)
  volumeMusique: 0.55,
  vitesseMarche: 62,          // pixels par seconde
  vitesseCourse: 104,
  distanceGeorges: 17,        // distance à laquelle Georges suit Ismae
  vitesseChatons: 120,        // vitesse de Georges pendant la poursuite (plus rapide qu'Ismae qui court ; les chatons encore plus)
  vitesseLoane: 96,           // course-poursuite au Carrefour : Ismae court à 104, Loane un peu moins vite
  // tournoi de tir à l'arc (épreuve 2) : nombre de flèches et score du shérif à battre (il faut faire plus)
  tournoi: { fleches: 5, scoreSherif: 40 },

  // ------------------------------------------------------------------
  //  PERSONNAGES QUI PARLENT (nom affiché + couleur de l'étiquette)
  // ------------------------------------------------------------------
  personnages: {
    ismae: { nom: 'Ismae', couleur: '#7fa6e0' },
    georges: { nom: 'Georges', couleur: '#d8e35c' },
    duchesse: { nom: 'Duchesse', couleur: '#f4b8c8' },
    marie: { nom: 'Marie', couleur: '#ff9cc2' },
    toulouse: { nom: 'Toulouse', couleur: '#f2a24e' },
    berlioz: { nom: 'Berlioz', couleur: '#9fb0e8' },
    charlie: { nom: 'Charlie', couleur: '#e8b54a' },
    pianiste: { nom: 'Mimi', couleur: '#f0dcb0' },
    contrebasse: { nom: 'Gros Léon', couleur: '#f09a50' },
    batteur: { nom: 'Petit Pois', couleur: '#b8bcd0' },
    clarinette: { nom: 'Monsieur Noé', couleur: '#e8e8f0' },
    boulangere: { nom: 'Mme Brioche', couleur: '#f2c88a' },
    livreur: { nom: 'Gaston', couleur: '#9ad0a0' },
    colette: { nom: 'Colette', couleur: '#e7a0c8' },
    fernand: { nom: 'M. Fernand', couleur: '#c8b8a0' },
    peintre: { nom: 'Le peintre', couleur: '#e0a070' },
    caissier: { nom: 'Le caissier', couleur: '#7fa6e0' },
    caissiere: { nom: 'La caissière', couleur: '#9ad0a0' },
    client: { nom: 'Un client', couleur: '#c8b8a0' },
    tom: { nom: 'Tom', couleur: '#e8906a', bip: 540 },
    loane: { nom: 'Loane', couleur: '#ff8fb8', bip: 780 },
    // forêt de Sherwood
    roi: { nom: 'Le roi Jean', couleur: '#e8b54a', bip: 720 },
    sire: { nom: 'Triste Sire', couleur: '#9ad070', bip: 860 },
    garde: { nom: 'Un garde', couleur: '#a2aabb', bip: 240 },
    robin: { nom: 'Robin des Bois', couleur: '#7ac85a', bip: 600 },
    sherif: { nom: 'Le shérif', couleur: '#c8a070', bip: 300 },
    petitJean: { nom: 'Petit Jean', couleur: '#c8905a', bip: 220 },
    tuck: { nom: 'Frère Tuck', couleur: '#c8b090', bip: 320 },
    adam: { nom: 'Adam de la Halle', couleur: '#f2c230', bip: 920 },
    lapereau: { nom: 'Un lapereau', couleur: '#d8b8a0', bip: 1040 },
    marianne: { nom: 'Marianne', couleur: '#c8a0f0', bip: 760 },
    gertrude: { nom: 'Dame Gertrude', couleur: '#9ab0f0', bip: 840 },
    tortue: { nom: 'Une tortue', couleur: '#b8c87a', bip: 180 },
    lapin: { nom: 'Un lapin', couleur: '#e0c8b8', bip: 980 },
    // Arendelle
    olaf: { nom: 'Olaf', couleur: '#cfe8ff', bip: 900 },
    anna: { nom: 'Anna', couleur: '#e86a9a', bip: 760 },
    elsa: { nom: 'Elsa', couleur: '#8ad0f8', bip: 680 },
    kristoff: { nom: 'Kristoff', couleur: '#e8c870', bip: 300 },
    oaken: { nom: 'Oaken', couleur: '#f0a070', bip: 360 },
    jack: { nom: 'Jack Snow', couleur: '#f4f8ff', bip: 520 },
    gardeA: { nom: 'Un garde', couleur: '#7ab8c8', bip: 260 },
    duc: { nom: 'Le duc de Weselton', couleur: '#c8b8d8', bip: 820 },
    troll: { nom: 'Un troll', couleur: '#8ab878', bip: 200 },
    enfant: { nom: 'Un enfant', couleur: '#f2c230', bip: 1100 },
    villageois: { nom: 'Une habitante', couleur: '#e7a0c8', bip: 700 },
    marchand: { nom: 'Un marchand', couleur: '#c8a070', bip: 420 },
    patineuse: { nom: 'Une patineuse', couleur: '#a8d0f0', bip: 800 },
    pecheur: { nom: 'Un pêcheur', couleur: '#9ab0c0', bip: 280 },
    chauffeur: { nom: 'Le chauffeur', couleur: '#7ac8a0', bip: 340 },
  },

  // ------------------------------------------------------------------
  //  ÉPREUVE 1 — LE BISOU MAGIQUE (au Carrefour, voir epreuve-bisou.js)
  // ------------------------------------------------------------------
  bisou: {
    retrouvailles: [
      ['tom', 'Ismae ?! Qu\'est-ce que tu fais là ?'],
      ['ismae', 'My besto friendo ! Je te cherche depuis une heure.'],
      ['tom', 'Une heure ? C\'est juste derrière la porte verte.'],
      ['ismae', 'Fermée à clé. J\'ai dû retrouver Colette.'],
      ['tom', 'Colette ? Elle t\'a raconté toute sa vie, j\'imagine.'],
      ['ismae', 'Deux fois.'],
      ['tom', 'Bon, tu tombes bien, collègue : j\'ai dix rôtis à ficeler. Passe derrière !'],
    ],
    tablier: ['Ismae enfile un tablier et attrape un couteau.'],
    travail: [['tom', 'Doucement, hein. Rien ne presse.']],
    aie: [['ismae', 'Aïe, je me suis coupé le doigt !']],
    appel: [['ismae', 'Loane ! Viens me faire un bisou magique !']],
    reponse: [['loane', 'Viens le chercher !']],
    victoire: [
      ['loane', 'Bon, t\'as réussi à m\'attraper !'],
      ['loane', 'Tu viens de réussir ta première épreuve !'],
      ['loane', 'Pour découvrir ton cadeau de Noël, tu vas devoir réussir six épreuves. À chaque victoire, tu gagneras un indice.'],
    ],
    apres: [['ismae', 'Bon. Allons retrouver Georges, près de l\'entrée.']],
    georges: ['Georges renifle le doigt d\'Ismae.', 'Le bisou magique a l\'air d\'avoir marché.'],
  },

  // ------------------------------------------------------------------
  //  ÉPREUVE 2 — LE TOURNOI DE SHERWOOD (voir epreuve-sherwood.js et tir-arc.js)
  // ------------------------------------------------------------------
  sherwood: {
    arrivee: [
      ['ismae', 'Euh… depuis quand il y a une forêt derrière le Carrefour ?'],
      'Georges renifle l\'air. Ça sent la mousse, le feu de bois… et l\'aventure.',
      ['ismae', 'Bon. Deuxième épreuve, j\'imagine. On y va, Georges.'],
    ],
    fanfare: ['Taratata ! Des trompettes résonnent entre les arbres.'],
    capture: [
      ['sire', 'Place ! Place à Sa Majesssté le roi Jean !'],
      ['roi', 'Tiens, tiens… Un promeneur dans MA forêt ?'],
      ['roi', 'Et qu\'est-ce que c\'est que ce petit… Oh ! Un chat noir !'],
      ['roi', 'Qu\'il est mignon ! Il ira divinement bien à côté de mon trône.'],
      ['ismae', 'Il s\'appelle Georges. Et il reste avec moi.'],
      ['roi', 'Un roi ne demande pas. Un roi PREND. Gardes !'],
    ],
    enCage: [
      ['ismae', 'Hé ! Rendez-le-moi !'],
      ['roi', 'Tu veux ton chat ? Gagne mon grand tournoi de tir à l\'arc !'],
      ['roi', 'Il a lieu dans la grande clairière, au nord. Mais je te préviens…'],
      ['roi', '…personne ne bat jamais mon champion. Ha ! Ha ! Ha !'],
      ['sire', 'Ssssi drôle, Sire. Ssssi drôle.'],
    ],
    depart: [
      ['ismae', 'Tiens bon, Georges. J\'arrive.'],
      'Le tournoi a lieu dans la grande clairière, tout au nord de la forêt.',
    ],
    tournoi: [
      ['sire', 'Messsieurs, mesdames ! Le grand tournoi de Sherwood va commencer !'],
      ['roi', 'Ah, te voilà. Mon champion, le shérif de Nottingham, a fait 40 points sur 50.'],
      ['sherif', 'Quarante ! Un record. Personne ne fait mieux.'],
      ['roi', 'Cinq flèches. Fais plus de 40 points et ton chat est libre.'],
      ['ismae', 'Et si je perds ?'],
      ['roi', 'Alors il deviendra le chat officiel du royaume. Avec une petite couronne. Plus petite que la mienne.'],
      ['sire', 'Chaque flèche se tire en deux temps. D\'abord, vise : arrête le viseur au centre de la cible.'],
      ['sire', 'Ensuite, la force : tire quand la jauge passe dans le rouge. Ni trop fort, ni trop faible !'],
    ],
    rate: [
      ['roi', 'Ha ! Ha ! Raté ! Le chat est à moi !'],
      ['sire', 'Sire… le public gronde. Vous devriez lui laisser une autre chance.'],
      ['roi', 'Bon, bon. Je suis un roi généreux. Recommence !'],
    ],
    gagne: [['sire', 'Ssss… sssensationnel ! Il a battu le shérif !']],
    colere: [['roi', 'QUOI ?! C\'est impossible ! Il a triché ! Shérif, faites quelque chose !'], ['sherif', 'Euh… bravo ?']],
    boude: [['roi', 'Pff. Puisque c\'est comme ça, je boude.']],
    pouce: ['Le roi Jean se met à sucer son pouce…'],
    pleure: [['roi', 'Mamaaaaan !'], ['roi', 'Personne ne m\'aime ! Même pas le chat !'], ['sire', 'Allons, allons, Sire… Ce n\'était qu\'un chat.'], ['roi', 'Snif… Gardes ! Rendez-lui son… snif… son chat.']],
    retrouvailles: [['ismae', 'Georges ! Tu m\'as manqué, mon vieux.'], 'Georges se frotte contre ses jambes en ronronnant très fort.'],
    robin: [
      ['robin', 'Joli tir, l\'ami ! Même moi, j\'aurais eu du mal à faire mieux.'],
      ['robin', 'Enfin… un tout petit peu de mal.'],
      ['ismae', 'Robin des Bois ?!'],
      ['robin', 'En personne. Merci d\'avoir donné une leçon au roi Jean.'],
      ['robin', 'Une dame au pull bleu m\'a demandé de te remettre ceci.'],
    ],
    apres: [
      ['robin', 'Ta prochaine épreuve t\'attend au-delà des montagnes enneigées.'],
      ['robin', 'Prends le chemin du nord-ouest, derrière les tentes. Et prends soin de ton chat !'],
    ],
  },

  // ------------------------------------------------------------------
  //  ÉPREUVE 3 — LE BONHOMME DE NEIGE (Arendelle, voir epreuve-neige.js et assemblage.js)
  // ------------------------------------------------------------------
  arendelle: {
    // apparence des personnages (même corps qu'Ismae ; les dessins sont dans persos-neige.js)
    persos: {
      anna: { peau: '#f2c8a8', cheveux: '#b0542a', ruban: '#f6f2ee', yeux: '#3a6ad8', veste: '#b03a6a', reflets: '#c8508a', zips: '#e8b54a', tshirt: '#1d2a3a', // ruban = mèche blanche
        pantalon: '#2a5a6a', collants: '#2a2232', chaussures: '#5a3a2a', semelles: '#3a2418' },
      elsa: { peau: '#f6dccc', cheveux: '#f2eedc', yeux: '#3a8ad8', veste: '#7ac8f0', reflets: '#bfe8ff', zips: '#ffffff', pantalon: '#6ab8e8', chaussures: '#bfe8ff' },
      kristoff: { peau: '#e8b890', cheveux: '#e8c870', couleurChapeau: '#3a3446', veste: '#6a5040', reflets: '#8a6a54', zips: '#d8c8a8', tshirt: '#4a3a5a',
        pantalon: '#4a4250', chaussures: '#3a2a22', semelles: '#2a1e18' },
      oaken: { peau: '#f0c8a8', cheveux: '#e8d070', veste: '#e8e0d0', reflets: '#f4efe6', zips: '#c8343a', pantalon: '#5a4a3a', chaussures: '#3a2a22', semelles: '#2a1e18' },
      garde: { peau: '#e0b090', cheveux: '#5a3a2a', couleurChapeau: '#2a3a4a', veste: '#2f5a6a', reflets: '#4a7a8a', zips: '#e8b54a', tshirt: '#c8343a',
        pantalon: '#2a2a3a', chaussures: '#1d1a24', semelles: '#1d1a24' },
    },
    // les enfants de la colline aux luges
    enfants: [{ bonnet: '#c8343a', echarpe: '#f2c230', manteau: '#3a6aa8' }, { bonnet: '#4f8a5a', echarpe: '#ffffff', manteau: '#c86a3a' }, { bonnet: '#8a4a8a', echarpe: '#e86a9a', manteau: '#f2c230' }],
    // les sept éléments du bonhomme de neige (nom affiché dans le petit inventaire)
    elements: {
      grosse: 'La grosse boule', moyenne: 'La boule moyenne', petite: 'La petite boule', cuilleres: 'Les cuillères (yeux)',
      branches: 'Les branches (bras et nez)', cailloux: 'Les cailloux (boutons)', echarpe: 'L\'écharpe noire',
    },
    arrivee: [
      'Ismae et Georges arrivent à Arendelle. Tout est blanc, il neige à gros flocons.',
      ['ismae', 'Georges, regarde ! Un château… et un palais de glace, là-haut dans la montagne.'],
      'Georges secoue ses pattes une par une. Visiblement, il préférait la forêt.',
    ],
    rencontre: [
      ['olaf', 'Salut ! Moi, c\'est Olaf, et j\'adore les gros câlins tout chauds !'],
      'Olaf serre Georges dans ses petits bras. Georges se laisse faire. Pour une fois.',
      ['ismae', 'Enchanté, Olaf. Moi c\'est Ismae, et lui c\'est Georges.'],
      ['olaf', 'Dis, Ismae… tu veux bien m\'aider ? Je voudrais construire un ami. Un bonhomme de neige !'],
      ['olaf', 'Mais il me manque tout. Et je n\'arrive pas à rouler les boules : mes jambes partent toujours sans moi.'],
      ['ismae', 'D\'accord. Qu\'est-ce qu\'il te faut ?'],
      ['olaf', 'Trois boules de neige. La grosse se roule au bord du lac, la moyenne dans la clairière des sapins, à l\'est.'],
      ['olaf', 'Pour la petite, celle de la tête… Anna fait toujours les boules les plus rondes du royaume.'],
      ['olaf', 'Des yeux qui brillent : Oaken vend de tout, même des cuillères. Sa boutique est au bord de la forêt.'],
      ['olaf', 'Des bras : Sven garde un tas de branches près de l\'écurie. Des boutons : trois petits cailloux noirs, dans le village.'],
      ['olaf', 'Et une écharpe ! J\'en ai vu une noire s\'envoler vers le château.'],
      ['olaf', 'Je t\'attends sur la grande place, près du sapin. Je vais réfléchir à son prénom !'],
      'Les éléments à trouver s\'affichent en haut de l\'écran.',
    ],
    olafAttend: [['olaf', 'Il nous manque encore :']],
    olafCarotte: [['olaf', 'Une carotte ! … Non, non, garde-la. J\'ai déjà le plus beau nez du royaume.']],
    olafPret: [['olaf', 'Tu as TOUT trouvé ?! Allez, on le construit ! Enfin… tu le construis, et moi je t\'encourage.']],
    // les boules à rouler
    bouleDebut: ['Une petite boule de neige. Pousse-la en marchant : elle grossit en roulant !'],
    bouleGrosse: ['La boule est énorme ! Ismae la pousse jusqu\'à la grande place, pour Olaf.'],
    bouleMoyenne: ['Une belle boule, ni trop grosse ni trop petite. Direction la grande place !'],
    bouleCoincee: ['La boule est coincée. Pousse-la dans une autre direction.'],
    // Anna et la petite boule
    annaBoule: [
      ['ismae', 'Olaf m\'envoie : il paraît que tu fais les boules de neige les plus rondes du royaume.'],
      ['anna', 'C\'est vrai ! Ma sœur et moi, on en faisait tout le temps quand on était petites.'],
      ['anna', 'Tiens, prends celle-là : elle est parfaite pour une tête. Et dis à Olaf que je viendrai voir le résultat !'],
    ],
    // chez Oaken
    oakenEntree: [['oaken', 'Youhou ! Grande liquidation d\'hiver ! Moitié prix sur les cuillères, les carottes… et les maillots de bain.']],
    cuilleres: [
      'Deux cuillères bien brillantes. Parfaites pour des yeux.',
      ['ismae', 'Je pourrais avoir ces deux cuillères ?'],
      ['oaken', 'Bien sûr ! Ça fera quatre couronnes.'],
      ['ismae', '… Je n\'ai pas de couronnes.'],
      ['oaken', 'Ah. … Bon. Pour un ami d\'Olaf, c\'est cadeau. Youhou !'],
    ],
    carotte: [
      'Une caisse de carottes bien croquantes.',
      ['oaken', 'Une carotte ? Pour un renne, je parie. Prends-la, c\'est la maison qui offre.'],
    ],
    sauna: ['Une voix sort du sauna : « Youhou ! »', 'Toute la famille d\'Oaken est là-dedans. Ils vous font coucou à travers la buée.'],
    // Sven et les branches
    svenSans: ['Sven te regarde en mâchonnant une branche. Il garde les autres sous son sabot.'],
    svenCarotte: ['Sven croque la carotte avec un bonheur immense…', '… et pousse les trois branches vers toi avec son museau.'],
    // l'écharpe, en haut de la fontaine gelée
    echarpe: ['Une écharpe noire est accrochée tout en haut de la fontaine gelée. Bien trop haut pour Ismae.', ['ismae', 'Georges… tu veux bien ?']],
    echarpeGeorges: ['Georges grimpe le long de la glace, attrape l\'écharpe… et redescend fièrement, l\'écharpe dans la gueule.'],
    caillou: ['Un petit caillou noir, tout lisse, à moitié caché dans la neige.'],
    toutTrouve: ['Tout est prêt ! Il ne reste plus qu\'à retrouver Olaf, sur la grande place.'],
    // la victoire
    fini: [
      ['olaf', 'Il est MAGNIFIQUE ! Il lui faut un prénom…'],
      ['ismae', 'Jack Snow.'],
      ['olaf', 'Jack Snow ! J\'adore ! Bonjour, Jack Snow !'],
      'Jack Snow ne répond pas. C\'est un bonhomme de neige.',
    ],
    elsa: [['elsa', 'Il est très réussi. Laissez-moi lui donner un petit coup de pouce.']],
    vivant: [
      ['jack', 'B… bonjour ? Je m\'appelle… Jack Snow ?'],
      ['olaf', 'OUI ! Et moi c\'est Olaf, et j\'adore les gros câlins !'],
      ['jack', 'Moi aussi, je crois.'],
    ],
    magieFinie: ['La magie retombe doucement. Jack Snow redevient un bonhomme de neige immobile…', '… mais on jurerait qu\'il sourit un peu plus qu\'avant.'],
    indice: [
      ['elsa', 'La magie ne dure pas toujours. Les bons souvenirs, si.'],
      ['elsa', 'Une dame au pull bleu m\'a confié ceci pour toi.'],
    ],
    apres: [['olaf', 'Le bus pour la suite de ton voyage passe à la sortie d\'Arendelle, au sud-est. Reviens nous voir avec Jack !']],
    busAvant: ['Un arrêt de bus, au milieu de la neige. « Ligne 4 ».', 'Le prochain passage n\'est pas indiqué. Il attend sûrement que le bonhomme de neige soit fini.'],
  },

  // ------------------------------------------------------------------
  //  ÉPREUVE 4 — EN ROUTE VERS MONTAIGU (voir bus.js et carte-montaigu.js)
  // ------------------------------------------------------------------
  route: {
    attente: [['ismae', 'Le bus de la ligne 4… J\'ai l\'impression d\'avoir déjà fait ce trajet cent fois.'], 'Un klaxon retentit au bout de la rue.'],
    chauffeur: [
      ['chauffeur', 'Bonsoir ! Montez, montez, il fait froid. Le chat aussi, il a l\'air sage.'],
      ['chauffeur', 'Prochain arrêt : Montaigu !'],
      ['ismae', 'Montaigu… Georges, accroche-toi : c\'est long, mais ça vaut le coup.'],
    ],
    arrivee: [
      ['ismae', 'Montaigu ! Enfin.'],
      ['ismae', 'Combien de fois j\'ai fait ce trajet, juste pour la voir…'],
      'Georges s\'étire longuement. Le voyage l\'a épuisé. Il a dormi tout du long.',
    ],
    // à la descente du car : la voiture de course rouge du trajet est garée un peu plus loin…
    flash: [
      'Deux coups de phares. Un vrombissement. La voiture de course rouge du trajet est garée juste là.',
      ['mcqueen', 'Ka-chow ! Pas mal du tout, pour un car ! Tu ne m\'as pas lâché d\'un pare-chocs.'],
      ['ismae', 'Attends… c\'était TOI, la voiture rouge qui nous a doublés sur la route ?!'],
      ['mcqueen', 'Flash McQueen, en personne. Et je ne m\'arrête jamais pour rien : une certaine Loane m\'a confié ça pour toi.'],
      ['mcqueen', '« À remettre au meilleur conducteur de car de la soirée. » C\'est toi, non ?'],
    ],
    flashFin: [
      ['ismae', 'Loane… Elle a des amis partout, ma parole.'],
      ['mcqueen', 'Allez, je file, on m\'attend à Radiator Springs. Ka-chow !'],
    ],
    // puis Linguini sort en courant du restaurant
    linguini: [
      ['linguini', 'Attendez ! ATTENDEZ ! … Un garçon avec un chat noir… Tu es Ismae ? C\'est forcément toi.'],
      ['ismae', 'Euh… oui ? On se connaît ?'],
      ['linguini', 'Linguini, je travaille chez Gusteau, le restaurant, là-bas, à côté de l\'église. Une certaine Loane a appelé tout à l\'heure.'],
      ['linguini', 'Elle a dit : « Ismae arrive par le car de ce soir. Si vous avez un problème de caramel, c\'est lui qu\'il vous faut. »'],
      ['ismae', 'Encore Loane ?! Mais qu\'est-ce qu\'elle a manigancé…'],
      ['linguini', 'Et justement, on a un ÉNORME problème de caramel. Le chef t\'attend en cuisine. Vite, le dîner de Noël commence dans une heure !'],
      'Linguini repart en courant vers le restaurant… et manque de glisser sur une plaque de verglas.',
    ],
  },

  // ------------------------------------------------------------------
  //  INTRODUCTION — rencontre avec Duchesse et les chatons
  //  (les animations se déclenchent entre les répliques, voir scenes.js)
  // ------------------------------------------------------------------
  rencontre: {
    accueil: [
      ['duchesse', 'Oh ! Je vois que nous avons un nouvel ami !'],
      ['marie', 'Il est plutôt mignon, ce petit chat noir !'],
      ['toulouse', 'Attendez, je vais lui apprendre quelque chose !'],
    ],
    apresToulouse: [['toulouse', 'Le dos rond ! À toi, le nouveau.']],
    apresGeorges: [
      ['berlioz', 'Ha ha ha ! Il a fait le dos… plat !'],
      ['marie', 'Berlioz ! Sois gentil.'],
      ['ismae', 'Il débute. Dites… vous n\'auriez pas vu Tom, par hasard ?'],
      ['duchesse', 'Tom ? Il me semble l\'avoir vu partir travailler ce matin.'],
      ['toulouse', 'Je l\'ai vu entrer dans une petite boutique au logo bleu et rouge, sur une placette cachée… là où les chats jouent du jazz !'],
      ['berlioz', 'Cachée où, d\'abord ? Moi, j\'ai jamais trouvé.'],
      ['duchesse', 'Allons, les enfants. Laissons ce jeune homme à ses recherches.'],
    ],
  },

  // ------------------------------------------------------------------
  //  RÉPLIQUES DES PERSONNAGES
  //  avant = avant la rencontre avec Duchesse, apres = une fois la piste de Tom connue
  // ------------------------------------------------------------------
  repliques: {
    duchesse: { apres: [['duchesse', 'La placette des musiciens ? Elle est bien cachée, mon grand.'], ['duchesse', 'Demande aux gens du quartier : ils y passent tous les jours.']] },
    marie: { apres: [['marie', 'Georges, reviens jouer quand tu veux !']] },
    toulouse: { apres: [['toulouse', 'Je m\'entraîne encore. Fffft !']] },
    berlioz: { apres: [['berlioz', 'Le dos plat… Je la ressortirai, celle-là.']] },
    charlie: {
      avant: [['charlie', 'Yeah ! Ce soir, la rue swingue, mon pote !'], ['charlie', 'Approche, les matous ne mordent pas. Enfin, pas trop.']],
      apres: [['charlie', 'Tom ? Le gars qui fredonne faux en allant bosser ?'], ['charlie', 'Sa boutique, c\'est juste derrière notre scène. Le logo bleu et rouge. Yeah !']],
    },
    pianiste: { avant: [['pianiste', 'Do, mi, sol… et un petit miaou pour finir.']] },
    contrebasse: { avant: [['contrebasse', 'Moi, je tiens le rythme. Le reste, c\'est du détail.']] },
    batteur: { avant: [['batteur', 'Tchiki-tchiki-boum ! Pardon, je m\'emporte.']] },
    clarinette: { avant: [['clarinette', 'Chut… mon solo arrive dans huit mesures.']] },
    boulangere: {
      avant: [['boulangere', 'Bonsoir mon grand ! Il est tard pour les croissants, hein.']],
      apres: [['boulangere', 'Tom ? Il passe chaque matin prendre un croissant…'], ['boulangere', '…puis il disparaît derrière la grande porte verte, tout au bout de la rue, à côté du club de jazz.']],
    },
    livreur: {
      avant: [['livreur', 'Attention, ça passe ! Livraison urgente de baguettes !']],
      apres: [['livreur', 'La supérette de la placette ? J\'y livre tous les matins !'], ['livreur', 'Mais le soir, la porte verte est fermée à clé. C\'est Colette qui a la clé.'], ['livreur', 'Elle se promène en bas des quais, au bord de l\'eau, près des bateaux. Grand chapeau violet.']],
    },
    colette: {
      avant: [['colette', 'Quel joli chat noir ! Il s\'appelle comment ?'], ['ismae', 'Georges.'], ['colette', 'Georges ! Ça lui va à merveille.']],
      apres: [['colette', 'Tom ? Le garçon qui fredonne faux ? Il travaille sur la placette des Matous.'], ['colette', 'On y entre par la grande porte verte, au bout de la rue. Le soir, elle est fermée…'], ['colette', '…mais c\'est moi qui ai la clé ! Tiens, je te la prête.'], 'Colette te tend une vieille clé en fer.', ['ismae', 'Merci, Colette !']],
      cle: [['colette', 'La porte verte, mon grand : tout au bout de la rue, à côté du club de jazz.']],
    },
    fernand: {
      avant: [['fernand', 'Trois chatons viennent de filer vers la ruelle de l\'hôtel.'], ['fernand', 'À mon âge, je ne cours plus après personne.']],
      apres: [['fernand', 'Tom ? Connais pas.'], ['fernand', 'Mais ce jazz… il vient de derrière les toits, tout au bout de la rue. Suis la musique.']],
    },
    peintre: {
      avant: [['peintre', 'Je peins des chats depuis vingt ans.'], ['peintre', 'Le tien a de l\'allure… mais il ne tient pas la pose.']],
      apres: [['peintre', 'La placette des Matous ? Je la peins souvent, avec ses musiciens.'], ['peintre', 'Mais on n\'y entre pas comme ça : il faut la clé de Colette. Elle se promène au bord de l\'eau.']],
    },
    // au Carrefour : avant = avant l'épreuve, apres = une fois Loane attrapée
    caissier: {
      avant: [['caissier', 'Bonsoir ! Tom ? À la boucherie, tout au fond.'], ['caissier', 'Avec tous ces rayons, on s\'y perd vite. Suis l\'odeur du saucisson.']],
      apres: [['caissier', 'C\'était quoi, cette course dans les rayons ?'], ['caissier', 'Ici, d\'habitude, on ne court qu\'après les promos.']],
    },
    caissiere: {
      avant: [['caissiere', 'Ma caisse est ouverte ! Enfin… dès que j\'aurai fini mon café.']],
      apres: [['caissiere', 'Elle court vite, ton amie. Tu devrais faire du sport.']],
    },
    cliente: {
      avant: [['cliente', 'Beurre doux ou demi-sel… Quelle décision, à mon âge.']],
      apres: [['cliente', 'Ah, l\'amour ! De mon temps, on se courait après dans les bals. Pas entre les yaourts.']],
    },
    client: {
      avant: [['client', 'Je cherche des marrons pour la dinde. Rayon introuvable.']],
      apres: [['client', 'Vous avez renversé trois paquets de pâtes. Je dis ça, je dis rien.']],
    },
    tom: {
      avant: [['tom', 'Viens, passe derrière le comptoir !']],
      apres: [['tom', 'Alors, ce doigt ? Il a l\'air d\'aller beaucoup mieux.'], ['tom', 'File ! Je finis les rôtis. Sans toi, ça ira plus vite.']],
    },
    loane: {
      apres: [['loane', 'Georges et moi, on t\'attendait.'], ['loane', 'Ta deuxième épreuve t\'attend dehors. Bonne chance !']],
    },
    // forêt de Sherwood : avant = en arrivant, pendant = Georges est prisonnier, apres = tournoi gagné
    petitJean: {
      avant: [['petitJean', 'Salut, l\'étranger ! Une petite soupe aux carottes ? Non ? Tant pis, plus pour moi.']],
      pendant: [['petitJean', 'Le roi Jean a pris ton chat ? Ce vieux lion vole vraiment tout ce qui bouge.'], ['petitJean', 'Gagne son tournoi, petit. Ça lui fera les pieds.']],
      apres: [['petitJean', 'Il paraît que le roi pleure encore en appelant sa maman. Ha ! Ha !']],
    },
    tuck: {
      avant: [['tuck', 'Chut… Les poissons sont timides, aujourd\'hui.']],
      pendant: [['tuck', 'Le roi Jean a encore frappé… Que le ciel protège ton petit chat.'], ['tuck', 'Le tournoi a lieu dans la grande clairière, au nord. Je prierai pour tes flèches.']],
      apres: [['tuck', 'Un poisson ! Enfin ! Oh… c\'est une botte.']],
    },
    adam: {
      avant: [['adam', 'Bienvenue à Sherwood, voyageur ! Adam de la Halle, ménestrel, pour vous servir.'], ['adam', 'Je chante les exploits de Robin des Bois. Un jour, je chanterai peut-être les tiens !']],
      pendant: [['adam', 'Quelle histoire ! Un chat enlevé par le roi en personne…'], ['adam', 'Voilà de quoi écrire une belle chanson. Encore faut-il qu\'elle finisse bien.']],
      apres: [['adam', 'J\'ai déjà le refrain : « Ismae l\'archer, le roi a pleuré… »'], ['adam', 'Ça rime presque.']],
    },
    lapereau: {
      avant: [['lapereau', 'Regarde, j\'ai un arc comme Robin des Bois !'], ['lapereau', 'Bon, c\'est un bâton avec une ficelle.']],
      pendant: [['lapereau', 'Tu vas faire le tournoi ? Je te donne mon secret !'], ['lapereau', 'D\'abord, tu arrêtes le viseur pile au milieu de la cible. Ensuite, tu tires quand la jauge est dans le rouge !']],
      apres: [['lapereau', 'T\'as battu le shérif ! Quand je serai grand, je serai comme toi.'], ['lapereau', 'Ou comme Robin. Je sais pas encore.']],
    },
    tortue: {
      avant: [['tortue', 'Bon… jour… Je… vais… au… tournoi…'], 'Elle est partie il y a trois jours.'],
      apres: [['tortue', 'Le… tournoi… est… déjà… fini… ?'], ['tortue', 'Zut.']],
    },
    marianne: {
      avant: [['marianne', 'Le tournoi va bientôt commencer. Le roi Jean a encore choisi le shérif comme champion…']],
      pendant: [['marianne', 'Bonne chance ! Robin dit qu\'un bon archer tire avec le cœur.']],
      apres: [['marianne', 'Robin avait raison : tu tires avec le cœur.'], ['marianne', 'Et ton chat a bien de la chance de t\'avoir.']],
    },
    gertrude: {
      avant: [['gertrude', 'On attend le roi. Comme d\'habitude, il est en retard.']],
      pendant: [['gertrude', 'Allez, jeune homme ! Montre à ce vieux lion de quel bois tu te chauffes !']],
      apres: [['gertrude', 'Quel tir ! J\'en ai perdu trois plumes d\'émotion.']],
    },
    lapin: {
      avant: [['lapin', 'Il paraît que le roi Jean arrive bientôt. On a apporté des carottes.']],
      pendant: [['lapin', 'Le shérif a triché, j\'en suis sûr. Il a tiré à deux pas de la cible.']],
      apres: [['lapin', 'Hourra pour l\'archer au chat noir !']],
    },
    roi: {
      pendant: [['roi', 'Le tournoi, c\'est là-bas, sur le pas de tir. Dépêche-toi, mon nouveau chat s\'impatiente.']],
      apres: [['roi', 'Snif… Va-t\'en. Je boude.']],
    },
    sire: {
      pendant: [['sire', 'Avancez-vous sssur le pas de tir, jeune homme. Le roi n\'aime pas attendre.']],
      apres: [['sire', 'Ne vous inquiétez pas, il ssse remettra. Il ssse remet toujours.']],
    },
    sherif: {
      avant: [['sherif', 'Quarante points ! Personne ne battra jamais mon record.']],
      pendant: [['sherif', 'Quarante points. Bonne chance pour faire mieux, mon garçon.']],
      apres: [['sherif', 'Quarante points, c\'était quand même un record. Avant toi.']],
    },
    garde: {
      pendant: [['garde', 'Circulez ! Le chat est sous la garde du roi.']],
      apres: [['garde', 'Pas de rancune, hein. On obéit aux ordres.']],
    },
    robin: {
      apres: [['robin', 'Les montagnes enneigées, c\'est par le chemin du nord-ouest, derrière les tentes. Bonne route !']],
    },
    // Arendelle : avant = en arrivant, pendant = en cherchant les éléments, apres = Jack Snow construit
    anna: {
      avant: [['anna', 'Bonjour ! Moi c\'est Anna. Tu as vu comme la neige est belle, ce soir ?'], ['anna', 'Ma sœur a encore un peu trop bien réussi l\'hiver, cette année.']],
      pendant: [['anna', 'Le chocolat chaud du marché est le meilleur du royaume. J\'en suis à mon troisième.']],
      apres: [['anna', 'Jack Snow ! Il est parfait. Olaf ne le quitte plus.']],
    },
    kristoff: {
      avant: [['kristoff', 'Salut. Moi c\'est Kristoff, et lui c\'est Sven. Il est plus poli que moi.']],
      pendant: [['kristoff', 'Les branches ? Sven les garde comme un trésor.'], ['kristoff', 'Il ne les lâchera que pour une carotte. Oaken en vend, au bord de la forêt.']],
      apres: [['kristoff', 'Sven t\'aime bien. Moi aussi. Mais je ne le dirai pas.']],
    },
    kristoffMerci: { pendant: [['kristoff', 'Une carotte pour Sven ? Tu sais parler aux rennes, toi.']] },
    oaken: {
      avant: [['oaken', 'Youhou ! Tout est en promo, sauf le sauna. Le sauna, c\'est gratuit.']],
      pendant: [['oaken', 'Youhou ! Grande liquidation d\'hiver ! Cuillères, carottes, maillots de bain.']],
      apres: [['oaken', 'Un bonhomme de neige avec mes cuillères ? Je suis très fier. Youhou !']],
    },
    gardeA: {
      avant: [['gardeA', 'Bienvenue au château d\'Arendelle. Les grandes portes sont ouvertes à tous, aujourd\'hui.']],
      apres: [['gardeA', 'Paraît qu\'un bonhomme de neige a parlé sur la place. On ne s\'étonne plus de rien, ici.']],
    },
    duc: {
      avant: [['duc', 'C\'est Weselton ! WE-SEL-TON. Personne ne fait jamais l\'effort.'], ['duc', 'Encore de la neige… Très mauvais pour le commerce.']],
      apres: [['duc', 'Un bonhomme de neige VIVANT ? Je vais porter plainte. Contre qui, je ne sais pas encore.']],
    },
    troll: {
      avant: [['troll', 'Oh ! Un humain ! Et un chat ! Bienvenue chez les trolls !'], ['troll', 'Il a de bien jolis yeux, ce garçon. Il est déjà pris ?']],
      pendant: [['troll', 'Des cailloux ? Ne nous confonds pas avec des cailloux, jeune homme !'], ['troll', '… Mais il y en a de très jolis près du puits, sur la place. Et sur le pas des portes.']],
      apres: [['troll', 'Un bonhomme de neige amoureux des câlins… Ça nous rappelle quelqu\'un.']],
    },
    enfant: {
      avant: [['enfant', 'On fait de la luge ! Tu veux essayer ? … Ah non, elle est trop petite pour toi.']],
      pendant: [['enfant', 'Les cailloux noirs ? On en cache partout pour jouer. Cherche là où la neige brille !']],
      apres: [['enfant', 'Jack Snow a fait coucou ! Je l\'ai vu ! Personne ne me croit !']],
    },
    villageois: {
      avant: [['villageois', 'Bonsoir ! Le marché de Noël ferme tard ce soir. Le chocolat chaud est à tomber.']],
      pendant: [['villageois', 'Une écharpe noire ? Le vent l\'a emportée vers le château. Je l\'ai vue passer au-dessus du pont.']],
      apres: [['villageois', 'Quel joli bonhomme de neige, sur la place ! On dirait qu\'il nous regarde.']],
    },
    marchand: {
      avant: [['marchand', 'Chocolat chaud ! Biscuits au gingembre ! Lutefisk !'], ['marchand', 'Le lutefisk, personne n\'en prend. Sauf ton chat, apparemment.']],
      apres: [['marchand', 'Chocolat chaud offert pour fêter Jack Snow ! Enfin… le premier est offert.']],
    },
    patineuse: {
      avant: [['patineuse', 'Le fjord est gelé d\'un bord à l\'autre ! Attention, ça glisse… Wiii !']],
      pendant: [['patineuse', 'La neige du bord du lac est la meilleure pour rouler de grosses boules.']],
      apres: [['patineuse', 'J\'ai fait un huit parfait ! Enfin, presque. Un sept et demi.']],
    },
    pecheur: {
      avant: [['pecheur', 'Chut. Ça mord. … Non. Ça ne mord pas. Ça ne mord jamais.']],
      apres: [['pecheur', 'Toujours rien. Mais j\'ai vu un bonhomme de neige faire coucou. C\'est déjà ça.']],
    },
  },

  // ------------------------------------------------------------------
  //  TEXTES DES OBJETS (facultatifs : ils récompensent l'exploration)
  // ------------------------------------------------------------------
  // ------------------------------------------------------------------
  //  ÉPREUVE 5 — LE CARAMEL RATÉ (Montaigu, voir carte-montaigu.js, carte-restaurant.js,
  //  epreuve-caramel.js et caramel.js pour le mini-jeu)
  // ------------------------------------------------------------------
  caramel: {
    // l'apparence des habitants de Montaigu et des gens du restaurant (corps des passants)
    persos: {
      linguini: { peau: '#f2d0b0', cheveux: '#b8642a', coiffure: 'meche', barbe: 'aucune', yeux: '#3a4a6a', chapeau: 'toque', couleurChapeau: '#f6f4ee', veste: '#f4f2ec', tablier: '#ffffff', pantalon: '#3a3a4a', chaussures: '#2a2026' },
      coletteChef: { peau: '#f0caa8', cheveux: '#1d1a24', coiffure: 'chignon', barbe: 'aucune', yeux: '#2a3a2a', chapeau: 'toque', couleurChapeau: '#f6f4ee', veste: '#f4f2ec', tablier: '#ffffff', pantalon: '#2a2a36', chaussures: '#1d1626' },
      ego: { peau: '#e8d4c4', cheveux: '#2a2630', coiffure: 'court', barbe: 'aucune', yeux: '#2a1d2e', veste: '#3a2a3e', echarpe: '#5a2a3a', pantalon: '#2a2030', chaussures: '#1d1626' },
      clienteResto: { peau: '#f0c8a8', cheveux: '#c8823a', coiffure: 'boucles', barbe: 'aucune', yeux: '#3a5a8a', veste: '#a8343a', echarpe: '#f2c230', coupe: 'robe', pantalon: '#7a2a2a', chaussures: '#2a2026' },
      clientResto: { peau: '#d8a07a', cheveux: '#3a2a24', coiffure: 'court', barbe: 'courte', yeux: '#2a1d2e', veste: '#2a3a5a', echarpe: '#e8b54a', pantalon: '#2a2a3a', chaussures: '#2a2026' },
      mamie: { peau: '#f0d0b8', cheveux: '#e8e4ec', coiffure: 'chignon', barbe: 'aucune', lunettes: true, yeux: '#3a4a6a', veste: '#6a3a6a', echarpe: '#e8b54a', coupe: 'robe', pantalon: '#4a2a4a', chaussures: '#2a2026' },
      vendeuse: { peau: '#e8b890', cheveux: '#5a3a24', coiffure: 'boucles', barbe: 'aucune', yeux: '#2a1d2e', chapeau: 'bonnet', couleurChapeau: '#c8343a', fleur: '#ffffff', veste: '#3a6a4a', echarpe: '#f4efe6', tablier: '#f4efe6', coupe: 'robe', pantalon: '#2a4a3a', chaussures: '#2a2026' },
      petitGarcon: { peau: '#f2d0b0', cheveux: '#d8a040', coiffure: 'court', barbe: 'aucune', yeux: '#3a6aa8', chapeau: 'bonnet', couleurChapeau: '#3a6aa8', fleur: '#f4efe6', veste: '#e8b54a', echarpe: '#c8343a', pantalon: '#3a4a6a', chaussures: '#2a2026' },
      facteur: { peau: '#d8a07a', cheveux: '#2a2020', coiffure: 'court', barbe: 'courte', yeux: '#2a1d2e', chapeau: 'casquette', couleurChapeau: '#2a3a7a', ruban: '#e8b820', veste: '#2a3a7a', echarpe: '#e8b820', pantalon: '#2a2a4a', chaussures: '#2a2026' },
      monsieur: { peau: '#e8c0a0', cheveux: '#8a8a94', coiffure: 'court', barbe: 'pleine', couleurBarbe: '#a8a8b0', yeux: '#2a1d2e', chapeau: 'beret', couleurChapeau: '#2a2a3a', veste: '#5a4a3a', echarpe: '#8a2a3a', pantalon: '#3a3440', chaussures: '#2a2026' },
      dameChien: { peau: '#f0c8a8', cheveux: '#a83a2a', coiffure: 'meche', barbe: 'aucune', yeux: '#3a5a3a', veste: '#2a5a7a', echarpe: '#f2c230', coupe: 'robe', pantalon: '#2a3a5a', chaussures: '#2a2026' },
      // les autres gens du restaurant : des clients, le pianiste, le maître d'hôtel, la brigade
      dameResto: { peau: '#f0c8a8', cheveux: '#5a3a24', coiffure: 'chignon', barbe: 'aucune', yeux: '#2a3a2a', chapeau: 'capeline', couleurChapeau: '#2c5a3a', ruban: '#d8323a', veste: '#2c6a44', echarpe: '#f4efe6', coupe: 'robe', pantalon: '#1e4a2c', chaussures: '#2a2026' },
      enfantResto: { peau: '#f2d0b0', cheveux: '#e8b850', coiffure: 'boucles', barbe: 'aucune', yeux: '#3a6aa8', veste: '#d8323a', echarpe: '#f4f2ec', coupe: 'robe', pantalon: '#a81a2a', chaussures: '#2a2026' },
      papiResto: { peau: '#e8c4a8', cheveux: '#e4e4ea', coiffure: 'rase', barbe: 'pleine', couleurBarbe: '#ececf2', lunettes: true, yeux: '#3a4a6a', veste: '#7a5a3a', echarpe: '#2a4a7a', pantalon: '#4a3a30', chaussures: '#2a2026' },
      pianiste: { peau: '#e0b890', cheveux: '#1d1a24', coiffure: 'degrade', barbe: 'aucune', yeux: '#2a1d2e', veste: '#1d1a24', echarpe: '#f4f2ec', pantalon: '#1d1a24', chaussures: '#100c14' },
      mustafa: { peau: '#a8704a', cheveux: '#1d1a24', coiffure: 'rase', barbe: 'courte', couleurBarbe: '#2a2026', yeux: '#2a1d2e', veste: '#1d1a24', echarpe: '#f4f2ec', pantalon: '#1d1a24', chaussures: '#100c14' },
      horst: { peau: '#e8c0a0', cheveux: '#3a3440', coiffure: 'court', barbe: 'courte', couleurBarbe: '#4a4450', yeux: '#2a1d2e', chapeau: 'toque', couleurChapeau: '#f6f4ee', veste: '#f4f2ec', tablier: '#ffffff', pantalon: '#3a3a4a', chaussures: '#2a2026' },
      lalo: { peau: '#d8a07a', cheveux: '#2a1a14', coiffure: 'meche', barbe: 'aucune', yeux: '#2a1d2e', chapeau: 'toque', couleurChapeau: '#f6f4ee', veste: '#f4f2ec', tablier: '#c8d8e8', pantalon: '#2a3a5a', chaussures: '#2a2026' },
      larousse: { peau: '#c88a62', cheveux: '#3a2418', coiffure: 'court', barbe: 'courte', couleurBarbe: '#3a2418', yeux: '#2a1d2e', chapeau: 'toque', couleurChapeau: '#f6f4ee', veste: '#f4f2ec', tablier: '#f4efe6', pantalon: '#3a3a4a', chaussures: '#2a2026' },
      commis: { peau: '#f2d0b0', cheveux: '#c8743a', coiffure: 'degrade', barbe: 'aucune', yeux: '#3a5a3a', chapeau: 'casquette', couleurChapeau: '#f4f2ec', veste: '#f4f2ec', tablier: '#e8e4dc', pantalon: '#4a4a5a', chaussures: '#2a2026' },
    },
    // l'annonce de l'épreuve, à la descente du car
    annonce: { haut: 'Épreuve suivante', titre: 'ÉPREUVE 5/6 · Le caramel raté', lieu: 'Montaigu', texte: 'Au restaurant du chef Gusteau, le caramel au beurre salé du dîner de Noël est raté… et Loane a donné ton nom. Linguini est reparti t\'attendre au restaurant, à côté de l\'église.', bouton: 'C\'est parti !' },
    // en entrant dans le restaurant : Linguini confie son tablier et son carnet à Ismae
    salle: {
      debut: [
        'Une odeur de beurre, de thym… et, quelque part, de caramel brûlé.',
        ['linguini', 'Ismae ! Enfin ! Il faut que tu m\'aides, c\'est la catastrophe.'],
        ['linguini', 'Tout le monde a eu son dessert… sauf UN client. La table du fond, sous le portrait de Gusteau.'],
        ['ismae', 'Le monsieur tout en noir ? Il a l\'air… sympathique.'],
        ['linguini', 'C\'est Anton Ego. Le critique. Le plus terrible de tous. Une seule mauvaise ligne de lui, et le restaurant ferme.'],
        ['linguini', 'Moi, quand il me regarde, mes patins partent tout seuls. Tiens : mon tablier et mon carnet. Va prendre sa commande !'],
      ],
      tablier: ['Ismae enfile le tablier blanc de Linguini. Il est un peu grand.'],
      fin: [['linguini', 'Note TOUT ce qu\'il dit. Il déteste se répéter.']],
    },
    // la commande d'Anton Ego (l'une des deux, au hasard) : ce qu'il dit, ce qu'il veut vraiment
    commande: {
      intro: [['ismae', 'Bonsoir, monsieur. Vous avez choisi votre dessert ?'], ['ego', 'J\'ai choisi. Écoutez bien : je ne le dirai qu\'une fois.']],
      variantes: [
        { cmd: { caramel: 'brun', creme: 'praline', rosaces: 10, nappe: 'filet', pralin: true, noisettes: 5, sans: ['amandes'] },
          dit: ['Un Paris-Brest.', 'Le caramel : BRUN. Pas ambré, brun. Une pincée de fleur de sel, pas plus.', 'Une crème pralinée. Dix rosaces, parfaitement régulières.', 'Un filet de caramel, pas une inondation. Du pralin, cinq noisettes.', 'Et surtout, PAS d\'amandes.'] },
        { cmd: { caramel: 'ambre', creme: 'caramel', rosaces: 8, nappe: 'nappe', noisettes: 3, sucre: true, sans: ['pralin'], sel: 2 },
          dit: ['Un Paris-Brest.', 'Le caramel : AMBRÉ. Avec deux pincées de fleur de sel.', 'Une crème au caramel. Huit rosaces, parfaitement régulières.', 'Bien nappé. Trois noisettes, et un voile de sucre glace.', 'Et surtout, PAS de pralin.'] },
      ],
      apres: [['ego', 'Et que ça ne traîne pas. J\'ai assez attendu.'], ['ismae', 'Tout de suite, monsieur. (… Mais qui va le faire, ce dessert ?)']],
    },
    ego: { attend: [['ego', 'J\'attends. Avec une patience… qui a des limites.']] },
    linguini: {
      commande: [['linguini', 'La table du fond, sous le portrait ! Moi, je reste ici. Loin.']],
      cuisine: [['linguini', 'La cuisine, c\'est au fond à droite, les portes battantes !']],
      servir: [['linguini', 'Doucement ! Ne cours pas avec l\'assiette ! … Pardon. C\'est moi qui cours, d\'habitude.']],
    },
    portes: {
      ferme: ['Les portes de la cuisine. Linguini a dit de prendre d\'abord la commande d\'Anton Ego.'],
      ouvert: ['Les portes battantes de la cuisine. Derrière les hublots, ça s\'agite, ça fume, ça crie « Chaud devant ! ».'],
    },
    // la rencontre avec Rémy, en entrant dans la cuisine avec la commande
    rencontre: {
      debut: [
        'Des casseroles qui fument, des couteaux qui claquent, des cuisiniers qui courent dans tous les sens.',
        ['coletteChef', 'Hé ! Pas de clients en cuisine ! … Ah, c\'est toi, le nouveau serveur ? Une commande ?'],
        ['ismae', 'Un Paris-Brest pour Anton Ego. Mais… qui va le faire ?'],
        ['coletteChef', 'Pas moi, je suis sur les ratatouilles. Demande au chef. Là-bas, à la pâtisserie.'],
        ['ismae', 'Le chef ? Je ne vois personne…'],
      ],
      remy: [
        ['remy', 'Psst ! Par ici ! Sur le marbre !'],
        ['ismae', 'Un rat ?! … Un rat qui PARLE ?!'],
        ['remy', 'Un rat CUISINIER, s\'il te plaît. Je m\'appelle Rémy. Fais voir ce ticket…'],
        ['remy', 'Un Paris-Brest au caramel au beurre salé… pour Anton EGO ?! Mon pâtissier a la grippe, et Linguini a fait le dernier caramel avec du beurre DOUX.'],
        ['ismae', 'Du beurre doux ?! Pour un caramel ? Chez nous, en Bretagne, c\'est du demi-sel ou rien.'],
        ['remy', 'Exactement ! Il me faut un Breton. Toi, par exemple.'],
        ['ismae', 'Moi ? Le caramel et moi, c\'est une longue histoire.'],
        ['remy', 'Je sais. Une certaine Loane m\'a raconté. Ton dernier caramel ressemblait à un morceau de charbon, paraît-il.'],
        ['ismae', 'C\'était UNE fois ! … Bon. Peut-être deux.'],
        ['remy', 'Gusteau disait : tout le monde peut cuisiner. On le fait ensemble : je te guide, tu cuisines.'],
      ],
      georges: [['remy', 'Et ton chat reste LOIN de mon plan de travail.'], 'Georges fixe Rémy sans cligner des yeux. Rémy fixe Georges. Personne ne bouge.'],
      pret: [['remy', 'Les choux d\'abord : le four, c\'est long. Pendant qu\'ils cuisent, on fera le caramel. Au travail, chef !']],
    },
    // en cuisine, autour du mini-jeu
    cuisine: {
      apres: [['remy', 'Il est magnifique. Va le porter à Anton Ego… et ne cours pas !'], 'Ismae prend l\'assiette sous sa cloche, à deux mains.'],
      servir: [['remy', 'Qu\'est-ce que tu fais encore là ? Ego attend !']],
      refaire: [['remy', 'Il l\'a renvoyé ? … Bon. On le refait. Et cette fois, on le fait PARFAIT.']],
      pendant: [['remy', 'On s\'y remet ? Allez, chef !']],
    },
    // le dessert servi à Anton Ego, à sa table
    table: {
      pose: [['ismae', 'Votre Paris-Brest, monsieur. Au caramel au beurre salé.'], ['ego', 'Hm.'], 'Anton Ego soulève la cloche. Il regarde le dessert longtemps. Très longtemps. Puis il goûte.'],
      rate: [['ego', 'Remportez ceci. Et recommencez. Je suis… patient. Pour l\'instant.'], ['ismae', 'Il faut tout refaire… Retour en cuisine.']],
      reactions: { parfait: '… Ce caramel. Il me rappelle la cuisine de ma mère, quand j\'étais petit.', bien: 'Hm. Remarquable. Je n\'aurais pas cru dire ça ce soir.', moyen: 'Passable. Mangeable, même. Je m\'attendais à pire.' },
    },
    // le mini-jeu du service de Noël (service.js) : trois clients, cinq postes
    service: {
      titres: { caramel: 'Le caramel', four: 'La pâte à choux', garnir: 'Le montage', dresser: 'Le dressage' },
      onglets: ['FOUR', 'CARAMEL', 'GARNIR', 'DRESSER'],
      // le ticket (police en capitales, sans accents)
      ticket: {
        table: 'TABLE 5', caramel: { blond: 'CARAMEL BLOND', ambre: 'CARAMEL AMBRE', brun: 'CARAMEL BRUN' }, creme: { praline: 'CREME PRALINE', caramel: 'CREME CARAMEL', vanille: 'CREME VANILLE' },
        rosaces: 'ROSACES', nappe: { filet: 'UN FILET', nappe: 'BIEN NAPPE' }, sel2: '2 PINCEES SEL', noisettes: 'NOISETTES', amandes: 'AMANDES', sucre: 'SUCRE GLACE', pralin: 'PRALIN',
        sans: { sucre: 'PAS DE SUCRE', amandes: 'PAS D\'AMANDES', pralin: 'PAS DE PRALIN', noisettes: 'SANS NOISETTES' },
      },
      boutons: { continuer: 'CONTINUER', refaire: 'ON LE REFAIT', retirer: 'RETIRER DU FEU', recommencer: 'RECOMMENCER', pret: 'CARAMEL PRET', sortir: 'SORTIR !', four: 'FOUR', servir: 'SERVIR !' },
      onglet: {}, feux: ['ETEINT', 'DOUX', 'MOYEN', 'VIF'], feu: 'FEU', couleur: 'COULEUR', nappe: 'CARAMEL',
      cremes: { praline: 'PRALINE', caramel: 'CARAMEL', vanille: 'VANILLE' }, garnitures: { amandes: 'AMANDES', noisettes: 'NOISETTE', sucre: 'SUCRE', pralin: 'PRALIN' },
      bilan: { titre: 'LA NOTE', commande: 'COMMANDE', caramel: 'CARAMEL', choux: 'CHOUX', montage: 'MONTAGE', dressage: 'DRESSAGE', total: 'TOTAL', pourboire: 'POURBOIRE' },
      // le carnet de commande de Linguini (dans la salle) : en capitales, sans accents
      carnet: {
        titre: 'La commande d\'Anton Ego', entete: 'TABLE 5 - DESSERT - PARIS-BREST',
        aide: ['Coche ce qu\'a demandé Anton Ego', 'Coche ce qu\'a demandé Anton Ego'],
        lignes: { caramel: 'CARAMEL', creme: 'CREME', rosaces: 'ROSACES', nappe: 'NAPPAGE', sel: 'SEL', noisettes: 'NOISETTES', amandes: 'AMANDES', sucre: 'SUCRE GLACE', pralin: 'PRALIN' },
        options: { caramel: { blond: 'BLOND', ambre: 'AMBRE', brun: 'BRUN' }, creme: { praline: 'PRALINE', caramel: 'CARAMEL', vanille: 'VANILLE' }, nappe: { filet: 'UN FILET', nappe: 'BIEN NAPPE' }, sel: { 1: '1 PINCEE', 2: '2 PINCEES' }, noisettes: { 0: 'AUCUNE', 3: '3', 5: '5' } },
        garniture: { oui: 'OUI', non: '-', sans: 'SANS' },
        repeter: 'FAIRE REPETER', noter: 'C\'EST NOTE !',
        manque: 'Il manque des choses sur le carnet !',
        // ce que soupire Ego quand on lui fait répéter sa commande
        soupirs: ['… Vous n\'écoutiez pas ? Bien. Je répète.', 'Encore ? Vous avez une mémoire de poisson rouge, jeune homme.', 'C\'est la dernière fois. Écoutez. Bien.'],
      },
      note: { titre: 'Le verdict d\'Anton Ego', carte: 'LA NOTE D\'ANTON EGO' },
      verdicts: { parfait: 'PARFAIT !', bien: 'Délicieux !', moyen: 'Ça passe…', rate: 'Renvoyé en cuisine !' },
      bravo: ['Bien joué !', 'Parfait !', 'Bravo !'],
      caramelPret: 'Caramel prêt !',
      echecs: { brule: 'Brûlé !', degonfle: 'Les choux sont retombés !', chouxBrules: 'Choux brûlés !' },
      // ce que disent les clients en goûtant
      // ce que dit Anton Ego en goûtant, selon la note
      reactions: { parfait: '… Ce caramel. Il me rappelle la cuisine de ma mère, quand j\'étais petit.', bien: 'Hm. Remarquable. Je n\'aurais pas cru dire ça ce soir.', moyen: 'Passable. Mangeable, même. Je m\'attendais à pire.', rate: 'Ce n\'est pas ce que j\'ai commandé. Ce n\'est même pas un dessert.' },
      // l'aide, en bas de l'écran [au doigt, à la souris]
      consignes: {
        caramel: ['Glisse le sucre dans la casserole', 'Glisse le sucre dans la casserole'],
        cuisson: ['Feu à gauche · remue en rond · le beurre quand la couleur est bonne', 'Feu à gauche · remue en rond · le beurre quand la couleur est bonne'],
        mousse: ['Remue pour calmer la mousse · puis maintiens le pichet de crème', 'Remue pour calmer la mousse · puis maintiens le pichet de crème'],
        four: ['Trace le cercle avec la poche à douille', 'Trace le cercle avec la poche à douille'],
        enfourner: ['Glisse la plaque dans le four', 'Glisse la plaque dans le four'],
        cuisson4: ['Touche le four pour sortir les choux quand ils sont dorés', 'Clique sur le four pour sortir les choux quand ils sont dorés'],
        garnir: ['Coupe la couronne d\'un seul trait, d\'un bout à l\'autre', 'Coupe la couronne d\'un seul trait, d\'un bout à l\'autre'],
        poche: ['Choisis la crème du ticket', 'Choisis la crème du ticket'],
        rosaces: ['Maintiens pour pocher · relâche quand le cercle devient vert', 'Maintiens le clic · relâche quand le cercle devient vert'],
        fermer: ['Glisse le chapeau sur la crème', 'Glisse le chapeau sur la crème'],
        dresser: ['Glisse la cuillère de caramel et les pots sur le dessert', 'Glisse la cuillère de caramel et les pots sur le dessert'],
      },
      // les conseils de Rémy, la première fois qu'on arrive à un poste
      conseils: {
        four: 'Les choux ! Suis le cercle avec la poche à douille, tout le tour. Puis glisse la plaque dans le four.',
        caramel: 'Le caramel ! Glisse le sucre, monte le feu et remue en rond. Regarde la jauge : il faut viser le vert.',
        garnir: 'Coupe la couronne d\'un trait, prends la crème du ticket, puis maintiens pour chaque rosace. Relâche quand le cercle est vert !',
        dresser: 'Le caramel avec la cuillère, puis les garnitures du ticket. Et quand c\'est beau : SERVIR !',
      },
      remy: {
        envoi: ['Magnifique. Sous la cloche, et en salle !', 'Il est prêt. Croisons les doigts… et les pattes.'],
        sucre: 'Le sucre est dedans ! Monte le feu. Et remue, hein.',
        beurreTot: 'Déjà ?! Le caramel était encore trop clair…', beurreTard: 'Un peu tard… il est plus foncé que demandé.', beurreBien: 'PILE la bonne couleur ! Ça sent la Bretagne !',
        sel: 'Et le sel ?! C\'est un caramel au beurre SALÉ ! Touche le ramequin.', caramelPret: 'Le caramel est prêt. Il attendra le dressage.',
        encore: ['Allez, on recommence. Je n\'ai rien vu.', 'On réessaie ! Les plus grands chefs ont tout raté un jour.', 'Respire. Concentre-toi. Et ne regarde pas le chat.'],
        beurreMaintenant: 'La couleur est bonne ! Le beurre, VITE ! Glisse-le dans la casserole.', caramelPretLoin: 'Le caramel a la bonne couleur ! Va mettre le beurre !',
        caramelFonce: 'Le caramel fonce ! Le beurre, le beurre !', remue: 'Remue ! Ça colore par endroits !', brule: 'AU FEU ! Enfin, à la fumée… Le caramel a brûlé.',
        eclabousse: 'Aïe ! Ça éclabousse ! Attends que la mousse retombe !', tropCreme: 'Stop, stop ! Jusqu\'au trait vert, pas plus !', deborde: 'ÇA DÉBORDE ! Remue !',
        mousse: 'Ça mousse ! Remue pour la calmer !', cremeMaintenant: 'La mousse est retombée : la crème, maintenant ! Maintiens le pichet.',
        couronne: 'Une belle couronne ! Glisse la plaque dans le four.', fourPremier: 'Au four ! Et pendant que ça cuit, file au caramel. Mais garde un œil sur le four !', four: 'Au four ! Pendant ce temps, le caramel !',
        ouvert: 'On n\'ouvre JAMAIS le four pendant la cuisson des choux ! Ils sont retombés…', pale: 'Un peu pâles, ces choux…', fonce: 'Ils sont bien foncés… presque trop.', dore: 'Dorés à point ! Magnifique !',
        fourPret: 'Ils sont dorés ! Sors-les !', fourPretLoin: 'Les choux sont dorés ! Va vite les sortir du four !', fourFonce: 'Les choux brûlent ! Le four, le four !', chouxBrules: 'Des choux carbonisés… On en refait une fournée.',
        mauvaisePoche: 'Hmm… ce n\'est pas la crème du ticket, ça.', bonnePoche: 'La bonne crème ! Maintenant, les rosaces.',
        coupeCourte: 'Coupe d\'un bout à l\'autre, d\'un seul trait !', coupeNette: 'Une coupe nette !', coupeTravers: 'Un peu de travers… ça ira.',
        rosaceGrosse: 'Trop grosse, celle-là !', rosacePetite: 'Un peu maigrichonne…', rosacesFinies: 'Toutes les rosaces y sont ! Repose le chapeau dessus.',
        ferme: 'Et voilà la couronne ! Plus que le dressage.', fermeLoin: 'Pose-le bien au-dessus de la crème !', tropCaramel: 'Doucement, ça dégouline partout !',
      },
    },
    // la victoire, dans la salle
    victoire: {
      debut: [['ego', 'Qui a fait ce dessert ?'], ['ismae', 'C\'est… moi. Avec le chef.']],
      remy: ['Rémy saute sur la table, la toque bien droite.', ['ego', '… Un rat.'], ['remy', 'Un rat CUISINIER.'], ['ego', '…'], ['ego', 'Mes compliments. Aux deux chefs.']],
      salle: [
        'Toute la salle applaudit.',
        ['linguini', 'Il a SOURI ! Anton Ego a souri ! Je l\'ai vu, de mes yeux vu !'],
        ['remy', 'Gusteau serait fier de toi. Et moi aussi. Un peu. Beaucoup.'],
        ['remy', 'Tiens, quelqu\'un a laissé ceci pour toi, sous la boîte à sucre. Une dame au pull bleu, je crois.'],
      ],
    },
    apres: [
      ['remy', 'Reviens quand tu veux. Mais laisse le chat dehors.'],
    ],
    // l'annonce de la dernière épreuve (epreuve-chasse.js : l'atelier de Geppetto)
    suite: { haut: 'Épreuve suivante', titre: 'ÉPREUVE 6/6 · L\'atelier de Geppetto', lieu: 'Montaigu, chez Geppetto', texte: 'Geppetto, le vieil horloger qui fabrique des jouets, t\'attend dans la rue, juste en face du restaurant : son atelier cache quelque chose pour toi.', bouton: 'C\'est parti !' },
    // les répliques des habitants et des gens du restaurant : avant / après le caramel
    pnj: {
      mamie: { avant: [['mamie', 'Tu sens ? Ça sent le caramel au beurre salé jusqu\'ici. Ça vient du restaurant, à côté de l\'église.'], ['mamie', 'Paraît que le chef est tout petit. Mais alors, tout petit.']], apres: [['mamie', 'Le caramel au beurre salé de ce soir, une merveille ! C\'est toi qui l\'as fait ? Bravo, mon grand.']] },
      vendeuse: { avant: [['vendeuse', 'Un chocolat chaud ? Il est offert pour Noël. Attention, il est brûlant !']], apres: [['vendeuse', 'Il paraît que le caramel au beurre salé du restaurant est parfait ce soir. Tu en sais quelque chose ?']] },
      petitGarcon: { avant: [['petitGarcon', 'J\'ai vu un RAT dans la cuisine du restaurant ! Et il CUISINAIT !'], ['petitGarcon', 'Personne ne me croit.']], apres: [['petitGarcon', 'Toi aussi, tu l\'as vu, le rat ? JE LE SAVAIS !']] },
      facteur: { avant: [['facteur', 'Encore des lettres pour le Père Noël. Elles arrivent toutes par la boîte jaune.']], apres: [['facteur', 'Joyeux Noël ! Et bon appétit, il paraît que ça sent bon au restaurant.']] },
      monsieur: { avant: [['monsieur', 'La route est barrée, là-bas. Il faudra attendre encore un peu.']], apres: [['monsieur', 'La route est toujours barrée. Patience… les plus belles choses se méritent.']] },
      dameChien: { avant: [['dameChien', 'Mon chien adore le manège. Il aboie à chaque tour.'], 'Georges regarde le chien de haut. Très haut.'], apres: [['dameChien', 'Ce soir, tout Montaigu sent le caramel. C\'est merveilleux.']] },
      linguiniRue: { avant: [['linguini', 'Vite, vite ! Le chef t\'attend en cuisine. Entre, c\'est là !']], apres: [['linguini', 'Merci encore !']] },
      linguini: { avant: [['linguini', 'La cuisine ? Tout au fond, les portes battantes. Le chef t\'attend ! Attention, ça glisse !']], apres: [['linguini', 'Tout le monde parle de ton caramel dans la salle ! Bon, j\'ai failli renverser la bûche. Deux fois.']] },
      ego: { avant: [['ego', 'Hm. Je suis venu pour le dessert de Noël.'], ['ego', 'On me dit qu\'il manque le caramel au beurre salé. Je suis… patient.']], apres: [['ego', 'Ce caramel au beurre salé. Ambré, onctueux, juste ce qu\'il faut de sel. Il me rappelle un souvenir d\'enfance.'], ['ego', 'Mes compliments au chef. Aux chefs.']] },
      clienteResto: { avant: [['clienteResto', 'Il paraît qu\'il y a un rat en cuisine. … Non, je plaisante. Enfin, je crois.']], apres: [['clienteResto', 'Ce caramel au beurre salé ! On dirait de l\'or fondu.']] },
      clientResto: { avant: [['clientResto', 'On attend le dessert depuis une heure. Il paraît qu\'il manque le caramel.']], apres: [['clientResto', 'Enfin, le dessert ! Ça valait le coup d\'attendre.']] },
      dameResto: { avant: [['dameResto', 'On attend le dessert de Noël depuis une heure. La petite commence à manger les serviettes.']], apres: [['dameResto', 'Ce Paris-Brest ! La crème, le caramel… Lou en a même sur le nez.']] },
      enfantResto: { avant: [['enfantResto', 'Moi, je veux un dessert avec du caramel ! Et des noisettes ! Et PAS de sucre glace, ça fait éternuer.']], apres: [['enfantResto', 'C\'était le meilleur dessert de toute ma vie. Et j\'ai six ans, alors j\'en ai mangé beaucoup.']] },
      papiResto: { avant: [['papiResto', 'Il y a soixante ans, j\'ai mangé ici le meilleur Paris-Brest de ma vie. Je reviens chaque Noël pour le retrouver.']], apres: [['papiResto', '… C\'est lui. C\'est le même. Après soixante ans ! Merci, mon garçon.']] },
      pianiste: { avant: [['pianiste', 'Je joue « Douce nuit » pour la quatrième fois. Les gens commencent à avoir faim. Moi aussi.']], apres: [['pianiste', 'Je vais jouer quelque chose de joyeux. Ce soir, la salle est pleine de gens heureux.']] },
      mustafa: { avant: [['mustafa', 'Bienvenue chez Gusteau. Ce soir, c\'est complet… et la cuisine a un léger retard sur les desserts. Un léger.']], apres: [['mustafa', 'Tous les clients redemandent du dessert. Je n\'ai jamais vu ça. Bravo, chef.']] },
      horst: { avant: [['horst', 'Le caramel ? Ne me parle pas du caramel. La dernière fois, j\'ai collé la casserole au plafond.']], apres: [['horst', 'Bon travail, le Breton. Tu as les mains d\'un pâtissier. Et les nerfs d\'un chirurgien.']] },
      lalo: { avant: [['lalo', 'Trois cents assiettes ce soir. Et on n\'a même pas encore servi le dessert.']], apres: [['lalo', 'Si tu cherches du travail, la plonge recrute ! … Non ? Bon.']] },
      larousse: { avant: [['larousse', 'Une feuille de basilic, un point de sauce, et hop ! Chaque assiette est un petit tableau.']], apres: [['larousse', 'Tes Paris-Brest partent plus vite que mes assiettes. Je suis jaloux. Un peu.']] },
      commis: { avant: [['commis', 'Chaud devant ! Chaud derrière ! Chaud… partout, en fait !']], apres: [['commis', 'Chaud devant ! … Ah, c\'est toi ! Bravo pour les desserts !']] },
      coletteChef: { avant: [['coletteChef', 'Le chef t\'attend près du fourneau. Lave-toi les mains d\'abord !']], apres: [['coletteChef', 'Pas mal du tout. Tu veux un tablier ? Il te reste plein de choses à apprendre.']] },
    },
  },

  // ---------------------------------------------------------------- ÉPREUVE 6 : l'atelier de Geppetto (univers de Pinocchio)
  // ---------------------------------------------------------------- LA FIN : le cadeau (finale.js, carte-final.js)
  // Geppetto envoie Ismae dehors ; dans la brume, Loane l'attend avec la fiche de traduction… à mériter : un quiz
  // sur elle. Puis le déchiffrage du message, et la grande cinématique jusqu'au château et au feu d'artifice.
  finale: {
    // dans l'atelier, juste après Pinocchio
    geppetto: [
      ['geppetto', 'Ismae… Avant que tu partes : il y a quelqu\'un dehors. Quelqu\'un qui t\'attend.'],
      ['geppetto', 'On m\'a dit que c\'était un cadeau. Un très, très grand cadeau.'],
      ['jiminy', 'Allez, mon garçon ! Prends l\'escalier, et sors.'],
    ],
    geppettoApres: [['geppetto', 'Qu\'est-ce que tu attends ? Ton cadeau est dehors !']],
    suite: { haut: 'Dernière étape', titre: 'LE CADEAU', lieu: 'Dehors, dans la brume', texte: 'Quelqu\'un t\'attend dehors. Elle a le moyen de traduire le message… si tu la connais assez bien.', bouton: 'Sortir' },
    // dehors : la brume
    arrivee: [
      'Dehors, une brume épaisse a tout avalé. Plus de toits, plus de rue. Juste une vieille lanterne… et une silhouette.',
      ['ismae', 'Il y a quelqu\'un ?'],
    ],
    loane: [
      ['loane', 'Tu m\'as trouvée !'],
      ['ismae', 'Loane ! C\'était toi, depuis le début ?'],
      ['loane', 'Évidemment. Six épreuves, six souvenirs… et un message que tu ne sais pas lire.'],
      ['loane', 'J\'ai la fiche pour le traduire. Mais il faut la mériter : la boss finale, c\'est moi.'],
      ['loane', 'Des questions sur moi. Si tu as bon à presque tout, la fiche est à toi.'],
      ['ismae', 'Facile.'],
      'Quelque part, dans un atelier de Montaigu, un nez de bois s\'allonge.',
    ],
    // si on revient alors que le quiz est déjà réussi
    revoir: [['loane', 'Te revoilà ! On y retourne ?']],
    parler: [['loane', 'Alors, prêt ? Touche-moi quand tu veux commencer.']],
    // après le quiz
    reussi: [['loane', 'Bon… Tu me connais vraiment bien.'], ['loane', 'Tiens. La fiche de traduction. Elle est à toi.']],
    rate: [['loane', 'Pas mal… mais pas assez pour la fiche !'], ['loane', 'Je te laisse une deuxième chance sur celles que tu as ratées.']],
    // le déchiffrage (chaque symbole correspond à un groupe de mots ; la phrase dans l'ordre des épreuves)
    dechiffre: {
      titre: 'LA FICHE DE TRADUCTION',
      aide: 'Trouve sur la fiche le symbole qui clignote, et touche-le.',
      faux: ['Ce n\'est pas celui-là… Regarde bien la forme.', 'Presque ! Compare chaque trait.', 'Non… Cherche encore.'],
      mots: { pansement: 'DEUX JOURS,', couronne: 'DEUX MONDES,', echarpe: 'UNE AVENTURE', ticket: 'À VIVRE', chou: 'ENSEMBLE…' },
      leurres: ['UNE NUIT', 'LA MER', 'UN SECRET'],
      phrase: 'Deux jours, deux mondes, une aventure à vivre ensemble…',
      bouton: 'Continuer',
    },
    apres: [
      ['ismae', '« Deux jours, deux mondes… une aventure à vivre ensemble… »'],
      ['ismae', 'Loane… Qu\'est-ce que ça veut dire ?'],
      ['loane', 'Viens. Je vais te montrer.'],
      'Loane prend la main d\'Ismae. Devant eux, la brume commence à se lever…',
    ],
    // le texte final (codé, pour que la surprise ne se lise pas dans le code)
    fin: '==QXiECIllWYyZHIhxGIlRGI0VnYpOMZgQXZgYKgiXmc1RnblZXYnwGIlRGIulmRiwiIhAyUJJVQQBCROFETZVkTTlERgA4wgMlUV9kSggVVFRkIsISIgUUQNNVSgw0iD/kTggVVFl1TKJyW',
    // ------------------------------------------------------------ le quiz : les questions et les bonnes réponses
    // (classement : 3 points par plat à sa place, 1 point à une place près ; inventaire : 2 points par bon objet ;
    //  questions à choix : 3 points ; il faut « seuil » du total pour obtenir la fiche)
    quiz: {
      seuil: 0.8,
      bon: ['Bien vu !', 'Exactement.', 'Tu me connais bien…', 'Oui !', 'Évidemment.'],
      rate: ['Hmm… non.', 'Raté !', 'Tu es sûr de me connaître ?', 'Pas du tout !', 'Non non non.'],
      boutons: { valider: 'Valider', suivant: 'Question suivante', fin: 'Voir mon score', reessayer: 'Réessayer', fiche: 'Recevoir la fiche' },
      score: 'Ton score : {n} points sur {t}',
      seuilTexte: 'Il en faut {s} pour la fiche de traduction.',
      questions: [
        { type: 'classement', titre: 'Le classement des plats', q: 'Classe mes plats préférés, du préféré au moins préféré.', aide: 'Touche deux plats pour les échanger.',
          items: [{ id: 'fajitas', nom: 'Fajitas d\'Ismae' }, { id: 'lasagnes', nom: 'Lasagnes de maman' }, { id: 'sushi', nom: 'Sushi de Loane' }, { id: 'frites', nom: 'Frites de grand-mère' }, { id: 'sandwich', nom: 'Sandwich de Loane et Ismae' }],
          ordre: ['fajitas', 'lasagnes', 'sushi', 'frites', 'sandwich'], depart: ['sushi', 'sandwich', 'frites', 'fajitas', 'lasagnes'] },
        { type: 'inventaire', titre: 'L\'inventaire de Loane', q: 'Retrouve les 5 objets qui me représentent.', aide: 'Touche un objet pour le choisir (5 au maximum).',
          objets: [{ id: 'mac', nom: 'Son Mac' }, { id: 'guitare', nom: 'Une guitare' }, { id: 'lapin', nom: 'Son lapin Jellycat' }, { id: 'appareil', nom: 'Un appareil photo' }, { id: 'pates', nom: 'Des pâtes' },
            { id: 'skate', nom: 'Un skateboard' }, { id: 'georges', nom: 'Georges' }, { id: 'plante', nom: 'Une plante verte' }, { id: 'boucles', nom: 'Des boucles d\'oreilles' }, { id: 'manette', nom: 'Une manette' }],
          bons: ['mac', 'lapin', 'pates', 'georges', 'boucles'] },
        { type: 'qcm', titre: 'Le personnage de film', q: 'Quel personnage de film me ressemble le plus ?', choix: ['Miranda Priestly', 'Cruella d\'Enfer', 'Elle Woods'], bon: 0 },
        { type: 'qcm', titre: 'Le Disney préféré', q: 'Quel est mon Disney préféré ?', choix: ['Raiponce', 'Le Roi lion', 'Mulan'], bon: 1 },
        { type: 'qcm', titre: 'Le spectacle de primaire', q: 'Quelle star ai-je interprétée au spectacle de fin d\'année, en primaire ?', choix: ['Shakira', 'Tal', 'Louane'], bon: 1 },
        { type: 'qcm', titre: 'Le médicament en pipette', q: 'Avec quel médicament je faisais semblant d\'être malade, pour en avoir en pipette ?', choix: ['Doliprane', 'Lisopaïne', 'Smecta'], bon: 2 },
        { type: 'qcm', titre: 'Le créateur de mode', q: 'Qui est mon créateur de mode préféré ?', choix: ['John Galliano', 'Vivienne Westwood', 'Alexander McQueen'], bon: 0 },
        { type: 'qcm', titre: 'Le grand projet de DNMADe', q: 'Quel était le sujet de mon grand projet de fin de DNMADe ?', choix: ['Une édition de mode indépendante autour de la dentelle', 'Une édition indépendante sur la mode et le noir et blanc', 'Une édition indépendante sur la mode et la féminité'], bon: 0 },
        { type: 'qcm', titre: 'Le prénom de garçon', q: 'Quel prénom mon père m\'aurait-il donné si j\'étais née garçon ?', choix: ['Alex', 'Ildut', 'Malo'], bon: 1 },
        { type: 'qcm', titre: 'L\'opération', q: 'De quoi me suis-je fait opérer quand j\'étais petite ?', choix: ['Du cœur', 'Du cerveau', 'D\'un rein'], bon: 0 },
        { type: 'qcm', titre: 'Les heures de colle', q: 'Combien de fois ai-je été collée au collège ?', choix: ['Une fois', 'Deux fois', 'Trois fois', 'Jamais'], bon: 0 },
      ],
    },
    // la tenue de Loane pour la fin (un long manteau d'hiver, à la place de la polaire du Carrefour)
    tenue: { veste: '#a8304a', echarpe: '#7a1e34', zips: '#5a1424', logo: '#a8304a' },
  },

  chasse: {
    // Geppetto, le vieil horloger qui fabrique des jouets ; il attend Ismae dans la rue, en face du restaurant
    geppettoCfg: { peau: '#ecc8a8', cheveux: '#eceef2', coiffure: 'rase', barbe: 'courte', couleurBarbe: '#f4f4f8', lunettes: true, yeux: '#3a3a4a', veste: '#8a3a2a', tablier: '#e8dcc0', pantalon: '#3a3a5a', chaussures: '#2a2026' },
    geppetto: {
      avant: [
        ['geppetto', 'Ah ! Un garçon avec un chat noir… Tu dois être Ismae !'],
        ['ismae', 'Laissez-moi deviner : Loane est passée par ici ?'],
        ['geppetto', 'Ce matin même ! Elle a laissé quelque chose pour toi, là-haut, dans mon atelier. Je m\'appelle Geppetto : je fais des horloges… et des jouets.'],
        ['geppetto', 'Monte, monte ! Mais attention où tu mets les pieds : c\'est un peu encombré.'],
      ],
      pendant: [['geppetto', 'Tu retournes à l\'atelier ? Jiminy t\'attend là-haut.']],
      apres: [['geppetto', 'Alors, Pinocchio t\'a parlé ? Ce petit bonhomme… il ne sait pas tenir sa langue. Ni son nez.']],
    },
    // en arrivant dans l'atelier, puis la chute
    arrivee: [
      'L\'atelier de Geppetto. Des dizaines d\'horloges font tic-tac en même temps, ça sent le bois, la colle et la cire.',
      ['geppetto', 'Bienvenue dans mon atelier ! Fais comme chez toi… mais regarde où tu mets les pieds.'],
    ],
    chute: [
      'Figaro, le chat de Geppetto, a poussé un canard en bois à roulettes… pile sous les pieds d\'Ismae.',
      ['ismae', 'Aïe ! … Mon sac ! Tous mes souvenirs se sont envolés !'],
      'Et Georges a filé derrière Figaro. Disparu.',
    ],
    geppettoChute: [['geppetto', 'Mamma mia ! Figaro ! Mille excuses, mon garçon… Ici, tout a une vie à soi. Tes souvenirs ont dû se cacher dans mes trésors.']],
    jiminy: [
      'Une petite boîte d\'allumettes s\'ouvre sur l\'établi.',
      ['jiminy', 'Holà ! Pas de panique, mon garçon. Jiminy Cricket, conscience officielle de cet atelier, pour te servir.'],
      ['jiminy', 'J\'ai tout vu : cinq souvenirs sont tombés dans cinq trésors de Geppetto. La grande horloge, le théâtre de marionnettes, le petit train, la boîte à musique et le tiroir à secret de l\'établi.'],
      ['jiminy', 'Et ton chat s\'est fourré dans les chapeaux de l\'automate magicien. Les trésors de Geppetto ne rendent rien sans qu\'on les apprivoise : il faudra jouer avec chacun.'],
      ['ismae', 'Alors on y va. Un par un.'],
      ['jiminy', 'Je te suis. Va voir ce qui scintille !'],
    ],
    // les trésors : ce qu'on dit en arrivant devant (avant le mini-jeu), quand c'est fait, et une fois l'épreuve finie
    postes: {
      horloge: { intro: [['jiminy', 'Ton écharpe s\'est coincée dans la grande horloge à coucou. Son mécanisme est tout démonté !']], fait: ['La grande horloge sonne l\'heure. Le coucou salue Ismae d\'un petit cri.'], avant: ['La grande horloge à coucou, avec son cerf sculpté.'] },
      theatre: { intro: [['jiminy', 'Le roi de bois a mis ta couronne sur sa tête. Il ne la rendra qu\'après un spectacle !']], fait: ['Le roi de bois a l\'air un peu vexé, sans sa couronne.'], avant: ['Le petit théâtre de marionnettes de Geppetto, et son roi lion.'] },
      train: { intro: [['jiminy', 'Ton ticket est sur le wagon du petit train. Mais le circuit est en morceaux…']], fait: ['Le petit train fait le tour du village miniature. Tchou tchou !'], avant: ['Un petit train de bois, autour d\'un village miniature.'] },
      boite: { intro: [['jiminy', 'Le Paris-Brest est tombé dans le tiroir secret de la boîte à musique. Elle ne l\'ouvre qu\'en musique !']], fait: ['La danseuse tourne, tourne, sur sa berceuse.'], avant: ['Une grande boîte à musique, et sa danseuse.'] },
      tiroir: { intro: [['jiminy', 'Le pansement a glissé dans le tiroir à secret de l\'établi. Un casse-tête de Geppetto le garde !']], fait: ['Le tiroir à secret est ouvert. Il est vide.'], avant: ['L\'établi de Geppetto : un étau, des gouges, des copeaux, et une marionnette pas encore peinte.'] },
      magicien: { intro: [['jiminy', 'Georges est caché sous l\'un des chapeaux de l\'automate. Mais ce magicien est un tricheur… ouvre l\'œil !']], fait: ['L\'automate soulève son chapeau. Il n\'y a plus de chat dessous.'], avant: ['Un automate magicien, ses trois chapeaux et sa baguette.'] },
    },
    // ce que disent les gens de l'atelier, avant / pendant / après la chasse
    parler: {
      geppetto: { avant: [['geppetto', 'Bienvenue !']], pendant: [['geppetto', 'Mes trésors sont un peu capricieux. Comme moi, dit Jiminy.']], apres: [['geppetto', 'Tu reviendras me voir ? Je t\'apprendrai à sculpter.']] },
      jiminy: { avant: [['jiminy', 'Holà !']], pendant: [['jiminy', 'Courage ! Va voir ce qui scintille encore.']], apres: [['jiminy', 'Ce message… il faudra bien le traduire.']] },
      pinocchio: { apres: [['pinocchio', 'Prêt pour le quiz ? Moi, je suis sûr que tu vas… Non. Je ne dis plus rien.']] },
      marionnette: { avant: ['Une marionnette de petit garçon, assise tout en haut de l\'étagère. Elle a un chapeau jaune et un nez de bois.'], pendant: ['La marionnette, sur l\'étagère, a l\'air de te suivre des yeux.'], apres: ['L\'étagère est vide.'] },
    },
    figaro: ['Figaro te regarde, l\'air pas du tout désolé.'],
    symbole: 'Au dos : un symbole… dans une langue inconnue !',
    continuer: ['Touche l\'écran pour continuer', 'Espace pour continuer'],
    // les six trouvailles (le nom et le texte s'affichent en grand ; « trouve » : ce que dit Ismae ensuite)
    objets: {
      pansement: { nom: 'Le pansement', texte: 'Le doigt coupé chez le boucher… et le bisou magique de Loane.',
        trouve: [['ismae', 'Un pansement… comme celui que Loane m\'a mis chez le boucher.'], ['ismae', 'Avec un bisou magique par-dessus. Ça marche toujours, ce truc.']] },
      couronne: { nom: 'La mini-couronne du Prince Jean', texte: 'Le souvenir du tournoi de Sherwood.',
        trouve: [['ismae', 'La couronne du Prince Jean ! En modèle réduit… et pourtant toujours trop grande pour lui.']] },
      echarpe: { nom: 'L\'écharpe de Jack', texte: 'L\'écharpe de Loane, prêtée à Jack Snow. Elle porte encore son parfum.',
        trouve: [['ismae', 'L\'écharpe de Jack Snow… Non : l\'écharpe de Loane.'], 'Ismae la respire un instant. Elle sent encore son parfum.'] },
      ticket: { nom: 'Le ticket de car pour Montaigu', texte: 'Un aller pour Montaigu, comme tous ceux pris pour venir voir Loane.',
        trouve: [['ismae', 'Un ticket de car pour Montaigu, tout froissé.'], ['ismae', 'J\'en ai pris, des cars, pour venir la voir.']] },
      chou: { nom: 'Le mini Paris-Brest', texte: 'Une couronne de pâte à choux et de crème pralinée : le dessert d\'Anton Ego.',
        trouve: [['ismae', 'Le mini Paris-Brest ! Intact. La boîte à musique l\'a bien gardé.'], ['ismae', 'Avec le caramel de Rémy, il serait parfait.']] },
      georges: { nom: 'Georges !', texte: 'Il était sous le chapeau du magicien… et il a l\'air très fier de lui.',
        trouve: [['ismae', 'Georges ! Te voilà ! Tu m\'as fait peur, tu sais.'], 'Georges ronronne. Figaro, de loin, fait semblant de ne pas le voir.'] },
    },
    // les six retrouvés : la phrase, puis Pinocchio
    finale: {
      debut: [['ismae', 'Les cinq souvenirs… et Georges ! Je les ai tous !'], ['jiminy', 'Pose-les sur l\'établi, mon garçon. Regarde : ils se mettent à briller.']],
      legende: 'Une phrase entière… dans une langue que personne ne connaît.',
      apres: [['ismae', 'C\'est une phrase… Mais dans quelle langue ?!'], ['jiminy', 'Aucune idée. Et pourtant, je connais beaucoup de langues. Même le grillon.'], 'Sur l\'étagère, la marionnette au chapeau jaune s\'éclaire d\'une lumière bleue…'],
    },
    // la révélation : Pinocchio s'anime (son nez s'allonge quand il ment)
    pinocchio: {
      debut: [
        ['pinocchio', 'Hé ! Hé, toi ! Je suis un vrai petit garçon ! Enfin… presque. Je m\'appelle Pinocchio.'],
        ['pinocchio', 'Bravo pour les souvenirs. Mais attention : le vrai boss final n\'est pas encore vaincu.'],
        ['ismae', 'Un boss final ? Qui ça ?'],
        ['pinocchio', 'C\'est LOANE !'],
        ['pinocchio', 'Elle seule peut traduire ce message. Mais elle ne le fera que si tu réponds à SES questions… sur elle.'],
        ['ismae', 'Des questions sur Loane ? Ça, c\'est ma matière préférée.'],
        ['pinocchio', 'Oh, toi, je suis sûr que tu vas gagner FACILEMENT !'],
      ],
      nez: ['Le nez de Pinocchio s\'allonge d\'un coup. Une petite feuille pousse au bout.'],
      fin: [['pinocchio', '… Bon. Peut-être pas si facilement.'], ['jiminy', 'Ah, ce garçon ! Allez, Ismae. La boss finale t\'attend.']],
    },
    relire: [['ismae', 'Ce message… La boss finale me le traduira.']],
    suite: { haut: 'Dernière étape', titre: 'LE QUIZ FINAL', lieu: 'La boss finale : Loane', texte: 'Pour traduire le message, il faut affronter la boss finale : Loane. Elle ne le traduira que si tu réponds à ses questions… sur elle. Le quiz final arrive bientôt !', bouton: 'À suivre…' },
    // les mini-jeux de l'atelier (jeux-atelier.js) : titres, aides [au doigt, à la souris], ce que dit Jiminy
    jeux: {
      retour: 'RETOUR', bravo: ['Bravo !', 'Bien joué !', 'Magnifique !'],
      horloge: {
        titre: 'La grande horloge', plateau: 'ROUES',
        aide: ['Glisse une roue sur un axe : vert, elle engrène · puis tourne la manivelle', 'Glisse une roue sur un axe : vert, elle engrène · puis tourne la manivelle'],
        debut: 'Pose les quatre roues sur les axes pour relier la manivelle (à gauche) à la porte du coucou (en haut à droite) : chacune a sa place. Deux roues qui se touchent tournent ensemble… chacune dans l\'autre sens !',
        bouton: 'UN INDICE', indice: 'Regarde ce qui clignote : cette roue-là, sur cet axe-là.', indiceEnlever: 'Cette roue-là n\'est pas à sa place : enlève-la, remets-la sur le plateau.',
        indiceManivelle: 'Tout est en place ! Tourne la manivelle dans le sens de la flèche.',
        relie: 'Ça engrène jusqu\'à la porte ! Tourne la manivelle pour voir…', manque: 'La porte du coucou ne bouge pas : il manque des roues entre les deux.',
        sens: 'La roue de la porte tourne à l\'envers ! Essaie un autre chemin : il faut les quatre roues.', coince: 'Ça coince ! Des roues se bloquent les unes les autres.',
        chevauche: 'Trop grosse pour cet axe : elle frotte contre une autre roue.', gagne: 'Coucou ! Et voilà ton écharpe autour de son cou.',
      },
      theatre: {
        titre: 'Le théâtre de marionnettes', membres: ['BRAS G', 'BRAS D', 'JAMBE G', 'JAMBE D'],
        aide: ['Refais la danse en touchant les poignées', 'Refais la danse en cliquant sur les poignées'], regarde: ['Regarde bien la danse…', 'Regarde bien la danse…'],
        debut: 'Le roi va danser. Chaque fil a sa note : écoute et regarde bien, puis refais la même danse avec les poignées.',
        erreur: 'Oups ! Il s\'est emmêlé dans ses fils. On reprend la figure.', manche: ['Bravo ! Une figure plus longue, maintenant.', 'Le roi est ravi. Encore une !', 'Dernière figure : la plus difficile !'],
        gagne: 'Le roi salue… et te lance ta couronne !',
      },
      train: {
        titre: 'Le petit train', siffler: 'SIFFLER', depart: 'DÉPART', gare: 'GARE', objectif: 'DU DÉPART À LA GARE',
        aide: ['Touche un rail pour le tourner · les rails reliés au départ s\'allument', 'Clique sur un rail pour le tourner · les rails reliés au départ s\'allument'],
        debut: 'Conduis le train de la gare de DÉPART (à gauche) jusqu\'à la GARE (à droite). Touche les rails pour les tourner : ceux qui sont reliés au départ s\'allument. Quand ils arrivent à la gare… siffle !',
        pret: 'Les rails arrivent jusqu\'à la gare ! Appuie sur SIFFLER.',
        deraille: 'Déraillé ! Les rails ne vont pas encore jusqu\'à la gare : regarde où s\'arrêtent ceux qui sont allumés.',
        niveau: 'Un deuxième circuit, plus grand !', gagne: 'Tchou tchou ! Et voilà ton ticket.',
      },
      boite: {
        titre: 'La boîte à musique',
        aideCle: ['Remonte la clé : tourne le doigt autour', 'Remonte la clé : tourne la souris autour'], aide: ['Touche chaque note quand elle arrive sur le peigne', 'Clique chaque note quand elle arrive sur le peigne'],
        debut: 'Remonte la clé, puis joue la berceuse : touche chaque note au moment où elle arrive sur le peigne d\'acier, en bas. La danseuse tournera !',
        stop: 'La musique s\'est arrêtée… Remonte la clé, on recommence.', rate: 'Seulement {n} notes sur {t}. La danseuse veut une vraie berceuse ! On recommence.',
        gagne: 'La danseuse tourne… et le tiroir secret s\'ouvre !',
      },
      tiroir: {
        titre: 'Le tiroir à secret', remettre: 'RECOMMENCER', bouton: 'UN INDICE', coups: 'COUPS :',
        aide: ['Fais glisser les blocs pour sortir la clé dorée à droite', 'Fais glisser les blocs pour sortir la clé dorée à droite'],
        debut: 'Un casse-tête de Geppetto ! Chaque bloc ne glisse que dans son sens. Libère le chemin de la clé dorée jusqu\'à la fente, à droite.',
        indice: 'Regarde le bloc qui clignote : c\'est lui qu\'il faut bouger.', cale: 'Tu peux demander un indice, tu sais. Même les grands menuisiers en demandent.',
        gagne: 'Clic ! Le tiroir s\'ouvre.',
      },
      magicien: {
        titre: 'L\'automate magicien', cle: 'TOURNE LA CLÉ',
        aideCle: ['Touche trois fois la clé pour remonter l\'automate', 'Clique trois fois sur la clé pour remonter l\'automate'], regarde: ['Suis bien le bon chapeau…', 'Suis bien le bon chapeau…'], aide: ['Touche le chapeau où se cache Georges', 'Clique sur le chapeau où se cache Georges'],
        debut: 'D\'abord, remonte l\'automate : touche trois fois la grosse clé dorée, dans son dos. Il va montrer où est Georges, puis mélanger ses chapeaux. Ne le quitte pas des yeux !',
        figaro: 'Raté : c\'est Figaro ! Il se moque de toi. On recommence.', manche: ['Bien vu ! Il va plus vite, maintenant.', 'Encore ! Attention : quatre chapeaux.'],
        gagne: 'Georges ! Le voilà !',
      },
    },
  },

  textes: {
    georges: ['Georges ronronne.', 'Il a sûrement faim. Comme toujours.'],
    georgesPoursuite: ['Georges est bien trop occupé à suivre les chatons.'],
    entreeSuperette: [['ismae', 'Georges, tu m\'attends ici. Pas de chats à la boucherie.'], 'Georges s\'assoit près de l\'entrée, l\'air profondément vexé.', ['ismae', 'Tom doit être à la boucherie, tout au fond.']],
    georgesAttend: ['Georges monte la garde près de l\'entrée.', 'Il boude encore un peu.'],
    fontaine: ['Georges boit une gorgée… puis secoue la patte, vexé. L\'eau est glacée.'],
    colonne: ['« Grand concert de jazz — Les Matous Swing — ce soir ! »', 'En bas, quelqu\'un a ajouté au crayon : « placette des Matous, derrière la porte verte ».'],
    porcheFerme: ['Une grande porte cochère verte, fermée à clé.', 'De l\'autre côté… on dirait du jazz.'],
    porcheFermeTom: [['ismae', 'Le jazz vient de derrière cette porte…'], 'Elle est fermée à clé. Quelqu\'un dans le quartier doit bien avoir la clé.'],
    porcheOuverture: ['Ismae tourne la vieille clé de Colette dans la serrure…', 'Clac ! La porte verte s\'ouvre en grinçant.'],
    porcheOuvert: ['La porte verte est grande ouverte. Le jazz résonne dans le passage.'],
    residence: ['Un vieil immeuble aux volets verts.', 'Au premier, quelqu\'un tape du pied en rythme.'],
    affiche: ['Une affiche de concert. « Jazz — ce soir — entrée libre pour les chats ».'],
    sapin: ['Un sapin couvert de guirlandes.', 'Georges fixe une boule dorée. Il prépare quelque chose.'],
    scene: ['Une petite scène, des guirlandes, cinq musiciens à moustaches.', 'Le public : quatre pigeons et un sapin.'],
    superetteVitrine: ['Des fruits, des pâtes… et des croquettes en promo. Georges approuve.'],
    superetteVitrineTom: [['ismae', 'Le logo bleu et rouge… C\'est sûrement ici que travaille Tom !']],
    jazzclub: ['Le club de jazz. « Fermé ce soir. »', 'Les musiciens jouent dehors, quelque part derrière les toits.'],
    cafe: ['Ça sent le café et le chocolat chaud.', 'Quelqu\'un fredonne à l\'intérieur. Faux.'],
    terrasse: ['Une table libre en terrasse. Plus tard, avec un chocolat chaud.'],
    fleuriste: ['Des roses, du houx, du gui…', 'Georges éternue. Allergique au gui, visiblement.'],
    boulangerie: ['Odeur de croissants chauds. Georges colle sa truffe à la vitrine.'],
    fromagerie: ['Georges renifle la vitrine avec un intérêt très suspect.'],
    librairie: ['En vitrine : « Comment éduquer son chat ». Georges détourne le regard.'],
    hotel: ['Un hôtel chic. Le portier fait semblant de dormir.'],
    patisserie: ['Des éclairs, des macarons, une bûche de Noël…', 'Résister est inutile. Heureusement, c\'est fermé.'],
    antiquaire: ['Toutes les pendules indiquent une heure différente. Ambiance.'],
    pharmacie: ['La croix verte clignote. Rien de cassé ce soir, espérons.'],
    atelier: ['Sur une toile : un chat noir qui ressemble beaucoup à Georges.'],
    velo: ['Un vélo avec un panier. Georges y grimpe… et en redescend aussitôt.'],
    voiture: ['Une vieille voiture bordeaux.', 'Des traces de pattes sur le capot. Georges regarde ailleurs.'],
    kiosque: ['Gros titre du soir : « Mystérieux concert de chats dans le quartier ! »'],
    bouquiniste: ['Des cartes postales, des vieux romans… et une gravure de chats sur les toits.'],
    banc: ['Un banc. Georges s\'y installerait bien pour la nuit.'],
    peniche: ['Une péniche couverte de plantes.', 'Un chat orange dort dans un pot de géraniums. Le rêve.'],
    barque: ['Une petite barque qui tangue. Georges refuse catégoriquement de monter.'],
    fleuve: ['L\'eau scintille sous les lampadaires.'],
    linge: ['Une chaussette rouge sèche toute seule au milieu des draps. Mystère.'],
    poubelles: ['Georges fait semblant de ne pas être intéressé.'],
    puits: ['Une vieille pompe. Elle grince comme un chat de mauvaise humeur.'],
    coeur: ['Deux initiales sont gravées dans l\'écorce, au milieu d\'un cœur : « I + L ».'],
    barriere: ['La rue est barrée par des travaux. On reviendra plus tard.'],
    chatFenetre: ['Un chat te regarde depuis sa fenêtre. Il a l\'air de te juger.'],
    chatToits: ['Là-haut, un chat se promène sur les toits comme un funambule.'],
    chatPecheur: ['Un chat pêche avec beaucoup de patience. Il n\'a encore rien attrapé.'],
    chatTigre: ['Un chat tigré ronfle sur le banc. Chut.'],
    chatGris: ['Un chaton gris se bat contre une feuille morte. Il perd.'],
    // supérette
    rayons: ['Des pâtes, du riz, des conserves… et des croquettes.'],
    frigos: ['Yaourts, fromages, beurre… Les frigos ronronnent presque aussi fort que Georges.'],
    surgeles: ['Des glaces en plein hiver. Courageux.'],
    fruits: ['Des clémentines bien orange. C\'est bientôt Noël.'],
    promo: ['Une montagne de chocolats de Noël autour du sapin.', 'Tout en haut, une boîte en forme de cœur.'],
    paniers: ['Des paniers rouges. Juste la bonne taille pour un chat.'],
    boucherie: ['Côtes de bœuf, saucisses, rôtis ficelés… La vitrine de Tom est impeccable.'],
    caisseFermee: ['« Caisse fermée ». Sauf pour les câlins, visiblement.'],
    sortie: ['La sortie donne sur la placette.'],
    sortieBloquee: ['Pas question de partir : Loane court encore quelque part dans les rayons !'],
    // forêt de Sherwood
    georgesCage: ['Georges miaule à travers les barreaux.', 'Il a l\'air plus vexé qu\'effrayé.'],
    panneauForet: ['« Forêt de Sherwood »', 'Quelqu\'un a ajouté au couteau : « Le roi Jean est un voleur ».'],
    retourImpossible: ['Le chemin du retour a disparu derrière les arbres.', ['ismae', 'Bon. Pas de demi-tour, alors.']],
    coeurRM: ['Un cœur gravé dans l\'écorce : « R + M ».'],
    avisRecherche: ['« RECHERCHÉ : Robin des Bois. Récompense : un sac d\'or. Signé : le roi Jean. »', 'Le portrait ne lui ressemble pas du tout. Exprès, sans doute.'],
    feuDeCamp: ['Un feu de camp qui crépite. Dans la marmite, une soupe aux carottes.'],
    troncCreux: ['Un tronc creux. Parfait pour une cachette… ou pour une sieste.'],
    champignons: ['Un cercle de champignons. On dit qu\'il ne faut jamais marcher dedans.'],
    ruche: ['Une ruche bourdonnante.', 'Quelqu\'un s\'est déjà servi en miel : il reste des traces de grosses pattes.'],
    terrier: ['Un terrier. Quelqu\'un ronfle à l\'intérieur.'],
    flecheArbre: ['Une flèche plantée dans un chêne, avec un petit mot :', '« Rendez-vous au tournoi. — R. »'],
    coffre: ['Un vieux coffre, vide. Il ne reste qu\'une pièce et une plume verte.', 'Robin est passé par là.'],
    ruisseau: ['L\'eau est claire et glacée. Des petits poissons se cachent sous les pierres.'],
    pontBois: ['Un petit pont de bois. Le ruisseau chante en dessous.'],
    fleursSauvages: ['Des fleurs sauvages. Elles sentent le printemps, même en plein hiver.'],
    poteau: ['↑ Tournoi   ← Nottingham   → Les champs', 'Au dos, à la craie : « Robin était là ».'],
    miniCible: ['Une toute petite cible. Les flèches sont plantées… un peu partout autour.'],
    cible: ['Une cible en paille. Elle en a vu passer, des flèches.'],
    tribune: ['La tribune royale. Le trône est trop grand pour le roi. Comme sa couronne.'],
    tente: ['Une tente rayée. Ça sent la tarte aux pommes.'],
    gradins: ['Les gradins. Le public a apporté des carottes pour l\'entracte.'],
    montagnes: ['« Montagnes enneigées »', 'Il fait déjà plus froid par ici.'],
    sansGeorges: [['ismae', 'Pas sans Georges.']],
    tirFini: ['Le tournoi est terminé. Les cibles se reposent.'],
    chapelle: ['La petite chapelle de Frère Tuck. Ses fenêtres brillent dans le soir.', 'Sur la porte : « Messe à l\'aube. Soupe à midi. Sieste ensuite. »'],
    ratelier: ['Les arcs de Robin et de Petit Jean. L\'un d\'eux a une corde en ficelle de cuisine.'],
    charrette: ['Une charrette de foin. Un lapin dort dedans, les pattes en l\'air.'],
    // Arendelle
    bienvenue: ['« Bienvenue à Arendelle »', 'En dessous, en plus petit : « Merci de ne pas geler la ville. »'],
    portesChateau: ['Les grandes portes du château d\'Arendelle. Aujourd\'hui, elles sont grandes ouvertes.'],
    porteChateau: ['Ismae frappe à la porte du château. Toc, toc, toc…', 'Personne ne répond. Cette porte en a entendu, des « toc toc ».'],
    fontaineGelee: ['Une fontaine figée en plein jet. Seule une magie très puissante peut faire ça.'],
    sapinPlace: ['Le grand sapin de la place. Tout en haut, un flocon de glace scintille.'],
    etalChocolat: ['Chocolat chaud ! Anna en a déjà bu trois ce soir.'],
    etalPoisson: ['Du lutefisk. Georges est très, très intéressé.'],
    etalLegumes: ['Des carottes et des choux. Sven a réservé presque tout le stock.'],
    etalTricots: ['Des moufles, des bonnets, des écharpes… mais pas d\'écharpe noire.'],
    etalPains: ['Des biscuits au gingembre en forme de renne.'],
    puitsGele: ['Un puits gelé. Une pièce brille au fond… sous dix centimètres de glace.'],
    bateauGele: ['Un bateau prisonnier de la glace. Il attendra le printemps.'],
    lacGele: ['Le fjord est gelé d\'un bord à l\'autre. Attention, ça glisse !'],
    longueVue: ['Une longue-vue braquée sur la montagne : là-haut, le palais de glace d\'Elsa scintille.'],
    gantElsa: ['Un gant bleu clair, oublié dans la neige.', 'Il est glacé… de l\'intérieur.'],
    transat: ['Un transat, une serviette et des lunettes de soleil, en plein hiver.', 'Quelqu\'un rêve très, très fort de l\'été.'],
    bonhommeEnfants: ['Le bonhomme de neige des enfants. Il a un nez en carotte. Olaf est un peu jaloux.'],
    lugeRouge: ['Une luge rouge, oubliée là pendant une course vers le marché.'],
    blocsGlace: ['Des blocs de glace taillés au cordeau. Kristoff les vend… même en plein hiver.'],
    traineau: ['Le traîneau de Kristoff. Un luth est posé sur le siège.'],
    ecurie: ['L\'écurie. Ça sent le foin… et la carotte.'],
    comptoirOaken: ['« Comptoir d\'Oaken… et sauna ». Une affiche annonce : « Grande liquidation d\'hiver ! »'],
    rocherTroll: ['Un rocher couvert de mousse. Il… ronfle ?'],
    maisonArendelle: ['Une maison aux volets peints. Ça sent la cannelle et le feu de bois.'],
    banc: ['Un banc couvert de neige. Georges y laisse quatre petites empreintes.'],
    buches: ['Une pile de bûches pour l\'hiver. De quoi tenir jusqu\'au printemps… ou jusqu\'à demain, avec Elsa.'],
    boiteLettres: ['Une boîte aux lettres. Dedans, une lettre adressée au « Père Noël, pôle Nord, juste à côté ».'],
    statue: ['La statue du premier roi d\'Arendelle. Il a un bonnet de neige sur la tête. Ça lui va bien.'],
    trouPeche: ['Un trou dans la glace, une ligne qui pend. Le pêcheur attend depuis ce matin.'],
    rayonsOaken: ['Des bonnets, des skis, des patins… et des maillots de bain. En promo.'],
    poeleOaken: ['Un gros poêle qui ronronne. Georges s\'installerait bien devant pour l\'hiver.'],
    sortieArendelle: ['Le chemin redescend vers la forêt.', ['ismae', 'Non, on a promis à Olaf. On reste.']],
    // Montaigu
    panneauMontaigu: ['« MONTAIGU »', 'Ismae connaît ce panneau par cœur.'],
    egliseMontaigu: ['L\'église Saint-Jean-Baptiste. Pas de clocher pointu : une grosse tour carrée, sa galerie et son horloge.', 'Les cloches sonnent huit coups.'],
    rempartsMontaigu: ['Ce qui reste des remparts du château : une vieille tour ronde, sans toit. Il pousse de l\'herbe dessus… sous la neige.'],
    tabacMontaigu: ['Le bar-tabac, sa carotte rouge et sa terrasse. Ça sent le café et le vin chaud.'],
    tourismeMontaigu: ['L\'office de tourisme. Une affiche : « Noël à Montaigu : marché, manège et illuminations, rue Clemenceau ».'],
    routeBarree: ['La rue est barrée par des barrières de travaux.', '« La suite de l\'aventure… bientôt ! »'],
    abribusMontaigu: ['L\'arrêt de car de Montaigu. Ismae l\'a attendu des dizaines de fois, ce car.'],
    manegeMontaigu: ['Un vieux manège de chevaux de bois. La musique tourne en boucle depuis 1952.', 'Georges suit les chevaux des yeux. Un tour, deux tours, trois tours…'],
    boitePoste: ['Une boîte aux lettres jaune. Une lettre dépasse : « Cher Père Noël, cette année j\'ai été TRÈS sage. Presque. »'],
    chaletChocolat: ['Le chalet du chocolat chaud. Ça sent la cannelle et la guimauve.'],
    chaletMarrons: ['Des marrons chauds dans des cornets en papier. Ils craquent sous la dent.'],
    chaletCrepes: ['Des crêpes au sucre, au chocolat, à la confiture…', 'Pas au caramel au beurre salé ce soir. Il paraît que le restaurant a tout réquisitionné.'],
    boulangerieMontaigu: ['La boulangerie. Des bûches de Noël en vitrine, et des brioches vendéennes tressées, toutes dorées.'],
    pharmacieMontaigu: ['La pharmacie, sa croix verte qui clignote. Fermée, mais la vitrine est décorée de flocons en papier.'],
    fleuristeMontaigu: ['Le fleuriste : des houx, des roses de Noël et des couronnes de sapin.'],
    librairieMontaigu: ['La librairie Les Trois Mondes. Un livre est mis en avant : « Tout le monde peut cuisiner », par le chef Gusteau.'],
    fromagerieMontaigu: ['La fromagerie. Même à travers la vitre, ça sent très fort. Georges adore.'],
    cafeMontaigu: ['Le café d\'en face. Des gens rient au chaud derrière la vitre embuée.'],
    patisserieMontaigu: ['La pâtisserie : des macarons, des choux, des éclairs… et une affiche « Plus de caramel au beurre salé ! Désolés ! ».'],
    antiquaireMontaigu: ['La boutique de Geppetto, horloger et fabricant de jouets. Dans la vitrine : des coucous, des pantins, un cheval à bascule.'],
    // l'atelier de Geppetto (épreuve 6)
    fenetreAtelier: ['La fenêtre donne sur les toits enneigés de Montaigu. Sur le rebord, un petit sapin et une bougie.'],
    outilsAtelier: ['Le panneau des outils : scies, marteaux, ciseaux à bois, rabot, équerre. Chacun à sa place, dessiné à la craie.'],
    jouetsAtelier: ['Des étagères pleines de jouets : chevaux, soldats, bateaux, toupies, poupées. Tous en bois, tous peints à la main.'],
    poeleAtelier: ['Le vieux poêle en fonte ronronne. La bouilloire siffle doucement.'],
    fauteuilAtelier: ['Le fauteuil à bascule de Geppetto, et son plaid tricoté.'],
    litFigaro: ['Le petit lit de Figaro. Un coussin rose, des poils noirs et blancs partout.'],
    comtoise: ['Une grande horloge comtoise. Son balancier doré fait tic… tac… tic… tac…'],
    cleo: ['Cléo, la poissonne rouge, fait des bulles. Elle a l\'air de bien s\'entendre avec Georges. Enfin, de loin.'],
    chevalBascule: ['Un grand cheval à bascule pommelé, à la crinière de laine.'],
    tissus: ['Des rouleaux de tissu de toutes les couleurs, pour habiller les marionnettes.'],
    peintures: ['Des pots de peinture et leurs pinceaux. Il reste du rouge sur le nez d\'un pantin.'],
    caisseJouets: ['Une caisse pleine de jouets à réparer.'],
    armoireAtelier: ['L\'armoire de l\'horloger : trente petits tiroirs. Rouages, ressorts, aiguilles, clochettes… et un tiroir marqué « nez de rechange ».'],
    treteaux: ['Une planche de pin sur deux tréteaux, et la scie encore plantée dedans. Ça sent la sciure fraîche.'],
    maisonPoupee: ['Une maison de poupée, avec de minuscules meubles. Il y a même une horloge à coucou grande comme un ongle.'],
    atelierMontaigu: ['Un atelier de peinture. Des tableaux de Montaigu sous la neige sèchent sur des chevalets.'],
    mairieMontaigu: ['La mairie, avec son drapeau et ses fenêtres illuminées.'],
    presseMontaigu: ['La maison de la presse. Un gros titre : « Noël à Montaigu : un dîner exceptionnel ce soir chez Gusteau ».'],
    menuGusteau: ['L\'ardoise du restaurant : « Ce soir : RATATOUILLE. Dessert : bûche au caramel au beurre salé… »', 'Quelqu\'un a ajouté en petit : « (si le caramel est réussi) ».'],
    // le restaurant et sa cuisine
    portraitGusteau: ['Le portrait du grand chef Gusteau. Il sourit, sa toque bien droite.', 'Dessous, une plaque dorée : « Tout le monde peut cuisiner ».'],
    sapinResto: ['Un sapin décoré de petites cuillères en argent et de rubans rouges.'],
    pupitre: ['Le cahier des réservations. Ce soir : complet. Une ligne est soulignée trois fois : « A. Ego ».'],
    vitrineDesserts: ['La vitrine des desserts : des tartes, des choux… et une bûche de Noël, sans son caramel au beurre salé.', 'Une étiquette dit : « Bientôt nappée de caramel ».'],
    tableResto: ['Une table dressée : nappe blanche, chandelier, assiettes dorées. Tout est prêt pour le réveillon.'],
    cheminee: ['Une cheminée où crépite un bon feu. Georges s\'y installerait bien pour l\'hiver.'],
    fourneau: ['Le grand piano de cuisson. Six feux, six casseroles, six bonnes odeurs. Horst surveille tout.'],
    legumes: ['Des tomates, des courgettes, des aubergines, des poivrons : tout ce qu\'il faut pour une ratatouille.'],
    fromages: ['Des meules de fromage. Rémy en a goûté un petit bout de chacun. Pour vérifier.'],
    epices: ['Des épices de toutes les couleurs : safran, thym, laurier, cannelle…'],
    frigo: ['La chambre froide. Il y fait aussi froid qu\'à Arendelle.'],
    evier: ['Une montagne de vaisselle. Personne n\'a envie de s\'en occuper.'],
    sacsSucre: ['Des sacs de sucre. Beaucoup de sacs de sucre. Rémy a prévu large.'],
    livreGusteau: ['Un vieux livre de cuisine, tout taché : « TOUT LE MONDE PEUT CUISINER », par Auguste Gusteau.'],
    passe: ['Le passe-plat, sous les lampes chauffantes. Des tickets de commande s\'y accumulent.'],
    casseroles: ['Des casseroles en cuivre, accrochées par taille. Elles brillent comme des miroirs.'],
    sortieCuisine: ['Les portes battantes qui mènent à la salle.'],
    portesCuisine: ['Les portes battantes de la cuisine. Derrière les hublots, ça s\'agite, ça fume, ça crie « Chaud devant ! ».'],
    chariotDesserts: ['Le chariot des desserts : une bûche, un gâteau sous cloche, une tarte aux fruits…', 'Au milieu, une étiquette : « Paris-Brest au caramel au beurre salé ».'],
    barResto: ['Le bar en zinc. Derrière, des bouteilles de toutes les couleurs, et un percolateur qui chuinte.', 'Sur le comptoir, une coupe de clémentines. Georges les regarde avec méfiance.'],
    menuResto: ['L\'ardoise du menu de Noël : velouté, ratatouille… et en dessert, Paris-Brest au caramel au beurre salé.'],
    desserte: ['La desserte des serveurs : des piles d\'assiettes, des serviettes pliées, des carafes d\'eau.'],
    portemanteauResto: ['Le portemanteau : des manteaux, une écharpe rouge, un chapeau. Et un parapluie qui goutte encore.'],
    piano: ['Un piano à queue, verni comme un miroir. Il joue « Douce nuit » avec beaucoup de sentiment.'],
    afficheGusteau: ['Une vieille affiche du chef Gusteau : « Tout le monde peut cuisiner ».', 'Dans un coin, quelqu\'un a ajouté au crayon : « même les rats ».'],
    bocaux: ['Des bocaux : farine, sucre, amandes, noisettes… Tout ce qu\'il faut pour la pâtisserie.'],
    recettes: ['Le tableau des recettes. Une fiche est entourée en rouge : « Paris-Brest — la crème pralinée du chef ».'],
    ilotPatisserie: ['L\'îlot de la pâtisserie : un plan de marbre, des couronnes de pâte à choux, des poches à douille.', 'C\'est le poste de Rémy.'],
    tableDressage: ['La table de dressage. Larousse y pose chaque feuille de basilic avec une pince à épiler.'],
    echelle: ['Un chariot plein de plaques : des choux, des chouquettes, des croissants pour demain matin.'],
    etagereLegumes: ['Des cagettes de légumes, des sacs de farine et de sucre. Rémy les a tous goûtés. Pour vérifier.'],
    bonhommeNeige: ['Un bonhomme de neige à moitié fini. Il lui manque un nez… et une tête bien ronde.', 'On dirait qu\'il attend quelqu\'un pour le terminer.'],
  },
};
CONFIG.personnages.cliente = { nom: 'Une cliente', couleur: '#e7a0c8' };
Object.assign(CONFIG.personnages, {
  // Montaigu et le restaurant du chef Gusteau (épreuve 5)
  mcqueen: { nom: 'Flash McQueen', couleur: '#ff6a5a', bip: 560 },
  remy: { nom: 'Rémy', couleur: '#b4c0d8', bip: 1040 }, linguini: { nom: 'Linguini', couleur: '#f0a060', bip: 430 }, coletteChef: { nom: 'Colette', couleur: '#f08090', bip: 660 },
  ego: { nom: 'Anton Ego', couleur: '#b8a0c8', bip: 190 }, clienteResto: { nom: 'Une cliente', couleur: '#e7a0c8' }, clientResto: { nom: 'Un client', couleur: '#a8c0e0', bip: 300 },
  mamie: { nom: 'Mamie Jeannette', couleur: '#d8b0e0', bip: 700 }, vendeuse: { nom: 'La marchande', couleur: '#9ad0a0' }, petitGarcon: { nom: 'Un petit garçon', couleur: '#f2c230', bip: 900 },
  facteur: { nom: 'Le facteur', couleur: '#e8c840', bip: 380 }, monsieur: { nom: 'Un monsieur', couleur: '#c8b8a0', bip: 260 }, dameChien: { nom: 'Une dame', couleur: '#f0a080' },
  // l'atelier de Geppetto (épreuve 6)
  geppetto: { nom: 'Geppetto', couleur: '#e8c890', bip: 300 }, jiminy: { nom: 'Jiminy Cricket', couleur: '#9ad05a', bip: 1600 }, pinocchio: { nom: 'Pinocchio', couleur: '#f8e070', bip: 820 },
  dameResto: { nom: 'Madame Duval', couleur: '#8ad0a0' }, enfantResto: { nom: 'Lou', couleur: '#ff9a9a', bip: 980 }, papiResto: { nom: 'Monsieur Maurice', couleur: '#c8c0b0', bip: 240 },
  pianiste: { nom: 'Le pianiste', couleur: '#b0b0c8', bip: 360 }, mustafa: { nom: 'Mustafa', couleur: '#e8c890', bip: 280 },
  horst: { nom: 'Horst', couleur: '#d0d8e8', bip: 220 }, lalo: { nom: 'Lalo', couleur: '#a8d8f0', bip: 520 }, larousse: { nom: 'Larousse', couleur: '#e8b890', bip: 330 }, commis: { nom: 'Le commis', couleur: '#f0b070', bip: 760 },
});
