/*
  Promotion « Livre gratuit de Noël » (décembre 2026) : bannière cliquable sous « Maison d'édition québécoise » des pages d'accueil
  (visiteur, lecteur, auteur) et fenêtre qui ne contient que le bouton « Ouvrir la liseuse ».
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
    '.pn-fenetre{position:absolute;left:50%;transform:translateX(-50%);width:min(380px,calc(100% - 24px));background:radial-gradient(ellipse at 50% 0,#2a9d6a,#17704f 45%,#0f4a3a);border:1px solid #3fb386;border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.7);padding:44px 28px 30px;text-align:center}' +
    '.pn-fermer{position:absolute;top:10px;right:12px;width:30px;height:30px;border-radius:50%;border:1px solid #3fb386;background:rgba(0,0,0,.35);color:#fff;font-size:16px;line-height:1;cursor:pointer}' +
    '.pn-fenetre .pn-ouvrir{display:inline-block;background:#e52530;color:#fff;font:700 17px Arial,Helvetica,sans-serif;border-radius:9px;padding:14px 26px;text-decoration:none}' +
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
  fen.appendChild(x); fen.appendChild(lien); voile.appendChild(fen);

  // Position du dernier clic, en coordonnées du document (le bouton peut disparaître ensuite)
  var ancre = 0;
  document.addEventListener('click', function (e) { ancre = e.pageY; }, true);
  function placer() {
    var h = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    voile.style.height = h + 'px';
    var max = Math.max(0, h - fen.offsetHeight - 12);
    fen.style.top = Math.min(Math.max(ancre - 10, 12), max) + 'px';
  }
  function ouvrir() { voile.classList.add('ouvert'); placer(); }
  function fermer() { voile.classList.remove('ouvert'); }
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
