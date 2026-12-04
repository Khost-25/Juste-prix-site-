/* Démonstration : les mêmes règles, exécutées et enregistrées dans ce navigateur. */
(() => {
  "use strict";
  const KEY = "jp-demo-3", ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const random = len => [...crypto.getRandomValues(new Uint32Array(len))].map(n => ABC[n % ABC.length]).join("");
  const fresh = () => ({ state: JPCore.emptyState(), userId: null, deviceId: "demo-" + random(20), seeded: false });
  let box = null;
  try { box = JSON.parse(localStorage.getItem(KEY)); } catch {}
  const valid = b => b && b.state && b.deviceId && ["users", "offers", "orders", "requests", "reports", "usage"].every(k => b.state[k] && typeof b.state[k] === "object");
  if (!valid(box)) box = fresh();
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(box)); } catch {} };
  const make = () => JPCore.createCore({ state: box.state, random, demo: true });
  let core = make();
  // Petit logo carré dessiné à la volée (PNG léger) pour les boutiques d'exemple.
  function sampleLogo(letters, color) {
    try {
      const c = document.createElement("canvas"); c.width = c.height = 96;
      const x = c.getContext("2d");
      x.fillStyle = color; x.beginPath(); x.roundRect(0, 0, 96, 96, 26); x.fill();
      x.fillStyle = "#fff"; x.font = "700 40px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(letters, 48, 52);
      const u = c.toDataURL("image/png"); return u.length <= 23000 ? u : "";
    } catch { return ""; }
  }
  // Boutiques et offres FICTIVES (noms, prix et numéros inventés) pour pouvoir essayer le site.
  function seed() {
    const fake = "";
    const shops = [
      { name: "Dépôt Gambela", commune: "Kalamu", n: "000000001", plan: "premium", color: "vert", logo: ["DG", "#0f7a4a"], slogan: "Le sac plein, le prix juste", about: "Grossiste : riz, huile, sucre, ménage. Boutique fictive pour la démonstration.", hours: "Lun-Sam 8h-18h", momo: { mpesa: "0810000001", airtel: "0990000001" }, offers: [
        ["riz25", "alimentation", "Riz long grain, sac de 25 kg", 58000, "FC", "sac de 25 kg", 12], ["huile5", "alimentation", "Huile végétale, bidon de 5 L", 35000, "FC", "bidon de 5 L", 20], ["sucre5", "alimentation", "Sucre, sachet de 5 kg", 18000, "FC", "sachet de 5 kg", 15],
        ["", "menage", "Savon de ménage, carton de 24", 21000, "FC", "carton de 24", 30], ["", "menage", "Eau de Javel, bidon de 5 L", 9500, "FC", "bidon de 5 L", 25]] },
      { name: "Boutique Lemba", commune: "Lemba", n: "000000002", plan: "basique", color: "orange", logo: ["BL", "#b54708"], slogan: "Tout pour la maison", about: "Petit commerce fictif, pour la démonstration.", hours: "Tous les jours 9h-19h", momo: { orange: "0840000002" }, offers: [
        ["riz25", "alimentation", "Riz, sac de 25 kg", 56000, "FC", "sac de 25 kg", 8], ["braise", "alimentation", "Braise (makala), grand sac", 78000, "FC", "sac", 6],
        ["", "electromenager", "Mixeur 1,5 L, 500 W", 65000, "FC", "pièce", 7]] },
      { name: "Élégance Gombe", commune: "Gombe", n: "000000003", plan: "economique", color: "violet", logo: ["EG", "#6d3fc0"], slogan: "Mode et chaussures", about: "Boutique de mode fictive, pour la démonstration.", hours: "Lun-Sam 9h-18h", momo: { mpesa: "0820000003", afrimoney: "0900000003" }, offers: [
        ["", "chaussures", "Baskets homme, pointure 42", 45, "USD", "paire", 9], ["", "chaussures", "Sandales femme, pointure 38", 18, "USD", "paire", 14],
        ["", "vetements", "Chemise homme, coton", 15, "USD", "pièce", 20], ["", "vetements", "Robe pagne, taille unique", 25000, "FC", "pièce", 10]] },
      { name: "Électro Limete", commune: "Limete", n: "000000004", plan: "premium", color: "bleu", logo: ["EL", "#0b53c1"], slogan: "Image, son et confort", about: "Électronique et électroménager fictifs, pour la démonstration.", hours: "Lun-Sam 8h30-17h30", momo: { airtel: "0970000004", orange: "0890000004" }, offers: [
        ["", "electronique", "Télévision LED 32 pouces", 220, "USD", "pièce", 4], ["", "electronique", "Télévision LED 43 pouces", 340, "USD", "pièce", 3], ["", "electronique", "Chargeur de téléphone rapide", 8, "USD", "pièce", 40],
        ["", "electromenager", "Réfrigérateur 150 L", 380, "USD", "pièce", 2], ["", "electromenager", "Ventilateur sur pied", 85000, "FC", "pièce", 5], ["", "maison", "Matelas mousse 2 places", 110, "USD", "pièce", 6]] },
    ];
    for (const sh of shops) {
      const r = core.call("register", { name: sh.name, phone: "+243" + sh.n, shop: { name: sh.name, commune: sh.commune } }, { deviceId: box.deviceId });
      if (!r.ok) continue;
      const user = box.state.users[r.session.userId], ctx = { userId: user.id, deviceId: box.deviceId };
      core.call("demo.plan", { plan: sh.plan }, ctx);
      const logo = sampleLogo(sh.logo[0], sh.logo[1]);
      core.call("shop.save", { name: sh.name, commune: sh.commune, color: sh.color, slogan: sh.slogan, about: sh.about, hours: sh.hours, momo: sh.momo, ...(logo ? { logo } : {}) }, ctx);
      sh.offers.forEach(([productId, category, title, price, cur, unit, stock]) => core.call("offer.save", { productId, category, title, price, cur, unit, stock, description: fake }, ctx));
      user.shop.phone = ""; user.shop.example = true;
    }
    box.seeded = true; persist();
  }
  if (!box.seeded) seed();
  window.JPApi = {
    mode: "demo",
    async call(action, data) {
      const r = core.call(action, data || {}, { userId: box.userId, deviceId: box.deviceId });
      if (r.session) box.userId = r.session.userId;
      persist();
      return r;
    },
    reset() { box = fresh(); core = make(); seed(); },
    logoUrl: id => core.logo(id) || "",
    imgUrl: id => core.image(id) || "",
  };
})();
