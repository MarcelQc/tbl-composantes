/*
  Promotion « Livre gratuit de Noël » (décembre 2026) : bannière cliquable sous « Maison d'édition québécoise » des pages d'accueil
  (visiteur, lecteur, auteur) et fenêtre (couverture, texte, date de fin et bouton « Ouvrir la liseuse »), sans son à l'ouverture.
  Documentation : Docs\Proposition-promotion-livre-gratuit-liseuse.md.

  À adapter à chaque promotion : le bloc PROMO ci-dessous (code, date de fin, texte de la bannière).
  - BANNIERE_ORDINATEUR et BANNIERE_TELEPHONE : images de la bannière (GIF animés, vides = bouton rouge en attendant).
  - fin : dernier jour inclus, heure du Québec. Après cette date la bannière disparaît d'elle-même.
    La vraie vérification de la date et de la connexion se fait dans la liseuse (le serveur décide).
  - Le bouton ouvre la liseuse (liseuse.editionstbl.ca/?livre=<fiche>) dans un nouvel onglet. La liseuse oblige la personne à se
    connecter à Wix avant d'ouvrir le livre. Le serveur décide de la gratuité (Livres.promoDate, backend/promotions.js).
  - Visiteur non connecté (20 décembre 2026) : la fenêtre offre deux choix, « Se connecter » ou « Continuer sans me connecter ».
    Le second ouvre la liseuse sur la liste des extraits (?extraits=1), sans compte. Le livre gratuit y est en tête avec son
    ruban : le toucher mène à la connexion Wix, puis le livre s'ouvre en entier. Lecteurs et admins : fenêtre inchangée.
  - Bannière visible de tous (SEULEMENT_DEV est faux). La gratuité du livre, elle, reste réservée à DEV002 côté serveur
    (CLE_DEV dans backend/promotions.js d'editionstbl) : les autres personnes arrivent dans la liseuse sans le livre gratuit.
    Pour réserver de nouveau la bannière à DEV002 : SEULEMENT_DEV à vrai (essai hors de Wix : ?dev=1).
  La fenêtre s'ouvre en haut du cadre (demande de Marcel, exception à la règle « à la hauteur du bouton »).
  Chargé après liseuse-adresse.js : <script src="promo-noel.js?v=__TBL_VERSION__"></script>
*/
(function () {
  'use strict';
  var PROMO = {
    code: 'CH5-NOEL',
    fin: '2027-01-04',
    texte: 'Un livre gratuit pour Noël',
    titre: 'La chambre numéro 5',
    auteur: 'Mathieu Corbin',
    couverture: 'promo-noel-couverture.jpg',
    bouton: 'Ouvrir la liseuse',
    // Images de la bannière (vide = bouton rouge en attendant) : ordinateur par défaut, téléphone sous 600 px de large
    BANNIERE_ORDINATEUR: 'promo-noel-banniere-ordinateur.gif',
    BANNIERE_TELEPHONE: 'promo-noel-banniere-telephone.gif',
    SEULEMENT_DEV: false, // vrai : bannière réservée aux courriels de DEV002 (message « tbl-dev » de la page Wix)
    livreId: '45e35a78-ffe6-48b6-8fe4-f9fd96dfcb5f' // fiche Livres de La chambre numéro 5
  };

  var TEXTE_MEMBRE = 'Pour Noël nous vous offrons un livre complet. Connectez-vous à votre compte pour l’ouvrir.';
  var TEXTE_VISITEUR = 'Connectez-vous pour lire le livre en entier, ou découvrez d’abord nos extraits.';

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
    '.pn-barre button.pn-image{display:block;width:100%;padding:0;background:none;border-radius:0;text-align:center}.pn-barre button.pn-image picture{display:block}.pn-barre button.pn-image img{display:inline-block;max-width:100%;width:min(860px,100%);height:auto}.pn-barre:has(.pn-image){padding:10px 12px 10px}' +
    '.pn-voile{position:absolute;left:0;top:0;width:100%;z-index:60;background:rgba(0,0,0,.6);display:none}.pn-voile.ouvert{display:block}' +
    '.pn-fenetre{position:absolute;left:50%;transform:translateX(-50%);width:min(460px,calc(100% - 24px));background:radial-gradient(ellipse at 50% 0,#2a9d6a 0%,#17704f 45%,#0f4a3a 100%);border:1px solid #3fb386;border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.7);padding:64px 28px 26px;text-align:center;overflow:hidden;color:#f5f5f5;font-family:Arial,Helvetica,sans-serif}' +
    '.pn-fermer{position:absolute;top:10px;right:12px;z-index:3;width:30px;height:30px;border-radius:50%;border:1px solid #3fb386;background:rgba(0,0,0,.45);color:#fff;font-size:16px;line-height:1;cursor:pointer}' +
    '.pn-gh{position:absolute;top:0;left:0;width:100%;height:56px;z-index:2}.pn-fil{fill:none;stroke:#0a2a20;stroke-width:2.2}.pn-douille{fill:#2c3a30}' +
    '.pn-ampoule{animation:pnclig var(--d,2.4s) ease-in-out var(--r,0s) infinite;transform-box:fill-box;transform-origin:center}@keyframes pnclig{0%,100%{opacity:.3;transform:scale(.8)}50%{opacity:1;transform:scale(1.1)}}' +
    '.pn-couv{position:relative;width:190px;margin:6px auto 4px}.pn-couv img{display:block;width:100%;border-radius:4px;box-shadow:0 10px 26px rgba(0,0,0,.7)}' +
    '.pn-ruban{position:absolute;right:-22px;bottom:70px;background:#e52530;color:#fff;font-weight:700;font-size:.8rem;padding:6px 12px;border-radius:5px;transform:rotate(8deg);box-shadow:0 6px 18px rgba(0,0,0,.5);letter-spacing:.5px}' +
    '.pn-fenetre h1{font-size:1.5rem;margin:18px 0 4px;color:#fff}.pn-sous{color:#cfeee0;font-size:.92rem;margin:0 0 14px}.pn-texte{font-size:1rem;line-height:1.5;margin:0 0 6px}.pn-fin{color:#ffe08a;font-size:.88rem;margin:10px 0 18px}.pn-petit{color:#cfeee0;font-size:.78rem;margin:14px 0 0}' +
    '.pn-fenetre .pn-ouvrir{display:inline-block;background:#e52530;color:#fff;font:700 16px Arial,Helvetica,sans-serif;border-radius:9px;padding:13px 22px;text-decoration:none}' +
    '.pn-fenetre .pn-ouvrir:hover{filter:brightness(1.12)}' +
    '.pn-fenetre [hidden]{display:none!important}' +
    '.pn-fenetre .pn-connexion,.pn-fenetre .pn-visiteur{display:block;width:100%;max-width:300px;margin:0 auto 10px;box-sizing:border-box;background:#fff;color:#0f4a3a;font:700 16px Arial,Helvetica,sans-serif;border:0;border-radius:9px;padding:13px 22px;cursor:pointer}' +
    '.pn-fenetre .pn-visiteur{text-decoration:none;text-align:center}' +
    '.pn-fenetre .pn-connexion:hover,.pn-fenetre .pn-visiteur:hover{filter:brightness(.94)}' +
    '.pn-fenetre .pn-connexion[disabled]{background:rgba(255,255,255,.25);color:#e8fff4;cursor:default;filter:none}' +
    '.pn-fenetre .pn-ouvrir.pn-off{opacity:.4;pointer-events:none;cursor:default;filter:grayscale(.4)}';
  document.head.appendChild(css);

  function el(tag, classe, texte) { var e = document.createElement(tag); if (classe) { e.className = classe; } if (texte) { e.textContent = texte; } return e; }

  var barre = el('div', 'pn-barre');
  var b = el('button');
  b.type = 'button';
  if (PROMO.BANNIERE_ORDINATEUR) {
    b.className = 'pn-image';
    b.setAttribute('aria-label', PROMO.texte);
    var pic = el('picture');
    if (PROMO.BANNIERE_TELEPHONE) {
      var src = el('source'); src.media = '(max-width: 600px)'; src.srcset = PROMO.BANNIERE_TELEPHONE;
      pic.appendChild(src);
    }
    var im = el('img'); im.src = PROMO.BANNIERE_ORDINATEUR; im.alt = PROMO.texte;
    pic.appendChild(im);
    b.appendChild(pic);
  } else {
    b.textContent = '🎁 ' + PROMO.texte;
  }
  barre.appendChild(b);

  var voile = el('div', 'pn-voile');
  var fen = el('div', 'pn-fenetre');
  fen.setAttribute('role', 'dialog'); fen.setAttribute('aria-modal', 'true'); fen.setAttribute('aria-label', PROMO.texte);
  var x = el('button', 'pn-fermer', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Fermer');
  var lien = el('a', 'pn-ouvrir', PROMO.bouton);
  // Le bouton ouvre la liseuse (sous-domaine) directement sur ce livre, dans un nouvel onglet. La liseuse demande
  // elle-même la connexion à Wix : sans compte connecté, la personne ne va pas plus loin.
  lien.href = window.TBLLiseuse
    ? TBLLiseuse.adresse({ dev: false, livre: PROMO.livreId, retour: 'https://www.editionstbl.ca/' })
    : 'https://liseuse.editionstbl.ca/?livre=' + PROMO.livreId;
  lien.target = '_blank'; lien.rel = 'noopener';
  // Connexion : « Se connecter » tant que la personne n'est pas connectée ; « Ouvrir la liseuse » n'est accessible qu'une fois
  // connectée. La page Wix dit l'état ({ type: 'tbl-promo:membre', connecte }) et ouvre la fenêtre de connexion de Wix quand la
  // boîte envoie { type: 'tbl-promo:connexion' } ; la fenêtre de la promotion reste ouverte pendant ce temps. Sans réponse de
  // la page (état inconnu), le bouton « Ouvrir la liseuse » reste accessible et la liseuse demande elle-même la connexion.
  // Visiteur (la page répond « pas connecté ») : deux choix, « Se connecter » ou « Continuer sans me connecter ». Le second ouvre
  // la liseuse sur la liste des extraits (sans compte) ; le livre gratuit y est en tête et sa lecture complète passe par la connexion.
  // « Ouvrir la liseuse » est alors remplacé par ce choix.
  var connexion = el('button', 'pn-connexion', 'Se connecter');
  connexion.type = 'button';
  connexion.hidden = true;
  var visiteur = el('a', 'pn-visiteur', 'Continuer sans me connecter');
  visiteur.href = window.TBLLiseuse
    ? TBLLiseuse.adresse({ dev: false, livre: PROMO.livreId, visiteur: true, retour: 'https://www.editionstbl.ca/' })
    : 'https://liseuse.editionstbl.ca/?livre=' + PROMO.livreId + '&visiteur=1';
  visiteur.target = '_blank'; visiteur.rel = 'noopener';
  visiteur.hidden = true;
  var texte = el('p', 'pn-texte', TEXTE_MEMBRE);
  function etatMembre(connecte) {
    var visite = connecte === false;
    connexion.hidden = connecte === null || connecte === undefined;
    visiteur.hidden = !visite;
    lien.hidden = visite;
    texte.textContent = visite ? TEXTE_VISITEUR : TEXTE_MEMBRE;
    if (connecte === null || connecte === undefined) {
      lien.classList.remove('pn-off'); lien.removeAttribute('aria-disabled'); lien.tabIndex = 0;
      return;
    }
    connexion.disabled = !!connecte;
    connexion.textContent = connecte ? '✓ Connecté' : 'Se connecter';
    lien.classList.toggle('pn-off', !connecte);
    if (connecte) { lien.removeAttribute('aria-disabled'); lien.tabIndex = 0; } else { lien.setAttribute('aria-disabled', 'true'); lien.tabIndex = -1; }
  }
  connexion.addEventListener('click', function () {
    try { window.parent.postMessage({ type: 'tbl-promo:connexion' }, '*'); } catch (e) { /* hors de Wix */ }
  });
  lien.addEventListener('click', function (e) { if (lien.classList.contains('pn-off')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  window.addEventListener('message', function (e) {
    var m = e.data || {};
    if (m.type === 'tbl-promo:membre') { etatMembre(!!m.connecte); }
  });
  // Liseuse DEV (clé DEV002, message « tbl-dev » de la page Wix) : l'onglet GitHub Pages ne peut pas lire le livre seul. Cette
  // fenêtre sert de relais, comme l'Espace Lecteur : l'onglet demande (liseuseOuvrir, liseuseSignaler, liseuseEnregistrer),
  // la boîte transmet à la page Wix ({ type: 'tbl-promo:liseuse', demande }) et renvoie la réponse reçue ({ type: 'tbl-promo:liseuseReponse', reponse }).
  var enDev = false;
  var ongletDev = null;
  var minuteriePresentation = null;
  function ongletVivant() { try { return !!ongletDev && !ongletDev.closed; } catch (e) { return false; } }
  function origineDev() { return window.TBLLiseuse ? TBLLiseuse.ORIGINE_DEV : 'https://marcelqc.github.io'; }
  function presenterRelais() {
    clearInterval(minuteriePresentation);
    var essais = 0;
    minuteriePresentation = setInterval(function () {
      essais += 1;
      if (!ongletVivant() || essais > 30) { clearInterval(minuteriePresentation); return; }
      try { ongletDev.postMessage({ type: 'liseuseRelais' }, origineDev()); } catch (e) { /* onglet fermé */ }
    }, 500);
  }
  window.addEventListener('message', function (e) {
    var m = e.data || {};
    if (m.type === 'tbl-dev') { enDev = m.dev === true; return; }
    if (m.type === 'tbl-promo:liseuseReponse') {
      if (ongletVivant() && m.reponse) { try { ongletDev.postMessage(m.reponse, origineDev()); } catch (err) { /* onglet fermé */ } }
      return;
    }
    if (!ongletVivant() || e.source !== ongletDev || e.origin !== origineDev()) { return; }
    if (m.type === 'liseuseRelaisOk') { clearInterval(minuteriePresentation); return; }
    if (/^liseuse(Ouvrir|Signaler|Enregistrer)$/.test(m.type || '')) {
      clearInterval(minuteriePresentation);
      try { window.parent.postMessage({ type: 'tbl-promo:liseuse', demande: m }, '*'); } catch (err) { /* hors de Wix */ }
    }
  });
  function ouvrirLiseuseDev(e) {
    if (!enDev || window.parent === window || lien.classList.contains('pn-off') || !window.TBLLiseuse) { return; }
    e.preventDefault();
    var adresseDev = TBLLiseuse.adresse({ dev: true, onglet: true, livre: PROMO.livreId, retour: 'https://www.editionstbl.ca/' });
    var w = null;
    try { w = window.open(adresseDev, 'liseuse-noel-' + Date.now()); } catch (err) { w = null; }
    if (!w) { window.open(lien.href, '_blank'); return; } // onglet bloqué : liseuse du sous-domaine
    ongletDev = w;
    try { w.focus(); } catch (err) { /* le navigateur garde la main */ }
    presenterRelais();
  }
  lien.addEventListener('click', ouvrirLiseuseDev);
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
  fen.appendChild(texte);
  fen.appendChild(el('p', 'pn-fin', 'Offert jusqu’au ' + finFr + '.'));
  fen.appendChild(connexion);
  fen.appendChild(visiteur);
  fen.appendChild(lien);
  voile.appendChild(fen);

  // Fenêtre posée en haut du cadre (demande de Marcel du 7 décembre 2026 : plus haut que le bouton cliqué)
  var HAUT = 12;
  function placer() {
    var h = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    voile.style.height = h + 'px';
    var max = Math.max(0, h - fen.offsetHeight - 12);
    fen.style.top = Math.min(HAUT, max) + 'px'; // en haut du cadre : la fenêtre se voit sans descendre
  }
  // La fenêtre s'ouvre en silence (la clochette a été retirée à la demande de Marcel le 16 décembre 2026).
  function ouvrir() { voile.classList.add('ouvert'); placer(); }
  // Ouverture demandée par l'adresse de la page (…/?promo=noel) : la page Wix envoie « tbl-promo:ouvrir ». Une seule fois.
  var ouverteParAdresse = false;
  window.addEventListener('message', function (e) {
    var m = e.data || {};
    if (m.type === 'tbl-promo:rouvrir') { montrer(); if (!voile.classList.contains('ouvert')) { voile.classList.add('ouvert'); placer(); } return; }
    if (m.type !== 'tbl-promo:ouvrir' || ouverteParAdresse) { return; }
    ouverteParAdresse = true;
    montrer();
    ouvrir();
  });
  function fermer() { voile.classList.remove('ouvert'); }
  b.addEventListener('click', ouvrir);
  x.addEventListener('click', fermer);
  // « Ouvrir la liseuse » : la liseuse s'ouvre dans un nouvel onglet et la fenêtre se ferme
  lien.addEventListener('click', function () { setTimeout(fermer, 0); });
  visiteur.addEventListener('click', function () { setTimeout(fermer, 0); });
  voile.addEventListener('click', function (e) { if (e.target === voile) { fermer(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { fermer(); } });
  if (window.ResizeObserver) { new ResizeObserver(function () { if (voile.classList.contains('ouvert')) { placer(); } }).observe(fen); }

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
