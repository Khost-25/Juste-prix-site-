"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const SERVER = path.join(__dirname, "..", "server", "server.js");
const ADMIN = { phone: "0800000000", password: "motdepasse-admin" };

function start(dir, env = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [SERVER], { env: { ...process.env, PORT: "0", HOST: "127.0.0.1", DATA_DIR: dir, JP_INSECURE_COOKIES: "1",
      ADMIN_PHONE: ADMIN.phone, ADMIN_PASSWORD: ADMIN.password, PAY_NUMBERS: '{"mpesa":"+243810000000"}', ...env }, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    child.stderr.on("data", d => { err += d; });
    child.stdout.on("data", d => {
      out += d;
      const m = out.match(/"listening":(\d+)/);
      if (m) resolve({ child, base: "http://127.0.0.1:" + m[1], stop: () => new Promise(r => { child.once("exit", r); child.kill("SIGTERM"); }) });
    });
    child.on("exit", code => reject(new Error("serveur arrêté (" + code + ") " + err)));
    setTimeout(() => reject(new Error("serveur trop lent " + err)), 8000);
  });
}
class Client {
  constructor(base) { this.base = base; this.jar = new Map(); }
  absorb(res) { for (const c of res.headers.getSetCookie()) { const [kv] = c.split(";"); const i = kv.indexOf("="); const v = kv.slice(i + 1); if (v) this.jar.set(kv.slice(0, i), v); else this.jar.delete(kv.slice(0, i)); } }
  cookie() { return [...this.jar].map(([k, v]) => k + "=" + v).join("; "); }
  async raw(p, init = {}) {
    const res = await fetch(this.base + p, { ...init, redirect: "manual", headers: { cookie: this.cookie(), ...(init.headers || {}) } });
    this.absorb(res);
    return res;
  }
  async call(action, data = {}, headers = {}) {
    const res = await this.raw("/api", { method: "POST", headers: { "content-type": "application/json", "x-justeprix": "1", ...headers }, body: JSON.stringify({ action, data }) });
    return { status: res.status, body: await res.json() };
  }
}
let n = 0;
const phone = () => "09" + String(20000000 + (++n));
async function signup(c, extra = {}) {
  const num = phone();
  const r = await c.call("register", { name: "Personne " + n, phone: num, password: "motdepasse1", ...extra });
  assert.equal(r.body.ok, true, JSON.stringify(r.body));
  return num;
}
async function withServer(fn, env) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jp-"));
  const s = await start(dir, env);
  try { await fn(s, dir); } finally { await s.stop().catch(() => {}); fs.rmSync(dir, { recursive: true, force: true }); }
}

test("pages : en-têtes de sécurité, seuls les fichiers publics sont servis", () => withServer(async ({ base }) => {
  const c = new Client(base);
  const home = await c.raw("/");
  assert.equal(home.status, 200);
  const csp = home.headers.get("content-security-policy");
  assert.match(csp, /default-src 'none'/); assert.match(csp, /script-src 'self'/); assert.match(csp, /frame-ancestors 'none'/);
  assert.equal(home.headers.get("x-content-type-options"), "nosniff");
  assert.match(home.headers.get("referrer-policy"), /strict-origin|no-referrer/);
  assert.match(await home.text(), /JustePrix/);
  for (const p of ["/server.js", "/core.js", "/..%2fserver.js", "/%2e%2e/server.js", "/data/state.json", "/app.js/../server.js"]) assert.equal((await c.raw(p)).status, 404, p);
  assert.equal((await c.raw("/app.js")).status, 200);
  assert.equal((await c.raw("/healthz")).status, 200);
}));

test("API : refuse les requêtes venues d'un autre site, mal formées ou trop grosses", () => withServer(async ({ base }) => {
  const c = new Client(base), post = (headers, body) => c.raw("/api", { method: "POST", headers, body });
  const good = { "content-type": "application/json", "x-justeprix": "1" };
  assert.equal((await post({ "content-type": "application/json" }, '{"action":"me"}')).status, 403);
  assert.equal((await post({ ...good, origin: "https://autre-site.example" }, '{"action":"me"}')).status, 403);
  assert.equal((await post({ ...good, "sec-fetch-site": "cross-site" }, '{"action":"me"}')).status, 403);
  assert.equal((await post({ ...good, "content-type": "text/plain" }, '{"action":"me"}')).status, 415);
  assert.equal((await post(good, "{pas du json")).status, 400);
  assert.equal((await post(good, JSON.stringify({ action: "me", data: { x: "a".repeat(60000) } }))).status, 413);
  assert.equal((await c.raw("/api")).status, 405);
  assert.equal((await post({ ...good, origin: base, "sec-fetch-site": "same-origin" }, '{"action":"me"}')).status, 200);
}));

test("session : cookie HttpOnly, fermée côté serveur à la déconnexion, nouvelle à chaque connexion", () => withServer(async ({ base }) => {
  const c = new Client(base);
  const first = await c.raw("/api", { method: "POST", headers: { "content-type": "application/json", "x-justeprix": "1" }, body: '{"action":"me"}' });
  const dev = first.headers.getSetCookie().find(x => x.startsWith("jp_dev="));
  assert.match(dev, /HttpOnly/); assert.match(dev, /SameSite=Strict/);
  const num = await signup(c);
  assert.ok(c.jar.get("jp_sid"));
  assert.equal((await c.call("me")).body.data.user.phone.length, 13);
  const stolen = c.cookie();
  assert.equal((await c.call("logout")).body.data.user, null);
  const thief = new Client(base); thief.jar = new Map(stolen.split("; ").map(x => x.split("=")));
  assert.equal((await thief.call("me")).body.data.user, null);
  const login = await c.call("login", { phone: num, password: "motdepasse1" });
  assert.equal(login.body.ok, true);
  assert.notEqual(c.jar.get("jp_sid"), stolen.match(/jp_sid=([^;]+)/)[1]);
  const forged = new Client(base); forged.jar.set("jp_sid", "A".repeat(43)); forged.jar.set("jp_dev", "../../etc");
  const me = await forged.call("me");
  assert.equal(me.body.data.user, null);
  assert.match(forged.jar.get("jp_dev"), /^[A-Za-z0-9-]{16,64}$/);
}));

test("mot de passe : stocké chiffré ; changer le mot de passe ferme les autres sessions", () => withServer(async ({ base }, dir) => {
  const a1 = new Client(base), a2 = new Client(base);
  const num = await signup(a1);
  assert.equal((await a2.call("login", { phone: num, password: "motdepasse1" })).body.ok, true);
  assert.equal((await a1.call("password", { current: "motdepasse1", next: "autre-mot-de-passe" })).body.ok, true);
  assert.equal((await a1.call("me")).body.data.user.phone, "+243" + num.slice(1));
  assert.equal((await a2.call("me")).body.data.user, null);
  const file = path.join(dir, "state.json"), text = fs.readFileSync(file, "utf8");
  assert.ok(!text.includes("motdepasse1") && !text.includes("autre-mot-de-passe"));
  assert.match(text, /scrypt\$/);
  assert.equal(fs.statSync(file).mode & 0o077, 0);
}));

test("connexion : 8 échecs bloquent ce numéro depuis cette adresse, même avec le bon mot de passe", () => withServer(async ({ base }) => {
  const c = new Client(base), num = await signup(c), other = new Client(base);
  await other.call("logout");
  for (let i = 0; i < 8; i++) assert.equal((await other.call("login", { phone: num, password: "faux-faux-faux" })).body.error.code, "identifiants");
  const blocked = await other.call("login", { phone: num, password: "motdepasse1" });
  assert.equal(blocked.status, 429); assert.equal(blocked.body.error.code, "trop_de_tentatives");
}));

test("limites côté serveur : un client sans compte commande 2 articles, un autre appareil avec le même numéro est refusé", () => withServer(async ({ base }) => {
  const seller = new Client(base);
  await signup(seller, { shop: { name: "Dépôt Test", commune: "Lemba" } });
  const saved = await seller.call("offer.save", { title: "Riz 25 kg", price: 50000, cur: "FC", unit: "sac", stock: 50, productId: "riz25" });
  assert.equal(saved.body.ok, true, JSON.stringify(saved.body));
  const offerId = saved.body.data.offer.id;
  const buy = (c, qty) => c.call("order.create", { items: [{ offerId, qty }], buyer: { name: "Client", phone: "0990001111", commune: "Kalamu" }, mode: "retrait", pay: "especes" });
  const guest = new Client(base);
  assert.equal((await buy(guest, 3)).body.error.code, "quota_articles");
  const first = await buy(guest, 2);
  assert.equal(first.body.ok, true);
  assert.equal((await buy(guest, 1)).body.error.code, "quota_articles");
  assert.equal((await buy(new Client(base), 1)).body.error.code, "quota_articles");
  const code = first.body.data.orders[0].code;
  assert.equal((await new Client(base).call("order.track", { code, phone: "0990001111" })).body.data.order.shop.name, "Dépôt Test");
  for (let i = 0; i < 10; i++) assert.equal((await guest.call("search", { q: "riz" + i })).body.ok, true);
  assert.equal((await guest.call("search", { q: "sucre" })).body.error.code, "quota_recherches");
}));

test("abonnement : demande, validation par l'administrateur, fonctions débloquées ; le mode démonstration n'existe pas", () => withServer(async ({ base }) => {
  const u = new Client(base); await signup(u);
  assert.equal((await u.call("me")).body.data.payNumbers.mpesa, "+243810000000");
  assert.equal((await u.call("alert.save", { productId: "riz25", target: 1000 })).body.error.code, "plan_requis");
  assert.equal((await u.call("demo.plan", { plan: "premium" })).body.error.code, "inconnu");
  assert.equal((await u.call("admin.requests")).body.error.code, "interdit");
  const req = (await u.call("plan.request", { plan: "economique", operator: "mpesa", txRef: "MP2612AB" })).body.data.request;
  const admin = new Client(base);
  assert.equal((await admin.call("login", { phone: ADMIN.phone, password: ADMIN.password })).body.data.user.isAdmin, true);
  const list = (await admin.call("admin.requests")).body.data.requests;
  assert.equal(list[0].txRef, "MP2612AB");
  assert.equal((await admin.call("admin.decide", { id: req.id, approve: true })).body.ok, true);
  assert.equal((await u.call("alert.save", { productId: "riz25", target: 1000 })).body.ok, true);
  assert.equal((await u.call("me")).body.data.user.plan, "economique");
}));

test("une clé __proto__ dans la requête n'élève aucun droit", () => withServer(async ({ base }) => {
  const u = new Client(base); await signup(u);
  const res = await u.raw("/api", { method: "POST", headers: { "content-type": "application/json", "x-justeprix": "1" }, body: '{"action":"search","data":{"q":"riz","__proto__":{"isAdmin":true},"constructor":{"prototype":{"isAdmin":true}}}}' });
  assert.equal(res.status, 200);
  assert.equal((await u.call("admin.requests")).body.error.code, "interdit");
  assert.equal((await u.call("me")).body.data.user.isAdmin, false);
}));

test("les données et les sessions survivent à un redémarrage", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jp-"));
  try {
    let s = await start(dir), c = new Client(s.base);
    const num = await signup(c, { shop: { name: "Durable", commune: "Matete" } });
    assert.equal((await c.call("offer.save", { title: "Sucre 5 kg", price: 18000, cur: "FC", unit: "sachet", stock: 9, productId: "sucre5" })).body.ok, true);
    await s.stop();
    s = await start(dir);
    c.base = s.base;
    assert.equal((await c.call("me")).body.data.user.shop.name, "Durable");
    assert.equal((await new Client(s.base).call("offers")).body.data.offers.length, 1);
    assert.equal((await new Client(s.base).call("login", { phone: num, password: "motdepasse1" })).body.ok, true);
    await s.stop();
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
test("logo : servi comme simple image, avec des en-têtes qui empêchent toute exécution ; 404 sinon", () => withServer(async ({ base }) => {
  const c = new Client(base);
  await signup(c, { shop: { name: "Chez Logo", commune: "Lemba" } });
  const me = (await c.call("me")).body.data.user.shop;
  assert.ok(me.id);
  assert.equal((await c.raw("/logo/" + me.id)).status, 404, "pas de logo : 404");
  const big = PNG + "A".repeat(18000);
  assert.equal((await c.call("shop.save", { name: "Chez Logo", commune: "Lemba", logo: big.replace("AAAAAAAAAAAA", "AAAA") })).body.ok, false, "une fausse image est refusée");
  const saved = await c.call("shop.save", { name: "Chez Logo", commune: "Lemba", logo: PNG, color: "rouge", slogan: "Bonjour" });
  assert.equal(saved.body.ok, true, JSON.stringify(saved.body));
  const img = await c.raw("/logo/" + me.id);
  assert.equal(img.status, 200);
  assert.equal(img.headers.get("content-type"), "image/png");
  assert.equal(img.headers.get("x-content-type-options"), "nosniff");
  assert.match(img.headers.get("content-security-policy"), /sandbox/);
  assert.match(img.headers.get("cache-control"), /max-age/);
  assert.equal(Buffer.from(await img.arrayBuffer()).subarray(1, 4).toString(), "PNG");
  for (const p of ["/logo/inconnu", "/logo/__proto__", "/logo/", "/logo/../server.js", "/logo/" + me.id + "/x"]) assert.equal((await c.raw(p)).status, 404, p);
}));

test("photo d'offre : servie comme simple image sans en-tête exécutable, 404 si inconnue ou retirée ; une photo de 30 Ko passe la limite de taille", () => withServer(async ({ base }) => {
  const c = new Client(base);
  await signup(c, { shop: { name: "Chez Photo", commune: "Lemba" } });
  const noPic = (await c.call("offer.save", { title: "Riz 25 kg", price: 50000, cur: "FC", unit: "sac", stock: 5, productId: "riz25" })).body.data.offer;
  assert.equal((await c.raw("/img/" + noPic.id)).status, 404, "sans photo : 404");
  const pad = "A".repeat(28000);
  const fake = (await c.call("offer.save", { id: noPic.id, title: "Riz 25 kg", price: 50000, cur: "FC", unit: "sac", stock: 5, image: PNG + pad })).body;
  assert.equal(fake.ok, false, "fausse image refusée");
  const saved = (await c.call("offer.save", { id: noPic.id, title: "Riz 25 kg", price: 50000, cur: "FC", unit: "sac", stock: 5, image: PNG })).body;
  assert.equal(saved.ok, true, JSON.stringify(saved));
  const img = await c.raw("/img/" + noPic.id);
  assert.equal(img.status, 200);
  assert.equal(img.headers.get("content-type"), "image/png");
  assert.equal(img.headers.get("x-content-type-options"), "nosniff");
  assert.match(img.headers.get("content-security-policy"), /sandbox/);
  assert.equal(Buffer.from(await img.arrayBuffer()).subarray(1, 4).toString(), "PNG");
  for (const p of ["/img/inconnu", "/img/__proto__", "/img/", "/img/../server.js", "/img/" + noPic.id + "/x"]) assert.equal((await c.raw(p)).status, 404, p);
  await c.call("offer.delete", { id: noPic.id });
  assert.equal((await c.raw("/img/" + noPic.id)).status, 404, "offre retirée : 404");
}));

test("suivi et paiement par code : 20 essais ratés bloquent l'adresse pendant 15 minutes", () => withServer(async ({ base }) => {
  const c = new Client(base);
  for (let i = 0; i < 20; i++) assert.equal((await c.call("order.track", { code: "ZZZZZZZ" + (i % 9), phone: "0990001111" })).body.error.code, "introuvable");
  const blocked = await c.call("order.track", { code: "AAAAAAAA", phone: "0990001111" });
  assert.equal(blocked.status, 429); assert.equal(blocked.body.error.code, "trop_de_tentatives");
  assert.equal((await c.call("order.pay", { code: "AAAAAAAA", phone: "0990001111", operator: "mpesa", txRef: "REF000001" })).status, 429);
  assert.equal((await c.call("offers")).body.ok, true, "le reste du site reste utilisable");
}));
