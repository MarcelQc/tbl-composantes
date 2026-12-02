/* Statistique - Liseuse (ASL), script de Web/liseuse-stats.html (aucun script ni style intégré à la page : le CSP de
   admin.editionstbl.ca n'accepte que 'self'). Règles d'affaire : plan .claude/Plans/passons-en-mode-plan-sorted-hummingbird-*.md du
   dépôt TBL. Version 1 : les chiffres sont lus dans Supabase par l'API de l'administration (GET /api/liseuse/stats) ;
   le transfert de Wix vers Supabase est lancé à la main (/asl-transfert). Version 2 : n8n le lance seul, et le
   bouton Actualiser le demande (POST /api/liseuse/transfert, voir TRANSFERT_AUTOMATIQUE). */
var VERSION_TBL = document.body.getAttribute('data-version') || '';
function texteVersion() {
  // Repère non remplacé (essai local) : la version n'est pas publiée.
  if (VERSION_TBL.indexOf('__TBL_') === 0 || !VERSION_TBL) { return 'Version locale (non publiée)'; }
  return 'Version ' + VERSION_TBL;
}
document.getElementById('version-tbl').textContent = texteVersion();
console.log('[liseuse-stats] ' + texteVersion());

var TRANSFERT_AUTOMATIQUE = false; // version 2 : vrai quand la route POST /api/liseuse/transfert existe
var DEMO = /[?&]demo=1(&|$)/.test(location.search) || location.protocol === 'file:';
var PROFILS = [['visiteur', 'Visiteur'], ['lecteur', 'Lecteur'], ['auteur', 'Auteur']];
var JOUR = 86400000;
var periode = 7;
var dernierEtat = null;

function fmt(n) { return Number(n || 0).toLocaleString('fr-CA'); }
function el(balise, classe, texte) {
  var n = document.createElement(balise);
  if (classe) { n.className = classe; }
  if (texte !== undefined && texte !== null) { n.textContent = texte; }
  return n;
}
function message(texte, erreur) {
  var m = document.getElementById('message');
  m.hidden = !texte;
  m.textContent = texte || '';
  m.className = 'message ' + (erreur ? 'message-erreur' : 'message-info') + ' message-page';
}
function couleur(k) { return 'var(--c-' + k + ')'; }

/* ---------- Données de démonstration (?demo=1 ou fichier local) : mêmes formes que l'API ---------- */
function lignesDemo() {
  var seed = 7;
  function alea() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var livres = [['1912e402', 'Les Ombres du temps', '205'], ['078495a8', 'True Crime Québec', '201'], ['4d36cd57', 'Les plumes du silence', '204'], ['796f045a', 'Les grandes énigmes du monde', '203'], ['45e35a78', 'La chambre numéro 5', '200']];
  var personnes = { visiteur: ['v-4f2a', 'v-91bc', 'v-07de', 'v-c3a8', 'v-5e61', 'v-b2f0'], lecteur: ['m-0037d9', 'm-7e3c5f', 'm-a81e22'], auteur: ['m-auteur1', 'm-auteur2'] };
  var lignes = [];
  for (var i = 0; i < 260; i += 1) {
    var profil = ['visiteur', 'visiteur', 'visiteur', 'lecteur', 'lecteur', 'auteur'][Math.floor(alea() * 6)];
    var acces = profil === 'visiteur' ? 'extrait' : (alea() < 0.65 ? 'complet' : 'extrait');
    var l = livres[Math.floor(alea() * livres.length)];
    var p = personnes[profil];
    var base = { date: Date.now() - Math.floor(alea() * 88 * JOUR), profil: profil, acces: acces, livre_id: l[0], livre_titre: l[1], personne: p[Math.floor(alea() * p.length)] };
    lignes.push(Object.assign({ type: 'ouverture' }, base));
    if (acces === 'extrait' && alea() < 0.22) { lignes.push(Object.assign({}, base, { type: 'clic_achat', date: base.date + 600000, partner_code: l[2] })); }
  }
  return lignes;
}

/* Même calcul que le SQL du contrat (n8n/Contrat_ASL_Statistique_Liseuse.md), sur des lignes en mémoire. */
function agreger(lignes, jours) {
  var maintenant = new Date();
  var debut = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() - (jours - 1)).getTime();
  var L = lignes.filter(function (x) { return x.date >= debut; });
  var ouv = L.filter(function (x) { return x.type === 'ouverture'; });
  function distincts(a) { var s = {}; a.forEach(function (x) { s[x.personne] = 1; }); return Object.keys(s).length; }
  var parJourMap = {};
  ouv.forEach(function (x) {
    var d = new Date(x.date); var cle = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    parJourMap[cle] = parJourMap[cle] || { jour: cle, visiteur: 0, lecteur: 0, auteur: 0 };
    parJourMap[cle][x.profil] += 1;
  });
  var livres = {};
  L.forEach(function (x) { livres[x.livre_id] = livres[x.livre_id] || { livreId: x.livre_id, titre: x.livre_titre, partnerCode: null, extraits: 0, lecteursExtrait: 0, complets: 0, clics: 0, _p: {} }; });
  L.forEach(function (x) {
    var b = livres[x.livre_id];
    if (x.partner_code) { b.partnerCode = x.partner_code; }
    if (x.type === 'clic_achat') { b.clics += 1; return; }
    if (x.acces === 'extrait') { b.extraits += 1; b._p[x.personne] = 1; } else { b.complets += 1; }
  });
  return {
    dernierTransfert: new Date().toISOString(),
    totaux: { ouvertures: ouv.length, personnes: distincts(ouv), extraits: ouv.filter(function (x) { return x.acces === 'extrait'; }).length, complets: ouv.filter(function (x) { return x.acces === 'complet'; }).length, clics: L.filter(function (x) { return x.type === 'clic_achat'; }).length },
    parProfil: PROFILS.map(function (pr) { var a = ouv.filter(function (x) { return x.profil === pr[0]; }); return { profil: pr[0], personnes: distincts(a), extrait: a.filter(function (x) { return x.acces === 'extrait'; }).length, complet: a.filter(function (x) { return x.acces === 'complet'; }).length }; }),
    parJour: Object.keys(parJourMap).sort().map(function (k) { return parJourMap[k]; }),
    parLivre: Object.keys(livres).map(function (k) { var b = livres[k]; b.lecteursExtrait = Object.keys(b._p).length; delete b._p; return b; }).sort(function (a, b) { return String(a.titre).localeCompare(String(b.titre), 'fr'); })
  };
}

/* ---------- Session de l'administration et lecture des chiffres (même domaine, même connexion) ---------- */
function appeler(route, methode) {
  return fetch('/api' + route, { method: methode || 'GET', credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } })
    .then(function (r) { return r.json().catch(function () { return null; }).then(function (d) { return { statut: r.status, donnees: d }; }); })
    .catch(function () { return { statut: 0, donnees: null }; });
}
function confirmerSession() {
  if (DEMO) {
    document.getElementById('utilisateur-nom').textContent = 'Démonstration';
    document.body.classList.remove('en-verification');
    message('Mode démonstration : données inventées, rien n’est lu dans Supabase.', false);
    return Promise.resolve(true);
  }
  return appeler('/auth/session').then(function (r) {
    if (r.statut === 401) { location.replace('/index.html?motif=expiree'); return false; }
    if (r.statut !== 200 || !r.donnees) { document.body.classList.remove('en-verification'); message('La session n’a pas pu être confirmée. Rechargez la page dans un instant.', true); return false; }
    var u = r.donnees;
    // Réservée aux administrateurs (le serveur doit aussi refuser la route des chiffres : voir le contrat).
    if (!Array.isArray(u.permissions) || u.permissions.indexOf('admin') === -1) { location.replace('/accueil.html?motif=acces-refuse'); return false; }
    document.getElementById('utilisateur-nom').textContent = u.nom || u.identifiant || u.courriel || '';
    document.body.classList.remove('en-verification');
    return true;
  });
}
function lireStats() {
  if (DEMO) { return Promise.resolve({ ok: true, stats: agreger(lignesDemo(), periode) }); }
  return appeler('/liseuse/stats?jours=' + periode).then(function (r) {
    if (r.statut === 200 && r.donnees) { return { ok: true, stats: r.donnees }; }
    if (r.statut === 401) { location.replace('/index.html?motif=expiree'); return { ok: false }; }
    if (r.statut === 403) { location.replace('/accueil.html?motif=acces-refuse'); return { ok: false }; }
    if (r.statut === 404) { return { ok: false, texte: 'Les chiffres ne sont pas encore branchés : la route /api/liseuse/stats du serveur reste à ajouter (voir le contrat remis à Martin).' }; }
    return { ok: false, texte: 'Les chiffres n’ont pas pu être lus (code ' + r.statut + '). Les chiffres précédents restent affichés.' };
  });
}

/* ---------- Affichage ---------- */
function ligneTableau(cellules) {
  var tr = el('tr');
  cellules.forEach(function (c) { var td = el('td', c.n ? 'n' : ''); if (c.noeud) { td.appendChild(c.noeud); } else { td.textContent = c.t; } tr.appendChild(td); });
  return tr;
}
function afficher(s) {
  dernierEtat = s;
  var t = s.totaux || {};
  var nExtraits = t.extraits || 0;
  var tuiles = document.getElementById('tuiles');
  tuiles.textContent = '';
  [['Ouvertures', fmt(t.ouvertures), ''], ['Personnes', fmt(t.personnes), 'distinctes'], ['Extraits', fmt(t.extraits), 'ouverts'], ['Livres complets', fmt(t.complets), 'ouverts'],
    ['Clics Acheter', fmt(t.clics), nExtraits ? Math.round((t.clics || 0) / nExtraits * 100) + ' % des extraits' : ''], ['Ventes liseuse', '—', 'pas encore branché']].forEach(function (x) {
    var d = el('div', 'alc-tuile'); d.appendChild(el('b', '', x[1])); d.appendChild(el('span', '', x[0])); d.appendChild(el('small', '', x[2])); tuiles.appendChild(d);
  });

  var tp = document.querySelector('#t-profil tbody'); tp.textContent = '';
  PROFILS.forEach(function (pr) {
    var ligne = (s.parProfil || []).filter(function (x) { return x.profil === pr[0]; })[0] || { personnes: 0, extrait: 0, complet: 0 };
    var nom = el('span'); var pt = el('span', 'pt'); pt.style.background = couleur(pr[0]); nom.appendChild(pt); nom.appendChild(document.createTextNode(pr[1]));
    tp.appendChild(ligneTableau([{ noeud: nom }, { t: fmt(ligne.personnes), n: 1 }, { t: fmt(ligne.extrait), n: 1 }, { t: fmt(ligne.complet), n: 1 }]));
  });

  var tl = document.querySelector('#t-livre tbody'); tl.textContent = '';
  if (!(s.parLivre || []).length) { tl.appendChild(ligneTableau([{ t: 'Aucune ouverture sur cette période.' }, { t: '' }, { t: '' }, { t: '' }, { t: '' }, { t: '' }, { t: '' }])); }
  (s.parLivre || []).forEach(function (b) {
    tl.appendChild(ligneTableau([{ t: b.titre || 'Livre sans titre' }, { t: b.partnerCode || '—', n: 1 }, { t: fmt(b.extraits), n: 1 }, { t: fmt(b.lecteursExtrait), n: 1 }, { t: fmt(b.complets), n: 1 }, { t: fmt(b.clics), n: 1 }, { t: '—', n: 1 }]));
  });

  dessinerGraphique(s.parJour || []);
  var lg = document.getElementById('legende'); lg.textContent = '';
  PROFILS.forEach(function (pr) { var sp = el('span'); var pt = el('span', 'pt'); pt.style.background = couleur(pr[0]); sp.appendChild(pt); sp.appendChild(document.createTextNode(pr[1])); lg.appendChild(sp); });

  var aj = document.getElementById('a-jour');
  var d = s.dernierTransfert ? new Date(s.dernierTransfert) : null;
  aj.textContent = d && !isNaN(d) ? 'Données à jour à ' + d.toLocaleString('fr-CA', { timeZone: 'America/Toronto', dateStyle: 'medium', timeStyle: 'short' }) : 'Aucun transfert depuis Wix pour l’instant';
}
function dessinerGraphique(parJour) {
  var jours = Math.min(periode, 30), W = 360, bas = 150, haut = 10, gauche = 24;
  var NS = 'http://www.w3.org/2000/svg';
  var svg = document.getElementById('graph'); svg.textContent = '';
  var parCle = {}; parJour.forEach(function (x) { parCle[x.jour] = x; });
  var cases = [];
  for (var i = jours - 1; i >= 0; i -= 1) {
    var d = new Date(); d.setDate(d.getDate() - i);
    var cle = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    cases.push(parCle[cle] || { jour: cle, visiteur: 0, lecteur: 0, auteur: 0 });
  }
  var max = Math.max(4, Math.max.apply(null, cases.map(function (c) { return c.visiteur + c.lecteur + c.auteur; })));
  function ajouter(nom, attrs, texte) { var n = document.createElementNS(NS, nom); Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); }); if (texte !== undefined) { n.textContent = texte; } svg.appendChild(n); return n; }
  ajouter('line', { x1: gauche, y1: bas, x2: W, y2: bas, stroke: 'var(--tbl-line)' });
  ajouter('text', { x: 0, y: haut + 4, fill: 'var(--tbl-muted)', 'font-size': 10 }, String(max));
  ajouter('text', { x: 0, y: bas, fill: 'var(--tbl-muted)', 'font-size': 10 }, '0');
  var bw = (W - gauche) / jours;
  cases.forEach(function (c, idx) {
    var y = bas;
    PROFILS.forEach(function (pr) {
      var h = c[pr[0]] / max * (bas - haut);
      if (h > 0) { y -= h; ajouter('rect', { x: gauche + idx * bw + 1, y: y, width: Math.max(1, bw - 2), height: h, fill: couleur(pr[0]) }); }
    });
  });
}

function charger() {
  return lireStats().then(function (r) {
    if (r.ok) { message(DEMO ? 'Mode démonstration : données inventées, rien n’est lu dans Supabase.' : '', false); afficher(r.stats); return; }
    if (r.texte) { message(r.texte, !dernierEtat); }
    if (!dernierEtat) { afficher({ totaux: {}, parProfil: [], parJour: [], parLivre: [], dernierTransfert: null }); }
  });
}

document.querySelectorAll('[data-j]').forEach(function (b) {
  b.addEventListener('click', function () {
    periode = Number(b.getAttribute('data-j'));
    document.querySelectorAll('[data-j]').forEach(function (x) { x.classList.toggle('on', x === b); });
    charger();
  });
});
// Actualiser : version 1, relit les chiffres de Supabase ; version 2, demande d'abord un transfert à n8n.
document.getElementById('b-actualiser').addEventListener('click', function () {
  var bouton = this; bouton.disabled = true;
  var avant = TRANSFERT_AUTOMATIQUE && !DEMO ? appeler('/liseuse/transfert', 'POST') : Promise.resolve(null);
  avant.then(function (t) {
    if (t && t.statut !== 200 && t.statut !== 202 && t.statut !== 204) { message('Le transfert depuis Wix n’a pas pu être lancé : les chiffres affichés sont ceux du dernier transfert réussi.', true); }
    return charger();
  }).then(function () {
    bouton.disabled = false; bouton.textContent = 'Actualisé';
    setTimeout(function () { bouton.textContent = 'Actualiser'; }, 2000);
  });
});
document.getElementById('btn-deconnexion').addEventListener('click', function () {
  this.disabled = true;
  if (DEMO) { return; }
  appeler('/auth/deconnexion', 'POST').then(function () { location.replace('/index.html?motif=deconnexion'); });
});

confirmerSession().then(function (ok) { if (ok) { return charger(); } });
