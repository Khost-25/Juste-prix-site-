"use strict";
/* Serveur JustePrix : aucune dépendance, Node 22 ou plus récent.
   Il sert les pages, applique les règles de core.js, garde les comptes (mots de passe chiffrés avec scrypt)
   et enregistre tout dans un fichier JSON écrit de façon atomique. */
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { createCore, emptyState, normPhone } = require("./core.js");

const env = process.env;
const PORT = env.PORT === undefined ? 3000 : Number(env.PORT);
const HOST = env.HOST || "0.0.0.0";
const DATA_DIR = path.resolve(env.DATA_DIR || path.join(__dirname, "data"));
const STATE_FILE = path.join(DATA_DIR, "state.json");
const SECURE = env.JP_INSECURE_COOKIES !== "1";        // vrai en ligne (HTTPS) ; "1" seulement pour essayer en local
const TRUST_PROXY = env.TRUST_PROXY === "1";           // "1" si le site est derrière un proxy HTTPS (Hostinger, Netlify, nginx…)
const SESSION_DAYS = 30, MAX_BODY = 48000;   // assez pour un logo de 24 Ko
const DAY = 864e5;

/* ---------- Données ---------- */
function loadState() {
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  if (!fs.existsSync(STATE_FILE)) return emptyState();
  const raw = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
  const base = emptyState();
  for (const k of Object.keys(base)) if (raw[k] !== undefined && typeof raw[k] === typeof base[k]) base[k] = raw[k];
  return base;
}
const state = loadState();
function persist() {
  const tmp = STATE_FILE + "." + process.pid + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(state), { mode: 0o600 });
  fs.renameSync(tmp, STATE_FILE);
}

/* ---------- Mots de passe ---------- */
const SCRYPT = { N: 16384, r: 8, p: 1 };
const secret = p => Buffer.from(String(p).normalize("NFKC"), "utf8");
function hashPassword(p) {
  const salt = crypto.randomBytes(16);
  return `scrypt$${SCRYPT.N}$${salt.toString("base64url")}$${crypto.scryptSync(secret(p), salt, 32, SCRYPT).toString("base64url")}`;
}
function verifyPassword(p, stored) {
  const [kind, n, salt, hash] = String(stored).split("$");
  if (kind !== "scrypt" || Number(n) !== SCRYPT.N || !salt || !hash) return false;
  const want = Buffer.from(hash, "base64url"), got = crypto.scryptSync(secret(p), Buffer.from(salt, "base64url"), want.length, SCRYPT);
  return want.length === got.length && crypto.timingSafeEqual(want, got);
}
const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const random = len => { const b = crypto.randomBytes(len); let s = ""; for (let i = 0; i < len; i++) s += ALPHA[b[i] % ALPHA.length]; return s; };

/* ---------- Configuration du propriétaire ---------- */
let payNumbers = {};
try {
  for (const [k, v] of Object.entries(JSON.parse(env.PAY_NUMBERS || "{}"))) if (typeof v === "string" && /^[+\d ]{8,20}$/.test(v)) payNumbers[k] = v;
} catch { console.error("PAY_NUMBERS n'est pas un JSON valide : les numéros de paiement sont ignorés."); }
const core = createCore({ state, random, hashPassword, verifyPassword, payNumbers });
if (env.ADMIN_PHONE && env.ADMIN_PASSWORD) {
  try { if (core.ensureAdmin(env.ADMIN_PHONE, env.ADMIN_PASSWORD)) persist(); }
  catch (e) { console.error("ADMIN_PHONE ou ADMIN_PASSWORD non valide :", e.message); process.exit(1); }
} else console.error("ADMIN_PHONE et ADMIN_PASSWORD ne sont pas définis : personne ne pourra valider les abonnements.");

/* ---------- Sessions ---------- */
const sha = t => crypto.createHash("sha256").update(t).digest("hex");
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
function sweepSessions() {
  let n = 0;
  for (const [k, s] of Object.entries(state.sessions)) if (!s || Date.now() - s.createdAt > SESSION_DAYS * DAY) { delete state.sessions[k]; n++; }
  if (n) persist();
}
sweepSessions(); setInterval(sweepSessions, 6 * 36e5).unref();
const TOKEN = /^[A-Za-z0-9_-]{43}$/, DEVICE = /^[A-Za-z0-9-]{16,64}$/;

/* ---------- Limitation des tentatives ---------- */
const fails = new Map(), hits = new Map();
function failed(key, max, win) { const e = fails.get(key); if (!e) return false; if (Date.now() - e.t > win) { fails.delete(key); return false; } return e.n >= max; }
function addFail(key, win) { const e = fails.get(key); if (!e || Date.now() - e.t > win) fails.set(key, { n: 1, t: Date.now() }); else e.n++; }
function rate(key, max, win) {
  const t = Date.now(), e = hits.get(key);
  if (!e || t - e.t > win) { hits.set(key, { n: 1, t }); return true; }
  return ++e.n <= max;
}
setInterval(() => { const t = Date.now(); for (const m of [fails, hits]) for (const [k, e] of m) if (t - e.t > 36e5) m.delete(k); }, 6e5).unref();
const LOGIN_WIN = 15 * 60 * 1000;

/* ---------- HTTP ---------- */
const PUBLIC = path.join(__dirname, "public");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
const files = new Map();
for (const f of fs.readdirSync(PUBLIC)) { const ext = path.extname(f); if (TYPES[ext]) files.set("/" + f, { body: fs.readFileSync(path.join(PUBLIC, f)), type: TYPES[ext] }); }
files.set("/", files.get("/index.html"));
const CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";
const baseHeaders = () => ({
  "Content-Security-Policy": CSP, "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "geolocation=(), camera=(), microphone=()", "Cache-Control": "no-store", "Cross-Origin-Opener-Policy": "same-origin",
  ...(SECURE ? { "Strict-Transport-Security": "max-age=15552000" } : {}),
});
const parseCookies = h => { const o = Object.create(null); String(h || "").split(";").forEach(p => { const i = p.indexOf("="); if (i > 0) o[p.slice(0, i).trim()] = p.slice(i + 1).trim(); }); return o; };
const cookie = (name, value, maxAge) => `${name}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${SECURE ? "; Secure" : ""}`;
const clientIp = req => TRUST_PROXY ? (String(req.headers["x-forwarded-for"] || "").split(",").pop().trim() || req.socket.remoteAddress) : req.socket.remoteAddress;

function send(res, status, body, extra = {}) {
  const isJson = typeof body !== "string" && !Buffer.isBuffer(body);
  const data = isJson ? JSON.stringify(body) : body;
  res.writeHead(status, { ...baseHeaders(), "Content-Type": isJson ? "application/json; charset=utf-8" : "text/plain; charset=utf-8", ...extra });
  res.end(data);
}
const problem = (code, message) => ({ ok: false, error: { code, message } });

function readBody(req) {
  return new Promise((resolve, reject) => {
    const parts = []; let size = 0, over = false;
    req.on("data", c => { size += c.length; if (size > MAX_BODY) over = true; else parts.push(c); });
    req.on("end", () => over ? reject(Object.assign(new Error("trop gros"), { status: 413 })) : resolve(Buffer.concat(parts).toString("utf8")));
    req.on("error", reject);
  });
}

async function api(req, res) {
  if (req.method !== "POST") return send(res, 405, problem("methode", "Méthode non permise."), { Allow: "POST" });
  const origin = req.headers.origin;
  let crossOrigin = false;
  try { crossOrigin = !!origin && new URL(origin).host !== req.headers.host; } catch { crossOrigin = true; }
  const site = req.headers["sec-fetch-site"];
  if (req.headers["x-justeprix"] !== "1" || crossOrigin || (site && site !== "same-origin" && site !== "none")) return send(res, 403, problem("interdit", "Requête refusée."));
  if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) return send(res, 415, problem("invalide", "Format non accepté."));
  if (Number(req.headers["content-length"]) > MAX_BODY) { res.once("finish", () => req.destroy()); return send(res, 413, problem("invalide", "Demande trop volumineuse."), { Connection: "close" }); }
  const ip = clientIp(req);
  if (!rate("api:" + ip, 300, 60000)) return send(res, 429, problem("trop_de_requetes", "Trop de demandes. Patientez une minute."), { "Retry-After": "60" });

  let body;
  try { body = JSON.parse(await readBody(req)); }
  catch (e) {
    if (!e.status) return send(res, 400, problem("invalide", "Demande illisible."));
    res.once("finish", () => req.destroy());
    return send(res, 413, problem("invalide", "Demande trop volumineuse."), { Connection: "close" });
  }
  if (!body || typeof body !== "object" || Array.isArray(body) || typeof body.action !== "string") return send(res, 400, problem("invalide", "Demande non valide."));

  const jar = parseCookies(req.headers.cookie), headers = [];
  let deviceId = DEVICE.test(jar.jp_dev || "") ? jar.jp_dev : null;
  if (!deviceId) { deviceId = crypto.randomBytes(24).toString("hex"); headers.push(cookie("jp_dev", deviceId, 10 * 365 * 86400)); }
  const token = TOKEN.test(jar.jp_sid || "") ? jar.jp_sid : null, sess = token && has(state.sessions, sha(token)) ? state.sessions[sha(token)] : null;
  const live = sess && Date.now() - sess.createdAt <= SESSION_DAYS * DAY ? sess : null;

  const phoneKey = body.action === "login" && body.data ? normPhone(String(body.data.phone ?? "")) || "?" : "";
  if (body.action === "login") {
    if (failed(`l:${ip}:${phoneKey}`, 8, LOGIN_WIN) || failed(`i:${ip}`, 60, LOGIN_WIN))
      return send(res, 429, problem("trop_de_tentatives", "Trop de tentatives. Réessayez dans 15 minutes."), { "Retry-After": "900", "Set-Cookie": headers });
  }
  const byCode = body.action === "order.track" || body.action === "order.pay";
  if (byCode && failed("t:" + ip, 20, LOGIN_WIN)) return send(res, 429, problem("trop_de_tentatives", "Trop d'essais. Réessayez dans 15 minutes."), { "Retry-After": "900", "Set-Cookie": headers });
  if (body.action === "register" && !rate("reg:" + ip, 20, 36e5)) return send(res, 429, problem("trop_de_requetes", "Trop de comptes créés depuis cette connexion. Réessayez plus tard."), { "Retry-After": "3600" });

  const r = core.call(body.action, body.data === undefined ? {} : body.data, { userId: live ? live.userId : null, deviceId });
  if (body.action === "login") { if (r.ok) fails.delete(`l:${ip}:${phoneKey}`); else if (r.error.code === "identifiants") { addFail(`l:${ip}:${phoneKey}`, LOGIN_WIN); addFail(`i:${ip}`, LOGIN_WIN); } }

  if (byCode && !r.ok && r.error.code === "introuvable") addFail("t:" + ip, LOGIN_WIN);
  let changed = r.changed;
  if (r.session) {
    if (token) delete state.sessions[sha(token)];
    if (r.session.renew) for (const [k, s] of Object.entries(state.sessions)) if (s.userId === r.session.userId) delete state.sessions[k];
    if (r.session.userId) {
      const fresh = crypto.randomBytes(32).toString("base64url");
      state.sessions[sha(fresh)] = { userId: r.session.userId, createdAt: Date.now() };
      headers.push(cookie("jp_sid", fresh, SESSION_DAYS * 86400));
    } else headers.push(cookie("jp_sid", "", 0));
    changed = true;
  }
  if (changed) persist();
  const { changed: _c, session: _s, ...out } = r;
  send(res, 200, out, headers.length ? { "Set-Cookie": headers } : {});
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://x"), pathname = url.pathname;
    if (pathname === "/api") return await api(req, res);
    if (pathname === "/healthz") return send(res, 200, "ok");
    const lg = /^\/(logo|img)\/([A-Za-z0-9]{1,40})$/.exec(pathname);
    if (lg) {
      const data = req.method === "GET" || req.method === "HEAD" ? (lg[1] === "logo" ? core.logo(lg[2]) : core.image(lg[2])) : null, m = data && /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(data);
      if (!m) return send(res, 404, "Image introuvable.");
      res.writeHead(200, { ...baseHeaders(), "Content-Type": m[1], "Cache-Control": "public, max-age=86400", "Content-Security-Policy": "default-src 'none'; sandbox", "Cross-Origin-Resource-Policy": "same-origin" });
      return res.end(req.method === "HEAD" ? undefined : Buffer.from(m[2], "base64"));
    }
    if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "Méthode non permise.", { Allow: "GET, HEAD" });
    const f = has(Object.fromEntries(files), pathname) ? files.get(pathname) : null;
    if (!f) return send(res, 404, "Page introuvable.");
    res.writeHead(200, { ...baseHeaders(), "Content-Type": f.type, "Cache-Control": "no-cache" });
    res.end(req.method === "HEAD" ? undefined : f.body);
  } catch (e) {
    console.error(new Date().toISOString(), e.stack || e);
    if (!res.headersSent) send(res, 500, problem("interne", "Erreur du serveur. Réessayez plus tard."));
    else res.end();
  }
});
server.requestTimeout = 15000; server.headersTimeout = 10000; server.keepAliveTimeout = 5000;
server.listen(PORT, HOST, () => console.log(JSON.stringify({ listening: server.address().port, secureCookies: SECURE })));
for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => { server.close(); process.exit(0); });
