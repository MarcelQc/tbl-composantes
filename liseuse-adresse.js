/*
  Adresse de la liseuse TBL : la règle unique (5 décembre 2026).
  Partout où une composante ouvre la liseuse, elle passe par ce fichier. Il choisit la version selon la clé DEV002 :
    - PROD (par défaut, tout le monde)  : https://liseuse.editionstbl.ca/  (le lecteur ne voit jamais GitHub)
    - DEV  (courriels inscrits sur DEV002 dans la collection DevKey) : la copie GitHub Pages de Web\liseuse.html
  L'état « dev » vient du serveur (clesDev, backend/devKey.js) ; ce fichier ne le décide jamais lui-même.
  Côté serveur (Velo), la même règle est dans backend/liseuseAdresse.js. Changer une adresse : ici et là seulement.

  Utilisation :
    TBLLiseuse.adresse({ dev: aLaCle('DEV002'), livre: id })                      // livre complet
    TBLLiseuse.adresse({ dev: ..., extrait: id, partnerid: '205', retour: url })  // extrait
    TBLLiseuse.adresse({ dev: ..., extraits: true })                              // liste des extraits
    TBLLiseuse.conducteur({ extrait: id, partnerid: '205' })                      // adresse unique à coller sur un bouton
  Autres options : onglet (true : DEV ouvert dans un onglet relayé par l'ouvreur), trace, decor, demo, v (anti-cache).
*/
(function (global) {
  'use strict';
  var ORIGINE_PROD = 'https://liseuse.editionstbl.ca';
  var ORIGINE_DEV = 'https://marcelqc.github.io';
  var PAGE_DEV = ORIGINE_DEV + '/tbl-composantes/liseuse.html';
  // Le conducteur : page Wix « Laliseuse », l'adresse unique à coller sur un bouton ou une image (mode création). Elle
  // choisit DEV ou PROD selon DEV002 et redirige (backend/liseuse-conducteur.web.js).
  var CONDUCTEUR = 'https://www.editionstbl.ca/laliseuse';

  function ajouter(parametres, nom, valeur) {
    if (valeur === undefined || valeur === null || valeur === '' || valeur === false) { return; }
    parametres.push(nom + '=' + encodeURIComponent(valeur === true ? '1' : String(valeur)));
  }

  // Adresse finale de la liseuse pour ces options (voir l'en-tête).
  function adresse(o) {
    o = o || {};
    var dev = o.dev === true;
    var p = [];
    if (dev) {
      ajouter(p, 'onglet', o.onglet !== false);
      ajouter(p, 'demo', o.demo);
    }
    ajouter(p, 'livre', o.livre);
    ajouter(p, 'extrait', o.extrait);
    ajouter(p, 'extraits', o.extraits);
    ajouter(p, 'visiteur', o.visiteur); // livre gratuit de la promotion, lu en entier sans compte (visiteur=1)
    if (!dev) { ajouter(p, 'partnerid', o.partnerid); } // DEV : aucun PartnerID (demande de Marcel du 25 décembre 2026)
    ajouter(p, 'retour', o.retour);
    ajouter(p, 'decor', o.decor);
    ajouter(p, 'trace', o.trace);
    if (dev) { ajouter(p, 'v', o.v || Date.now()); }
    var base = dev ? PAGE_DEV : ORIGINE_PROD + '/';
    return base + (p.length ? '?' + p.join('&') : '');
  }

  // Adresse du conducteur pour ces options (livre | extrait | extraits, partnerid, retour, decor).
  function conducteur(o) {
    o = o || {};
    var p = [];
    ajouter(p, 'livre', o.livre);
    ajouter(p, 'extrait', o.extrait);
    ajouter(p, 'extraits', o.extraits);
    ajouter(p, 'partnerid', o.partnerid);
    ajouter(p, 'retour', o.retour);
    ajouter(p, 'decor', o.decor);
    return CONDUCTEUR + (p.length ? '?' + p.join('&') : '');
  }

  // Origine de la liseuse choisie : sert à valider et à adresser les messages entre l'ouvreur et l'onglet.
  function origine(dev) { return dev === true ? ORIGINE_DEV : ORIGINE_PROD; }

  global.TBLLiseuse = { adresse: adresse, conducteur: conducteur, origine: origine, CONDUCTEUR: CONDUCTEUR, ORIGINE_PROD: ORIGINE_PROD, ORIGINE_DEV: ORIGINE_DEV, PAGE_DEV: PAGE_DEV };
})(typeof window !== 'undefined' ? window : this);
