/*
  Promotion « Livre gratuit de Noël » (décembre 2026) : bannière cliquable sous « Maison d'édition québécoise » des pages d'accueil
  (visiteur, lecteur, auteur) et fenêtre (couverture, texte, date de fin et bouton « Ouvrir la liseuse ») qui joue une clochette à l'ouverture.
  Documentation : Docs\Proposition-promotion-livre-gratuit-liseuse.md.

  À adapter à chaque promotion : le bloc PROMO ci-dessous (code, date de fin, texte de la bannière).
  - BANNIERE_IMAGE : adresse de l'image de bannière quand elle sera prête (vide = bouton en attendant).
  - fin : dernier jour inclus, heure du Québec. Après cette date la bannière disparaît d'elle-même.
    La vraie vérification de la date et de la connexion se fait dans la liseuse (le serveur décide).
  - Le bouton mène à l'Espace Lecteur (adresse du site) : un visiteur non connecté doit d'abord se connecter à Wix (même
    mécanisme que « Votre Espace Lecteur » des accueils), puis il y trouve le livre gratuit dans « Mes livres » avec la
    bannière GRATUIT, et l'ouvre dans la liseuse. Le serveur décide (backend/promotions.js dans editionstbl).
  - Version DEV : tant que SEULEMENT_DEV est vrai, la bannière n'apparaît que pour les courriels inscrits sur DEV002
    (la page Wix l'indique par le message « tbl-dev »). Essai hors de Wix : ajouter ?dev=1 à l'adresse.
  La fenêtre s'ouvre à la hauteur du bouton cliqué (règle TBL, modèle Web\editeur-facebook.html).
  Chargé après liseuse-adresse.js : <script src="promo-noel.js?v=__TBL_VERSION__"></script>
*/
(function () {
  'use strict';
  var PROMO = {
    code: 'CH5-NOEL',
    fin: '2027-01-04',
    texte: 'Un livre gratuit pour Noël',
    titre: 'La chambre numéro 5',
    auteur: 'Martin Couture',
    couverture: 'promo-noel-couverture.jpg',
    son: 'promo-noel-clochette.mp3',
    bouton: 'Ouvrir la liseuse',
    BANNIERE_IMAGE: '',
    SEULEMENT_DEV: true,
    adresse: 'https://www.editionstbl.ca/dashboardlecteurs'
  };

  function aujourdhui() {
    var t = /[?&]date=(\d{4}-\d{2}-\d{2})/.exec(location.search); // essai : ?date=2027-01-05
    if (t) { return t[1]; }
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(new Date());
  }
  if (aujourdhui() > PROMO.fin) { return; }

  var css = document.createElement('style');
  css.textContent =
    '.pn-barre{position:relative;z-index:50;display:flex;justify-content:center;padding:14px 12px 10px}' +
    '.pn-barre button{display:inline-flex;align-items:center;gap:10px;background:#e52530;color:#fff;font:700 16px Arial,Helvetica,sans-serif;border:0;border-radius:9px;padding:11px 20px;cursor:pointer}' +
    '.pn-barre button:hover{filter:brightness(1.12)}' +
    '.pn-barre button:focus-visible{outline:2px solid #fff;outline-offset:3px}' +
    '.pn-barre button.pn-image{padding:0;background:none;border-radius:0}.pn-barre button.pn-image img{display:block;max-width:100%;height:auto}' +
    '.pn-voile{position:absolute;left:0;top:0;width:100%;z-index:60;background:rgba(0,0,0,.6);display:none}.pn-voile.ouvert{display:block}' +
    '.pn-fenetre{position:absolute;left:50%;transform:translateX(-50%);width:min(460px,calc(100% - 24px));background:radial-gradient(ellipse at 50% 0,#2a9d6a 0%,#17704f 45%,#0f4a3a 100%);border:1px solid #3fb386;border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.7);padding:64px 28px 26px;text-align:center;overflow:hidden;color:#f5f5f5;font-family:Arial,Helvetica,sans-serif}' +
    '.pn-fermer{position:absolute;top:10px;right:12px;z-index:3;width:30px;height:30px;border-radius:50%;border:1px solid #3fb386;background:rgba(0,0,0,.45);color:#fff;font-size:16px;line-height:1;cursor:pointer}' +
    '.pn-gh{position:absolute;top:0;left:0;width:100%;height:56px;z-index:2}.pn-fil{fill:none;stroke:#0a2a20;stroke-width:2.2}.pn-douille{fill:#2c3a30}' +
    '.pn-ampoule{animation:pnclig var(--d,2.4s) ease-in-out var(--r,0s) infinite;transform-box:fill-box;transform-origin:center}@keyframes pnclig{0%,100%{opacity:.3;transform:scale(.8)}50%{opacity:1;transform:scale(1.1)}}' +
    '.pn-couv{position:relative;width:190px;margin:6px auto 4px}.pn-couv img{display:block;width:100%;border-radius:4px;box-shadow:0 10px 26px rgba(0,0,0,.7)}' +
    '.pn-ruban{position:absolute;right:-22px;bottom:70px;background:#e52530;color:#fff;font-weight:700;font-size:.8rem;padding:6px 12px;border-radius:5px;transform:rotate(8deg);box-shadow:0 6px 18px rgba(0,0,0,.5);letter-spacing:.5px}' +
    '.pn-fenetre h1{font-size:1.5rem;margin:18px 0 4px;color:#fff}.pn-sous{color:#cfeee0;font-size:.92rem;margin:0 0 14px}.pn-texte{font-size:1rem;line-height:1.5;margin:0 0 6px}.pn-fin{color:#ffe08a;font-size:.88rem;margin:10px 0 18px}.pn-petit{color:#cfeee0;font-size:.78rem;margin:14px 0 0}' +
    '.pn-fenetre .pn-ouvrir{display:inline-block;background:#e52530;color:#fff;font:700 16px Arial,Helvetica,sans-serif;border-radius:9px;padding:13px 22px;text-decoration:none}' +
    '.pn-fenetre .pn-ouvrir:hover{filter:brightness(1.12)}';
  document.head.appendChild(css);

  function el(tag, classe, texte) { var e = document.createElement(tag); if (classe) { e.className = classe; } if (texte) { e.textContent = texte; } return e; }

  var barre = el('div', 'pn-barre');
  var b = el('button');
  b.type = 'button';
  if (PROMO.BANNIERE_IMAGE) {
    b.className = 'pn-image';
    var im = el('img'); im.src = PROMO.BANNIERE_IMAGE; im.alt = PROMO.texte;
    b.appendChild(im);
  } else {
    b.textContent = '🎁 ' + PROMO.texte;
  }
  barre.appendChild(b);

  var voile = el('div', 'pn-voile');
  var fen = el('div', 'pn-fenetre');
  fen.setAttribute('role', 'dialog'); fen.setAttribute('aria-modal', 'true'); fen.setAttribute('aria-label', PROMO.texte);
  var x = el('button', 'pn-fermer', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Fermer');
  var lien = el('a', 'pn-ouvrir', PROMO.bouton);
  lien.href = PROMO.adresse; lien.target = '_top';
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var fp = PROMO.fin.split('-');
  var finFr = parseInt(fp[2], 10) + ' ' + MOIS[parseInt(fp[1], 10) - 1] + ' ' + fp[0];

  // Guirlande lumineuse du haut de la fenêtre
  var NS = 'http://www.w3.org/2000/svg';
  var COULEURS = ['#e52530', '#ffc83d', '#4cc38a', '#5b9bf0'];
  function noeud(nom, attrs, parent) { var n = document.createElementNS(NS, nom); for (var k in attrs) { n.setAttribute(k, attrs[k]); } parent.appendChild(n); return n; }
  var gh = document.createElementNS(NS, 'svg');
  gh.setAttribute('class', 'pn-gh'); gh.setAttribute('viewBox', '0 0 460 56'); gh.setAttribute('preserveAspectRatio', 'none'); gh.setAttribute('aria-hidden', 'true');
  (function () {
    var pts = [], i;
    for (i = 0; i <= 13; i += 1) { pts.push([460 * i / 13, 17 + Math.sin(Math.PI * i / 13) * 16]); }
    noeud('path', { d: 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L'), 'class': 'pn-fil' }, gh);
    pts.forEach(function (p, j) {
      noeud('rect', { x: p[0] - 2, y: p[1] - 1, width: 4, height: 5, 'class': 'pn-douille' }, gh);
      var a = noeud('ellipse', { cx: p[0], cy: p[1] + 8, rx: 3.5, ry: 5, fill: COULEURS[j % 4], 'class': 'pn-ampoule' }, gh);
      a.style.setProperty('--d', (1.4 + (j % 5) * 0.5) + 's'); a.style.setProperty('--r', '-' + (j * 0.37).toFixed(2) + 's');
      a.style.filter = 'drop-shadow(0 0 5px ' + COULEURS[j % 4] + ')';
    });
  })();

  var couv = el('div', 'pn-couv');
  var im2 = el('img'); im2.src = PROMO.couverture; im2.alt = 'Couverture du livre ' + PROMO.titre;
  couv.appendChild(im2); couv.appendChild(el('span', 'pn-ruban', 'GRATUIT'));
  var titre = el('h1', '', 'Un livre offert pour Noël');
  fen.appendChild(x); fen.appendChild(gh); fen.appendChild(couv); fen.appendChild(titre);
  fen.appendChild(el('p', 'pn-sous', PROMO.titre + ', de ' + PROMO.auteur));
  fen.appendChild(el('p', 'pn-texte', 'Pour Noël nous vous offrons un livre complet. Connectez-vous ou créez votre compte gratuit pour l’ouvrir.'));
  fen.appendChild(el('p', 'pn-fin', 'Offert jusqu’au ' + finFr + '.'));
  fen.appendChild(lien);
  fen.appendChild(el('p', 'pn-petit', 'Votre compte garde vos livres et votre page de lecture sur tous vos appareils.'));
  voile.appendChild(fen);

  // Position du dernier clic, en coordonnées du document (le bouton peut disparaître ensuite)
  var ancre = 0;
  document.addEventListener('click', function (e) { ancre = e.pageY; }, true);
  function placer() {
    var h = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    voile.style.height = h + 'px';
    var max = Math.max(0, h - fen.offsetHeight - 12);
    fen.style.top = Math.min(Math.max(ancre - 10, 12), max) + 'px';
  }
  // Clochette à l'ouverture de la fenêtre (le clic sur la bannière autorise le son) ; elle s'arrête à la fermeture
  var clochette = null;
  function sonner() {
    try {
      if (!clochette) { clochette = new Audio(PROMO.son); clochette.preload = 'auto'; }
      clochette.currentTime = 0;
      var essai = clochette.play();
      if (essai && essai.catch) { essai.catch(function () { /* son refusé par le navigateur : la fenêtre s'ouvre quand même */ }); }
    } catch (e) { /* son indisponible */ }
  }
  function ouvrir() { voile.classList.add('ouvert'); placer(); sonner(); }
  function fermer() { voile.classList.remove('ouvert'); if (clochette) { clochette.pause(); } }
  b.addEventListener('click', function (e) { ancre = e.pageY; ouvrir(); });
  x.addEventListener('click', fermer);
  voile.addEventListener('click', function (e) { if (e.target === voile) { fermer(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { fermer(); } });
  if (window.ResizeObserver) { new ResizeObserver(function () { if (voile.classList.contains('ouvert')) { placer(); } }).observe(fen); }
  // Visiteur non connecté : la page Wix l'invite à se connecter puis ouvre l'Espace Lecteur. Sans réponse en 1 seconde
  // (hors de Wix), le lien s'ouvre normalement : l'Espace Lecteur invite alors lui-même à se connecter.
  var recu = false;
  window.addEventListener('message', function (e) { if (e.data && e.data.type === 'tbl-accueil:recu') { recu = true; } });
  lien.addEventListener('click', function (e) {
    if (window.parent === window) { return; }
    e.preventDefault();
    recu = false;
    window.parent.postMessage({ type: 'tbl-accueil:espaceLecteur' }, '*');
    setTimeout(function () { if (!recu) { window.open(lien.href, '_top'); } }, 1000);
  });

  function montrer() {
    if (barre.parentNode) { return; }
    // Sous le titre de la marque (« Maison d'édition québécoise »), dans l'en-tête ; sinon tout en haut de la page
    var marque = document.querySelector('.marque');
    if (marque && marque.parentNode) { marque.parentNode.insertBefore(barre, marque.nextSibling); }
    else { document.body.insertBefore(barre, document.body.firstChild); }
    document.body.appendChild(voile);
  }
  if (!PROMO.SEULEMENT_DEV || /[?&]dev=1(&|$)/.test(location.search)) { montrer(); }
  // La page Wix indique si la personne est sur DEV002 (même message que le lien « Extraits »)
  window.addEventListener('message', function (e) {
    var m = e.data || {};
    if (m.type === 'tbl-dev' && m.dev === true) { montrer(); }
  });
})();
