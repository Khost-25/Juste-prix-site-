/* Règles métier de JustePrix : comptes, boutique, limites, abonnements.
   Le même fichier sert au serveur (Node) et à la démonstration dans le navigateur. */
(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(); else root.JPCore = factory(); })(typeof self !== "undefined" ? self : this, function () {
"use strict";

/* ---------- Réglages : prix en francs par 30 jours, limites par jour (null = illimité) ---------- */
const PLANS = {
  basique:    { name: "Basique",    price: 0,     articles: 2,    searches: 10,   offers: 3,    features: [] },
  economique: { name: "Économique", price: 5000,  articles: 15,   searches: 50,   offers: 20,   features: ["alertes", "export"] },
  premium:    { name: "Premium",    price: 15000, articles: null, searches: null, offers: null, features: ["alertes", "export", "comparateur", "statistiques", "priorite"] },
};
const OPERATORS = { mpesa: "M-Pesa", airtel: "Airtel Money", orange: "Orange Money", afrimoney: "Afrimoney" };
const CATEGORIES = { alimentation: "Alimentation", menage: "Produits ménagers", electromenager: "Électroménager", electronique: "Électronique", chaussures: "Chaussures", vetements: "Vêtements", beaute: "Beauté et soins", maison: "Maison et meubles", construction: "Construction", autres: "Autres" };
const COLORS = ["bleu", "vert", "rouge", "orange", "violet", "rose", "noir", "turquoise"];
const LOGO_MAX = 24000, IMAGE_MAX = 36000, B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const SUB_DAYS = 30, DAY = 864e5, KIN_OFFSET = 36e5;
const MAX_REPORTS = 50, MAX_ALERTS = 20;
const NEXT_STATUS = { nouvelle: ["confirmee", "annulee"], confirmee: ["livree", "annulee"], livree: [], annulee: [] };

const emptyState = () => ({ v: 1, counter: 0, users: {}, offers: {}, orders: {}, requests: {}, reports: {}, usage: { day: "", keys: {} }, sessions: {} });

class Refus extends Error { constructor(code, message, extra) { super(message); this.code = code; this.extra = extra; } }
const refuse = (code, message, extra) => { throw new Refus(code, message, extra); };
const invalid = message => refuse("invalide", message);
const missing = () => refuse("introuvable", "Élément introuvable.");
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const get = (map, id) => typeof id === "string" && has(map, id) ? map[id] : null;
const isObject = v => v !== null && typeof v === "object" && !Array.isArray(v);

function text(value, min, max, label) {
  const s = typeof value === "string" ? value.replace(/\s+/g, " ").replace(/[\u0000-\u001f\u007f]/g, "").trim() : "";
  if (s.length < min || s.length > max) invalid(min ? `${label} : entre ${min} et ${max} caractères.` : `${label} : ${max} caractères au plus.`);
  return s;
}
function normPhone(value) {
  if (typeof value !== "string") return null;
  let s = value.replace(/[\s().-]/g, "");
  if (/^0\d{9}$/.test(s)) s = "+243" + s.slice(1);
  else if (/^243\d{9}$/.test(s)) s = "+" + s;
  else if (/^00\d{8,15}$/.test(s)) s = "+" + s.slice(2);
  if (s.startsWith("+243")) return /^\+243\d{9}$/.test(s) ? s : null;
  return /^\+\d{8,15}$/.test(s) ? s : null;
}
const phoneOf = value => normPhone(value) || invalid("Numéro de téléphone non valide (exemple : 081 234 56 78).");
const amount = (v, label) => typeof v === "number" && v > 0 && v < 1e9 ? v : invalid(`${label} : indiquez un nombre supérieur à zéro.`);
const oneOf = (v, list, label) => list.includes(v) ? v : invalid(`${label} : choix non valide.`);
const productRef = (v, required) => {
  if (!v && !required) return "";
  return typeof v === "string" && /^[a-z0-9_-]{1,40}$/.test(v) ? v : invalid("Article non valide.");
};

/* Logo : image légère (PNG, JPEG ou WebP) dont l'en-tête est vérifié ; jamais de SVG ni de page. */
const logoData = v => imageData(v, LOGO_MAX, "Logo");
function imageData(v, max, what) {
  const m = typeof v === "string" && v.length <= max ? /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]{16,}={0,2})$/.exec(v) : null;
  if (!m) invalid(`${what} : une image PNG, JPEG ou WebP de ${Math.round(max / 1000)} Ko au plus.`);
  const b = [];
  for (let i = 0; i < 16; i += 4) { const n = [0, 1, 2, 3].map(k => B64.indexOf(m[2][i + k])); b.push((n[0] << 2) | (n[1] >> 4), ((n[1] & 15) << 4) | (n[2] >> 2), ((n[2] & 3) << 6) | n[3]); }
  const ascii = (from, to) => String.fromCharCode(...b.slice(from, to));
  const real = b[0] === 0x89 && ascii(1, 4) === "PNG" ? "png" : b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? "jpeg" : ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP" ? "webp" : "";
  if (real !== m[1]) invalid(`${what} : le fichier n'est pas une vraie image PNG, JPEG ou WebP.`);
  return v;
}

function createCore({ state, now = Date.now, random, hashPassword, verifyPassword, demo = false, payNumbers = {} }) {
  let dummyHash = null;
  const dayOf = ms => new Date(ms + KIN_OFFSET).toISOString().slice(0, 10);
  const today = () => dayOf(now());
  const newId = map => { let id; do id = random(16); while (has(map, id)); return id; };
  const all = map => Object.values(map);

  /* ---------- Comptes et droits ---------- */
  const findByPhone = phone => all(state.users).find(u => u.phone === phone) || null;
  const planOf = u => u && u.plan !== "basique" && has(PLANS, u.plan) && u.planUntil > now() ? u.plan : "basique";
  const needUser = u => u || refuse("connexion_requise", "Connectez-vous ou créez un compte pour continuer.");
  const needShop = u => (needUser(u).shop ? u : refuse("boutique_requise", "Créez d'abord votre boutique."));
  const needAdmin = u => (needUser(u).isAdmin ? u : refuse("interdit", "Réservé à l'administrateur."));
  function needFeature(u, feature) {
    needUser(u);
    if (PLANS[planOf(u)].features.includes(feature)) return u;
    const plan = Object.keys(PLANS).find(k => PLANS[k].features.includes(feature));
    refuse("plan_requis", `Fonction réservée à l'abonnement ${PLANS[plan].name}${plan === "premium" ? "" : " ou supérieur"}.`, { feature, plan });
  }
  const needDevice = ctx => typeof ctx.deviceId === "string" && /^[A-Za-z0-9-]{16,64}$/.test(ctx.deviceId) ? ctx.deviceId : invalid("Appareil non reconnu. Rechargez la page.");
  function ownShop(u) { const { logo, ...rest } = u.shop; return { ...rest, id: u.id, hasLogo: !!logo }; }
  function publicUser(u) {
    const plan = planOf(u);
    return { name: u.name, phone: u.phone, plan, planName: PLANS[plan].name, planUntil: plan === "basique" ? null : u.planUntil,
      features: PLANS[plan].features, isMerchant: !!u.shop, shop: u.shop ? ownShop(u) : null, isAdmin: !!u.isAdmin };
  }
  function momoData(v) {
    if (!isObject(v)) invalid("Numéros Mobile Money non valides.");
    const out = {};
    for (const [k, n] of Object.entries(v)) { if (n === "" || n === null) continue; out[oneOf(k, Object.keys(OPERATORS), "Opérateur")] = phoneOf(n); }
    return out;
  }
  function shopData(d, accountPhone, old) {
    if (!isObject(d)) invalid("Informations de boutique manquantes.");
    const keep = (k, make) => d[k] === undefined ? (old && old[k] !== undefined ? old[k] : make(undefined)) : make(d[k]);
    const logo = d.logo === undefined ? (old?.logo || "") : (d.logo === null || d.logo === "" ? "" : logoData(d.logo));
    return { name: text(d.name, 2, 60, "Nom de la boutique"), commune: text(d.commune, 2, 60, "Commune"), phone: d.phone ? phoneOf(d.phone) : accountPhone,
      color: keep("color", v => v === undefined ? "bleu" : oneOf(v, COLORS, "Couleur")),
      slogan: keep("slogan", v => text(v || "", 0, 80, "Slogan")), about: keep("about", v => text(v || "", 0, 300, "Présentation")), hours: keep("hours", v => text(v || "", 0, 60, "Horaires")),
      momo: keep("momo", v => v === undefined ? {} : momoData(v)),
      logo, logoVer: logo ? (logo === old?.logo ? old.logoVer : (++state.counter).toString(36)) : "",
      ...(old?.example ? { example: true } : {}) };
  }
  const passwordOk = p => typeof p === "string" && p.length >= 8 && p.length <= 100 ? p : invalid("Mot de passe : 8 caractères au moins.");

  /* ---------- Limites quotidiennes ---------- */
  function counters() { if (state.usage.day !== today()) state.usage = { day: today(), keys: {} }; return state.usage.keys; }
  // En Basique, on compte à la fois l'appareil et le compte : changer l'un ne remet pas la limite à zéro.
  function searchKeys(ctx, u) {
    if (planOf(u) !== "basique") return ["u:" + u.id];
    const keys = ["d:" + needDevice(ctx)];
    if (u) keys.push("u:" + u.id);
    return keys;
  }
  const searchUsed = (ctx, u) => { const c = counters(); return Math.max(0, ...searchKeys(ctx, u).map(k => get(c, k)?.n || 0)); };
  function articlesUsed(ctx, u, phone) {
    const live = all(state.orders).filter(o => o.status !== "annulee" && dayOf(o.createdAt) === today());
    const sum = keep => live.filter(keep).reduce((s, o) => s + o.lines.reduce((a, l) => a + l.qty, 0), 0);
    if (planOf(u) !== "basique") return sum(o => o.userId === u.id);
    return Math.max(sum(o => o.plan === "basique" && o.deviceId === ctx.deviceId),
      phone ? sum(o => o.plan === "basique" && o.buyer.phone === phone) : 0,
      u ? sum(o => o.userId === u.id) : 0);
  }
  const quotas = (ctx, u, phone = u?.phone) => {
    const p = PLANS[planOf(u)];
    return { articles: { used: articlesUsed(ctx, u, phone), limit: p.articles }, searches: { used: searchUsed(ctx, u), limit: p.searches } };
  };
  const account = (ctx, u) => ({ user: u ? publicUser(u) : null, quotas: quotas(ctx, u), plans: PLANS, operators: OPERATORS, categories: CATEGORIES, colors: COLORS, payNumbers, demo });

  /* ---------- Offres ---------- */
  const ownOffers = ownerId => all(state.offers).filter(o => o.ownerId === ownerId && !o.deleted).sort((a, b) => a.seq - b.seq);
  // Au-delà de la limite de l'abonnement, les offres les plus récentes sont mises en pause.
  function pausedIds() {
    const paused = new Set(), seen = new Map();
    for (const o of all(state.offers).filter(o => !o.deleted).sort((a, b) => a.seq - b.seq)) {
      const n = (seen.get(o.ownerId) || 0) + 1, limit = PLANS[planOf(get(state.users, o.ownerId))].offers;
      seen.set(o.ownerId, n);
      if (limit !== null && n > limit) paused.add(o.id);
    }
    return paused;
  }
  function visibleOffers() {
    const paused = pausedIds();
    return all(state.offers).filter(o => !o.deleted && !o.hidden && o.stock > 0 && !paused.has(o.id) && get(state.users, o.ownerId)?.shop);
  }
  const offerFields = o => ({ id: o.id, productId: o.productId, category: o.category || "autres", title: o.title, price: o.price, cur: o.cur, unit: o.unit, stock: o.stock, description: o.description, imgVer: o.image ? o.imgVer : "" });
  function publicOffer(o, u) {
    const owner = state.users[o.ownerId];
    return { ...offerFields(o), shopId: owner.id, shopName: owner.shop.name, commune: owner.shop.commune, color: owner.shop.color || "bleu", logoVer: owner.shop.logo ? owner.shop.logoVer : "", momo: Object.keys(owner.shop.momo || {}),
      premium: PLANS[planOf(owner)].features.includes("priorite"), example: !!owner.shop.example, mine: !!u && u.id === o.ownerId, seq: o.seq };
  }
  const ranked = (list, u) => list.map(o => publicOffer(o, u)).sort((a, b) => b.premium - a.premium || b.seq - a.seq);
  function myOffers(u) {
    const paused = pausedIds();
    return { offers: ownOffers(u.id).map(o => ({ ...offerFields(o), paused: paused.has(o.id), hidden: !!o.hidden })), limit: PLANS[planOf(u)].offers };
  }

  /* ---------- Commandes ---------- */
  const newest = (a, b) => b.createdAt - a.createdAt || b.seq - a.seq;
  const orderFields = o => ({ id: o.id, code: o.code, status: o.status, createdAt: o.createdAt, mode: o.mode, pay: o.pay, payment: o.payment || null, lines: o.lines, totals: o.totals, buyer: o.buyer });
  function contactShop(o) {
    const shop = get(state.users, o.merchantId)?.shop;
    if (!shop) return null;
    return { name: shop.name, commune: shop.commune, phone: shop.phone, ...(shop.example ? { example: true } : {}), ...(o.pay === "mobile" ? { momo: shop.momo || {} } : {}) };
  }
  const buyerView = o => ({ ...orderFields(o), shop: contactShop(o) });
  const refTaken = (txRef, exceptId) => { const k = txRef.toLowerCase(); return all(state.requests).some(r => r.txRef.toLowerCase() === k) ||
    all(state.orders).some(o => o.payment && ((o.id !== exceptId && o.payment.txRef && o.payment.txRef.toLowerCase() === k) || (o.payment.refused || []).includes(k))); };
  const refOf = v => { const t = String(v || "").trim(); return /^[A-Za-z0-9._-]{4,40}$/.test(t) ? t : invalid("Référence de transaction : 4 à 40 lettres ou chiffres, sans espace."); };
  const merchantOrders = u => all(state.orders).filter(o => o.merchantId === u.id).sort(newest).map(orderFields);

  /* ---------- Abonnements, alertes, signalements ---------- */
  const requestView = r => ({ id: r.id, plan: r.plan, planName: PLANS[r.plan].name, price: PLANS[r.plan].price, operator: OPERATORS[r.operator], txRef: r.txRef, status: r.status, createdAt: r.createdAt });
  const lastRequest = u => all(state.requests).filter(r => r.userId === u.id).sort(newest)[0] || null;
  function reportList(u) {
    return all(state.reports).sort((a, b) => b.date.localeCompare(a.date) || b.seq - a.seq).map(r => ({
      id: r.id, productId: r.productId, name: r.name, price: r.price, cur: r.cur, unit: r.unit, place: r.place, date: r.date,
      votes: r.votes.length, voted: !!u && r.votes.includes(u.id), mine: !!u && r.userId === u.id, removable: !!u && (r.userId === u.id || !!u.isAdmin) }));
  }

  /* ---------- Actions ---------- */
  const actions = Object.assign(Object.create(null), {
    me: (d, ctx, u) => account(ctx, u),

    register(d, ctx, u, res) {
      needDevice(ctx);
      const name = text(d.name, 2, 60, "Nom"), phone = phoneOf(d.phone);
      const password = demo ? null : passwordOk(d.password);
      const shop = d.shop ? shopData(d.shop, phone) : null;
      if (findByPhone(phone)) refuse("numero_pris", "Un compte existe déjà avec ce numéro. Connectez-vous.");
      const id = newId(state.users);
      const user = state.users[id] = { id, name, phone, plan: "basique", planUntil: 0, shop, alerts: [], createdAt: now() };
      if (!demo) user.pass = hashPassword(password);
      res.session = { userId: id }; res.changed = true;
      return account({ ...ctx, userId: id }, user);
    },
    login(d, ctx, u, res) {
      needDevice(ctx);
      const user = findByPhone(normPhone(d.phone));
      let good = !!user;
      if (!demo) {
        dummyHash = dummyHash || hashPassword("aucun-compte");
        const given = typeof d.password === "string" ? d.password.slice(0, 100) : "";
        good = verifyPassword(given, user?.pass || dummyHash) && !!user?.pass;
      }
      if (!good) refuse("identifiants", demo ? "Aucun compte de démonstration avec ce numéro." : "Numéro ou mot de passe incorrect.");
      res.session = { userId: user.id };
      return account({ ...ctx, userId: user.id }, user);
    },
    logout(d, ctx, u, res) { res.session = { userId: null }; return account({ ...ctx, userId: null }, null); },
    password(d, ctx, u, res) {
      needUser(u);
      if (demo) invalid("Pas de mot de passe en démonstration.");
      if (!verifyPassword(typeof d.current === "string" ? d.current.slice(0, 100) : "", u.pass)) refuse("identifiants", "Mot de passe actuel incorrect.");
      u.pass = hashPassword(passwordOk(d.next));
      res.session = { userId: u.id, renew: true }; res.changed = true;
      return {};
    },

    search(d, ctx, u, res) {
      const q = text(d.q, 1, 80, "Recherche").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
      const c = counters(), keys = searchKeys(ctx, u), limit = PLANS[planOf(u)].searches;
      if (!keys.every(k => get(c, k)?.last === q)) {
        if (limit !== null && searchUsed(ctx, u) >= limit) refuse("quota_recherches", `Vous avez utilisé vos ${limit} recherches du jour.`, { quotas: quotas(ctx, u) });
        const n = searchUsed(ctx, u) + 1;
        keys.forEach(k => { c[k] = { n, last: q }; });
        res.changed = true;
      }
      return { quotas: quotas(ctx, u) };
    },

    offers: (d, ctx, u) => ({ offers: ranked(visibleOffers(), u) }),

    "order.create"(d, ctx, u, res) {
      const device = needDevice(ctx), b = isObject(d.buyer) ? d.buyer : invalid("Vos coordonnées manquent.");
      const buyer = { name: text(b.name, 2, 60, "Votre nom"), phone: phoneOf(b.phone), commune: text(b.commune, 2, 60, "Commune"),
        address: text(b.address || "", 0, 120, "Adresse"), note: text(b.note || "", 0, 200, "Message") };
      const mode = oneOf(d.mode, ["livraison", "retrait"], "Réception"), pay = oneOf(d.pay, ["especes", "mobile"], "Paiement");
      if (!Array.isArray(d.items) || !d.items.length || d.items.length > 20) invalid("Votre panier est vide ou trop long (20 lignes au plus).");
      if (d.items.some(i => !isObject(i) || !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 1000)) invalid("Quantité non valide.");
      if (new Set(d.items.map(i => i.offerId)).size !== d.items.length) invalid("Une même offre figure deux fois dans le panier.");
      const open = new Set(visibleOffers().map(o => o.id));
      const picked = d.items.map(i => {
        const offer = get(state.offers, i.offerId);
        if (!offer || !open.has(offer.id)) refuse("indisponible", "Une offre de votre panier n'est plus disponible.", { offerId: String(i.offerId) });
        if (u && offer.ownerId === u.id) invalid("Vous ne pouvez pas commander votre propre offre.");
        if (i.qty > offer.stock) refuse("indisponible", `Stock insuffisant pour « ${offer.title} » : ${offer.stock} disponible(s).`, { offerId: offer.id });
        return { offer, qty: i.qty };
      });
      if (pay === "mobile" && picked.some(p => !Object.keys(get(state.users, p.offer.ownerId).shop.momo || {}).length))
        refuse("paiement_indisponible", "Un vendeur de votre panier n'accepte pas Mobile Money : choisissez le paiement en espèces.");
      const wanted = picked.reduce((s, p) => s + p.qty, 0), limit = PLANS[planOf(u)].articles, used = articlesUsed(ctx, u, buyer.phone);
      if (limit !== null && used + wanted > limit)
        refuse("quota_articles", `Limite de ${limit} articles par jour : il vous en reste ${Math.max(0, limit - used)}.`, { quotas: { articles: { used, limit } } });

      const created = [];
      for (const merchantId of new Set(picked.map(p => p.offer.ownerId))) {
        const lines = picked.filter(p => p.offer.ownerId === merchantId).map(({ offer, qty }) => ({ offerId: offer.id, title: offer.title, unit: offer.unit, price: offer.price, cur: offer.cur, qty }));
        const totals = { FC: 0, USD: 0 };
        lines.forEach(l => { totals[l.cur] = Math.round((totals[l.cur] + l.price * l.qty) * 100) / 100; });
        let code; do code = random(8); while (all(state.orders).some(o => o.code === code));
        const id = newId(state.orders);
        const order = state.orders[id] = { id, code, seq: ++state.counter, merchantId, userId: u ? u.id : null, deviceId: device, plan: planOf(u),
          buyer, mode, pay, payment: pay === "mobile" ? { state: "a_payer", operator: "", txRef: "", refused: [] } : null, lines, totals, status: "nouvelle", createdAt: now() };
        created.push(order);
      }
      picked.forEach(p => { p.offer.stock -= p.qty; });
      res.changed = true;
      return { orders: created.map(buyerView), quotas: quotas(ctx, u, buyer.phone) };
    },
    "order.track"(d) {
      const code = String(d.code || "").trim().toUpperCase(), phone = normPhone(d.phone);
      const order = all(state.orders).find(o => o.code === code && o.buyer.phone === phone);
      if (!order) refuse("introuvable", "Aucune commande avec ce code et ce numéro.");
      return { order: buyerView(order) };
    },
    "order.pay"(d, ctx, u, res) {
      const code = String(d.code || "").trim().toUpperCase(), phone = normPhone(d.phone);
      const order = all(state.orders).find(o => o.code === code && o.buyer.phone === phone);
      if (!order) refuse("introuvable", "Aucune commande avec ce code et ce numéro.");
      if (order.pay !== "mobile") invalid("Cette commande se paie en espèces.");
      if (order.status === "annulee") invalid("Cette commande est annulée.");
      if (order.payment.state === "recu") invalid("Le vendeur a déjà confirmé le paiement.");
      const operator = oneOf(d.operator, Object.keys(get(state.users, order.merchantId)?.shop?.momo || {}), "Opérateur"), txRef = refOf(d.txRef);
      if (refTaken(txRef, order.id)) refuse("reference_utilisee", "Cette référence a déjà été utilisée.");
      order.payment = { ...order.payment, state: "declare", operator, txRef, at: now() }; res.changed = true;
      return { order: buyerView(order) };
    },
    "order.payment"(d, ctx, u, res) {
      needUser(u);
      const order = get(state.orders, d.id);
      if (!order || order.merchantId !== u.id) missing();
      if (order.pay !== "mobile" || order.payment.state !== "declare") invalid("Aucune référence de paiement à vérifier pour cette commande.");
      if (d.received === true) order.payment = { ...order.payment, state: "recu", at: now() };
      else order.payment = { ...order.payment, state: "a_payer", operator: "", txRef: "", refused: [...order.payment.refused, order.payment.txRef.toLowerCase()] };
      res.changed = true;
      return { orders: merchantOrders(u) };
    },
    "order.mine"(d, ctx, u) {
      const device = needDevice(ctx);
      const mine = all(state.orders).filter(o => u ? o.userId === u.id : o.userId === null && o.deviceId === device);
      return { orders: mine.sort(newest).slice(0, 50).map(buyerView) };
    },
    "order.status"(d, ctx, u, res) {
      needUser(u);
      const order = get(state.orders, d.id);
      if (!order || order.merchantId !== u.id) missing();
      if (!NEXT_STATUS[order.status].includes(d.status)) invalid("Ce changement de statut n'est pas possible.");
      order.status = d.status;
      if (d.status === "annulee") order.lines.forEach(l => { const o = get(state.offers, l.offerId); if (o) o.stock += l.qty; });
      res.changed = true;
      return { orders: merchantOrders(u) };
    },

    "shop.save"(d, ctx, u, res) { needUser(u); u.shop = shopData(d, u.phone, u.shop); res.changed = true; return account(ctx, u); },
    "shop.view"(d, ctx, u) {
      const owner = get(state.users, d.id);
      if (!owner || !owner.shop) missing();
      const sh = owner.shop;
      return { shop: { id: owner.id, name: sh.name, commune: sh.commune, color: sh.color || "bleu", slogan: sh.slogan || "", about: sh.about || "", hours: sh.hours || "", logoVer: sh.logo ? sh.logoVer : "", momo: Object.keys(sh.momo || {}), example: !!sh.example, premium: PLANS[planOf(owner)].features.includes("priorite") },
        offers: ranked(visibleOffers().filter(o => o.ownerId === owner.id), u) };
    },
    "shop.offers": (d, ctx, u) => myOffers(needShop(u)),
    "shop.orders": (d, ctx, u) => ({ orders: merchantOrders(needShop(u)) }),
    "shop.stats"(d, ctx, u) {
      needShop(needFeature(u, "statistiques"));
      const live = merchantOrders(u).filter(o => o.status !== "annulee"), delivered = { FC: 0, USD: 0 }, top = new Map();
      for (const o of live) {
        if (o.status === "livree") { delivered.FC += o.totals.FC; delivered.USD += o.totals.USD; }
        o.lines.forEach(l => top.set(l.title, (top.get(l.title) || 0) + l.qty));
      }
      return { orders: live.length, waiting: live.filter(o => o.status === "nouvelle").length, delivered,
        top: [...top].map(([title, qty]) => ({ title, qty })).sort((a, b) => b.qty - a.qty).slice(0, 5) };
    },
    "offer.save"(d, ctx, u, res) {
      needShop(u);
      const stock = Number.isInteger(d.stock) && d.stock >= 0 && d.stock <= 100000 ? d.stock : invalid("Stock : un nombre entier de 0 à 100 000.");
      const fields = { productId: productRef(d.productId, false), category: d.category === undefined ? "autres" : oneOf(d.category, Object.keys(CATEGORIES), "Catégorie"), title: text(d.title, 3, 80, "Nom de l'article"), price: amount(d.price, "Prix"),
        cur: oneOf(d.cur, ["FC", "USD"], "Monnaie"), unit: text(d.unit, 1, 40, "Unité"), stock, description: text(d.description || "", 0, 300, "Description") };
      const image = d.image === undefined ? undefined : d.image === null || d.image === "" ? "" : imageData(d.image, IMAGE_MAX, "Photo");
      let offer;
      if (d.id) {
        offer = get(state.offers, d.id);
        if (!offer || offer.deleted || offer.ownerId !== u.id) missing();
        Object.assign(offer, fields);
        if (image !== undefined && image !== (offer.image || "")) { offer.image = image; offer.imgVer = image ? (++state.counter).toString(36) : ""; }
      } else {
        const limit = PLANS[planOf(u)].offers;
        if (limit !== null && ownOffers(u.id).length >= limit) refuse("quota_offres", `Votre abonnement permet ${limit} offres. Retirez-en une ou changez d'abonnement.`);
        const id = newId(state.offers);
        offer = state.offers[id] = { id, ownerId: u.id, seq: ++state.counter, hidden: false, deleted: false, createdAt: now(), ...fields, image: image || "", imgVer: image ? (++state.counter).toString(36) : "" };
      }
      res.changed = true;
      return { offer: offerFields(offer), ...myOffers(u) };
    },
    "offer.delete"(d, ctx, u, res) {
      needUser(u);
      const offer = get(state.offers, d.id);
      if (!offer || offer.deleted || offer.ownerId !== u.id) missing();
      offer.deleted = true; res.changed = true;
      return myOffers(u);
    },

    "plan.mine"(d, ctx, u) { needUser(u); const r = lastRequest(u); return { user: publicUser(u), request: r ? requestView(r) : null }; },
    "plan.request"(d, ctx, u, res) {
      needUser(u);
      const plan = oneOf(d.plan, ["economique", "premium"], "Abonnement"), operator = oneOf(d.operator, Object.keys(OPERATORS), "Opérateur");
      const txRef = String(d.txRef || "").trim();
      if (!/^[A-Za-z0-9._-]{4,40}$/.test(txRef)) invalid("Référence de transaction : 4 à 40 lettres ou chiffres, sans espace.");
      if (all(state.requests).some(r => r.userId === u.id && r.status === "attente")) refuse("demande_en_cours", "Une demande est déjà en attente de validation.");
      if (all(state.requests).some(r => r.txRef.toLowerCase() === txRef.toLowerCase() && (r.status !== "refusee" || r.userId !== u.id)) || refTaken(txRef) && !all(state.requests).some(r => r.txRef.toLowerCase() === txRef.toLowerCase())) refuse("reference_utilisee", "Cette référence a déjà été utilisée.");
      const id = newId(state.requests);
      const request = state.requests[id] = { id, userId: u.id, seq: ++state.counter, plan, operator, txRef, status: "attente", createdAt: now() };
      res.changed = true;
      return { request: requestView(request) };
    },

    "alert.list": (d, ctx, u) => ({ alerts: needFeature(u, "alertes").alerts }),
    "alert.save"(d, ctx, u, res) {
      needFeature(u, "alertes");
      const productId = productRef(d.productId, true), target = amount(d.target, "Prix visé");
      const others = u.alerts.filter(a => a.productId !== productId);
      if (others.length >= MAX_ALERTS) refuse("limite", `${MAX_ALERTS} alertes au plus.`);
      u.alerts = [...others, { productId, target }]; res.changed = true;
      return { alerts: u.alerts };
    },
    "alert.delete"(d, ctx, u, res) { needUser(u); u.alerts = u.alerts.filter(a => a.productId !== d.productId); res.changed = true; return { alerts: u.alerts }; },
    export(d, ctx, u) {
      needFeature(u, "export");
      const what = oneOf(d.what, ["achats", "ventes"], "Export");
      const orders = what === "ventes" ? merchantOrders(needShop(u)) : all(state.orders).filter(o => o.userId === u.id).sort(newest);
      const rows = [["Date", "Code", "Article", "Unité", "Quantité", "Prix unitaire", "Monnaie", "Statut", "Paiement"]];
      const payLabel = o => o.pay !== "mobile" ? "espèces" : "Mobile Money : " + ({ a_payer: "à payer", declare: "déclaré, à vérifier", recu: "reçu" })[o.payment.state];
      orders.forEach(o => o.lines.forEach(l => rows.push([dayOf(o.createdAt), o.code, l.title, l.unit, l.qty, l.price, l.cur, o.status, payLabel(o)])));
      return { rows };
    },
    compare(d, ctx, u) {
      needFeature(u, "comparateur");
      const productId = productRef(d.productId, true);
      return { offers: ranked(visibleOffers().filter(o => o.productId === productId), u) };
    },

    "report.list": (d, ctx, u) => ({ reports: reportList(u) }),
    "report.add"(d, ctx, u, res) {
      needUser(u);
      const date = typeof d.date === "string" && /^\d{4}-\d\d-\d\d$/.test(d.date) && !Number.isNaN(Date.parse(d.date)) && d.date <= today() && d.date >= "2020-01-01" ? d.date : invalid("Date : aujourd'hui au plus tard.");
      const fields = { productId: productRef(d.productId, false), name: text(d.name, 2, 80, "Article"), price: amount(d.price, "Prix"),
        cur: oneOf(d.cur, ["FC", "USD"], "Monnaie"), unit: text(d.unit, 1, 40, "Unité"), place: text(d.place, 1, 60, "Lieu"), date };
      if (all(state.reports).filter(r => r.userId === u.id).length >= MAX_REPORTS) refuse("limite", `Vous avez atteint ${MAX_REPORTS} prix. Retirez-en un avant d'en ajouter.`);
      const id = newId(state.reports);
      state.reports[id] = { id, userId: u.id, seq: ++state.counter, votes: [], ...fields }; res.changed = true;
      return { reports: reportList(u) };
    },
    "report.confirm"(d, ctx, u, res) {
      needUser(u);
      const r = get(state.reports, d.id) || missing();
      if (r.userId === u.id) invalid("Vous ne pouvez pas confirmer votre propre relevé.");
      r.votes = r.votes.includes(u.id) ? r.votes.filter(v => v !== u.id) : [...r.votes, u.id]; res.changed = true;
      return { reports: reportList(u) };
    },
    "report.remove"(d, ctx, u, res) {
      needUser(u);
      const r = get(state.reports, d.id);
      if (!r || (r.userId !== u.id && !u.isAdmin)) missing();
      delete state.reports[r.id]; res.changed = true;
      return { reports: reportList(u) };
    },

    "admin.requests"(d, ctx, u) {
      needAdmin(u);
      const list = all(state.requests).sort((a, b) => (b.status === "attente") - (a.status === "attente") || newest(a, b)).slice(0, 100);
      return { requests: list.map(r => { const who = get(state.users, r.userId); return { ...requestView(r), user: who ? { name: who.name, phone: who.phone } : null }; }) };
    },
    "admin.decide"(d, ctx, u, res) {
      needAdmin(u);
      const r = get(state.requests, d.id), who = r && get(state.users, r.userId);
      if (!r || r.status !== "attente" || !who) missing();
      r.status = d.approve === true ? "approuvee" : "refusee";
      if (d.approve === true) { who.planUntil = (planOf(who) === r.plan ? who.planUntil : now()) + SUB_DAYS * DAY; who.plan = r.plan; }
      res.changed = true;
      return {};
    },
    "admin.offers"(d, ctx, u) {
      needAdmin(u);
      return { offers: all(state.offers).filter(o => !o.deleted).sort((a, b) => b.seq - a.seq).map(o => ({ ...offerFields(o), hidden: !!o.hidden, shopName: get(state.users, o.ownerId)?.shop?.name || "" })) };
    },
    "admin.hide"(d, ctx, u, res) {
      needAdmin(u);
      const offer = get(state.offers, d.id) || missing();
      offer.hidden = d.hidden === true; res.changed = true;
      return {};
    },
  });

  if (demo) Object.assign(actions, {
    "demo.plan"(d, ctx, u, res) {
      needUser(u);
      u.plan = oneOf(d.plan, Object.keys(PLANS), "Abonnement"); u.planUntil = u.plan === "basique" ? 0 : now() + SUB_DAYS * DAY; res.changed = true;
      return account(ctx, u);
    },
    "demo.admin"(d, ctx, u, res) { needUser(u); u.isAdmin = true; res.changed = true; return account(ctx, u); },
  });

  function call(action, data = {}, ctx = {}) {
    const res = { changed: false };
    try {
      const run = typeof action === "string" ? actions[action] : undefined;
      if (!run) refuse("inconnu", "Action inconnue.");
      if (!isObject(data)) invalid("Demande non valide.");
      const out = run(data, ctx, get(state.users, ctx.userId), res);
      return { ok: true, data: JSON.parse(JSON.stringify(out)), ...res };
    } catch (e) {
      if (!(e instanceof Refus)) throw e;
      return { ok: false, error: { code: e.code, message: e.message, ...e.extra }, ...res };
    }
  }

  /* Le propriétaire du site : le mot de passe configuré remplace tout mot de passe existant sur ce numéro. */
  function ensureAdmin(rawPhone, password) {
    const phone = phoneOf(rawPhone); passwordOk(password);
    let u = findByPhone(phone);
    if (u && u.isAdmin && u.pass && verifyPassword(password, u.pass)) return false;
    if (!u) { const id = newId(state.users); u = state.users[id] = { id, name: "Administrateur", phone, plan: "basique", planUntil: 0, shop: null, alerts: [], createdAt: now() }; }
    u.isAdmin = true; u.pass = hashPassword(password);
    for (const [k, s] of Object.entries(state.sessions)) if (s.userId === u.id) delete state.sessions[k];
    return true;
  }

  const logo = id => { const sh = get(state.users, id)?.shop; return sh && sh.logo ? sh.logo : null; };
  const image = id => { const o = get(state.offers, id); return o && !o.deleted && !o.hidden && o.image ? o.image : null; };
  return { call, ensureAdmin, logo, image };
}

return { createCore, emptyState, normPhone, PLANS, CATEGORIES, COLORS };
});
