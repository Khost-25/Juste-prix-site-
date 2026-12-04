/* ---------- Sources : [média, date de publication ou de relevé, lien] ---------- */
const A = "https://acp.cd/business/";
const S = {
  okapi1108:["Radio Okapi","2026-11-08","https://www.radiookapi.net/2026/11/08/actualite/economie/la-hausse-des-prix-des-denrees-alimentaires-fragilise-menages-et"],
  actu1123:["Actualité.cd","2026-11-23","https://actualite.cd/index.php/2026/11/23/prix-des-denrees-alimentaires-kinshasa-une-enquete-de-terrain-revele-des-ecarts-entre"],
  acp1029:["ACP","2026-10-29",A+"kinshasa-hausse-du-prix-dun-carton-de-cuisses-de-poulet-sur-le-marche/"],
  acp1021:["ACP","2026-10-21",A+"kinshasa-hausse-de-14-du-prix-dun-bidon-dhuile-de-palme/"],
  nz0916:["Nzadi News","2026-09-16","https://nzadinews.net/kinshasa-le-sac-de-braise-passe-de-78-000-a-75-000-francs-dans-des-depots-de-ngaliema/"],
  nz0907:["Nzadi News","2026-09-07","https://nzadinews.net/kinshasa-riz-semoule-lait-et-huile-rencherissent-le-panier-des-menages/"],
  nz0905:["Nzadi News","2026-09-05","https://nzadinews.net/huile-de-palme-a-kinshasa-le-bidon-recule-a-matadi-kibala-pas-partout/"],
  acp0615:["ACP","2026-06-15",A+"panier-de-la-menagere-hausse-de-prix-des-produits-sur-les-marches-de-kinshasa-2/"],
  acp0504:["ACP","2026-05-04",A+"panier-de-la-menagere-hausse-de-prix-des-produits-sur-les-marches-de-kinshasa/"],
  okapi0429:["Radio Okapi","2026-04-29","https://www.radiookapi.net/2026/04/29/actualite/societe/lanarchie-des-tarifs-du-transport-en-commun-penalise-les-habitants-de"],
  acp0416:["ACP","2026-04-16","https://acp.cd/economie/rdc-adoption-de-nouvelles-structures-des-prix-des-produits-petroliers-en-zones-dapprovisionnement/"],
  acp0323k:["ACP","2026-03-23",A+"kinshasa-hausse-de-33-du-prix-dun-litre-de-carburant/"],
  acp0323:["ACP","2026-03-23",A+"kinshasa-baisse-de-5-du-prix-dun-sac-de-mais-sur-les-marches/"],
  acp0317:["ACP","2026-03-17",A+"panier-de-la-menagere-baisse-des-prix-des-produits-sur-les-marches-de-kinshasa/"],
  acp0302c:["ACP","2026-03-02",A+"kinshasa-hausse-du-prix-du-sac-de-ciment-gris-sur-le-marche/"],
  acp0302:["ACP","2026-03-02",A+"kinshasa-baisse-des-prix-de-certains-produits-de-premiere-necessite-sur-les-marches-3/"],
  acp0114:["ACP","2026-01-14",A+"kinshasa-hausse-de-14-du-prix-du-ciment-gris-sur-le-marche/"],
  acp1229:["ACP","2025-12-29",A+"kinshasa-baisse-de-5-du-prix-de-farine-de-froment-sur-les-marches/"],
  bcc:["Banque centrale du Congo (taux)","2026-12-01","https://www.bcc.cd/operations-et-marches/domaine-operationnel/operations-de-change/cours-de-change"],
  acpTaux:["ACP (taux parallèle)","2026-11-15","https://acp.cd/economie/marche-des-changes-en-rdc-appreciation-du-franc-congolais-de-038-a-linterbancaire/"]
};

/* ---------- Relevés ---------- */
const CATS = {base:"Aliments",huile:"Huiles",viande:"Viande et poisson",lait:"Lait",menage:"Ménage",energie:"Énergie",btp:"Construction",transport:"Transport"};
const KIN = "Marchés de Kinshasa";
/* o(date, source, prix, lieu, extra) */
const o = (d,s,lo,place=KIN,x={}) => ({d,s,lo,hi:lo,place,...x});
const P = [];
const add = (cat,id,name,unit,alias,obs,x={}) => P.push({cat,id,name,unit,alias,obs,...x});
const per = (cat,id,name,unit,alias,from,div,b) => P.push({cat,id,name,unit,alias,from,div,q:1,b});

add("base","riz25","Riz, sac de 25 kg (toutes marques)","sac de 25 kg","loso riz",[
  o("2026-11-23","actu1123",70000,"Grand Marché",{brand:"marque non précisée",pub:1,k:"gm",approx:1}),
  o("2026-11-11","actu1123",44270,"Mombele, Limete",{brand:"Éléphant",k:"mombele"}),
  o("2026-09-07","nz0907",49900,KIN,{brand:"Lion",k:"lion"})],{q:25,b:"kg",note:"Le 11 novembre à Mombele, les marques Super Tiger et Crown dépassaient 50 000 FC."});
per("base","rizkg","Riz, au kilo (calculé)","1 kg","loso riz kilo","riz25",25,"kg");
add("base","rizlion","Riz Lion, sac de 25 kg","sac de 25 kg","loso riz lion",[
  o("2025-12-29","acp1229",54000),o("2026-03-02","acp0302",46000),o("2026-05-04","acp0504",47000,"Gambela"),
  o("2026-06-15","acp0615",48000,"Marché central"),o("2026-09-07","nz0907",49900)],{q:25,b:"kg",chart:1});
add("base","rizmes","Riz Lion, une mesure au détail","1 mesure","loso riz mesure gobelet ekolo detail",[
  o("2026-06-15","acp0615",1500,"Rond-point Ngaba"),o("2026-07-27","nz0907",1500),o("2026-09-07","nz0907",1700)],{chart:1});
add("base","semmes","Semoule de maïs, la mesure « ekolo »","1 mesure","fufu semoule mais ekolo farine",[
  o("2026-03-02","acp0302",2500),o("2026-03-17","acp0317",2500,"Matadi-Kibala"),
  o("2026-06-15","acp0615",2000,"Rond-point Ngaba",{hi:2500}),o("2026-07-27","nz0907",2500),o("2026-09-07","nz0907",3000)],{chart:1});
add("base","sem25","Semoule de maïs, sac de 25 kg","sac de 25 kg","fufu semoule mais farine",[
  o("2026-03-17","acp0317",42750,"Matadi-Kibala"),
  o("2026-05-04","acp0504",32000,KIN,{brand:"de Lufu",k:"a"}),o("2026-05-04","acp0504",45500,KIN,{brand:"Rose Bien",k:"b"}),
  o("2026-05-04","acp0504",47000,KIN,{brand:"Lion",k:"c"}),o("2026-05-04","acp0504",49000,KIN,{brand:"Master Plus",k:"d"})],{q:25,b:"kg"});
add("base","fufu","Farine de manioc (fufu), le sac","sac, poids non précisé","fufu manioc farine",[
  o("2026-11-08","okapi1108",420000,"Gambela, Kasa-Vubu",{pub:1})],{note:"Selon les commerçants, le sac coûtait 220 000 FC un an plus tôt."});
add("base","sucre5","Sucre, sachet de 5 kg","sachet de 5 kg","sukali sucre",[
  o("2026-11-08","okapi1108",17550,"Gambela, Kasa-Vubu",{pub:1})],{q:5,b:"kg"});
per("base","sucrekg","Sucre, au kilo (calculé)","1 kg","sukali sucre kilo","sucre5",5,"kg");
add("base","sucre50","Sucre, sac de 50 kg","sac de 50 kg","sukali sucre",[
  o("2025-12-29","acp1229",125000),o("2026-03-23","acp0323",125000)],{q:50,b:"kg"});
add("base","sel","Sel, sac de 10 kg","sac de 10 kg","mungwa sel",[
  o("2025-12-29","acp1229",18000),o("2026-03-23","acp0323",17000)],{q:10,b:"kg"});
add("base","froment","Farine de froment locale, sac de 45 kg","sac de 45 kg","farine froment ble pain beignet mikate",[
  o("2025-12-29","acp1229",95000),o("2026-03-23","acp0323",90000)],{q:45,b:"kg"});
add("base","haricot","Haricots de Goma, un kopo","1 kopo","madesu haricot mesure",[
  o("2026-03-02","acp0302",3000),o("2026-05-04","acp0504",3000),o("2026-06-15","acp0615",4500,"UPN"),
  o("2026-07-27","nz0907",3800),o("2026-09-07","nz0907",3300)],{chart:1});
add("base","spaghetti","Spaghetti, le carton","carton","spaghetti pates",[o("2025-12-29","acp1229",29500)]);
add("base","tomate","Tomate concentrée Lion, carton 100 × 70 g","carton 100 × 70 g","tomate conserve boite",[
  o("2025-12-29","acp1229",38000),o("2026-03-23","acp0323",39200)]);

add("huile","huile5","Huile végétale, bidon de 5 L","bidon de 5 L","mafuta huile regina",[
  o("2025-12-29","acp1229",27000,KIN,{brand:"Regina"}),o("2026-03-02","acp0302",25100,KIN,{brand:"Regina"}),
  o("2026-03-23","acp0323",24000,KIN,{brand:"Regina"}),o("2026-05-04","acp0504",25100,KIN,{brand:"Regina"}),
  o("2026-06-15","acp0615",26000,"Marché central",{brand:"Regina"}),o("2026-07-27","nz0907",25500,KIN,{brand:"Regina"}),
  o("2026-09-07","nz0907",26000,KIN,{brand:"Regina"}),o("2026-11-08","okapi1108",34500,"Gambela, Kasa-Vubu",{brand:"marque non précisée",pub:1})],
  {q:5,b:"L",chart:1,note:"Le dernier relevé ne précise pas la marque. Les précédents concernent Regina."});
per("huile","huilel","Huile végétale, au litre (calculé)","1 L","mafuta huile litre","huile5",5,"L");
const reg = (id,l,v,extra=[]) => add("huile",id,`Huile Regina, bidon de ${l} L`,`bidon de ${l} L`,"mafuta huile regina vegetale",[
  o("2026-03-02","acp0302",v[0]),o("2026-05-04","acp0504",v[1]),o("2026-06-15","acp0615",v[2],"Marché central"),
  o("2026-07-27","nz0907",v[3]),o("2026-09-07","nz0907",v[4]),...extra],{q:l,b:"L",chart:1});
reg("reg10",10,[45050,45050,45500,45500,46500]);
reg("reg15",15,[65250,66300,67000,67900,69000]);
reg("reg25",25,[98750,109500,110000,111400,115700],[o("2026-10-21","acp1021",135000,"Kinshasa",{pub:1})]);
add("huile","palme5","Huile de palme, bidon de 5 L","bidon de 5 L","mafuta ya mbila huile palme",[
  o("2026-08-10","nz0905",22000,"Matadi-Kibala"),o("2026-09-03","nz0905",18000,"Matadi-Kibala",{hi:19000}),
  o("2026-09-19","acp1021",18000,"Zigida"),o("2026-10-21","acp1021",20000,"Zigida")],{q:5,b:"L"});
add("huile","palme25","Huile de palme, bidon de 25 L","bidon de 25 L","mafuta ya mbila huile palme",[
  o("2026-08-10","nz0905",65000,"Matadi-Kibala"),o("2026-09-03","nz0905",55000,"Matadi-Kibala"),
  o("2026-09-19","acp1021",57000,"Zigida"),o("2026-10-21","acp1021",65000,"Zigida")],{q:25,b:"L"});
per("huile","palmel","Huile de palme, au litre (calculé)","1 L","mafuta ya mbila huile palme litre","palme25",25,"L");

const carton = (id,name,w,alias,a,b) => add("viande",id,name,w?`carton de ${w} kg`:"carton, poids non précisé",alias,[
  o("2026-10-06","acp1029",a),o("2026-10-29","acp1029",b)],w?{q:w,b:"kg"}:{});
carton("cuisses","Cuisses de poulet à rôtir, carton de 10 kg",10,"soso nsoso poulet cuisse",56000,64000);
per("viande","cuisseskgc","Cuisses à rôtir, au kilo (calculé)","1 kg","soso nsoso poulet cuisse kilo","cuisses",10,"kg");
carton("poulet","Poulets nus Palmali, carton de 10 kg",10,"soso nsoso poulet entier",72200,83000);
carton("wilki","Poulets Wilki, carton de 12 kg (10 pièces)",12,"soso nsoso poulet entier",132000,148000);
carton("chinchard","Chinchard (Thomson), carton de 20 kg",20,"mbisi mpiodi poisson thomson chinchard",203000,210000);
per("viande","chinchkg","Chinchard, au kilo (calculé)","1 kg","mbisi mpiodi poisson thomson kilo","chinchard",20,"kg");
carton("gesiers","Gésiers, carton de 10 kg",10,"gesier poulet",65000,80000);
carton("porc","Pieds de porc (makoso), carton de 10 kg",10,"makoso porc ngulu pied",42500,51000);
carton("sale","Poisson salé, le carton",0,"mbisi poisson sale makayabu",218000,230000);
carton("tilapia","Tilapia, le carton",0,"mbisi poisson tilapia",50600,56800);
add("viande","cuisseskg","Cuisses de poulet à bouillir, au kilo","1 kg","soso nsoso poulet cuisse kilo",[
  o("2026-03-02","acp0302",8500),o("2026-05-04","acp0504",7000,"Grand Marché, chambre froide")],{q:1,b:"kg"});
add("viande","dinde","Dindon, au kilo","1 kg","dinde dindon",[
  o("2026-03-02","acp0302",7500),o("2026-05-04","acp0504",8500,"Grand Marché, chambre froide")],{q:1,b:"kg"});
add("viande","maquereau","Maquereau, au kilo","1 kg","mbisi poisson maquereau",[o("2026-05-04","acp0504",8500,"Grand Marché, chambre froide")],{q:1,b:"kg"});
add("viande","sardines","Sardines Anny, le carton","carton","sardine conserve mbisi",[
  o("2025-12-29","acp1229",113000),o("2026-03-17","acp0317",110900,"Marché central"),o("2026-03-23","acp0323",115000)]);

const bh = (id,name,unit,q,v) => add("lait",id,name,unit,"miliki lait poudre belle hollandaise",[
  o("2026-03-02","acp0302",v[0]),o("2026-05-04","acp0504",v[1],"Matadi-Kibala"),o("2026-06-15","acp0615",v[2],"Marché central"),
  o("2026-07-27","nz0907",v[3]),o("2026-09-07","nz0907",v[4])],{chart:1,q,b:"kg"});
bh("bh25","Lait en poudre Belle Hollandaise, 2,5 kg","boîte de 2,5 kg",2.5,[67800,69800,71000,66800,68750]);
bh("bh900","Lait en poudre Belle Hollandaise, 900 g","boîte de 900 g",0.9,[25400,26200,27500,26000,26980]);
add("lait","nido","Lait en poudre Nido, 400 g","boîte de 400 g","miliki lait poudre nido",[
  o("2026-05-04","acp0504",12300,"Matadi-Kibala"),o("2026-06-15","acp0615",13250,"Marché central")]);

add("menage","savon","Savon Le Coq, le carton","carton","sabuni savon coq lessive",[
  o("2025-12-29","acp1229",23000),o("2026-03-17","acp0317",24500,"Marché central"),o("2026-03-23","acp0323",25500)]);
add("menage","dentifrice","Dentifrice Maxam, le paquet","paquet","dentifrice maxam",[
  o("2025-12-29","acp1229",10500),o("2026-03-23","acp0323",10000)]);

add("energie","essence","Essence à la pompe, le litre","1 L","essence carburant station petrole",[
  o("2026-04-16","acp0416",2640,"Stations, zone Ouest",{pub:1})],{q:1,b:"L",official:1,note:"Avant le 16 avril : 2 440 FC. Aucune révision plus récente trouvée au 1er décembre."});
add("energie","gasoil","Gasoil à la pompe, le litre","1 L","gasoil mazout diesel carburant",[
  o("2026-04-16","acp0416",2635,"Stations, zone Ouest",{pub:1})],{q:1,b:"L",official:1,note:"Avant le 16 avril : 2 430 FC. Aucune révision plus récente trouvée au 1er décembre."});
add("energie","kadhafi","Essence chez les revendeurs, le litre","1 L","essence kadhafi carburant noir",[
  o("2026-03-23","acp0323k",4000,"Revendeurs de rue",{pub:1})],{q:1,b:"L",note:"Relevé pendant des tensions d'approvisionnement. Il était passé de 3 000 à 4 000 FC."});
add("energie","braise","Braise (makala), le sac","sac, poids non précisé","makala braise charbon",[
  o("2025-12-29","acp1229",80000),o("2026-03-23","acp0323",85000),o("2026-09-13","nz0916",75000,"Dépôts de Ngaliema")]);

add("btp","ciment","Ciment gris, sac de 50 kg","sac de 50 kg","ciment construction lukala",[
  o("2025-12-10","acp0114",21000),o("2026-01-14","acp0114",24000,KIN,{pub:1}),o("2026-02-01","acp0302c",26000)],{chart:1});
add("btp","brique","Brique pleine, la pièce","1 pièce","brique construction",[o("2026-03-02","acp0302c",4000,KIN,{pub:1})]);
add("btp","briquec","Brique creuse, la pièce","1 pièce","brique construction bloc",[o("2026-03-02","acp0302c",2500,KIN,{pub:1})]);

add("transport","busam","Bus Kintambo-Magasin → UPN, le matin","1 trajet","transport bus course taxi",[
  o("2026-04-28","okapi0429",1000,"Kintambo-Magasin → UPN",{hi:1500})]);
add("transport","buspm","Bus Kintambo-Magasin → UPN, fin de journée","1 trajet","transport bus course taxi embouteillage soir",[
  o("2026-04-28","okapi0429",3000,"Kintambo-Magasin → UPN",{hi:4000})],{note:"L'article indique 3 000 à 4 000 FC, parfois davantage."});

const BY = Object.assign(Object.create(null),Object.fromEntries(P.map(p => [p.id,p])));

/* ---------- Outils ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const load = (k,d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const save = (k,v) => { try { localStorage.setItem(k,JSON.stringify(v)); } catch {} };
const D = iso => new Date(iso+"T12:00:00");
const now = new Date(); now.setHours(12,0,0,0);
const isoToday = [now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
const age = iso => Math.max(0,Math.round((now-D(iso))/864e5));
const day = iso => iso.split("-").reverse().join("/");
const nf = new Intl.NumberFormat("fr-FR",{maximumFractionDigits:0});
const uf = new Intl.NumberFormat("fr-FR",{minimumFractionDigits:2,maximumFractionDigits:2});
const fc = v => nf.format(Math.round(v));
const RATES = {bcc:2266.94,par:2326.95};
let rateKey = load("jp-rate","bcc"), rateOwn = load("jp-rate-own",0);
const rate = () => rateKey==="own" && rateOwn>=100 ? rateOwn : (RATES[rateKey] || RATES.bcc);
const usd = v => uf.format(v/rate())+" $";
const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();

function evaluate(p){
  if (p.from){
    const e = evaluate(BY[p.from]);
    let conf = e.kind==="est" ? Math.min(e.conf,1) : (age(e.date)<=60 ? 1 : 0);
    return {kind:"est",derived:true,v:e.v/p.div,lo:e.lo/p.div,hi:e.hi/p.div,date:e.date,pub:e.pub,win:e.win,conf};
  }
  const obs = [...p.obs].sort((a,b) => a.d.localeCompare(b.d));
  const last = obs[obs.length-1];
  const bySeries = new Map();
  obs.filter(x => (D(last.d)-D(x.d))/864e5 <= 30).forEach(x => bySeries.set(x.k||"_",x));
  const win = [...bySeries.values()];
  const lo = Math.min(...win.map(x=>x.lo)), hi = Math.max(...win.map(x=>x.hi));
  const mids = win.map(x => (x.lo+x.hi)/2).sort((a,b)=>a-b), n = mids.length;
  const v = n%2 ? mids[(n-1)/2] : (mids[n/2-1]+mids[n/2])/2;
  const out = {kind:n>1?"est":"found",v,lo,hi,date:last.d,pub:last.pub,win};
  if (n>1){
    const spread = (hi-lo)/v;
    let c = n>=3 && spread<=.2 ? 2 : spread<=.35 ? 1 : 0;
    if (age(last.d)>30) c = Math.max(0,c-1);
    if (age(last.d)>90) c = 0;
    out.conf = c;
  }
  return out;
}
const CONF = ["faible","moyenne","élevée"];
const src = k => `<a href="${S[k][2]}" target="_blank" rel="noopener">${S[k][0]}</a>`;
const priceText = e => e.kind==="found" && e.lo!==e.hi ? `${fc(e.lo)} – ${fc(e.hi)} FC` : `${e.kind==="est"?"≈ ":""}${fc(e.v)} FC`;

/* ---------- Liste des prix ---------- */
let cat = "all"; const open = new Set(); let reports = [];

function tags(p,e){
  let h = e.kind==="est" ? `<span class="tag est">Estimé</span><span class="tag est">Confiance ${CONF[e.conf]}</span>` : `<span class="tag ok">Trouvé</span>`;
  if (p.official) h += `<span class="tag ok">Tarif officiel</span>`;
  else if (age(e.date)>30) h += `<span class="tag old">Ancien · ${age(e.date)} jours</span>`;
  const n = reports.filter(r => r.productId===p.id).length;
  if (n) h += `<span class="tag com">${n} signalé${n>1?"s":""}</span>`;
  return h;
}
function metaLine(p,e){
  if (e.derived) return `Calculé depuis « ${esc(BY[p.from].unit)} » · relevé le ${day(e.date)}`;
  if (e.kind==="est") return `Médiane de ${e.win.length} relevés · le plus récent le ${day(e.date)}`;
  const x = e.win[0];
  return `${esc(x.place)} · ${x.pub?"publié":"relevé"} le ${day(x.d)} · ${src(x.s)}`;
}
function chart(p){
  const obs = [...p.obs].sort((a,b)=>a.d.localeCompare(b.d));
  if (!p.chart || obs.length<3) return "";
  const val = x => (x.lo+x.hi)/2, t0 = D(obs[0].d), t1 = D(obs[obs.length-1].d);
  const min = Math.min(...obs.map(val)), max = Math.max(...obs.map(val)), span = max-min || 1;
  const X = x => 52 + (D(x.d)-t0)/(t1-t0)*256, Y = v => 82 - (v-min)/span*62;
  const grid = [...new Set([min,max])].map(v => `<line x1="52" x2="312" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="44" y="${Y(v)+4}" text-anchor="end">${fc(v)}</text>`).join("");
  const dots = obs.map(x => `<circle cx="${X(x)}" cy="${Y(val(x))}" r="4" fill="var(--chart)" stroke="var(--surface)" stroke-width="2"/><circle cx="${X(x)}" cy="${Y(val(x))}" r="12" fill="transparent" data-tip="${day(x.d)} : ${fc(x.lo)}${x.hi!==x.lo?" à "+fc(x.hi):""} FC"><title>${day(x.d)} : ${fc(val(x))} FC</title></circle>`).join("");
  const last = obs[obs.length-1];
  return `<div class="chart"><strong>Évolution (FC)</strong>
  <svg viewBox="0 0 320 104" role="img" aria-label="Évolution du prix du ${day(obs[0].d)} au ${day(last.d)}, détail dans le tableau">${grid}
  <polyline fill="none" stroke="var(--chart)" stroke-width="2" stroke-linejoin="round" points="${obs.map(x=>X(x)+","+Y(val(x))).join(" ")}"/>${dots}
  <text class="val" x="312" y="12" text-anchor="end">Dernier : ${fc(val(last))}</text>
  <text x="52" y="101">${day(obs[0].d)}</text><text x="312" y="101" text-anchor="end">${day(last.d)}</text></svg>
  <p class="note tip">Touchez un point pour voir sa date et son prix.</p></div>`;
}
function method(p,e){
  if (e.derived) return `Prix de « ${esc(BY[p.from].name)} » (${priceText(evaluate(BY[p.from]))}) divisé par ${p.div}. L'achat au détail peut coûter plus cher : le 7 septembre, l'huile Regina revenait à 5 200 FC le litre en 5 L contre 4 628 FC en 25 L.`;
  if (e.kind==="est") return `Médiane des relevés pris à 30 jours d'écart au plus : de ${fc(e.lo)} à ${fc(e.hi)} FC.`;
  return "Dernier prix publié que nous avons retenu pour cet article.";
}
function detail(p,e){
  const base = p.from ? BY[p.from] : p;
  const rows = [...base.obs].sort((a,b)=>b.d.localeCompare(a.d)).map(x => `<tr><td>${day(x.d)}${x.pub?"<br><span class='note'>publication</span>":""}</td><td>${esc(x.place)}${x.brand?"<br><span class='note'>"+esc(x.brand)+"</span>":""}</td><td class="num">${x.approx?"environ ":""}${fc(x.lo)}${x.hi!==x.lo?" – "+fc(x.hi):""}</td><td>${src(x.s)}</td></tr>`).join("");
  const unit = p.q && p.b && !p.from && p.q!==1 ? `<p>Soit environ <strong>${fc(e.v/p.q)} FC par ${p.b==="L"?"litre":"kilo"}</strong> dans ce format (calculé).</p>` : "";
  const calc = p.q && p.b ? `<div class="calc"><label for="c-${p.id}">Autre quantité (${p.b})</label><input id="c-${p.id}" data-calc="${p.id}" type="number" min="0.1" max="10000" step="any" inputmode="decimal" value="${p.q===1?3:1}"><output id="o-${p.id}">${calcText(p,p.q===1?3:1)}</output><button data-addq="${p.id}">Ajouter cette quantité</button></div>` : "";
  const com = reports.filter(r => r.productId===p.id);
  return `<div class="detail"><p>${method(p,e)}</p>${base.note?`<p class="note">${esc(base.note)}</p>`:""}${unit}${calc}${p.from?"":chart(p)}
  ${marketBlock(p)}
  <div class="scroll"><table><caption class="note" style="text-align:left">${p.from?"Relevés utilisés pour le calcul (format d'origine)":"Tous les relevés retenus"}, en FC</caption><thead><tr><th>Date</th><th>Lieu</th><th>Prix</th><th>Source</th></tr></thead><tbody>${rows}</tbody></table></div>
  ${com.length?`<h3>Signalés par des utilisateurs</h3>${com.map(reportCard).join("")}`:""}
  <div><button data-report="${p.id}">Signaler un prix pour cet article</button></div></div>`;
}
function calcText(p,a){
  if (!(a>0 && a<=10000)) return "Entrez une quantité entre 0,1 et 10 000.";
  const e = evaluate(p), k = a/p.q;
  return `≈ ${fc(e.v*k)} FC (${usd(e.v*k)}), estimation`;
}
function card(p){
  const e = evaluate(p), isOpen = open.has(p.id), txt = priceText(e);
  return `<article class="item"><div class="row">${ART.art(ART.kind({productId:p.id,cat:p.cat,name:p.name}),"sm")}<div class="grow"><div class="head"><div><div class="name">${esc(p.name)}</div><div class="meta">${metaLine(p,e)}</div></div>
  <div class="price${txt.length>14?" wide":""}">${txt}<small>${usd(e.v)}${e.kind==="est"&&e.lo!==e.hi?`<br>de ${fc(e.lo)} à ${fc(e.hi)}`:""}</small></div></div></div></div>
  <div class="tags">${tags(p,e)}</div>
  <div class="actions"><button class="main" data-add="${p.id}">Ajouter à mes courses</button><button data-open="${p.id}" aria-expanded="${isOpen}">${isOpen?"Fermer":"Détails et sources"}</button></div>
  ${isOpen?detail(p,e):""}</article>`;
}
function matches(p,q){
  const hay = norm(`${p.name} ${p.alias} ${CATS[p.cat]}`).split(/[^a-z0-9]+/);
  return q.every(t => hay.some(w => w.startsWith(t) || (t.length>3 && t.endsWith("s") && w.startsWith(t.slice(0,-1)))));
}
function renderPrices(){
  const raw = activeQuery;
  const q = norm(raw).split(/[^a-z0-9]+/).filter(t => t.length>1 && !["de","du","la","le","les","un","une","prix"].includes(t));
  const list = P.filter(p => (cat==="all"||p.cat===cat) && matches(p,q));
  const recent = list.filter(p => age(evaluate(p).date)<=30).length;
  $("summary").textContent = list.length ? `${list.length} article${list.length>1?"s":""}, dont ${recent} avec un relevé de 30 jours au plus. Relevés réunis le 30/11/2026.` : "";
  if (!list.length){
    const g = "https://www.google.com/search?q=";
    const inCat = cat!=="all" && P.some(p => matches(p,q));
    $("results").innerHTML = `<div class="empty"><h3>Prix non disponible</h3><p>Aucun relevé retenu pour « ${esc(raw)} »${cat!=="all"?" dans cette catégorie":""}.</p>
    ${inCat?`<div><button data-all>Chercher dans toutes les catégories</button></div>`:""}
    <p><a href="${g+encodeURIComponent("prix "+raw+" Kinshasa 2026")}" target="_blank" rel="noopener">Chercher sur le web</a><br>
    <a href="${g+encodeURIComponent("site:acp.cd Kinshasa prix "+raw)}" target="_blank" rel="noopener">Chercher dans les articles de l'ACP</a><br>
    <a href="${g+encodeURIComponent("site:radiookapi.net Kinshasa prix "+raw)}" target="_blank" rel="noopener">Chercher dans Radio Okapi</a></p>
    <div class="actions"><button data-act="find-offers" data-q="${esc(raw)}">Voir en boutique</button><a class="btn" href="#magasins">Magasins à Kinshasa</a><button class="main" data-report="" data-name="${esc(raw)}">Signaler ce prix</button></div></div>`;
    return;
  }
  const newestFirst = (a,b) => evaluate(b).date.localeCompare(evaluate(a).date);
  $("results").innerHTML = (cat==="all" && !q.length ? [...list].sort(newestFirst) : list).map(card).join("");
}

/* ---------- Courses ---------- */
let basket = load("jp-list",[]);
if (!Array.isArray(basket)) basket = [];
basket = basket.filter(i => i && BY[i.id] && i.n>0);
let askClear = false;
const lineOf = i => { const p = BY[i.id], e = evaluate(p), k = i.byQty ? i.n/p.q : i.n; return {p,e,v:e.v*k,lo:e.lo*k,hi:e.hi*k}; };
const label = (i,p) => i.byQty ? `${String(i.n).replace(".",",")} ${p.b}` : `${i.n} × ${p.unit}`;
function addItem(id,n,byQty){
  const f = basket.find(i => i.id===id && !!i.byQty===byQty);
  if (f) f.n = Math.min(10000,Math.round((f.n+n)*100)/100); else basket.push({id,n,byQty});
  save("jp-list",basket); renderBasket(); toast("Ajouté à vos courses");
}
function renderBasket(){
  $("count").textContent = basket.length ? `(${basket.length})` : "";
  if (!basket.length){ $("basket").innerHTML = `<div class="empty"><h3>Votre liste est vide</h3><p>Ajoutez des articles depuis la rubrique Prix pour estimer le total de vos achats.</p><div><a href="#prix">Voir les prix</a></div></div>`; return; }
  const L = basket.map(lineOf), sum = k => L.reduce((s,l)=>s+l[k],0);
  const old = L.filter(l => !l.p.official && age(l.e.date)>30).length;
  $("basket").innerHTML = basket.map((i,n) => { const l = L[n]; return `<div class="item line"><div class="name">${esc(l.p.name)}</div><div class="price">${fc(l.v)} FC</div>
    <div class="step"><button data-step="${n}" data-d="-1" aria-label="Diminuer">−</button><span>${esc(label(i,l.p))}</span><button data-step="${n}" data-d="1" aria-label="Augmenter">+</button></div>
    <button data-del="${n}">Retirer</button></div>`; }).join("") +
  `<div class="total"><p>Total estimé</p><b>${fc(sum("v"))} FC</b><p>${usd(sum("v"))}${sum("lo")!==sum("hi")?` · entre ${fc(sum("lo"))} et ${fc(sum("hi"))} FC selon les relevés`:""}</p>
   ${old?`<p>${old} article${old>1?"s reposent":" repose"} sur un relevé de plus de 30 jours.</p>`:""}<p>Transport non compris.</p></div>
   <div class="actions"><button class="main" data-copy>Copier la liste</button>${can("export")?`<button data-act="csv-list">Télécharger (CSV)</button>`:""}<button data-clear>${askClear?"Confirmer : tout effacer":"Vider la liste"}</button></div><textarea id="copyBox" readonly rows="8" hidden aria-label="Liste à copier" style="width:100%"></textarea>${can("export")?"":lock("Télécharger la liste en CSV : dès l'abonnement Économique.")}`;
}
function listText(){
  const L = basket.map(lineOf), t = L.reduce((s,l)=>s+l.v,0);
  return "Mes courses (JustePrix, estimation)\n" + basket.map((i,n) => `- ${L[n].p.name} : ${label(i,L[n].p)} = ${fc(L[n].v)} FC (relevé du ${day(L[n].e.date)})`).join("\n") + `\nTotal estimé : ${fc(t)} FC (${usd(t)})`;
}

