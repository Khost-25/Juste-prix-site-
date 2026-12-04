/* ---------- Boutique, comptes, abonnements ---------- */
let me = { user: null, quotas: { articles: { used: 0, limit: 2 }, searches: { used: 0, limit: 10 } }, plans: {}, operators: {}, payNumbers: {}, demo: false };
let offers = [], activeQuery = "", shopQuery = "", shopProduct = "", comparison = {}, chosenPlan = "", editing = "";
let cart = load("jp-cart", []);
cart = Array.isArray(cart) ? cart.filter(i => i && typeof i.id === "string" && Number.isInteger(i.qty) && i.qty > 0) : [];

const can = f => !!me.user && me.user.features.includes(f);
const lock = t => `<p class="lock">${t} <a href="#offres">Voir les abonnements</a></p>`;
const money = (v, cur) => cur === "USD" ? `${uf.format(v)} $` : `${fc(v)} FC`;
const inFC = o => o.cur === "USD" ? o.price * rate() : o.price;
const totalText = t => [t.FC ? money(t.FC, "FC") : "", t.USD ? money(t.USD, "USD") : ""].filter(Boolean).join(" + ") || "0 FC";
const dateTime = ms => new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Kinshasa" }).format(ms);
const empty = t => `<div class="empty"><p>${t}</p></div>`;
const say = (id, t) => { $(id).textContent = t; };
const STATUS = { nouvelle: ["Nouvelle", "est"], confirmee: ["Confirmée", "com"], livree: ["Livrée", "ok"], annulee: ["Annulée", "old"] };
const PAY = { especes: "Espèces", mobile: "Mobile Money" }, MODE = { retrait: "Retrait", livraison: "Livraison" };
const FEATURES = { alertes: "Alertes de prix", export: "Export CSV (liste, achats, ventes)", comparateur: "Comparateur des vendeurs", statistiques: "Statistiques de vente", priorite: "Vos offres en tête de la boutique, avec badge" };

const SHOP_CATS = { alimentation: "Alimentation", menage: "Produits ménagers", electromenager: "Électroménager", electronique: "Électronique", chaussures: "Chaussures", vetements: "Vêtements", beaute: "Beauté et soins", maison: "Maison et meubles", construction: "Construction", autres: "Autres" };
const CAT_OF = { base: "alimentation", huile: "alimentation", viande: "alimentation", lait: "alimentation", menage: "menage", btp: "construction" };
const SHOP_COLORS = { bleu: "#0b53c1", vert: "#0f7a4a", rouge: "#b42318", orange: "#b54708", violet: "#6d3fc0", rose: "#c2255c", noir: "#243044", turquoise: "#0e7490" };
const COLOR_NAMES = { bleu: "Bleu", vert: "Vert", rouge: "Rouge", orange: "Orange", violet: "Violet", rose: "Rose", noir: "Noir", turquoise: "Turquoise" };
const colorOf = id => SHOP_COLORS[id] || SHOP_COLORS.bleu;
const initials = name => (String(name).replace(/^Exemple\s*·\s*/i, "").match(/[\p{L}\p{N}]+/gu) || ["?"]).slice(0, 2).map(w => w[0]).join("").toUpperCase();
// Logo du vendeur, ou pastille de couleur avec ses initiales.
function avatar(name, color, id, ver, big) {
  const cls = "av" + (big ? " big" : ""), style = `--sc:${colorOf(color)}`, src = ver && id ? JPApi.logoUrl(id, ver) : "";
  return src ? `<img class="${cls}" style="${style}" src="${esc(src)}" alt="" loading="lazy" data-ini="${esc(initials(name))}">` : `<span class="${cls}" style="${style}" aria-hidden="true">${esc(initials(name))}</span>`;
}
// Photo de l'offre, ou dessin du produit si le vendeur n'en a pas mis.
function thumb(o, cls = "") {
  const src = o.imgVer ? JPApi.imgUrl(o.id, o.imgVer) : "";
  return src ? `<img class="thumb ${cls}" src="${esc(src)}" alt="" loading="lazy" data-art="${esc(JSON.stringify(ART.kind(o)))}">` : ART.art(o, cls);
}
document.addEventListener("error", e => {
  const t = e.target;
  if (t && t.tagName === "IMG" && t.classList.contains("thumb")) { try { t.outerHTML = ART.art(JSON.parse(t.dataset.art), t.className.replace("thumb", "").trim()); } catch { t.remove(); } return; }
  if (t && t.tagName === "IMG" && t.classList.contains("av")) { const sp = document.createElement("span"); sp.className = t.className; sp.setAttribute("style", t.getAttribute("style") || ""); sp.setAttribute("aria-hidden", "true"); sp.textContent = t.dataset.ini || "?"; t.replaceWith(sp); }
}, true);

async function api(action, data) {
  let r;
  try { r = await JPApi.call(action, data || {}); }
  catch { r = { ok: false, error: { code: "reseau", message: "Connexion impossible. Vérifiez le réseau puis réessayez." } }; }
  if (r.ok) {
    if (r.data.plans) me = r.data;
    else { if (r.data.user !== undefined) me.user = r.data.user; if (r.data.quotas) me.quotas = r.data.quotas; }
  } else if (r.error.code === "connexion_requise") me.user = null;
  return r;
}
// Appelle le serveur et affiche un refus ; renvoie les données ou null.
async function ask(action, data, msgId) {
  const r = await api(action, data);
  if (r.ok) return r.data;
  if (msgId) say(msgId, r.error.message); else toast(r.error.message);
  return null;
}
async function busy(el, job) { if (el.disabled) return; el.disabled = true; try { await job(); } finally { el.disabled = false; } }

/* Limites du jour */
function quotaLine(kind) {
  const q = me.quotas[kind], plan = me.user ? me.user.planName : "Basique, sans compte";
  if (q.limit === null) return `${esc(plan)} : ${kind === "searches" ? "recherches" : "achats"} illimités.`;
  const left = Math.max(0, q.limit - q.used), word = kind === "searches" ? "recherche" : "article";
  return `${esc(plan)} : ${left} ${word}${left > 1 ? "s" : ""} restant${left > 1 ? (kind === "searches" ? "es" : "s") : (kind === "searches" ? "e" : "")} aujourd'hui sur ${q.limit}. <a href="#offres">En avoir plus</a>`;
}
async function search(q, quotaId, apply) {
  q = q.trim();
  if (!q) { apply(""); return; }
  const r = await api("search", { q });
  if (r.ok) { apply(q); $(quotaId).innerHTML = quotaLine("searches"); }
  else $(quotaId).innerHTML = `<span class="lock" style="display:block">${esc(r.error.message)} Les catégories restent consultables. <a href="#offres">Voir les abonnements</a></span>`;
}

/* Bloc ajouté au détail d'un prix */
function marketBlock(p) {
  const n = offers.filter(o => o.productId === p.id).length, alert = alerts.find(a => a.productId === p.id), cmp = comparison[p.id];
  const ref = evaluate(p).v;
  let h = n ? `<div><button data-act="see-offers" data-id="${p.id}">Voir ${n} offre${n > 1 ? "s" : ""} en boutique</button></div>` : `<p class="note">Aucun vendeur ne propose cet article pour l'instant.</p>`;
  if (!can("comparateur")) h += lock("Comparer les vendeurs avec le prix repère : abonnement Premium.");
  else if (!cmp) h += `<div><button data-act="compare" data-id="${p.id}">Comparer les vendeurs</button></div>`;
  else h += cmp.length ? `<div class="scroll"><table><thead><tr><th>Vendeur</th><th>Prix</th><th>Unité</th><th>Écart avec le repère</th></tr></thead><tbody>${[...cmp].sort((a, b) => inFC(a) - inFC(b)).map(o => { const g = Math.round((inFC(o) / ref - 1) * 100); return `<tr><td>${esc(o.shopName)}<br><span class="note">${esc(o.commune)}</span></td><td class="num">${money(o.price, o.cur)}</td><td>${esc(o.unit)}</td><td class="num">${g > 0 ? "+" : ""}${g} %</td></tr>`; }).join("")}</tbody></table></div><p class="note">Comparez à unité égale : le prix repère vaut pour « ${esc(p.unit)} ».</p>` : `<p>Aucune offre à comparer.</p>`;
  if (!can("alertes")) h += lock("Alerte quand le prix passe sous votre seuil : dès l'abonnement Économique.");
  else h += `<div class="calc"><label for="al-${p.id}">M'alerter sous (FC)</label><input id="al-${p.id}" type="number" min="1" inputmode="decimal" value="${alert ? alert.target : Math.round(ref * .95)}"><button data-act="alert" data-id="${p.id}">${alert ? "Modifier l'alerte" : "Créer l'alerte"}</button></div>`;
  return h;
}
let alerts = [];

/* Boutique */
let shopCat = "all", shopView = null;
function offerCard(o) {
  const cat = SHOP_CATS[o.category] || "";
  return `<article class="item"><div class="shopline">${avatar(o.shopName, o.color, o.shopId, o.logoVer)}<div><button type="button" class="link" data-act="shop" data-id="${esc(o.shopId)}">${esc(o.shopName)}</button><div class="meta">${esc(o.commune)}</div></div></div>
    <div class="row" style="margin-top:10px">${thumb(o)}<div class="grow"><div class="name">${esc(o.title)}</div><div class="meta">${esc(o.unit)} · ${o.stock} disponible${o.stock > 1 ? "s" : ""}</div>
    <div class="price left">${money(o.price, o.cur)}<small>${o.cur === "USD" ? "≈ " + fc(inFC(o)) + " FC" : usd(o.price)}</small></div></div></div>
    ${o.description ? `<p class="meta">${esc(o.description)}</p>` : ""}
    <div class="tags">${cat ? `<span class="tag cat">${esc(cat)}</span>` : ""}${o.premium ? `<span class="tag est">Boutique Premium</span>` : ""}${o.momo.length ? `<span class="tag ok">Mobile Money</span>` : ""}${o.example ? `<span class="tag com" title="Boutique fictive, pour essayer le site">Démo</span>` : `<span class="tag com">Prix du vendeur</span>`}</div>
    <div class="actions">${o.mine ? `<a class="btn" href="#vendre">Votre offre : la gérer</a>` : `<input class="qty" id="n-${esc(o.id)}" type="number" min="1" max="${o.stock}" value="1" inputmode="numeric" aria-label="Quantité"><button class="main" data-act="addcart" data-id="${esc(o.id)}">Ajouter au panier</button>`}</div></article>`;
}
function storefront(s) {
  const ops = s.momo.map(k => me.operators[k] || k).join(", ");
  return `<div class="storefront" style="--sc:${colorOf(s.color)}"><div class="sf-banner">${avatar(s.name, s.color, s.id, s.logoVer, true)}<div><h2>${esc(s.name)}</h2>${s.slogan ? `<p>${esc(s.slogan)}</p>` : ""}</div></div>
    <div class="sf-body">${s.about ? `<p>${esc(s.about)}</p>` : ""}<p class="meta">${esc(s.commune)}${s.hours ? " · " + esc(s.hours) : ""}</p>
    <div class="tags">${s.example ? `<span class="tag com">Boutique de démonstration</span>` : ""}${s.premium ? `<span class="tag est">Boutique Premium</span>` : ""}${ops ? `<span class="tag ok">Mobile Money : ${esc(ops)}</span>` : ""}</div>
    <div><button type="button" data-act="shop-back">← Toute la boutique</button></div></div></div>`;
}
function renderShop() {
  $("shopChips").innerHTML = [["all", "Tout"], ...Object.entries(SHOP_CATS)].map(([k, v]) => `<button type="button" data-shopcat="${k}" aria-pressed="${k === shopCat}">${v}</button>`).join("");
  $("qBoutique").innerHTML = quotaLine("searches");
  $("storefront").hidden = !shopView; $("storefront").innerHTML = shopView ? storefront(shopView.shop) : "";
  $("boutiqueTitle").hidden = !!shopView;
  const words = norm(shopQuery).split(/\s+/).filter(Boolean), base = shopView ? shopView.offers : offers;
  const list = base.filter(o => (shopCat === "all" || o.category === shopCat) && (!shopProduct || o.productId === shopProduct) &&
    words.every(w => norm(`${o.title} ${o.shopName} ${o.commune} ${o.description} ${SHOP_CATS[o.category] || ""} ${BY[o.productId]?.alias || ""}`).includes(w)));
  const note = shopProduct && BY[shopProduct] ? `<p>Offres pour « ${esc(BY[shopProduct].name)} ». <button type="button" data-act="all-offers">Tout voir</button></p>` : shopQuery && !shopView ? `<p>Résultats pour « ${esc(shopQuery)} ». <button type="button" data-act="all-offers">Tout voir</button></p>` : "";
  $("offers").innerHTML = note + (list.length ? list.map(offerCard).join("") : empty(base.length ? "Aucune offre ne correspond à votre choix." : "Aucune offre pour l'instant."));
}

/* Panier et commandes */
const saveCart = () => { save("jp-cart", cart); const n = cart.reduce((a, i) => a + i.qty, 0); $("cartCount").textContent = n > 99 ? "99+" : String(n); $("cartCount").hidden = !n; };
function renderCart() {
  saveCart();
  const rows = cart.map(i => ({ i, o: offers.find(o => o.id === i.id) }));
  const good = rows.filter(r => r.o), wanted = cart.reduce((a, i) => a + i.qty, 0), totals = { FC: 0, USD: 0 };
  good.forEach(r => { totals[r.o.cur] += r.o.price * r.i.qty; });
  const q = me.quotas.articles, left = q.limit === null ? Infinity : Math.max(0, q.limit - q.used);
  const mobile = $("cPay").value === "mobile", noMomo = [...new Set(good.filter(r => !r.o.momo.length).map(r => r.o.shopName))];
  const gone = rows.length > good.length, short = good.some(r => r.i.qty > r.o.stock), over = wanted > left, blockedPay = mobile && noMomo.length > 0;
  $("qPanier").innerHTML = quotaLine("articles");
  $("payHint").textContent = mobile ? "Après la commande, vous verrez le numéro du vendeur et saisirez la référence de votre paiement." : "Vous payez le vendeur en espèces, à la livraison ou au retrait.";
  $("cart").innerHTML = rows.length ? rows.map(({ i, o }) => `<div class="item line"><div class="row">${o ? thumb(o, "sm") : ""}<div class="grow"><div class="name">${o ? esc(o.title) : "Offre plus disponible"}</div><div class="meta">${o ? `${esc(o.shopName)} · ${esc(o.unit)}${i.qty > o.stock ? ` · stock : ${o.stock}` : ""}` : "Retirez-la pour commander."}</div></div></div>
      <div class="price">${o ? money(o.price * i.qty, o.cur) : ""}</div>
      <div class="step"><button data-act="qty" data-id="${esc(i.id)}" data-d="-1" aria-label="Diminuer">−</button><span>${i.qty}</span><button data-act="qty" data-id="${esc(i.id)}" data-d="1" aria-label="Augmenter">+</button></div>
      <button data-act="drop" data-id="${esc(i.id)}">Retirer</button></div>`).join("") +
    `<div class="total"><p>Total (${wanted} article${wanted > 1 ? "s" : ""})</p><b>${totalText(totals)}</b><p>Frais de livraison non compris. Vous payez directement le vendeur.</p></div>` +
    (over ? `<p class="banner">Il vous reste ${left} article${left > 1 ? "s" : ""} aujourd'hui. Réduisez le panier ou <a href="#offres">changez d'abonnement</a>.</p>` : "") +
    (blockedPay ? `<p class="banner">${noMomo.map(esc).join(", ")} n'accepte${noMomo.length > 1 ? "nt" : ""} pas Mobile Money. Choisissez le paiement en espèces ou retirez ${noMomo.length > 1 ? "ces articles" : "cet article"}.</p>` : "")
    : empty(`Votre panier est vide. <a href="#boutique">Voir la boutique</a>`);
  $("checkout").hidden = !rows.length;
  $("cSend").disabled = gone || short || over || blockedPay;
}
// Bloc de paiement Mobile Money, vu par le client ou par le vendeur.
function payBlock(o, role) {
  const p = o.payment; if (!p) return "";
  const op = k => me.operators[k] || k, total = totalText(o.totals);
  if (role === "seller") {
    if (p.state === "recu") return `<div class="pay ok"><strong>Mobile Money : paiement reçu</strong><span>${esc(op(p.operator))}, référence ${esc(p.txRef)}.</span></div>`;
    if (p.state === "declare") return `<div class="pay"><strong>Paiement à vérifier</strong><span>Le client annonce avoir envoyé ${esc(total)} par ${esc(op(p.operator))}, référence <b>${esc(p.txRef)}</b>. Vérifiez-la dans votre application Mobile Money avant de confirmer.</span>
      <div class="actions" style="margin:0"><button class="main" data-act="payment" data-id="${esc(o.id)}" data-r="1">Paiement reçu</button><button data-act="payment" data-id="${esc(o.id)}" data-r="0">Non reçu</button></div></div>`;
    return `<div class="pay"><span>Mobile Money : en attente du paiement du client (${esc(total)}).</span></div>`;
  }
  if (o.status === "annulee") return p.state === "a_payer" ? "" : `<div class="pay"><span>Commande annulée. Si vous avez payé, demandez le remboursement au vendeur.</span></div>`;
  if (p.state === "recu") return `<div class="pay ok"><strong>Paiement reçu</strong><span>Le vendeur a confirmé votre paiement Mobile Money.</span></div>`;
  const nums = Object.entries(o.shop?.momo || {});
  return `<div class="pay"><strong>${p.state === "declare" ? "Référence envoyée, en attente de confirmation du vendeur" : `À payer : ${esc(total)}`}</strong>
    ${nums.length ? `<ul>${nums.map(([k, n]) => `<li>${esc(op(k))} : <b>${esc(n)}</b></li>`).join("")}</ul>` : ""}
    <span>${me.demo ? "Démonstration : n'envoyez aucun argent." : "Envoyez le montant exact à ce numéro, puis saisissez la référence reçue par SMS. Ne donnez jamais votre code PIN."}</span>
    <form class="inline" data-payform data-code="${esc(o.code)}" data-phone="${esc(o.buyer.phone)}" novalidate>
      <label>Opérateur<select name="operator">${nums.map(([k]) => `<option value="${k}"${p.operator === k ? " selected" : ""}>${esc(op(k))}</option>`).join("")}</select></label>
      <label>Référence du paiement<input name="txRef" maxlength="40" autocomplete="off" value="${esc(p.txRef)}"></label>
      <button class="main">${p.state === "declare" ? "Corriger la référence" : "J'ai payé"}</button><p class="msg" role="alert"></p></form></div>`;
}
function orderCard(o, extra = "", role = "buyer") {
  const [label, cls] = STATUS[o.status];
  return `<div class="item"><div class="head"><div><div class="name">${o.shop ? esc(o.shop.name) : esc(o.buyer.name)}</div><div class="meta">Code ${esc(o.code)} · ${dateTime(o.createdAt)} · ${MODE[o.mode]} · ${PAY[o.pay]}</div></div><div class="price wide">${totalText(o.totals)}</div></div>
  <ul class="meta">${o.lines.map(l => `<li>${l.qty} × ${esc(l.title)} (${esc(l.unit)}) à ${money(l.price, l.cur)}</li>`).join("")}</ul><div class="tags"><span class="tag ${cls}">${label}</span></div>${payBlock(o, role)}${extra}</div>`;
}
const buyerCard = o => orderCard(o, o.status === "nouvelle" || o.status === "confirmee" ? contact(o) : "");
function contact(o) {
  const msg = `Bonjour, commande JustePrix ${o.code} : ${o.lines.map(l => `${l.qty} × ${l.title}`).join(", ")}. Total ${totalText(o.totals)}. ${MODE[o.mode]}, paiement ${PAY[o.pay]}. ${o.buyer.name}, ${o.buyer.commune}${o.buyer.address ? ", " + o.buyer.address : ""}, ${o.buyer.phone}.${o.buyer.note ? " " + o.buyer.note : ""}`;
  const phone = o.shop?.phone;
  return phone ? `<div class="actions"><a class="btn main" href="https://wa.me/${esc(phone.replace(/\D/g, ""))}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Envoyer au vendeur sur WhatsApp</a><a class="btn" href="tel:${esc(phone)}">Appeler ${esc(phone)}</a></div>`
    : `<p class="lock">Boutique de démonstration, sans numéro. Message qui serait envoyé : « ${esc(msg)} »</p>`;
}
async function refreshOrders() {
  if (current() === "vendre" && me.user?.isMerchant) { const got = await ask("shop.orders"); if (got) renderShopOrders(got.orders); }
  else if (current() === "panier") await loadMyOrders();
}
async function loadMyOrders() {
  const d = await ask("order.mine");
  if (d) $("myOrders").innerHTML = d.orders.length ? d.orders.map(buyerCard).join("") : empty(me.user ? "Aucune commande sur ce compte." : "Aucune commande passée depuis cet appareil.");
}
function prefill() {
  const last = load("jp-buyer", {}) || {};
  [["cName", me.user?.name || last.name], ["cPhone", me.user?.phone || last.phone], ["cCommune", last.commune], ["cAddress", last.address]].forEach(([id, v]) => { if (!$(id).value && v) $(id).value = v; });
}

/* Compte */
function renderAccount() {
  const u = me.user;
  $("guestZone").hidden = !!u; $("userZone").hidden = !u;
  if (!u) return;
  const q = me.quotas;
  $("profile").innerHTML = `<div class="card"><h3>${esc(u.name)}</h3><p>${esc(u.phone)}<br>Abonnement <strong>${esc(u.planName)}</strong>${u.planUntil ? ` jusqu'au ${dateTime(u.planUntil)}` : ""}</p>
    <p class="note">${quotaLine("searches")}</p><p class="note">${quotaLine("articles")}</p>
    <div class="actions"><a class="btn main" href="#vendre">${u.isMerchant ? "Ma boutique" : "Devenir commerçant"}</a><a class="btn" href="#panier">Mes commandes</a><a class="btn" href="#offres">Abonnement</a>${u.isAdmin ? `<a class="btn" href="#admin">Administration</a>` : ""}</div>
    ${can("export") ? `<div><button data-act="export" data-what="achats">Télécharger mes achats (CSV)</button></div>` : lock("Télécharger vos achats : dès l'abonnement Économique.")}
    <div class="actions">${me.demo ? `${u.isAdmin ? "" : `<button data-act="demo-admin">Essayer l'administration</button>`}<button data-act="demo-reset">Effacer la démonstration</button>` : ""}<button data-act="logout">Se déconnecter</button></div></div>`;
  $("alerts").innerHTML = `<div class="card"><h3>Mes alertes de prix</h3>${!can("alertes") ? lock("Les alertes de prix commencent à l'abonnement Économique.") : alerts.length ? alerts.map(a => {
    const p = BY[a.productId]; if (!p) return "";
    const ref = evaluate(p), shop = offers.filter(o => o.productId === p.id).map(inFC).sort((x, y) => x - y)[0];
    const hit = Math.min(ref.v, shop ?? Infinity) <= a.target;
    return `<div class="line"><div><div class="name">${esc(p.name)}</div><div class="meta">Seuil ${fc(a.target)} FC · repère ${fc(ref.v)} FC${shop ? ` · meilleure offre ${fc(shop)} FC` : ""}</div><span class="tag ${hit ? "ok" : "com"}">${hit ? "Seuil atteint" : "En attente"}</span></div><button data-act="unalert" data-id="${p.id}">Retirer</button></div>`;
  }).join("") + `<p class="note">Les alertes se vérifient quand vous ouvrez le site. Aucun SMS n'est envoyé.</p>` : `<p>Ouvrez le détail d'un article dans « Prix » pour créer une alerte.</p>`}</div>`;
}
async function loadAlerts() {
  alerts = [];
  if (can("alertes")) { const d = await ask("alert.list"); if (d) alerts = d.alerts; }
}

/* Abonnements */
function renderPlans(request) {
  const cur = me.user?.plan || "basique";
  $("planStatus").textContent = request && request.status !== "approuvee" ? (request.status === "attente" ? `Demande ${request.planName} en attente de vérification (référence ${request.txRef}).` : `Votre demande ${request.planName} (référence ${request.txRef}) a été refusée. Vérifiez la référence.`) : "";
  $("plans").innerHTML = Object.entries(me.plans).map(([k, p]) => `<div class="card${k === cur ? " current" : ""}"><h3>${esc(p.name)}</h3><div class="big">${p.price ? `${fc(p.price)} FC` : "Gratuit"}</div><p class="note">${p.price ? `pour 30 jours · ≈ ${usd(p.price)}` : "sans engagement"}</p>
    <ul><li>${p.articles === null ? "Articles achetés illimités" : `${p.articles} articles achetés par jour`}</li><li>${p.searches === null ? "Recherches illimitées" : `${p.searches} recherches par jour`}</li><li>${p.offers === null ? "Offres illimitées" : `${p.offers} offres publiées`} (commerçants)</li>${p.features.map(f => `<li><strong>${FEATURES[f]}</strong></li>`).join("")}</ul>
    ${k === cur ? `<span class="tag ok">Votre abonnement</span>` : ""}${me.demo && me.user && k !== cur ? `<button class="main" data-act="demo-plan" data-id="${k}">Activer pour essayer</button>` : ""}${p.price ? (me.user ? `<button data-act="choose" data-id="${k}">${k === cur ? "Renouveler" : "Payer cet abonnement"}</button>` : `<a class="btn main" href="#compte">Créer un compte pour choisir</a>`) : ""}</div>`).join("");
  const plan = me.plans[chosenPlan];
  $("payForm").hidden = !plan || !me.user;
  if (!plan) return;
  $("payTitle").textContent = `Abonnement ${plan.name} : ${fc(plan.price)} FC`;
  const numbers = Object.entries(me.operators).filter(([k]) => me.payNumbers[k]);
  $("payHow").innerHTML = numbers.length ? `<p>Envoyez ${fc(plan.price)} FC par Mobile Money à l'un de ces numéros, puis recopiez la référence reçue :</p><ul>${numbers.map(([k, v]) => `<li>${esc(v)} : <strong>${esc(me.payNumbers[k])}</strong></li>`).join("")}</ul>` : `<p class="banner">${me.demo ? "Démonstration : aucun paiement réel. Inventez une référence pour essayer la validation." : "Le numéro de paiement n'est pas encore configuré. N'envoyez pas d'argent pour l'instant."}</p>`;
  $("payForm").querySelector("button").disabled = !me.demo && !numbers.length;
  const ops = numbers.length ? numbers : Object.entries(me.operators);
  $("payOp").innerHTML = ops.map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("");
}

/* Accueil */
const HOME_PRICES = [["rizlion", "Riz Lion, sac de 25 kg"], ["sucre5", "Sucre, sachet de 5 kg"], ["palme5", "Huile de palme, 5 L"], ["essence", "Essence, le litre"]];
function renderHome() {
  $("homeTiles").innerHTML = ["alimentation", "electronique", "electromenager", "chaussures", "vetements", "maison"].map(k => `<button type="button" class="tile" data-act="cat" data-c="${k}">${ART.art(ART.kind({ category: k }))}<span>${SHOP_CATS[k]}</span></button>`).join("");
  $("homePrices").innerHTML = HOME_PRICES.filter(([id]) => BY[id]).map(([id, label]) => { const e = evaluate(BY[id]); return `<a href="#prix"><div class="row" style="align-items:center">${ART.art(ART.kind({ productId: id }), "sm")}<div class="grow"><span>${esc(label)}</span><br><b>${fc(e.v)} FC</b><br><span>relevé le ${day(e.date)}</span></div></div></a>`; }).join("");
  const pick = offers.filter(o => !o.mine).slice(0, 8);
  $("homeOffers").innerHTML = pick.length ? pick.map(o => `<button type="button" class="mini" data-act="find-offers" data-q="${esc(o.title)}">${thumb(o)}<span class="nm">${esc(o.title)}</span><b>${money(o.price, o.cur)}</b><span>${esc(o.shopName)}</span></button>`).join("") : empty("Les offres des commerçants apparaîtront ici.");
  const uac = STORES.find(s => s.id === "uac");
  $("homeStores").innerHTML = `<h3>Une télévision, un frigo, des meubles ?</h3><p>Retrouvez de vrais magasins de Kinshasa avec leurs numéros publics, par exemple <strong>${esc(uac.name)}</strong> (${uac.branches.length} magasins).</p>
    <div class="actions" style="margin:0"><a class="btn main" href="#magasins">Voir les magasins</a><a class="btn" href="tel:${esc(uac.branches[0].phone)}">Appeler ${esc(uac.branches[0].name)}</a></div>`;
}
/* Annuaire des magasins réels */
let storeCat = "all";
function storeCard(s) {
  const clean = n => String(n).replace(/\D/g, "");
  return `<article class="item"><div class="name">${esc(s.full)}</div><div class="meta">${esc(s.about)}</div>
    <div class="tags">${s.cats.map(c => `<span class="tag cat">${esc(STORE_CATS[c])}</span>`).join("")}${s.source.official ? `<span class="tag ok">Source officielle</span>` : `<span class="tag est">Source : presse</span>`}</div>
    <div class="phones">${s.branches.map(b => `<div class="phone"><div class="who"><div class="bn">${esc(b.name)}</div><div class="ad">${esc(b.commune)} · ${esc(b.addr)}</div></div>
      <div class="btns">${b.phone ? `<a class="btn main" href="tel:${esc(b.phone)}">Appeler ${esc(phoneShow(b.phone))}</a>` : `<span class="note">Numéro public fiable : non trouvé</span>`}</div></div>`).join("")}</div>
    ${s.site ? `<div class="actions"><a class="btn" href="${esc(s.site)}" target="_blank" rel="noopener noreferrer">Site officiel</a>${s.whatsapp ? `<a class="btn" href="https://wa.me/${clean(s.whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp (siège)</a>` : ""}</div>` : ""}
    ${s.phones ? `<p class="meta">Numéros généraux : ${s.phones.map(p => `<a href="tel:${esc(p)}">${esc(phoneShow(p))}</a>`).join(", ")}${s.email ? ` · <a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ""}</p>` : ""}
    <p class="meta">Source : <a href="${esc(s.source.url)}" target="_blank" rel="noopener noreferrer">${esc(s.source.label)}</a>, relevé le ${day(STORES_DATE)}.</p></article>`;
}
function renderStores() {
  $("storesNote").textContent = `Coordonnées publiques relevées en ligne le ${day(STORES_DATE)}. Ces magasins ne vendent pas par JustePrix et leurs prix ne sont pas connus : appelez pour demander le prix et le stock. Les numéros n'ont pas été vérifiés par un appel.`;
  $("storeChips").innerHTML = [["all", "Tous"], ...Object.entries(STORE_CATS)].map(([k, v]) => `<button type="button" data-storecat="${k}" aria-pressed="${k === storeCat}">${v}</button>`).join("");
  const list = STORES.filter(s => storeCat === "all" || s.cats.includes(storeCat));
  $("stores").innerHTML = list.length ? list.map(storeCard).join("")
    : empty(storeCat === "chaussures" ? "Je n'ai trouvé aucun magasin de chaussures avec un numéro public fiable. Beaucoup se vendent sur les marchés ou sur les réseaux sociaux. Regardez plutôt la <a href=\"#boutique\">boutique JustePrix</a>." : "Aucun magasin pour ce choix.");
}

/* Espace commerçant */
let pendingLogo, shopDirty = false;
function previewLogo() {
  const sh = me.user?.shop, color = document.querySelector('input[name="sColor"]:checked')?.value || sh?.color || "bleu", name = $("sName").value || sh?.name || "?";
  $("logoPrev").innerHTML = pendingLogo ? `<img class="av big" style="--sc:${colorOf(color)}" src="${esc(pendingLogo)}" alt="Logo choisi">` : avatar(name, color, pendingLogo === undefined && sh?.hasLogo ? sh.id : "", sh?.logoVer, true);
}
function fillShopForm() {
  const u = me.user, sh = u.shop, cur = sh?.color || "bleu";
  $("sName").value = sh?.name || ""; $("sCommune").value = sh?.commune || ""; $("sPhone").value = sh ? sh.phone : u.phone;
  $("sSlogan").value = sh?.slogan || ""; $("sAbout").value = sh?.about || ""; $("sHours").value = sh?.hours || "";
  $("sColors").innerHTML = Object.keys(SHOP_COLORS).map(k => `<label style="--sc:${SHOP_COLORS[k]}"><input type="radio" name="sColor" value="${k}" aria-label="${COLOR_NAMES[k]}"${k === cur ? " checked" : ""}><span></span></label>`).join("");
  $("sMomo").innerHTML = Object.entries(me.operators).map(([k, v]) => `<label>${esc(v)}<input data-momo="${k}" type="tel" maxlength="20" placeholder="081 234 56 78" value="${esc(sh?.momo?.[k] || "")}"></label>`).join("");
  pendingLogo = undefined; $("sLogo").value = ""; shopDirty = false; previewLogo();
}
// Réduit l'image choisie en petit carré léger (24 Ko au plus) avant de l'envoyer.
async function fileToImg(file, sizes, max, advice) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error("Choisissez une image PNG, JPEG ou WebP.");
  if (file.size > 10e6) throw new Error("Image trop lourde (10 Mo au plus).");
  let bmp; try { bmp = await createImageBitmap(file); } catch { throw new Error("Cette image ne peut pas être lue."); }
  for (const size of sizes) {
    const c = document.createElement("canvas"); c.width = c.height = size;
    const x = c.getContext("2d"), side = Math.min(bmp.width, bmp.height);
    x.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, size, size);
    for (const [type, q] of [["image/webp", .85], ["image/webp", .6], ["image/png"], ["image/jpeg", .7], ["image/jpeg", .5]]) { const u = c.toDataURL(type, q); if (u.startsWith("data:" + type + ";") && u.length <= max) return u; }
  }
  throw new Error("Image trop détaillée : choisissez " + advice + ".");
}
const fileToLogo = f => fileToImg(f, [160, 128, 96, 64], 23000, "un logo plus simple");
const fileToPhoto = f => fileToImg(f, [320, 256, 200, 160, 120], 35000, "une photo plus simple ou plus petite");
let pendingPhoto; // undefined : inchangée, null : à retirer, sinon la nouvelle image
function previewPhoto() {
  const cur = editing ? mineList.find(x => x.id === editing) : null, o = { id: cur?.id, imgVer: cur?.imgVer || "", productId: $("oProd").value, category: $("oCat").value, title: $("oTitle").value };
  const kept = pendingPhoto === undefined && !!o.imgVer;
  $("oPhotoPrev").innerHTML = typeof pendingPhoto === "string" ? `<img class="thumb" src="${esc(pendingPhoto)}" alt="Photo choisie">` : kept ? thumb(o) : ART.art(ART.kind(o));
  $("oPhotoRemove").hidden = !(typeof pendingPhoto === "string" || kept);
}
async function renderSell() {
  const u = me.user;
  $("sellZone").hidden = !u;
  $("sellGate").innerHTML = u ? "" : `<div class="empty"><h3>Un compte est obligatoire pour vendre</h3><p>Il protège vos offres et vos commandes.</p><div><a class="btn main" href="#compte" data-act="want-sell">Créer un compte commerçant</a></div></div>`;
  if (!u) return;
  $("sellMain").hidden = !u.isMerchant;
  if (!u.isMerchant) $("shopBox").open = true;
  $("shopSummary").textContent = u.isMerchant ? `Ma boutique : ${u.shop.name} (modifier)` : "Créez votre boutique pour commencer";
  if (!shopDirty) fillShopForm();
  if (!u.isMerchant) return;
  const [mine, got, st] = await Promise.all([ask("shop.offers"), ask("shop.orders"), can("statistiques") ? ask("shop.stats") : null]);
  if (mine) renderMyOffers(mine);
  if (got) renderShopOrders(got.orders);
  $("stats").innerHTML = (st ? `<div class="card"><p><strong>${st.orders}</strong> commande(s), dont ${st.waiting} à traiter.<br>Ventes livrées : <strong>${totalText(st.delivered)}</strong></p>${st.top.length ? `<p>Les plus commandés :</p><ul>${st.top.map(t => `<li>${esc(t.title)} : ${t.qty}</li>`).join("")}</ul>` : ""}</div>` : lock("Statistiques de vente : abonnement Premium.")) +
    (can("export") ? `<div style="margin-top:10px"><button data-act="export" data-what="ventes">Télécharger mes ventes (CSV)</button></div>` : `<div style="margin-top:10px">${lock("Export des ventes : dès l'abonnement Économique.")}</div>`);
}
let mineList = [];
function renderMyOffers(d) {
  mineList = d.offers;
  $("myOffersTitle").textContent = `Mes offres (${d.offers.length}${d.limit === null ? "" : " sur " + d.limit})`;
  $("myOffers").innerHTML = d.offers.length ? d.offers.map(o => `<div class="item"><div class="row">${thumb(o, "sm")}<div class="grow"><div class="head"><div><div class="name">${esc(o.title)}</div><div class="meta">${esc(o.unit)} · stock ${o.stock}</div></div><div class="price">${money(o.price, o.cur)}</div></div></div></div>
    <div class="tags"><span class="tag cat">${esc(SHOP_CATS[o.category] || "Autres")}</span>${o.hidden ? `<span class="tag old">Masquée par l'administrateur</span>` : o.paused ? `<span class="tag old">En pause : limite de l'abonnement</span>` : o.stock ? `<span class="tag ok">En ligne</span>` : `<span class="tag est">Épuisée</span>`}</div>
    <div class="actions"><button data-act="edit" data-id="${esc(o.id)}">Modifier</button><button data-act="delete" data-id="${esc(o.id)}">Retirer</button></div></div>`).join("") : empty("Publiez votre première offre avec le formulaire ci-dessus.");
}
function renderShopOrders(list) {
  const btn = (o, st, t, main) => `<button${main ? ` class="main"` : ""} data-act="status" data-id="${esc(o.id)}" data-s="${st}">${t}</button>`;
  $("shopOrders").innerHTML = list.length ? list.map(o => orderCard(o, `<p class="meta">${esc(o.buyer.name)} · <a href="tel:${esc(o.buyer.phone)}">${esc(o.buyer.phone)}</a> · ${esc(o.buyer.commune)}${o.buyer.address ? " · " + esc(o.buyer.address) : ""}${o.buyer.note ? `<br>« ${esc(o.buyer.note)} »` : ""}</p>
    ${o.status === "nouvelle" || o.status === "confirmee" ? `<div class="actions">${o.status === "nouvelle" ? btn(o, "confirmee", "Confirmer", true) : btn(o, "livree", "Marquer livrée", true)}${btn(o, "annulee", "Annuler la commande")}</div>` : ""}`, "seller")).join("") : empty("Aucune commande reçue.");
}
function editOffer(o) {
  editing = o ? o.id : "";
  $("oTitleBar").textContent = o ? "Modifier l'offre" : "Nouvelle offre";
  $("oCancel").hidden = !o;
  $("offerForm").querySelector(".main").textContent = o ? "Enregistrer" : "Publier l'offre";
  const v = o || { productId: "", category: "alimentation", title: "", price: "", cur: "FC", unit: "", stock: "", description: "" };
  [["oProd", "productId"], ["oCat", "category"], ["oTitle", "title"], ["oPrice", "price"], ["oCur", "cur"], ["oUnit", "unit"], ["oStock", "stock"], ["oDesc", "description"]].forEach(([id, k]) => { $(id).value = v[k]; });
  pendingPhoto = undefined; $("oPhoto").value = ""; previewPhoto();
}

/* Administration */
async function renderAdmin() {
  if (!me.user?.isAdmin) { $("adminZone").innerHTML = empty("Réservé à l'administrateur du site."); return; }
  const [a, b] = await Promise.all([ask("admin.requests"), ask("admin.offers")]);
  if (!a || !b) return;
  $("adminZone").innerHTML = `<section><h3>Demandes d'abonnement</h3><p class="note">Vérifiez la référence et le montant sur votre compte Mobile Money avant de valider.</p>${a.requests.length ? a.requests.map(r => `<div class="item"><div class="name">${esc(r.user?.name || "?")} · ${esc(r.planName)} · ${fc(r.price)} FC</div><div class="meta">${esc(r.user?.phone || "")} · ${esc(r.operator)} · référence <strong>${esc(r.txRef)}</strong> · ${dateTime(r.createdAt)}</div>
    ${r.status === "attente" ? `<div class="actions"><button class="main" data-act="decide" data-id="${esc(r.id)}" data-ok="1">Valider</button><button data-act="decide" data-id="${esc(r.id)}">Refuser</button></div>` : `<div class="tags"><span class="tag ${r.status === "approuvee" ? "ok" : "old"}">${r.status === "approuvee" ? "Validée" : "Refusée"}</span></div>`}</div>`).join("") : empty("Aucune demande.")}
    <h3>Offres publiées</h3>${b.offers.length ? b.offers.map(o => `<div class="item line"><div><div class="name">${esc(o.title)}</div><div class="meta">${esc(o.shopName)} · ${money(o.price, o.cur)}</div></div><button data-act="hide" data-id="${esc(o.id)}" data-h="${o.hidden ? "" : "1"}">${o.hidden ? "Remettre" : "Masquer"}</button></div>`).join("") : empty("Aucune offre.")}</section>`;
}

/* Prix signalés */
function reportCard(r) {
  const p = BY[r.productId];
  let gap = "";
  if (p) { const v = r.cur === "USD" ? r.price * rate() : r.price, ref = evaluate(p).v; if (Math.abs(v - ref) / ref > .5) gap = `<span class="tag old">Écart de plus de 50 % avec le relevé web</span>`; }
  return `<div class="item"><div class="head"><div><div class="name">${esc(p ? p.name : r.name)}</div><div class="meta">${esc(r.unit)} · ${esc(r.place)} · vu le ${day(r.date)}${age(r.date) > 30 ? " (ancien)" : ""}</div></div><div class="price">${money(r.price, r.cur)}</div></div>
  <div class="tags"><span class="tag com">Signalé, non vérifié</span>${r.mine ? `<span class="tag com">Par vous</span>` : ""}${r.votes ? `<span class="tag ok">${r.votes} confirmation${r.votes > 1 ? "s" : ""}</span>` : ""}${gap}</div>
  <div class="actions">${me.user && !r.mine ? `<button data-act="vote" data-id="${esc(r.id)}" aria-pressed="${r.voted}">${r.voted ? "Annuler ma confirmation" : "Je confirme ce prix"}</button>` : ""}${r.removable ? `<button data-act="unreport" data-id="${esc(r.id)}">Retirer</button>` : ""}</div></div>`;
}
function renderReports() {
  $("storeNote").innerHTML = me.user ? "Les prix signalés sont visibles par tous les visiteurs. N'y mettez aucune information personnelle." : `Pour ajouter ou confirmer un prix, <a href="#compte">connectez-vous</a>.`;
  $("fSend").disabled = !me.user;
  $("reports").innerHTML = reports.length ? reports.map(reportCard).join("") : empty("Aucun prix signalé pour l'instant.");
}

/* ---------- Navigation ---------- */
let toastTimer;
function toast(t) { $("toast").textContent = t; $("toast").hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $("toast").hidden = true; }, 3000); }
const VIEWS = ["accueil", "magasins", "prix", "boutique", "panier", "compte", "courses", "offres", "signaler", "methode", "vendre", "admin"];
const DOCK = { accueil: "accueil", prix: "prix", boutique: "boutique", panier: "panier", compte: "compte", vendre: "compte", admin: "compte" };
const current = () => VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "accueil";
let lastView = "";
function show(v) {
  VIEWS.forEach(n => { $("v-" + n).hidden = n !== v; });
  document.querySelectorAll(".dock a").forEach(a => a.getAttribute("href") === "#" + DOCK[v] ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  if (DOCK[v]) $("moreBtn").removeAttribute("aria-current"); else $("moreBtn").setAttribute("aria-current", "page");
  if (lastView && lastView !== v) window.scrollTo({ top: 0, behavior: "instant" });
  lastView = v;
}
function openSheet() { $("sheet").hidden = false; $("moreBtn").setAttribute("aria-expanded", "true"); $("sheetPanel").querySelector("a").focus(); }
function closeSheet(back) { if ($("sheet").hidden) return; $("sheet").hidden = true; $("moreBtn").setAttribute("aria-expanded", "false"); if (back) $("moreBtn").focus(); }

let loadedAt = 0, routeSeq = 0;
async function loadShared() {
  const [, o, r] = await Promise.all([api("me"), api("offers"), api("report.list")]);
  if (o.ok) offers = o.data.offers;
  if (r.ok) reports = r.data.reports;
  await loadAlerts();
  loadedAt = Date.now();
}
async function paintPlans() { renderPlans(); const d = me.user ? await ask("plan.mine") : null; if (current() === "offres") renderPlans(d?.request); }
function paint(v) {
  $("demoNote").hidden = !me.demo; document.querySelectorAll(".pw").forEach(x => { x.hidden = me.demo; });
  renderPrices(); renderBasket(); saveCart(); $("qPrix").innerHTML = quotaLine("searches");
  if (v === "accueil") renderHome();
  else if (v === "magasins") renderStores();
  else if (v === "boutique") {
    renderShop();
    if (shopView) api("shop.view", { id: shopView.shop.id }).then(r => { if (current() !== "boutique") return; if (r.ok) shopView = r.data; else shopView = null; renderShop(); });
  }
  else if (v === "panier") { prefill(); renderCart(); loadMyOrders(); }
  else if (v === "compte") renderAccount();
  else if (v === "offres") paintPlans();
  else if (v === "vendre") renderSell();
  else if (v === "admin") renderAdmin();
  else if (v === "signaler") renderReports();
}
// Une rubrique déjà vue s'affiche tout de suite depuis la mémoire ; les données ne sont rechargées que si elles ont plus de 8 secondes, ou après une action.
async function route(force = false) {
  const v = current(), mine = ++routeSeq;
  show(v);
  if (!loadedAt) { renderPrices(); renderBasket(); saveCart(); if (v === "accueil") renderHome(); }
  if (force || !loadedAt || Date.now() - loadedAt > 8000) { await loadShared(); if (mine !== routeSeq) return; }
  paint(v);
}
function go(v) { if (location.hash === "#" + v) route(true); else location.hash = v; }
function fillForm(pid) {
  const p = BY[pid];
  $("fNameWrap").hidden = !!p; $("fUnit").value = p ? p.unit : ""; $("fUnit").readOnly = !!p;
}
function csvText(rows) {
  const cell = v => { let s = String(v); if (typeof v === "string" && /^[=+\-@\t]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  return "﻿" + rows.map(r => r.map(cell).join(";")).join("\r\n");
}
async function download(filename, rows) {
  const data = csvText(rows);
  const host = window.claude?.use ? await window.claude.use("downloads") : null;
  if (host) { try { await host.save({ filename, data }); } catch { toast("Téléchargement annulé ou refusé."); } return; }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type: "text/csv;charset=utf-8" })); a.download = filename;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ---------- Démarrage ---------- */
$("chips").innerHTML = [["all", "Tout"], ...Object.entries(CATS)].map(([k, v]) => `<button data-cat="${k}" aria-pressed="${k === cat}">${v}</button>`).join("");
const productOptions = first => `<option value="">${first}</option>` + Object.entries(CATS).map(([k, v]) => `<optgroup label="${v}">${P.filter(p => p.cat === k && !p.from).map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join("")}</optgroup>`).join("");
$("fProd").innerHTML = productOptions("Autre article");
$("oProd").innerHTML = productOptions("Aucun");
$("oCat").innerHTML = Object.entries(SHOP_CATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
["oTitle", "oCat"].forEach(id => { $(id).addEventListener("input", previewPhoto); $(id).addEventListener("change", previewPhoto); });
$("oPhoto").addEventListener("change", async e => {
  const f = e.target.files[0]; if (!f) return;
  say("oMsg", "");
  try { pendingPhoto = await fileToPhoto(f); previewPhoto(); } catch (err) { say("oMsg", err.message); e.target.value = ""; }
});
previewPhoto();
$("communes").innerHTML = ["Bandalungwa", "Barumbu", "Bumbu", "Gombe", "Kalamu", "Kasa-Vubu", "Kimbanseke", "Kinshasa", "Kintambo", "Kisenso", "Lemba", "Limete", "Lingwala", "Makala", "Maluku", "Masina", "Matete", "Mont-Ngafula", "Ndjili", "Ngaba", "Ngaliema", "Ngiri-Ngiri", "Nsele", "Selembao"].map(c => `<option value="${c}">`).join("");
$("sources").innerHTML = Object.keys(S).map(k => `<li>${src(k)}, ${day(S[k][1])}</li>`).join("");
$("fDate").value = isoToday; $("fDate").max = isoToday; fillForm("");
$("rateSel").value = rateKey; $("rateOwn").hidden = rateKey !== "own"; if (rateOwn) $("rateOwn").value = rateOwn;

$("rateSel").addEventListener("change", e => { rateKey = e.target.value; save("jp-rate", rateKey); $("rateOwn").hidden = rateKey !== "own"; route(true); });
$("rateOwn").addEventListener("change", e => { rateOwn = Number(e.target.value); save("jp-rate-own", rateOwn); route(true); });
$("q").addEventListener("input", e => { if (!e.target.value && activeQuery) { activeQuery = ""; renderPrices(); } });
$("bq").addEventListener("input", e => { if (!e.target.value && shopQuery) { shopQuery = ""; renderShop(); } });
$("fProd").addEventListener("change", e => fillForm(e.target.value));
$("oProd").addEventListener("change", e => { const p = BY[e.target.value]; if (p) { if (!$("oTitle").value) $("oTitle").value = p.name.slice(0, 80); if (!$("oUnit").value) $("oUnit").value = p.unit.slice(0, 40); $("oCat").value = CAT_OF[p.cat] || "autres"; } previewPhoto(); });
$("rMerchant").addEventListener("change", e => { $("rShopWrap").hidden = !e.target.checked; });
$("oCancel").addEventListener("click", () => { editOffer(null); say("oMsg", ""); });
window.addEventListener("hashchange", () => { closeSheet(false); route(); });
$("cPay").addEventListener("change", () => renderCart());
$("shopForm").addEventListener("input", () => { shopDirty = true; });
$("shopForm").addEventListener("change", e => {
  shopDirty = true;
  if (e.target.name === "sColor" || e.target.id === "sName") previewLogo();
});
$("sName").addEventListener("input", previewLogo);
$("sLogo").addEventListener("change", async e => {
  const f = e.target.files[0]; if (!f) return;
  say("sMsg", "");
  try { pendingLogo = await fileToLogo(f); shopDirty = true; previewLogo(); }
  catch (err) { say("sMsg", err.message); e.target.value = ""; }
});
// Barre du bas et menu « Plus »
$("moreBtn").addEventListener("click", () => ($("sheet").hidden ? openSheet() : closeSheet(true)));
$("sheetClose").addEventListener("click", () => closeSheet(true));
$("sheet").addEventListener("click", e => { if (e.target === $("sheet") || e.target.closest("a")) closeSheet(false); });
document.addEventListener("keydown", e => {
  if ($("sheet").hidden) return;
  if (e.key === "Escape") { closeSheet(true); return; }
  if (e.key === "Tab") {
    const f = [...$("sheetPanel").querySelectorAll("a,button")], first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

function onSubmit(id, job) {
  $(id).addEventListener("submit", e => { e.preventDefault(); busy(e.submitter || $(id).querySelector("button"), job); });
}
onSubmit("sForm", () => search($("q").value, "qPrix", q => { activeQuery = q; renderPrices(); }));
onSubmit("bForm", () => search($("bq").value, "qBoutique", q => { shopQuery = q; shopProduct = ""; renderShop(); }));
onSubmit("login", async () => {
  say("lMsg", "");
  if (await ask("login", { phone: $("lPhone").value, password: $("lPass").value }, "lMsg")) { $("lPass").value = ""; comparison = {}; route(true); }
});
onSubmit("register", async () => {
  say("rMsg", "");
  const merchant = $("rMerchant").checked;
  const d = await ask("register", { name: $("rName").value, phone: $("rPhone").value, password: $("rPass").value, shop: merchant ? { name: $("rShop").value, commune: $("rCommune").value } : undefined }, "rMsg");
  if (d) { $("register").reset(); $("rShopWrap").hidden = true; toast("Compte créé"); if (merchant) go("vendre"); else route(true); }
});
onSubmit("pwForm", async () => {
  if (await ask("password", { current: $("pOld").value, next: $("pNew").value }, "pMsg")) { $("pwForm").reset(); say("pMsg", "Mot de passe changé."); }
});
onSubmit("checkout", async () => {
  say("cMsg", "");
  const buyer = { name: $("cName").value, phone: $("cPhone").value, commune: $("cCommune").value, address: $("cAddress").value, note: $("cNote").value };
  const r = await api("order.create", { items: cart.map(i => ({ offerId: i.id, qty: i.qty })), buyer, mode: $("cMode").value, pay: $("cPay").value });
  if (!r.ok) { say("cMsg", r.error.message); const o = await api("offers"); if (o.ok) offers = o.data.offers; renderCart(); return; }
  save("jp-buyer", { name: buyer.name, phone: buyer.phone, commune: buyer.commune, address: buyer.address });
  cart = []; $("cNote").value = "";
  $("done").innerHTML = `<div class="banner"><strong>Commande enregistrée.</strong> Notez ${r.data.orders.length > 1 ? "les codes" : "le code"} pour suivre, puis prévenez le vendeur.</div>` + r.data.orders.map(o => orderCard(o, `<p>Code de suivi : <span class="code">${esc(o.code)}</span></p>${contact(o)}`)).join("");
  await route(true); window.scrollTo(0, 0);
});
document.addEventListener("submit", e => {
  const f = e.target.closest("[data-payform]"); if (!f) return;
  e.preventDefault();
  busy(e.submitter || f.querySelector("button"), async () => {
    const msg = f.querySelector(".msg"); msg.textContent = "";
    const r = await api("order.pay", { code: f.dataset.code, phone: f.dataset.phone, operator: f.elements.operator.value, txRef: f.elements.txRef.value });
    if (!r.ok) { msg.textContent = r.error.message; return; }
    toast("Référence envoyée au vendeur"); $("tResult").innerHTML = ""; $("done").innerHTML = ""; await loadMyOrders(); await route(true);
  });
});
onSubmit("track", async () => {
  say("tMsg", ""); $("tResult").innerHTML = "";
  const d = await ask("order.track", { code: $("tCode").value, phone: $("tPhone").value }, "tMsg");
  if (d) { $("tResult").innerHTML = orderCard(d.order, contact(d.order));  }
});
onSubmit("payForm", async () => {
  say("payMsg", "");
  if (await ask("plan.request", { plan: chosenPlan, operator: $("payOp").value, txRef: $("payRef").value }, "payMsg")) { chosenPlan = ""; $("payRef").value = ""; toast("Référence envoyée"); route(true); }
});
onSubmit("shopForm", async () => {
  say("sMsg", "");
  const momo = {}; document.querySelectorAll("[data-momo]").forEach(i => { momo[i.dataset.momo] = i.value.trim(); });
  const data = { name: $("sName").value, commune: $("sCommune").value, phone: $("sPhone").value, color: document.querySelector('input[name="sColor"]:checked')?.value || "bleu",
    slogan: $("sSlogan").value, about: $("sAbout").value, hours: $("sHours").value, momo };
  if (pendingLogo !== undefined) data.logo = pendingLogo;
  if (await ask("shop.save", data, "sMsg")) { shopDirty = false; say("sMsg", "Boutique enregistrée."); toast("Boutique enregistrée"); route(true); }
});
onSubmit("offerForm", async () => {
  say("oMsg", "");
  const d = await ask("offer.save", { id: editing || undefined, productId: $("oProd").value, title: $("oTitle").value, price: Number($("oPrice").value), cur: $("oCur").value, unit: $("oUnit").value, stock: $("oStock").value === "" ? -1 : Number($("oStock").value), description: $("oDesc").value, category: $("oCat").value, ...(pendingPhoto !== undefined ? { image: pendingPhoto } : {}) }, "oMsg");
  if (d) { const edited = !!editing; editOffer(null); say("oMsg", edited ? "Offre enregistrée." : "Offre publiée."); renderMyOffers(d); const o = await api("offers"); if (o.ok) offers = o.data.offers; }
});
onSubmit("form", async () => {
  say("fMsg", "");
  const pid = $("fProd").value, name = pid ? BY[pid].name : $("fName").value;
  const d = await ask("report.add", { productId: pid, name: name.slice(0, 80), price: Number($("fPrice").value), cur: $("fCur").value, unit: $("fUnit").value.slice(0, 40), place: $("fPlace").value, date: $("fDate").value }, "fMsg");
  if (d) { reports = d.reports; $("fPrice").value = ""; say("fMsg", "Prix enregistré."); renderReports(); }
});

document.addEventListener("input", e => { const id = e.target.dataset?.calc; if (id) $("o-" + id).textContent = calcText(BY[id], Number(e.target.value)); });

const ACTIONS = {
  addcart(d) {
    const o = offers.find(x => x.id === d.id), n = Number($("n-" + d.id).value);
    if (!o || !Number.isInteger(n) || n < 1) return toast("Entrez une quantité entière.");
    const line = cart.find(i => i.id === d.id), total = (line?.qty || 0) + n;
    if (total > o.stock) return toast(`Stock disponible : ${o.stock}`);
    if (line) line.qty = total; else if (cart.length < 20) cart.push({ id: d.id, qty: n }); else return toast("20 lignes au plus.");
    $("done").innerHTML = ""; saveCart(); toast("Ajouté au panier");
  },
  qty(d) { const i = cart.find(x => x.id === d.id); if (!i) return; i.qty += Number(d.d); if (i.qty < 1) cart = cart.filter(x => x !== i); renderCart(); },
  drop(d) { cart = cart.filter(x => x.id !== d.id); renderCart(); },
  "see-offers"(d) { shopProduct = d.id; shopQuery = ""; $("bq").value = ""; go("boutique"); },
  cat(d) { shopCat = d.c; shopView = null; shopQuery = ""; shopProduct = ""; $("bq").value = ""; go("boutique"); },
  "photo-remove"() { pendingPhoto = null; $("oPhoto").value = ""; previewPhoto(); },
  "all-offers"() { shopProduct = ""; shopQuery = ""; $("bq").value = ""; renderShop(); },
  "find-offers"(d) { shopQuery = d.q || ""; shopProduct = ""; shopCat = "all"; shopView = null; $("bq").value = shopQuery; go("boutique"); },
  async shop(d) { const r = await api("shop.view", { id: d.id }); if (!r.ok) return toast(r.error.message); shopView = r.data; shopCat = "all"; renderShop(); window.scrollTo({ top: 0, behavior: "smooth" }); },
  "shop-back"() { shopView = null; renderShop(); },
  "logo-remove"() { pendingLogo = null; $("sLogo").value = ""; shopDirty = true; previewLogo(); },
  async payment(d) { const r = await ask("order.payment", { id: d.id, received: d.r === "1" }); if (r) { toast(d.r === "1" ? "Paiement confirmé" : "Paiement refusé : le client peut renvoyer une référence"); route(true); } },
  async compare(d) { const r = await ask("compare", { productId: d.id }); if (r) { comparison[d.id] = r.offers; renderPrices(); } },
  async alert(d) { const r = await ask("alert.save", { productId: d.id, target: Number($("al-" + d.id).value) }); if (r) { alerts = r.alerts; renderPrices(); toast("Alerte enregistrée, visible dans Compte"); } },
  async unalert(d) { const r = await ask("alert.delete", { productId: d.id }); if (r) { alerts = r.alerts; renderAccount(); } },
  async export(d) { const r = await ask("export", { what: d.what }); if (r) download(`justeprix-${d.what}.csv`, r.rows); },
  "csv-list"() { download("justeprix-liste.csv", [["Article", "Quantité", "Total estimé (FC)", "Date du relevé"], ...basket.map(i => { const l = lineOf(i); return [l.p.name, label(i, l.p), Math.round(l.v), l.e.date]; })]); },
  async refresh() { await refreshOrders(); toast("Commandes actualisées"); },
  async logout() { if (await ask("logout")) { comparison = {}; alerts = []; $("done").innerHTML = ""; $("myOrders").innerHTML = ""; ["cName", "cPhone", "cCommune", "cAddress"].forEach(id => { $(id).value = ""; }); save("jp-buyer", {}); editOffer(null); go("compte"); } },
  async "demo-admin"() { if (await ask("demo.admin")) go("admin"); },
  "demo-reset"(d, b) { if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Confirmer l'effacement"; return; } JPApi.reset(); cart = []; comparison = {}; route(true); },
  async "demo-plan"(d) { if (await ask("demo.plan", { plan: d.id })) { comparison = {}; toast("Abonnement d'essai activé"); route(true); } },
  choose(d) { chosenPlan = d.id; say("payMsg", ""); renderPlans(); $("payForm").scrollIntoView({ block: "start" }); },
  edit(d) { const o = mineList.find(x => x.id === d.id); if (o) { editOffer(o); say("oMsg", ""); $("offerForm").scrollIntoView({ block: "start" }); } },
  async delete(d, b) { if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Confirmer le retrait"; return; } const r = await ask("offer.delete", { id: d.id }); if (r) { if (editing === d.id) editOffer(null); renderMyOffers(r); } },
  async status(d, b) { if (d.s === "annulee" && !b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Confirmer l'annulation"; return; } const r = await ask("order.status", { id: d.id, status: d.s }); if (r) route(true); },
  async decide(d) { if (await ask("admin.decide", { id: d.id, approve: d.ok === "1" })) route(true); },
  async hide(d) { if (await ask("admin.hide", { id: d.id, hidden: d.h === "1" })) route(true); },
  async vote(d) { const r = await ask("report.confirm", { id: d.id }); if (r) { reports = r.reports; renderReports(); renderPrices(); } },
  async unreport(d, b) { if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Confirmer le retrait"; return; } const r = await ask("report.remove", { id: d.id }); if (r) { reports = r.reports; renderReports(); renderPrices(); } },
};

document.addEventListener("click", async e => {
  const tip = e.target.closest("[data-tip]");
  if (tip) { tip.closest(".chart").querySelector(".tip").textContent = tip.dataset.tip; return; }
  if (e.target.closest('[data-act="want-sell"]')) { $("rMerchant").checked = true; $("rShopWrap").hidden = false; return; }
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (d.act) { if (Object.hasOwn(ACTIONS, d.act)) await busy(b, () => ACTIONS[d.act](d, b)); }
  else if (d.cat) { cat = d.cat; document.querySelectorAll("[data-cat]").forEach(x => x.setAttribute("aria-pressed", x.dataset.cat === cat)); renderPrices(); }
  else if (d.shopcat) { shopCat = d.shopcat; renderShop(); }
  else if (d.storecat) { storeCat = d.storecat; renderStores(); }
  else if ("all" in d) document.querySelector('[data-cat="all"]').click();
  else if (d.open) { open.has(d.open) ? open.delete(d.open) : open.add(d.open); renderPrices(); document.querySelector(`[data-open="${d.open}"]`)?.focus({ preventScroll: true }); }
  else if (d.add) addItem(d.add, 1, false);
  else if (d.addq) { const n = Number($("c-" + d.addq).value); if (n > 0 && n <= 10000) addItem(d.addq, n, true); else toast("Entrez une quantité valide"); }
  else if (d.step) { const i = basket[d.step]; i.n = Math.round((i.n + Number(d.d)) * 100) / 100; if (i.n <= 0) basket.splice(d.step, 1); save("jp-list", basket); renderBasket(); }
  else if (d.del) { basket.splice(d.del, 1); save("jp-list", basket); renderBasket(); }
  else if ("clear" in d) { if (askClear) { basket = []; save("jp-list", basket); } askClear = !askClear; renderBasket(); }
  else if ("copy" in d) {
    const t = listText();
    try { await navigator.clipboard.writeText(t); toast("Liste copiée"); }
    catch { const box = $("copyBox"); box.value = t; box.hidden = false; box.select(); toast("Sélectionnez puis copiez le texte"); }
  }
  else if ("report" in d) {
    $("fProd").value = BY[d.report] && !BY[d.report].from ? d.report : (BY[d.report]?.from || "");
    fillForm($("fProd").value); $("fName").value = d.name || ""; say("fMsg", ""); go("signaler"); window.scrollTo(0, 0);
  }
});

setInterval(() => { if (document.visibilityState === "visible") refreshOrders(); }, 45000);
route(true);
