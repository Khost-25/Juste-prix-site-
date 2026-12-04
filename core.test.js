"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { createCore, emptyState } = require("../src/core.js");

const HOUR = 36e5, DAY = 24 * HOUR;
function setup(opts = {}) {
  let t = Date.parse("2026-12-01T10:00:00Z"), n = 0;
  const state = emptyState();
  const core = createCore({
    state, now: () => t,
    random: len => (++n).toString(36).toUpperCase().padStart(len, "A").slice(-len),
    hashPassword: p => "h:" + p, verifyPassword: (p, h) => h === "h:" + p, ...opts,
  });
  return { state, core, advance: ms => { t += ms; }, setTime: iso => { t = Date.parse(iso); } };
}
const ok = r => { assert.equal(r.ok, true, JSON.stringify(r.error)); return r.data; };
const fail = (r, code) => { assert.equal(r.ok, false, "devait échouer: " + code); assert.equal(r.error.code, code, r.error.message); return r.error; };
const guest = (d = "device-guest-000001") => ({ userId: null, deviceId: d });
let seq = 0;
const phone = () => "08" + String(10000000 + (++seq));
function signup(core, { shop = false, device, number = phone() } = {}) {
  device = device || "device-user-" + String(++seq).padStart(8, "0");
  const r = core.call("register", { name: "Personne " + seq, phone: number, password: "motdepasse1", shop: shop ? { name: "Boutique " + seq, commune: "Lemba" } : undefined }, guest(device));
  ok(r);
  return { userId: r.session.userId, deviceId: device, number };
}
const offerData = (x = {}) => ({ title: "Riz 25 kg", price: 50000, cur: "FC", unit: "sac de 25 kg", stock: 100, productId: "riz25", description: "", ...x });
function shopWithOffer(core, x) { const m = signup(core, { shop: true }); const offer = ok(core.call("offer.save", offerData(x), m)).offer; return { m, offer }; }
const buyer = (x = {}) => ({ name: "Client Test", phone: "0990000001", commune: "Kalamu", ...x });
const order = (core, ctx, offerId, qty, x = {}) => core.call("order.create", { items: [{ offerId, qty }], buyer: buyer(x), mode: "retrait", pay: "especes" }, ctx);
const ADMIN = "+243800000000";
function admin(core) { core.ensureAdmin(ADMIN, "motdepasse-admin"); const r = core.call("login", { phone: ADMIN, password: "motdepasse-admin" }, guest("device-admin-000001")); ok(r); return { userId: r.session.userId, deviceId: "device-admin-000001" }; }
function upgrade(core, who, plan) {
  const req = ok(core.call("plan.request", { plan, operator: "mpesa", txRef: "TX" + (++seq) + "REF" }, who)).request;
  ok(core.call("admin.decide", { id: req.id, approve: true }, admin(core)));
}

/* Comptes */
test("inscription : numéro normalisé, mot de passe jamais renvoyé", () => {
  const { core } = setup();
  const r = core.call("register", { name: "Marie", phone: "081 234 56 78", password: "motdepasse1" }, guest());
  const d = ok(r);
  assert.equal(d.user.phone, "+243812345678");
  assert.equal(d.user.plan, "basique");
  assert.equal(d.user.isMerchant, false);
  assert.ok(!JSON.stringify(d).includes("motdepasse1"));
  assert.ok(r.session.userId);
});
test("inscription : doublon, mot de passe court et numéro invalide refusés", () => {
  const { core } = setup();
  ok(core.call("register", { name: "Marie", phone: "+243812345678", password: "motdepasse1" }, guest()));
  fail(core.call("register", { name: "Autre", phone: "243812345678", password: "motdepasse1" }, guest()), "numero_pris");
  fail(core.call("register", { name: "Autre", phone: "0812345679", password: "court" }, guest()), "invalide");
  fail(core.call("register", { name: "Autre", phone: "123", password: "motdepasse1" }, guest()), "invalide");
});
test("un commerçant est un compte avec une boutique", () => {
  const { core } = setup();
  const m = signup(core, { shop: true });
  const me = ok(core.call("me", {}, m));
  assert.equal(me.user.isMerchant, true);
  assert.equal(me.user.shop.commune, "Lemba");
  assert.equal(me.user.shop.phone, me.user.phone);
});
test("connexion : même message pour un numéro inconnu et un mauvais mot de passe", () => {
  const { core } = setup();
  const u = signup(core);
  const a = fail(core.call("login", { phone: u.number, password: "mauvais-mot" }, guest()), "identifiants");
  const b = fail(core.call("login", { phone: "0899999999", password: "mauvais-mot" }, guest()), "identifiants");
  assert.equal(a.message, b.message);
  assert.equal(core.call("login", { phone: u.number, password: "motdepasse1" }, guest()).session.userId, u.userId);
  assert.equal(core.call("logout", {}, u).session.userId, null);
});
test("changement de mot de passe", () => {
  const { core } = setup();
  const u = signup(core);
  fail(core.call("password", { current: "faux-faux", next: "nouveau-mot" }, u), "identifiants");
  ok(core.call("password", { current: "motdepasse1", next: "nouveau-mot" }, u));
  ok(core.call("login", { phone: u.number, password: "nouveau-mot" }, guest()));
});

/* Recherches */
test("sans compte : 10 recherches par jour, la 11e est refusée", () => {
  const { core } = setup();
  for (let i = 1; i <= 10; i++) assert.equal(ok(core.call("search", { q: "riz " + i }, guest())).quotas.searches.used, i);
  const e = fail(core.call("search", { q: "sucre" }, guest()), "quota_recherches");
  assert.equal(e.quotas.searches.limit, 10);
});
test("répéter la même recherche ne compte pas deux fois", () => {
  const { core } = setup();
  ok(core.call("search", { q: "Riz" }, guest()));
  assert.equal(ok(core.call("search", { q: " riz " }, guest())).quotas.searches.used, 1);
});
test("le compteur repart à minuit, heure de Kinshasa", () => {
  const { core, setTime } = setup();
  setTime("2026-12-01T22:30:00Z");
  for (let i = 0; i < 10; i++) ok(core.call("search", { q: "x" + i }, guest()));
  fail(core.call("search", { q: "encore" }, guest()), "quota_recherches");
  setTime("2026-12-01T23:05:00Z");
  assert.equal(ok(core.call("search", { q: "encore" }, guest())).quotas.searches.used, 1);
});
test("se déconnecter ou changer de compte sur le même appareil ne remet pas la limite Basique à zéro", () => {
  const { core } = setup();
  const u = signup(core);
  for (let i = 0; i < 10; i++) ok(core.call("search", { q: "x" + i }, u));
  fail(core.call("search", { q: "y" }, guest(u.deviceId)), "quota_recherches");
  const other = signup(core, { device: u.deviceId });
  fail(core.call("search", { q: "y" }, other), "quota_recherches");
  fail(core.call("search", { q: "y" }, { userId: u.userId, deviceId: "device-nouveau-00001" }), "quota_recherches");
});
test("Économique : 50 recherches ; Premium : illimité", () => {
  const { core } = setup();
  const e = signup(core), p = signup(core);
  upgrade(core, e, "economique"); upgrade(core, p, "premium");
  for (let i = 0; i < 50; i++) ok(core.call("search", { q: "x" + i }, e));
  fail(core.call("search", { q: "z" }, e), "quota_recherches");
  for (let i = 0; i < 120; i++) ok(core.call("search", { q: "x" + i }, p));
  assert.equal(ok(core.call("me", {}, p)).quotas.searches.limit, null);
});

/* Achats */
test("un client commande sans compte et reçoit un code et le contact du vendeur", () => {
  const { core } = setup();
  const { m, offer } = shopWithOffer(core);
  const d = ok(order(core, guest(), offer.id, 1));
  assert.equal(d.orders.length, 1);
  assert.equal(d.orders[0].code.length, 8);
  assert.equal(d.orders[0].shop.phone, ok(core.call("me", {}, m)).user.shop.phone);
  assert.equal(d.orders[0].totals.FC, 50000);
  assert.equal(d.quotas.articles.used, 1);
});
test("Basique : 2 articles par jour, la quantité compte", () => {
  const { core, advance } = setup();
  const { offer } = shopWithOffer(core);
  fail(order(core, guest(), offer.id, 3), "quota_articles");
  ok(order(core, guest(), offer.id, 2));
  const e = fail(order(core, guest(), offer.id, 1), "quota_articles");
  assert.deepEqual(e.quotas.articles, { used: 2, limit: 2 });
  advance(DAY);
  ok(order(core, guest(), offer.id, 2));
});
test("la limite suit aussi le numéro de téléphone et le compte", () => {
  const { core } = setup();
  const { offer } = shopWithOffer(core);
  ok(order(core, guest("device-premier-0001"), offer.id, 2, { phone: "0990000007" }));
  fail(order(core, guest("device-second-00001"), offer.id, 1, { phone: "+243990000007" }), "quota_articles");
  fail(order(core, guest("device-premier-0001"), offer.id, 1, { phone: "0990000008" }), "quota_articles");
  const u = signup(core);
  ok(order(core, u, offer.id, 2, { phone: "0990000009" }));
  fail(order(core, { userId: u.userId, deviceId: "device-autre-000001" }, offer.id, 1, { phone: "0990000010" }), "quota_articles");
});
test("Économique : 15 articles ; Premium : illimité", () => {
  const { core } = setup();
  const { offer } = shopWithOffer(core, { stock: 1000 });
  const e = signup(core), p = signup(core);
  upgrade(core, e, "economique"); upgrade(core, p, "premium");
  ok(order(core, e, offer.id, 15, { phone: "0990000021" }));
  fail(order(core, e, offer.id, 1, { phone: "0990000021" }), "quota_articles");
  ok(order(core, p, offer.id, 90, { phone: "0990000022" }));
});
test("les achats d'un abonné ne bloquent pas un client sans compte sur le même appareil", () => {
  const { core } = setup();
  const { offer } = shopWithOffer(core);
  const p = signup(core); upgrade(core, p, "premium");
  ok(order(core, p, offer.id, 10, { phone: "0990000031" }));
  ok(order(core, guest(p.deviceId), offer.id, 2, { phone: "0990000032" }));
});
test("stock : décompté, jamais négatif, rendu si le vendeur annule (la limite aussi)", () => {
  const { core } = setup();
  const { m, offer } = shopWithOffer(core, { stock: 2 });
  const id = ok(order(core, guest(), offer.id, 2)).orders[0].id;
  assert.equal(ok(core.call("shop.offers", {}, m)).offers[0].stock, 0);
  assert.equal(ok(core.call("offers", {}, guest())).offers.length, 0);
  fail(order(core, guest("device-autre-000002"), offer.id, 1, { phone: "0990000040" }), "indisponible");
  ok(core.call("order.status", { id, status: "annulee" }, m));
  assert.equal(ok(core.call("shop.offers", {}, m)).offers[0].stock, 2);
  assert.equal(ok(core.call("me", {}, guest())).quotas.articles.used, 0);
});
test("un panier chez deux vendeurs donne deux commandes ; un échec n'en crée aucune", () => {
  const { core, state } = setup();
  const a = shopWithOffer(core), b = shopWithOffer(core, { title: "Huile 5 L", price: 15, cur: "USD", unit: "bidon", stock: 1 });
  const body = qtyB => ({ items: [{ offerId: a.offer.id, qty: 1 }, { offerId: b.offer.id, qty: qtyB }], buyer: buyer(), mode: "livraison", pay: "especes" });
  const p = signup(core); upgrade(core, p, "premium");
  fail(core.call("order.create", body(2), p), "indisponible");
  assert.equal(Object.keys(state.orders).length, 0);
  assert.equal(state.offers[a.offer.id].stock, 100);
  const d = ok(core.call("order.create", body(1), p));
  assert.equal(d.orders.length, 2);
  assert.deepEqual(d.orders.map(o => o.totals.USD).sort(), [0, 15]);
});
test("commande invalide : panier vide, quantité fausse, même offre en double, propre offre", () => {
  const { core } = setup();
  const { m, offer } = shopWithOffer(core);
  const base = { buyer: buyer(), mode: "retrait", pay: "especes" };
  fail(core.call("order.create", { ...base, items: [] }, guest()), "invalide");
  fail(order(core, guest(), offer.id, 0), "invalide");
  fail(order(core, guest(), offer.id, 1.5), "invalide");
  fail(core.call("order.create", { ...base, items: [{ offerId: offer.id, qty: 2 }, { offerId: offer.id, qty: 2 }] }, guest()), "invalide");
  fail(order(core, m, offer.id, 1), "invalide");
  fail(order(core, guest(), offer.id, 1, { name: "" }), "invalide");
  fail(order(core, guest(), offer.id, 1, { phone: "abc" }), "invalide");
});
test("suivi : il faut le code et le bon numéro", () => {
  const { core } = setup();
  const { offer } = shopWithOffer(core);
  const code = ok(order(core, guest(), offer.id, 1, { phone: "0990000050" })).orders[0].code;
  assert.equal(ok(core.call("order.track", { code: code.toLowerCase(), phone: "+243990000050" }, guest("device-ailleurs-001"))).order.status, "nouvelle");
  fail(core.call("order.track", { code, phone: "0990000051" }, guest()), "introuvable");
});
test("mes commandes : le compte voit les siennes, l'invité celles de son appareil", () => {
  const { core } = setup();
  const { offer } = shopWithOffer(core);
  const u = signup(core);
  ok(order(core, u, offer.id, 1, { phone: "0990000061" }));
  ok(order(core, guest("device-invite-00001"), offer.id, 1, { phone: "0990000062" }));
  assert.equal(ok(core.call("order.mine", {}, u)).orders.length, 1);
  assert.equal(ok(core.call("order.mine", {}, guest("device-invite-00001"))).orders.length, 1);
  assert.equal(ok(core.call("order.mine", {}, guest(u.deviceId))).orders.length, 0);
});

/* Commerçants */
test("vendre exige un compte et une boutique", () => {
  const { core } = setup();
  fail(core.call("offer.save", offerData(), guest()), "connexion_requise");
  const u = signup(core);
  fail(core.call("offer.save", offerData(), u), "boutique_requise");
  ok(core.call("shop.save", { name: "Chez Nous", commune: "Matete", phone: "0970000000" }, u));
  ok(core.call("offer.save", offerData(), u));
});
test("la liste publique ne montre pas le téléphone du vendeur", () => {
  const { core } = setup();
  const { m } = shopWithOffer(core);
  const text = JSON.stringify(ok(core.call("offers", {}, guest())));
  assert.ok(!text.includes(ok(core.call("me", {}, m)).user.phone));
});
test("seul le vendeur modifie ou retire son offre et traite ses commandes", () => {
  const { core } = setup();
  const { m, offer } = shopWithOffer(core), other = signup(core, { shop: true });
  fail(core.call("offer.save", { ...offerData(), id: offer.id }, other), "introuvable");
  fail(core.call("offer.delete", { id: offer.id }, other), "introuvable");
  const id = ok(order(core, guest(), offer.id, 1)).orders[0].id;
  fail(core.call("order.status", { id, status: "confirmee" }, other), "introuvable");
  assert.equal(ok(core.call("shop.orders", {}, other)).orders.length, 0);
  fail(core.call("order.status", { id, status: "livree" }, m), "invalide");
  ok(core.call("order.status", { id, status: "confirmee" }, m));
  ok(core.call("order.status", { id, status: "livree" }, m));
  fail(core.call("order.status", { id, status: "annulee" }, m), "invalide");
  ok(core.call("offer.delete", { id: offer.id }, m));
  assert.equal(ok(core.call("offers", {}, guest())).offers.length, 0);
});
test("offres : 3 en Basique, 20 en Économique ; au-delà elles sont en pause après l'abonnement", () => {
  const { core, advance } = setup();
  const m = signup(core, { shop: true });
  for (let i = 0; i < 3; i++) ok(core.call("offer.save", offerData({ title: "Offre " + i }), m));
  fail(core.call("offer.save", offerData(), m), "quota_offres");
  upgrade(core, m, "economique");
  for (let i = 3; i < 5; i++) { advance(1000); ok(core.call("offer.save", offerData({ title: "Offre " + i }), m)); }
  assert.equal(ok(core.call("offers", {}, guest())).offers.length, 5);
  advance(31 * DAY);
  const visible = ok(core.call("offers", {}, guest())).offers.map(o => o.title).sort();
  assert.deepEqual(visible, ["Offre 0", "Offre 1", "Offre 2"]);
  assert.equal(ok(core.call("shop.offers", {}, m)).offers.filter(o => o.paused).length, 2);
});
test("les offres Premium passent en premier, avec un badge", () => {
  const { core, advance } = setup();
  const p = shopWithOffer(core, { title: "Premium" });
  advance(1000); shopWithOffer(core, { title: "Récente" });
  upgrade(core, p.m, "premium");
  const list = ok(core.call("offers", {}, guest())).offers;
  assert.deepEqual(list.map(o => [o.title, o.premium]), [["Premium", true], ["Récente", false]]);
});

/* Abonnements */
test("s'abonner exige un compte, une référence unique et une seule demande en attente", () => {
  const { core } = setup();
  const req = x => ({ plan: "economique", operator: "airtel", txRef: "ABC12345", ...x });
  fail(core.call("plan.request", req(), guest()), "connexion_requise");
  const a = signup(core), b = signup(core);
  ok(core.call("plan.request", req(), a));
  fail(core.call("plan.request", req({ txRef: "AUTRE999" }), a), "demande_en_cours");
  fail(core.call("plan.request", req({ txRef: "abc12345" }), b), "reference_utilisee");
  fail(core.call("plan.request", req({ plan: "basique", txRef: "ZZZZ1111" }), b), "invalide");
  assert.equal(ok(core.call("me", {}, a)).user.plan, "basique");
});
test("seul l'administrateur valide ; l'abonnement dure 30 jours et se prolonge", () => {
  const { core, advance } = setup();
  const u = signup(core);
  const id = ok(core.call("plan.request", { plan: "premium", operator: "orange", txRef: "REF00001" }, u)).request.id;
  fail(core.call("admin.decide", { id, approve: true }, u), "interdit");
  fail(core.call("admin.requests", {}, guest()), "connexion_requise");
  const a = admin(core);
  ok(core.call("admin.decide", { id, approve: true }, a));
  fail(core.call("admin.decide", { id, approve: true }, a), "introuvable");
  advance(10 * DAY); upgrade(core, u, "premium");
  advance(49 * DAY);
  assert.equal(ok(core.call("me", {}, u)).user.plan, "premium");
  advance(2 * DAY);
  assert.equal(ok(core.call("me", {}, u)).user.plan, "basique");
});
test("une demande refusée ne change rien et libère une nouvelle demande", () => {
  const { core } = setup();
  const u = signup(core);
  const id = ok(core.call("plan.request", { plan: "premium", operator: "mpesa", txRef: "REF00002" }, u)).request.id;
  ok(core.call("admin.decide", { id, approve: false }, admin(core)));
  assert.equal(ok(core.call("plan.mine", {}, u)).request.status, "refusee");
  ok(core.call("plan.request", { plan: "premium", operator: "mpesa", txRef: "REF00003" }, u));
});
test("fonctions payantes : alertes et export dès Économique, comparateur et statistiques en Premium", () => {
  const { core } = setup();
  const u = signup(core, { shop: true });
  const calls = () => [["alert.save", { productId: "riz25", target: 50000 }], ["export", { what: "achats" }], ["compare", { productId: "riz25" }], ["shop.stats", {}]]
    .map(([a, d]) => { const r = core.call(a, d, u); return r.ok ? "oui" : r.error.code; });
  assert.deepEqual(calls(), ["plan_requis", "plan_requis", "plan_requis", "plan_requis"]);
  upgrade(core, u, "economique");
  assert.deepEqual(calls(), ["oui", "oui", "plan_requis", "plan_requis"]);
  upgrade(core, u, "premium");
  assert.deepEqual(calls(), ["oui", "oui", "oui", "oui"]);
  fail(core.call("compare", { productId: "riz25" }, guest()), "connexion_requise");
});
test("alertes : enregistrer, remplacer, supprimer", () => {
  const { core } = setup();
  const u = signup(core); upgrade(core, u, "economique");
  ok(core.call("alert.save", { productId: "riz25", target: 50000 }, u));
  const d = ok(core.call("alert.save", { productId: "riz25", target: 40000 }, u));
  assert.deepEqual(d.alerts, [{ productId: "riz25", target: 40000 }]);
  assert.deepEqual(ok(core.call("alert.delete", { productId: "riz25" }, u)).alerts, []);
});
test("export et statistiques ne contiennent que les données du compte", () => {
  const { core } = setup();
  const a = shopWithOffer(core), b = shopWithOffer(core, { title: "Autre" });
  upgrade(core, a.m, "premium");
  const id = ok(order(core, guest(), a.offer.id, 2)).orders[0].id;
  ok(order(core, guest("device-autre-000003"), b.offer.id, 1, { phone: "0990000070" }));
  ok(core.call("order.status", { id, status: "confirmee" }, a.m));
  ok(core.call("order.status", { id, status: "livree" }, a.m));
  const s = ok(core.call("shop.stats", {}, a.m));
  assert.equal(s.orders, 1); assert.equal(s.delivered.FC, 100000); assert.deepEqual(s.top, [{ title: "Riz 25 kg", qty: 2 }]);
  assert.equal(ok(core.call("export", { what: "ventes" }, a.m)).rows.length, 2);
});

/* Prix signalés */
test("signaler un prix demande un compte ; on ne confirme pas le sien", () => {
  const { core } = setup();
  const r = { productId: "riz25", name: "Riz", price: 52000, cur: "FC", unit: "sac", place: "Gambela", date: "2026-12-01" };
  fail(core.call("report.add", r, guest()), "connexion_requise");
  const a = signup(core), b = signup(core);
  const id = ok(core.call("report.add", r, a)).reports[0].id;
  fail(core.call("report.add", { ...r, date: "2026-12-05" }, a), "invalide");
  fail(core.call("report.confirm", { id }, a), "invalide");
  assert.equal(ok(core.call("report.confirm", { id }, b)).reports[0].votes, 1);
  assert.equal(ok(core.call("report.confirm", { id }, b)).reports[0].votes, 0);
  fail(core.call("report.remove", { id }, b), "introuvable");
  assert.equal(ok(core.call("report.list", {}, guest())).reports.length, 1);
  assert.equal(ok(core.call("report.remove", { id }, admin(core))).reports.length, 0);
});
test("50 prix signalés au plus par compte", () => {
  const { core } = setup();
  const a = signup(core);
  const r = { productId: "", name: "Article", price: 1, cur: "USD", unit: "u", place: "p", date: "2026-11-30" };
  for (let i = 0; i < 50; i++) ok(core.call("report.add", r, a));
  fail(core.call("report.add", r, a), "limite");
});

/* Administration et sécurité */
test("l'administrateur masque une offre", () => {
  const { core } = setup();
  const { m, offer } = shopWithOffer(core);
  fail(core.call("admin.hide", { id: offer.id, hidden: true }, m), "interdit");
  ok(core.call("admin.hide", { id: offer.id, hidden: true }, admin(core)));
  assert.equal(ok(core.call("offers", {}, guest())).offers.length, 0);
  fail(order(core, guest(), offer.id, 1), "indisponible");
});
test("un numéro déjà inscrit ne devient pas administrateur sans son mot de passe remplacé", () => {
  const { core } = setup();
  const squatter = signup(core, { number: ADMIN });
  core.ensureAdmin(ADMIN, "motdepasse-admin");
  fail(core.call("login", { phone: ADMIN, password: "motdepasse1" }, guest()), "identifiants");
  assert.equal(ok(core.call("login", { phone: ADMIN, password: "motdepasse-admin" }, guest())).user.isAdmin, true);
});
test("identifiants piégés et actions inconnues ne provoquent pas d'erreur interne", () => {
  const { core } = setup();
  const u = signup(core, { shop: true });
  for (const id of ["__proto__", "constructor", "toString", 7, null, {}]) {
    fail(order(core, guest(), id, 1), "indisponible");
    fail(core.call("order.status", { id, status: "confirmee" }, u), "introuvable");
    fail(core.call("offer.delete", { id }, u), "introuvable");
  }
  fail(core.call("constructor", {}, u), "inconnu");
  fail(core.call("__proto__", {}, u), "inconnu");
  fail(core.call("search", null, u), "invalide");
  assert.equal(ok(core.call("me", {}, { userId: "__proto__", deviceId: u.deviceId })).user, null);
});
test("les fonctions de démonstration sont absentes du vrai site", () => {
  const { core } = setup();
  const u = signup(core);
  fail(core.call("demo.plan", { plan: "premium" }, u), "inconnu");
  fail(core.call("demo.admin", {}, u), "inconnu");
});
test("démonstration : pas de mot de passe, abonnement activable pour essayer", () => {
  const { core, state } = setup({ demo: true });
  const r = core.call("register", { name: "Essai", phone: "0810000001" }, guest());
  ok(r);
  const u = { userId: r.session.userId, deviceId: "device-guest-000001" };
  ok(core.call("login", { phone: "0810000001" }, guest()));
  assert.equal(ok(core.call("demo.plan", { plan: "premium" }, u)).user.plan, "premium");
  assert.equal(ok(core.call("demo.plan", { plan: "basique" }, u)).user.plan, "basique");
  assert.equal(ok(core.call("demo.admin", {}, u)).user.isAdmin, true);
  assert.equal(JSON.stringify(state).includes('"pass"'), false);
});

/* ---------- Catégories, vitrines, logos ---------- */
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const JPG = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=";
const WEBP = "data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==";
const shopOf = (core, ctx) => ok(core.call("me", {}, ctx)).user.shop;

test("une offre a une catégorie ; une catégorie inconnue est refusée", () => {
  const { core } = setup();
  const m = signup(core, { shop: true });
  const saved = ok(core.call("offer.save", offerData({ category: "electronique", title: "Télévision 43 pouces", price: 350, cur: "USD", unit: "pièce", productId: "" }), m)).offer;
  assert.equal(saved.category, "electronique");
  assert.equal(ok(core.call("offers", {}, guest())).offers[0].category, "electronique");
  fail(core.call("offer.save", offerData({ category: "armes" }), m), "invalide");
  assert.equal(ok(core.call("offer.save", offerData({ title: "Sans catégorie" }), m)).offer.category, "autres");
  const cats = ok(core.call("me", {}, guest())).categories;
  for (const k of ["alimentation", "menage", "electromenager", "electronique", "chaussures", "vetements", "beaute", "maison", "construction", "autres"]) assert.ok(cats[k], k);
});
test("personnalisation de la boutique : couleur, slogan, présentation, horaires", () => {
  const { core } = setup();
  const m = signup(core, { shop: true });
  assert.equal(shopOf(core, m).color, "bleu");
  ok(core.call("shop.save", { name: "Chez Marie", commune: "Limete", color: "vert", slogan: "Le bon prix, chaque jour", about: "Vêtements et chaussures.", hours: "Lun-Sam 8h-18h" }, m));
  const s = shopOf(core, m);
  assert.deepEqual([s.color, s.slogan, s.hours], ["vert", "Le bon prix, chaque jour", "Lun-Sam 8h-18h"]);
  fail(core.call("shop.save", { name: "Chez Marie", commune: "Limete", color: "#ff0000" }, m), "invalide");
  fail(core.call("shop.save", { name: "Chez Marie", commune: "Limete", slogan: "x".repeat(81) }, m), "invalide");
  ok(core.call("shop.save", { name: "Chez Marie 2", commune: "Limete" }, m));
  assert.equal(shopOf(core, m).color, "vert", "un champ absent ne remet rien à zéro");
});
test("logo : PNG, JPEG et WebP légers acceptés ; SVG, HTML, faux fichiers et gros fichiers refusés", () => {
  const { core } = setup();
  const m = signup(core, { shop: true }), save = logo => core.call("shop.save", { name: "Boutique", commune: "Lemba", logo }, m);
  for (const good of [PNG, JPG, WEBP]) { ok(save(good)); assert.equal(shopOf(core, m).hasLogo, true); }
  for (const bad of ["data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=", "data:text/html;base64,PHNjcmlwdD48L3NjcmlwdD4=", "https://exemple.com/logo.png", "data:image/png;base64,AAAAAAAAAAAAAAAAAAAAAA==", 42,
    "data:image/png;base64," + "A".repeat(30000), "data:image/png;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA=="]) fail(save(bad), "invalide");
  ok(save(null)); assert.equal(shopOf(core, m).hasLogo, false);
});
test("le logo n'est jamais copié dans les listes : on ne renvoie qu'une version", () => {
  const { core } = setup();
  const m = signup(core, { shop: true }); ok(core.call("offer.save", offerData(), m));
  ok(core.call("shop.save", { name: "Boutique", commune: "Lemba", logo: PNG }, m));
  const text = JSON.stringify([ok(core.call("offers", {}, guest())), ok(core.call("me", {}, m))]);
  assert.ok(!text.includes("iVBORw0KGgo"));
  const o = ok(core.call("offers", {}, guest())).offers[0];
  assert.ok(o.logoVer); assert.ok(o.shopId); assert.equal(o.color, "bleu");
  assert.equal(core.logo(o.shopId), PNG);
  assert.equal(core.logo("inconnu"), null); assert.equal(core.logo("__proto__"), null);
  const before = o.logoVer; advanceLogo(core, m);
  assert.notEqual(ok(core.call("offers", {}, guest())).offers[0].logoVer, before);
});
function advanceLogo(core, m) { ok(core.call("shop.save", { name: "Boutique", commune: "Lemba", logo: JPG }, m)); }
test("vitrine d'un vendeur : présentation et offres, sans son téléphone", () => {
  const { core } = setup();
  const { m, offer } = shopWithOffer(core);
  ok(core.call("shop.save", { name: "Dépôt Central", commune: "Ngaba", slogan: "Ouvert tard", about: "Tout pour la maison.", hours: "8h-20h" }, m));
  const id = ok(core.call("offers", {}, guest())).offers[0].shopId;
  const v = ok(core.call("shop.view", { id }, guest()));
  assert.deepEqual([v.shop.name, v.shop.slogan, v.shop.about, v.shop.hours], ["Dépôt Central", "Ouvert tard", "Tout pour la maison.", "8h-20h"]);
  assert.equal(v.offers.length, 1);
  assert.ok(!JSON.stringify(v).includes(ok(core.call("me", {}, m)).user.phone));
  fail(core.call("shop.view", { id: "inconnu" }, guest()), "introuvable");
  fail(core.call("shop.view", { id: "__proto__" }, guest()), "introuvable");
  const buyerOnly = signup(core);
  fail(core.call("shop.view", { id: buyerOnly.userId }, guest()), "introuvable");
});

/* ---------- Paiement Mobile Money des achats ---------- */
const MOMO = { mpesa: "081 234 56 78", airtel: "+243 99 000 11 22" };
const orderPay = (core, ctx, offerId, qty, pay = "mobile", x = {}) => core.call("order.create", { items: [{ offerId, qty }], buyer: buyer(x), mode: "retrait", pay }, ctx);
function momoShop(core, momo = MOMO, x) { const s = shopWithOffer(core, x); ok(core.call("shop.save", { name: "Boutique", commune: "Lemba", momo }, s.m)); return s; }

test("numéros Mobile Money du vendeur : normalisés, opérateurs connus, publics seulement sous forme d'opérateurs", () => {
  const { core } = setup();
  const { m } = momoShop(core);
  assert.deepEqual(shopOf(core, m).momo, { mpesa: "+243812345678", airtel: "+243990001122" });
  fail(core.call("shop.save", { name: "Boutique", commune: "Lemba", momo: { paypal: "0812345678" } }, m), "invalide");
  fail(core.call("shop.save", { name: "Boutique", commune: "Lemba", momo: { mpesa: "abc" } }, m), "invalide");
  const pub = JSON.stringify(ok(core.call("offers", {}, guest())));
  assert.ok(!pub.includes("812345678") && !pub.includes("990001122"));
  assert.deepEqual(ok(core.call("offers", {}, guest())).offers[0].momo.sort(), ["airtel", "mpesa"]);
  ok(core.call("shop.save", { name: "Boutique", commune: "Lemba", momo: {} }, m));
  assert.deepEqual(shopOf(core, m).momo, {});
});
test("payer par Mobile Money exige que le vendeur ait des numéros ; sinon rien n'est créé", () => {
  const { core, state } = setup();
  const a = shopWithOffer(core), b = momoShop(core);
  const body = { items: [{ offerId: a.offer.id, qty: 1 }, { offerId: b.offer.id, qty: 1 }], buyer: buyer(), mode: "retrait", pay: "mobile" };
  const p = signup(core); upgrade(core, p, "premium");
  fail(core.call("order.create", body, p), "paiement_indisponible");
  assert.equal(Object.keys(state.orders).length, 0);
  assert.equal(ok(core.call("order.create", { ...body, pay: "especes" }, p)).orders.length, 2);
});
test("commande Mobile Money : à payer, avec les numéros du vendeur, que le client voit en le suivant", () => {
  const { core } = setup();
  const { offer } = momoShop(core);
  const d = ok(orderPay(core, guest(), offer.id, 1, "mobile", { phone: "0990002222" }));
  const o = d.orders[0];
  assert.deepEqual([o.pay, o.payment.state], ["mobile", "a_payer"]);
  assert.deepEqual(o.shop.momo, { mpesa: "+243812345678", airtel: "+243990001122" });
  const cash = ok(orderPay(core, guest("device-cash-0000001"), offer.id, 1, "especes", { phone: "0990002223" })).orders[0];
  assert.equal(cash.payment, null); assert.equal(cash.shop.momo, undefined);
});
test("le client déclare son paiement avec le code, son numéro, l'opérateur et la référence", () => {
  const { core } = setup();
  const { m, offer } = momoShop(core);
  const o = ok(orderPay(core, guest(), offer.id, 1, "mobile", { phone: "0990003333" })).orders[0];
  const pay = (x = {}) => core.call("order.pay", { code: o.code, phone: "0990003333", operator: "mpesa", txRef: "MP2612AB1", ...x }, guest("device-autre-000009"));
  fail(pay({ phone: "0990004444" }), "introuvable");
  fail(pay({ code: "AAAAAAAA" }), "introuvable");
  fail(pay({ operator: "orange" }), "invalide");
  fail(pay({ txRef: "ab" }), "invalide");
  const d = ok(pay());
  assert.deepEqual([d.order.payment.state, d.order.payment.operator, d.order.payment.txRef], ["declare", "mpesa", "MP2612AB1"]);
  assert.equal(ok(core.call("shop.orders", {}, m)).orders[0].payment.txRef, "MP2612AB1");
  assert.equal(ok(pay({ txRef: "MP2612AB2" })).order.payment.txRef, "MP2612AB2", "il peut corriger tant que le vendeur n'a pas confirmé");
});
test("une référence ne sert qu'une fois, pour tout le site", () => {
  const { core } = setup();
  const { offer } = momoShop(core, MOMO, { stock: 50 });
  const one = ok(orderPay(core, guest(), offer.id, 1, "mobile", { phone: "0990005555" })).orders[0];
  const two = ok(orderPay(core, guest("device-deux-000000001"), offer.id, 1, "mobile", { phone: "0990006666" })).orders[0];
  ok(core.call("order.pay", { code: one.code, phone: "0990005555", operator: "mpesa", txRef: "REFUNIQUE1" }, guest()));
  fail(core.call("order.pay", { code: two.code, phone: "0990006666", operator: "mpesa", txRef: "refunique1" }, guest()), "reference_utilisee");
  const u = signup(core);
  fail(core.call("plan.request", { plan: "economique", operator: "mpesa", txRef: "REFUNIQUE1" }, u), "reference_utilisee");
  ok(core.call("plan.request", { plan: "economique", operator: "mpesa", txRef: "REFABONNE1" }, u));
  fail(core.call("order.pay", { code: two.code, phone: "0990006666", operator: "mpesa", txRef: "REFABONNE1" }, guest()), "reference_utilisee");
});
test("le vendeur confirme ou refuse le paiement ; une référence refusée ne peut plus servir", () => {
  const { core } = setup();
  const { m, offer } = momoShop(core);
  const other = signup(core, { shop: true });
  const o = ok(orderPay(core, guest(), offer.id, 1, "mobile", { phone: "0990007777" })).orders[0];
  fail(core.call("order.payment", { id: o.id, received: true }, m), "invalide");
  ok(core.call("order.pay", { code: o.code, phone: "0990007777", operator: "airtel", txRef: "FAUXPAIEMENT" }, guest()));
  fail(core.call("order.payment", { id: o.id, received: true }, other), "introuvable");
  fail(core.call("order.payment", { id: o.id, received: true }, guest()), "connexion_requise");
  assert.equal(ok(core.call("order.payment", { id: o.id, received: false }, m)).orders[0].payment.state, "a_payer");
  fail(core.call("order.pay", { code: o.code, phone: "0990007777", operator: "airtel", txRef: "fauxpaiement" }, guest()), "reference_utilisee");
  ok(core.call("order.pay", { code: o.code, phone: "0990007777", operator: "airtel", txRef: "BONPAIEMENT" }, guest()));
  assert.equal(ok(core.call("order.payment", { id: o.id, received: true }, m)).orders[0].payment.state, "recu");
  fail(core.call("order.pay", { code: o.code, phone: "0990007777", operator: "airtel", txRef: "AUTRECHOSE" }, guest()), "invalide");
  assert.equal(ok(core.call("order.track", { code: o.code, phone: "0990007777" }, guest())).order.payment.state, "recu");
});
test("pas de paiement pour une commande en espèces ou annulée", () => {
  const { core } = setup();
  const { m, offer } = momoShop(core, MOMO, { stock: 10 });
  const cash = ok(orderPay(core, guest(), offer.id, 1, "especes", { phone: "0990008888" })).orders[0];
  fail(core.call("order.pay", { code: cash.code, phone: "0990008888", operator: "mpesa", txRef: "ESPECES001" }, guest()), "invalide");
  fail(core.call("order.payment", { id: cash.id, received: true }, m), "invalide");
  const mob = ok(orderPay(core, guest("device-mob-0000000001"), offer.id, 1, "mobile", { phone: "0990009999" })).orders[0];
  ok(core.call("order.status", { id: mob.id, status: "annulee" }, m));
  fail(core.call("order.pay", { code: mob.code, phone: "0990009999", operator: "mpesa", txRef: "ANNULEE001" }, guest()), "invalide");
});
test("l'export des ventes indique le mode et l'état du paiement", () => {
  const { core } = setup();
  const { m, offer } = momoShop(core);
  upgrade(core, m, "economique");
  const o = ok(orderPay(core, guest(), offer.id, 1, "mobile", { phone: "0990001212" })).orders[0];
  ok(core.call("order.pay", { code: o.code, phone: "0990001212", operator: "mpesa", txRef: "EXPORT0001" }, guest()));
  const rows = ok(core.call("export", { what: "ventes" }, m)).rows;
  assert.equal(rows[0][8], "Paiement");
  assert.match(rows[1][8], /mobile/i); assert.match(rows[1][8], /d[ée]clar/i);
});

/* ---------- Photos des offres, boutiques de démonstration ---------- */
test("photo d'offre : PNG, JPEG et WebP légers acceptés ; SVG, faux fichiers et gros fichiers refusés ; retrait possible", () => {
  const { core } = setup();
  const m = signup(core, { shop: true }), first = ok(core.call("offer.save", offerData(), m)).offer, save = image => core.call("offer.save", offerData({ id: first.id, image }), m);
  for (const good of [PNG, JPG, WEBP]) ok(save(good));
  for (const bad of ["data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=", "data:text/html;base64,PHNjcmlwdD48L3NjcmlwdD4=", "https://exemple.com/a.png", "data:image/png;base64,AAAAAAAAAAAAAAAAAAAAAA==", 42,
    "data:image/png;base64," + "A".repeat(40000)]) fail(save(bad), "invalide");
  const saved = ok(save(PNG)).offer;
  assert.ok(saved.imgVer);
  const again = ok(core.call("offer.save", offerData({ id: saved.id, price: 51000 }), m)).offer;
  assert.equal(again.imgVer, saved.imgVer, "une modification sans photo la conserve");
  assert.equal(core.image(saved.id), PNG);
  const gone = ok(core.call("offer.save", offerData({ id: saved.id, image: null }), m)).offer;
  assert.equal(gone.imgVer, ""); assert.equal(core.image(saved.id), null);
});
test("la photo n'est jamais copiée dans les listes : on ne renvoie qu'une version, et rien si l'offre est masquée ou retirée", () => {
  const { core } = setup();
  const m = signup(core, { shop: true });
  const offer = ok(core.call("offer.save", offerData({ image: PNG }), m)).offer;
  const text = JSON.stringify([ok(core.call("offers", {}, guest())), ok(core.call("shop.offers", {}, m))]);
  assert.ok(!text.includes("iVBORw0KGgo"));
  const listed = ok(core.call("offers", {}, guest())).offers[0];
  assert.equal(listed.imgVer, offer.imgVer);
  const before = listed.imgVer;
  ok(core.call("offer.save", offerData({ id: offer.id, image: JPG }), m));
  assert.notEqual(ok(core.call("offers", {}, guest())).offers[0].imgVer, before);
  assert.equal(core.image("inconnu"), null); assert.equal(core.image("__proto__"), null);
  ok(core.call("offer.delete", { id: offer.id }, m));
  assert.equal(core.image(offer.id), null, "offre retirée : plus de photo");
});
test("une offre masquée par l'administrateur n'expose plus sa photo", () => {
  const { core } = setup();
  const m = signup(core, { shop: true }), offer = ok(core.call("offer.save", offerData({ image: PNG }), m)).offer;
  assert.equal(core.image(offer.id), PNG);
  ok(core.call("admin.hide", { id: offer.id, hidden: true }, admin(core)));
  assert.equal(core.image(offer.id), null);
  ok(core.call("admin.hide", { id: offer.id, hidden: false }, admin(core)));
  assert.equal(core.image(offer.id), PNG);
});
test("les listes disent si une boutique est une boutique de démonstration", () => {
  const { core, state } = setup();
  const m = signup(core, { shop: true }); ok(core.call("offer.save", offerData(), m));
  assert.equal(ok(core.call("offers", {}, guest())).offers[0].example, false);
  state.users[m.userId].shop.example = true;
  const o = ok(core.call("offers", {}, guest())).offers[0];
  assert.equal(o.example, true);
  assert.equal(ok(core.call("shop.view", { id: o.shopId }, guest())).shop.example, true);
});
