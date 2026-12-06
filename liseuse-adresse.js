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
  Autres options : onglet (true : DEV ouvert dans un onglet relayé par l'ouvreur), trace, decor, demo, v (anti-cache).
*/
(function (global) {
  'use strict';
  var ORIGINE_PROD = 'https://liseuse.editionstbl.ca';
  var ORIGINE_DEV = 'https://marcelqc.github.io';
  var PAGE_DEV = ORIGINE_DEV + '/tbl-composantes/liseuse.html';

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
    ajouter(p, 'partnerid', o.partnerid);
    ajouter(p, 'retour', o.retour);
    ajouter(p, 'decor', o.decor);
    ajouter(p, 'trace', o.trace);
    if (dev) { ajouter(p, 'v', o.v || Date.now()); }
    var base = dev ? PAGE_DEV : ORIGINE_PROD + '/';
    return base + (p.length ? '?' + p.join('&') : '');
  }

  // Origine de la liseuse choisie : sert à valider et à adresser les messages entre l'ouvreur et l'onglet.
  function origine(dev) { return dev === true ? ORIGINE_DEV : ORIGINE_PROD; }

  global.TBLLiseuse = { adresse: adresse, origine: origine, ORIGINE_PROD: ORIGINE_PROD, ORIGINE_DEV: ORIGINE_DEV, PAGE_DEV: PAGE_DEV };
})(typeof window !== 'undefined' ? window : this);
