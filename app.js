(() => {
"use strict";
document.documentElement.lang = "fr";
/* ---------- Illustrations des produits ----------
   Dessins originaux (formes simples) : ils servent quand le vendeur n'a pas mis de photo.
   art(genre) renvoie un petit bloc carré ; artKind(...) choisit le genre selon l'article. */
const ART = (() => {
  const sh = `<ellipse cx="48" cy="85" rx="26" ry="4" fill="#000" opacity=".12"/>`;
  const sack = (c, mark) => `${sh}<path d="M28 34Q28 28 34 28H62Q68 28 68 34L72 74Q72.6 82 64 82H32Q23.4 82 24 74Z" fill="${c}"/>
    <path d="M36 28L32 17H64L60 28Z" fill="${c}"/><path d="M36 28L32 17H64L60 28Z" fill="#000" opacity=".14"/><rect x="33" y="24" width="30" height="4.5" rx="2.2" fill="#000" opacity=".22"/>
    <rect x="33" y="39" width="30" height="28" rx="6" fill="#fff" opacity=".92"/>${mark || `<rect x="39" y="47" width="18" height="3.4" rx="1.7" fill="${c}"/><rect x="39" y="54" width="11" height="3.4" rx="1.7" fill="${c}" opacity=".6"/>`}`;
  const can = (c, mark) => `${sh}<path d="M26 28V76Q26 82 48 82Q70 82 70 76V28Z" fill="${c}"/><ellipse cx="48" cy="28" rx="22" ry="7" fill="#fff" opacity=".55"/><ellipse cx="48" cy="28" rx="22" ry="7" fill="none" stroke="#000" stroke-opacity=".18"/>
    <rect x="26" y="40" width="44" height="26" fill="#fff" opacity=".93"/>${mark}`;
  const pump = c => `${sh}<rect x="22" y="76" width="44" height="7" rx="3" fill="#444"/><rect x="27" y="12" width="34" height="66" rx="7" fill="${c}"/><rect x="32" y="18" width="24" height="15" rx="3" fill="#1f2a2e"/><rect x="35" y="23" width="18" height="5" rx="2" fill="#7de3a3"/>
    <rect x="32" y="42" width="24" height="5" rx="2.5" fill="#fff" opacity=".5"/><path d="M61 30H70Q76 30 76 36V62" fill="none" stroke="#333" stroke-width="4" stroke-linecap="round"/><rect x="72" y="60" width="9" height="13" rx="2.5" fill="#333"/>`;
  const bowl = (c, f) => `${sh}<path d="M16 46H80Q80 77 48 77Q16 77 16 46Z" fill="${c}"/><rect x="34" y="76" width="28" height="6" rx="3" fill="${c}"/><ellipse cx="48" cy="46" rx="32" ry="8" fill="${f}"/>
    ${[[30, 44], [42, 41], [54, 43], [66, 44], [36, 48], [48, 47], [60, 48], [72, 47]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.2" fill="#000" opacity=".16"/>`).join("")}`;
  const bottle = c => `${sh}<rect x="41" y="9" width="14" height="9" rx="2.5" fill="#444"/><rect x="43" y="17" width="10" height="12" fill="${c}"/>
    <path d="M43 27Q29 33 29 47V76Q29 84 37 84H59Q67 84 67 76V47Q67 33 53 27Z" fill="${c}"/><rect x="33" y="47" width="30" height="24" rx="5" fill="#fff" opacity=".93"/>
    <path d="M48 52C52 58 55 61 55 64A7 7 0 0 1 41 64C41 61 44 58 48 52Z" fill="${c}"/><rect x="34" y="33" width="4" height="12" rx="2" fill="#fff" opacity=".5"/>`;
  const jerry = c => `${sh}<rect x="23" y="26" width="46" height="57" rx="9" fill="${c}"/><path d="M42 26V18Q42 13 47 13H62Q67 13 67 18V26" fill="none" stroke="${c}" stroke-width="6"/><rect x="29" y="15" width="12" height="11" rx="2.5" fill="#333"/>
    <rect x="31" y="42" width="30" height="22" rx="5" fill="#fff" opacity=".93"/><rect x="36" y="49" width="20" height="3.5" rx="1.7" fill="${c}"/><rect x="36" y="56" width="12" height="3.5" rx="1.7" fill="${c}" opacity=".6"/><path d="M24 36H68" stroke="#000" stroke-opacity=".16" stroke-width="2"/>`;
  const shirt = c => `${sh}<path d="M33 14L48 23L63 14L85 28L77 45L68 39V83H28V39L19 45L11 28Z" fill="${c}"/><path d="M33 14L48 33L63 14L48 23Z" fill="#fff" opacity=".92"/>
    ${[44, 55, 66].map(y => `<circle cx="48" cy="${y}" r="2.2" fill="#fff" opacity=".9"/>`).join("")}<rect x="53" y="50" width="11" height="10" rx="2" fill="#000" opacity=".12"/>`;
  const dress = c => `${sh}<path d="M39 12L42 28H54L57 12" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M39 28H57L63 44L85 83H11L33 44Z" fill="${c}"/><path d="M33.5 44H62.5" stroke="#000" stroke-opacity=".2" stroke-width="5"/>
    ${[[30, 66], [46, 60], [62, 68], [40, 76], [56, 78], [22, 78], [72, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff" opacity=".85"/>`).join("")}`;
  const kinds = {
    sac: { bg: "#fbf1de", d: c => sack(c || "#c98a3b") },
    sachet: { bg: "#eef4fb", d: c => `${sh}<path d="M27 21H69L67 78Q67 83 62 83H34Q29 83 29 78Z" fill="#fff" stroke="#cfd6df" stroke-width="2"/><rect x="27" y="17" width="42" height="9" rx="2" fill="#dfe5ec"/><path d="M31 21H65" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/><rect x="33" y="38" width="30" height="26" rx="5" fill="${c || "#e0504a"}"/><rect x="38" y="46" width="20" height="3.4" rx="1.7" fill="#fff"/><rect x="38" y="53" width="12" height="3.4" rx="1.7" fill="#fff" opacity=".7"/>` },
    braise: { bg: "#f1ece7", d: () => sack("#3a3a3a", `<path d="M48 43C54 50 56 54 56 59A8 8 0 0 1 40 59C40 55 44 52 44 48C46 50 47 50 48 43Z" fill="#f28c28"/><path d="M48 52C51 56 52 58 52 60A4 4 0 0 1 44 60C44 58 46 56 48 52Z" fill="#ffd166"/>`) },
    ciment: { bg: "#eef0f2", d: () => sack("#8a949e", `<rect x="38" y="45" width="20" height="14" rx="2" fill="#8a949e"/><path d="M38 52H58M48 45V59" stroke="#fff" stroke-width="1.6"/>`) },
    bouteille: { bg: "#fff6d8", d: c => bottle(c || "#e6b422") },
    bidon: { bg: "#fde9e1", d: c => jerry(c || "#d0521f") },
    poulet: { bg: "#fdeee0", d: c => `${sh}<path d="M50 49L72 71" stroke="#f4ead8" stroke-width="9" stroke-linecap="round"/><circle cx="77" cy="67" r="6" fill="#f4ead8"/><circle cx="70" cy="77" r="6" fill="#f4ead8"/><ellipse cx="38" cy="37" rx="23" ry="19" fill="${c || "#d98a3d"}"/><ellipse cx="31" cy="30" rx="9" ry="5" fill="#fff" opacity=".28" transform="rotate(-25 31 30)"/>` },
    poisson: { bg: "#e8f2fb", d: c => `${sh}<polygon points="73,48 89,34 89,62" fill="${c || "#4f86b8"}"/><path d="M12 48Q32 22 60 38Q68 42 74 48Q68 54 60 58Q32 74 12 48Z" fill="${c || "#6fa3d2"}"/><path d="M50 36Q56 48 50 60" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.5"/><circle cx="26" cy="45" r="4" fill="#fff"/><circle cx="25" cy="45" r="2" fill="#223"/>` },
    boite: { bg: "#fdeaea", d: c => can(c || "#d94a3d", `<circle cx="48" cy="53" r="9" fill="${c || "#d94a3d"}"/><path d="M48 44Q46 41 42 42" stroke="#3a8a3a" stroke-width="2.5" fill="none" stroke-linecap="round"/>`) },
    lait: { bg: "#fff6d8", d: () => can("#e6b422", `<path d="M48 45C52 50 55 53 55 56A7 7 0 0 1 41 56C41 53 44 50 48 45Z" fill="#3a7bd5"/>`) },
    sardine: { bg: "#e8f2fb", d: () => can("#3a7bd5", `<path d="M33 53Q43 44 55 50Q60 52 62 53Q60 55 55 56Q43 62 33 53Z" fill="#6fa3d2"/><polygon points="62,53 68,48 68,58" fill="#4f86b8"/><circle cx="40" cy="51" r="1.6" fill="#223"/>`) },
    savon: { bg: "#e9f6ee", d: c => `${sh}<rect x="14" y="48" width="44" height="26" rx="11" fill="${c || "#2f9e6a"}"/><rect x="36" y="30" width="44" height="26" rx="11" fill="${c || "#2f9e6a"}" opacity=".78"/><rect x="42" y="38" width="22" height="4" rx="2" fill="#fff" opacity=".7"/>
      <circle cx="72" cy="22" r="7" fill="none" stroke="#6bb6e8" stroke-width="2.5"/><circle cx="84" cy="34" r="4" fill="none" stroke="#6bb6e8" stroke-width="2.5"/><circle cx="20" cy="34" r="5" fill="none" stroke="#6bb6e8" stroke-width="2.5"/>` },
    tube: { bg: "#e9f1fb", d: () => `${sh}<rect x="37" y="10" width="22" height="12" rx="3" fill="#fff" stroke="#cfd6df" stroke-width="2"/><path d="M33 22H63L67 74Q67 80 61 80H35Q29 80 29 74Z" fill="#2f6fd0"/><rect x="29" y="78" width="38" height="5" rx="2" fill="#1b4a96"/><rect x="33" y="40" width="30" height="16" rx="3" fill="#fff" opacity=".9"/><path d="M38 48H58" stroke="#e0504a" stroke-width="3.5" stroke-linecap="round"/>` },
    pompe: { bg: "#e7f5ec", d: c => pump(c || "#2f9e6a") },
    brique: { bg: "#fbebe4", d: () => `${sh}${[[14, 62, 32], [48, 62, 34], [14, 46, 18], [34, 46, 32], [68, 46, 14], [26, 30, 32], [60, 30, 22]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="14" rx="2.4" fill="#c4553a"/><rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="3" rx="1.5" fill="#fff" opacity=".22"/>`).join("")}` },
    bus: { bg: "#fff4d6", d: () => `${sh}<rect x="9" y="22" width="78" height="48" rx="9" fill="#e8a91e"/>${[15, 33, 51, 69].map(x => `<rect x="${x}" y="29" width="14" height="17" rx="3" fill="#d6ecfb"/>`).join("")}<rect x="9" y="52" width="78" height="5" fill="#fff" opacity=".85"/>
      <circle cx="26" cy="71" r="8.5" fill="#333"/><circle cx="26" cy="71" r="3.4" fill="#bbb"/><circle cx="70" cy="71" r="8.5" fill="#333"/><circle cx="70" cy="71" r="3.4" fill="#bbb"/><rect x="82" y="56" width="5" height="6" rx="2" fill="#fff6a8"/>` },
    bol: { bg: "#f9ece1", d: () => bowl("#b9693a", "#7a2f22") },
    bolriz: { bg: "#f4f1ea", d: () => bowl("#5b8fc7", "#f6f3ea") },
    bolsem: { bg: "#fbf3da", d: () => bowl("#b9693a", "#efc65a") },
    pates: { bg: "#fff4d0", d: () => `${sh}<rect x="27" y="12" width="42" height="72" rx="5" fill="#e6b422"/><rect x="27" y="12" width="42" height="7" rx="3" fill="#000" opacity=".16"/><rect x="27" y="77" width="42" height="7" rx="3" fill="#000" opacity=".16"/><rect x="33" y="30" width="30" height="34" rx="5" fill="#fff" opacity=".93"/>
      ${[40, 46, 52, 58].map((x, i) => `<path d="M${x} 56Q${x - 3} 44 ${x + 2} 36" fill="none" stroke="#e6b422" stroke-width="2.4" stroke-linecap="round" opacity="${.9 - i * .1}"/>`).join("")}` },
    tv: { bg: "#e9eefb", d: () => `${sh}<rect x="9" y="17" width="78" height="52" rx="6" fill="#262b36"/><rect x="14" y="22" width="68" height="42" rx="3" fill="#4f9be8"/><polygon points="14,64 14,50 36,38 52,52 62,44 82,58 82,64" fill="#2f7a54"/><circle cx="66" cy="33" r="6" fill="#ffd166"/><polygon points="14,22 44,22 14,52" fill="#fff" opacity=".18"/>
      <rect x="40" y="69" width="16" height="7" fill="#262b36"/><rect x="29" y="76" width="38" height="6" rx="3" fill="#262b36"/>` },
    mixeur: { bg: "#fbe9ee", d: () => `${sh}<rect x="28" y="63" width="40" height="21" rx="7" fill="#4a4f5c"/><circle cx="48" cy="73" r="4.5" fill="#e0504a"/><path d="M31 15H65L61 63H35Z" fill="#cfe9f7" opacity=".95" stroke="#9cc6de" stroke-width="2"/><rect x="29" y="10" width="38" height="7" rx="3.4" fill="#4a4f5c"/>
      <circle cx="48" cy="46" r="9" fill="#e0504a"/><circle cx="40" cy="36" r="6" fill="#f2a33a"/><circle cx="57" cy="38" r="5" fill="#7ac36a"/><path d="M38 60H58" stroke="#fff" stroke-width="2" opacity=".7"/>` },
    basket: { bg: "#e9f2ff", d: c => `${sh}<rect x="11" y="62" width="74" height="11" rx="5.5" fill="#f4f4f4" stroke="#d8d8d8" stroke-width="1.5"/><path d="M13 62V45Q13 40 19 40L33 42Q41 33 50 33L56 44Q62 53 77 55Q87 57 85 62Z" fill="${c || "#2f6fd0"}"/>
      <path d="M22 58Q44 56 70 50" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".9"/>${[[40, 42], [45, 46], [50, 50]].map(([x, y]) => `<path d="M${x - 3} ${y + 2}L${x + 3} ${y - 2}" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`).join("")}` },
    sandale: { bg: "#f6efe6", d: () => `${sh}<path d="M12 66Q12 55 32 53L70 53Q88 53 88 63Q88 72 75 72L26 72Q12 72 12 66Z" fill="#8a5a33"/><path d="M28 55Q36 33 54 35" fill="none" stroke="#2f6fd0" stroke-width="8" stroke-linecap="round"/><path d="M52 55Q58 38 70 41" fill="none" stroke="#2f6fd0" stroke-width="8" stroke-linecap="round"/>` },
    chemise: { bg: "#e9eefb", d: c => shirt(c || "#3a7bd5") },
    robe: { bg: "#f7e9f6", d: c => dress(c || "#c2255c") },
    frigo: { bg: "#e9eff5", d: () => `${sh}<rect x="26" y="8" width="44" height="76" rx="8" fill="#eef2f6" stroke="#b8c4d0" stroke-width="2"/><path d="M26 34H70" stroke="#b8c4d0" stroke-width="2"/><rect x="60" y="17" width="3.4" height="11" rx="1.7" fill="#7a8896"/><rect x="60" y="42" width="3.4" height="20" rx="1.7" fill="#7a8896"/><rect x="32" y="14" width="10" height="3" rx="1.5" fill="#b8c4d0"/>
      <rect x="33" y="84" width="6" height="3" fill="#7a8896"/><rect x="57" y="84" width="6" height="3" fill="#7a8896"/>` },
    ventilateur: { bg: "#e6f6f6", d: () => `${sh}<rect x="44" y="62" width="8" height="19" fill="#5d6b78"/><ellipse cx="48" cy="82" rx="18" ry="4" fill="#5d6b78"/><circle cx="48" cy="38" r="29" fill="#fff" opacity=".5" stroke="#5d6b78" stroke-width="3"/><circle cx="48" cy="38" r="19" fill="none" stroke="#5d6b78" stroke-width="1.5" opacity=".7"/>
      ${[0, 120, 240].map(a => `<ellipse cx="48" cy="24" rx="7" ry="13" fill="#0e8fa3" opacity=".9" transform="rotate(${a} 48 38)"/>`).join("")}<circle cx="48" cy="38" r="4.5" fill="#333"/>` },
    phone: { bg: "#ece9fb", d: () => `${sh}<rect x="29" y="9" width="38" height="72" rx="9" fill="#262b36"/><rect x="33" y="16" width="30" height="56" rx="3.5" fill="#6d3fc0"/><rect x="42" y="11.5" width="12" height="2.6" rx="1.3" fill="#555"/><path d="M50 26L41 47H48L45 63L56 40H49Z" fill="#ffd166"/><circle cx="48" cy="77" r="2.2" fill="#555"/>` },
    matelas: { bg: "#e8f0fb", d: () => `${sh}<rect x="8" y="64" width="80" height="9" rx="3" fill="#8a5a33"/><rect x="12" y="72" width="6" height="10" fill="#8a5a33"/><rect x="78" y="72" width="6" height="10" fill="#8a5a33"/><rect x="10" y="42" width="76" height="24" rx="9" fill="#5b8fc7"/><rect x="10" y="38" width="76" height="14" rx="7" fill="#8db4e0"/>
      <rect x="15" y="26" width="28" height="14" rx="7" fill="#fff" stroke="#d8e2ee" stroke-width="1.5"/><path d="M18 58H78" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" opacity=".7"/>` },
    flacon: { bg: "#fbe9f3", d: () => `${sh}<rect x="39" y="9" width="18" height="15" rx="3.5" fill="#333"/><rect x="43" y="24" width="10" height="7" fill="#999"/><rect x="26" y="30" width="44" height="54" rx="12" fill="#f6c2dc"/><rect x="30" y="52" width="36" height="28" rx="8" fill="#e0589a"/><rect x="33" y="36" width="5" height="14" rx="2.5" fill="#fff" opacity=".7"/><circle cx="52" cy="62" r="5" fill="#fff" opacity=".85"/>` },
    seau: { bg: "#e7f1fb", d: () => `${sh}<path d="M23 31H73L67 81H29Z" fill="#2f6fd0"/><rect x="19" y="26" width="58" height="9" rx="4.5" fill="#1b4a96"/><path d="M26 29Q48 1 70 29" fill="none" stroke="#5d6b78" stroke-width="3.4"/><rect x="33" y="46" width="30" height="16" rx="4" fill="#fff" opacity=".9"/><circle cx="72" cy="20" r="5" fill="none" stroke="#6bb6e8" stroke-width="2.4"/>` },
    colis: { bg: "#fbf1de", d: () => `${sh}<polygon points="14,36 26,20 70,20 82,36" fill="#e8bd84"/><rect x="14" y="36" width="68" height="46" rx="4" fill="#d9a566"/><rect x="42" y="20" width="12" height="62" fill="#f6e3bd" opacity=".85"/><rect x="58" y="60" width="18" height="12" rx="2" fill="#fff" opacity=".85"/><path d="M61 64H73M61 68H69" stroke="#d9a566" stroke-width="1.6"/>` },
    panier: { bg: "#e8f5ea", d: () => `${sh}<circle cx="36" cy="38" r="9" fill="#e0504a"/><path d="M36 29Q38 25 42 25" stroke="#3a8a3a" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="58" cy="36" rx="9" ry="7" fill="#f2c94c"/><rect x="48" y="22" width="11" height="22" rx="5" fill="#7ac36a" transform="rotate(14 53 33)"/>
      <path d="M26 30Q48 -2 70 30" fill="none" stroke="#a8723a" stroke-width="5" stroke-linecap="round" opacity=".0"/><path d="M14 42H82L74 79Q73 83 68 83H28Q23 83 22 79Z" fill="#c58b4e"/><path d="M20 54H76M23 66H73" stroke="#a8723a" stroke-width="2.4"/><path d="M34 42V82M48 42V82M62 42V82" stroke="#a8723a" stroke-width="2" opacity=".6"/>` },
  };
  const NAME = { sac: "sac", sachet: "sachet", braise: "sac de braise", ciment: "sac de ciment", bouteille: "bouteille", bidon: "bidon", poulet: "poulet", poisson: "poisson", boite: "boîte", lait: "boîte de lait", sardine: "boîte de sardines", savon: "savon", tube: "dentifrice", pompe: "pompe à carburant", brique: "briques", bus: "bus", bol: "bol", bolriz: "bol de riz", bolsem: "bol de semoule", pates: "spaghetti", tv: "télévision", mixeur: "mixeur", basket: "basket", sandale: "sandale", chemise: "chemise", robe: "robe", frigo: "réfrigérateur", ventilateur: "ventilateur", phone: "téléphone", matelas: "matelas", flacon: "flacon de beauté", seau: "seau", colis: "colis", panier: "panier de courses" };
  // Genre de dessin par article de référence (prix relevés) : [genre, couleur facultative]
  const BY_PRODUCT = {
    riz25: ["sac", "#c98a3b"], rizlion: ["sac", "#c98a3b"], rizkg: ["bolriz"], rizmes: ["bolriz"], semmes: ["bolsem"], sem25: ["sac", "#e3b53a"], fufu: ["sac", "#b8a47e"], sucre5: ["sachet", "#e0504a"], sucrekg: ["sachet", "#e0504a"],
    sucre50: ["sac", "#9aa5b1"], sel: ["sac", "#5b8fc7"], froment: ["sac", "#d9b36a"], haricot: ["bol"], spaghetti: ["pates"], tomate: ["boite", "#d94a3d"],
    huile5: ["bouteille", "#e6b422"], huilel: ["bouteille", "#e6b422"], palme5: ["bidon", "#d0521f"], palme25: ["bidon", "#d0521f"], palmel: ["bidon", "#d0521f"],
    cuisseskgc: ["poulet"], cuisseskg: ["poulet"], dinde: ["poulet", "#b5651d"], chinchkg: ["poisson"], maquereau: ["poisson", "#4f86b8"], sardines: ["sardine"], nido: ["lait"],
    savon: ["savon"], dentifrice: ["tube"], essence: ["pompe", "#2f9e6a"], gasoil: ["pompe", "#e8a91e"], kadhafi: ["bidon", "#c23b2e"], braise: ["braise"],
    ciment: ["ciment"], brique: ["brique"], briquec: ["brique"], busam: ["bus"], buspm: ["bus"],
  };
  const BY_CAT = { base: "panier", huile: "bouteille", viande: "poulet", lait: "lait", menage: "savon", energie: "pompe", btp: "brique", transport: "bus",
    alimentation: "panier", electromenager: "mixeur", electronique: "tv", chaussures: "basket", vetements: "chemise", beaute: "flacon", maison: "matelas", construction: "brique", autres: "colis" };
  // Mots du titre -> genre (le premier qui correspond l'emporte)
  const WORDS = [[/t[ée]l[ée]vis|\btv\b|[ée]cran/, ["tv"]], [/mixeur|blender|robot de cuisine/, ["mixeur"]], [/r[ée]frig|frigo|cong[ée]lateur/, ["frigo"]], [/ventilat/, ["ventilateur"]],
    [/chargeur|t[ée]l[ée]phone|smartphone|portable/, ["phone"]], [/matelas|canap[ée]|\blit\b/, ["matelas"]], [/sandale|claquette|tong/, ["sandale"]], [/basket|sneaker|chaussure|soulier|botte/, ["basket"]],
    [/robe|pagne|jupe|wax/, ["robe"]], [/chemise|t-?shirt|pantalon|veste|maillot|polo/, ["chemise"]], [/javel/, ["bidon", "#3b82c4"]], [/savon|lessive|d[ée]tergent/, ["savon"]], [/parfum|cr[eè]me|lotion|cosm[ée]t|maquillage|vernis/, ["flacon"]],
    [/seau|bassine/, ["seau"]], [/huile/, ["bouteille", "#e6b422"]], [/ciment/, ["ciment"]], [/brique|parpaing/, ["brique"]], [/poisson|chinchard|maquereau/, ["poisson"]], [/poulet|viande|cuisse/, ["poulet"]]];
  function kind(o) {
    const byP = o && o.productId && BY_PRODUCT[o.productId];
    const t = (o && (o.title || o.name) || "").toLowerCase();
    if (o && o.productId && BY_PRODUCT[o.productId] && !(o.category && o.category !== "alimentation" && o.category !== "menage" && o.category !== "construction")) return byP;
    for (const [re, k] of WORDS) if (re.test(t)) return k;
    return byP || [BY_CAT[o && (o.category || o.cat)] || "colis"];
  }
  function svg(k, c) { const d = kinds[k] || kinds.colis; return `<svg viewBox="0 0 96 96" aria-hidden="true" focusable="false">${d.d(c)}</svg>`; }
  // Bloc carré illustré : cls = classe de taille (thumb, hero…)
  function art(o, cls) {
    const [k, c] = Array.isArray(o) ? o : kind(o), d = kinds[k] || kinds.colis;
    return `<span class="art ${cls || ""}" style="--ab:${d.bg}" role="img" aria-label="${NAME[k] || "article"}" data-kind="${k}">${svg(k, c)}</span>`;
  }
  return { art, kind, kinds: Object.keys(kinds), NAME, svg };
})();
/* ---------- Annuaire : magasins réels de Kinshasa ----------
   Coordonnées PUBLIQUES recopiées depuis la page source indiquée, relevées le 3 décembre 2026.
   Rien n'est deviné : une enseigne sans numéro fiable est listée sans numéro.
   Ces magasins ne vendent pas par JustePrix et nous ne connaissons pas leurs prix. */
const STORES_DATE = "2026-12-03";
const STORES = [
  {
    id: "uac", name: "UAC", full: "UAC (Union Africaine de Commerce)", cats: ["electronique", "electromenager", "maison"],
    about: "Téléviseurs, réfrigérateurs, climatiseurs, meubles de maison et de bureau, téléphones, informatique, énergie solaire. « Là depuis 1993 », d'après son site.",
    site: "https://www.uacrdc.com", email: "info@uacrdc.com", whatsapp: "+243813179490",
    source: { label: "uacrdc.com (page Contact et page d'accueil)", url: "https://www.uacrdc.com/contact-us", official: true },
    phones: ["+243821310820", "+243813179490"],
    branches: [
      { name: "UAC INA (siège)", commune: "Gombe", addr: "109, avenue Kwango, entrée I.N.A., en diagonale de l'immeuble Flambleau", phone: "+243814388354" },
      { name: "UAC 24", commune: "Gombe", addr: "1, avenue Citronnier, en face de l'ISC (ex-24 Novembre)", phone: "+243814388354" },
      { name: "UAC Select", commune: "Gombe", addr: "Select Mall (ex-Hasson et Frères), avenues de l'Aviateur et de la Paix, derrière la CENI", phone: "+243826847886" },
      { name: "UAC Gombe", commune: "Gombe", addr: "3343, coin des avenues de la Nation et de l'Équateur, en face de l'agence AmiCongo", phone: "+243822727275" },
      { name: "UAC Limete", commune: "Limete", addr: "7e Rue, place commerciale, près de l'hôtel Ixoras", phone: "+243823601671" },
      { name: "UAC Kintambo", commune: "Kintambo", addr: "Chanimetal, croisement Komoriko / colonel Mondjiba, en diagonale de l'école Aurore", phone: "+243818818366" },
      { name: "UAC Commerce", commune: "Kinshasa", addr: "74, avenue du Commerce, croisement de l'École et du Marché", phone: "+243815305582" },
    ],
  },
  {
    id: "kinmarche", name: "Kin Marché", full: "Kin Marché", cats: ["alimentation"],
    about: "Supermarché. Point de vente ouvert en mars 2024 à Kasa-Vubu.",
    source: { label: "Actualité.cd, 19 mars 2024", url: "https://actualite.cd/2024/03/19/kinshasa-un-nouveau-point-de-vente-kin-marche-ouvert-au-croisement-des-avenues-saio-et", official: false },
    branches: [{ name: "Kasa-Vubu", commune: "Kasa-Vubu", addr: "croisement des avenues Kasa-Vubu et Saio, n° 9155 et 9117 Route Nationale, quartier ONL" }],
  },
  {
    id: "vlisco", name: "Vlisco", full: "Vlisco (boutique de Kinshasa)", cats: ["vetements"],
    about: "Tissus wax et mode. Boutique ouverte à Kinshasa en 2025.",
    source: { label: "Marie Claire Nigeria, 19 septembre 2025", url: "https://marieclaire.ng/?p=38317", official: false },
    branches: [{ name: "Boutique Vlisco", commune: "Gombe", addr: "1028, boulevard du 30 Juin, dans l'immeuble Afriland Banque" }],
  },
];
const STORE_CATS = { electronique: "Électronique", electromenager: "Électroménager", maison: "Maison et meubles", vetements: "Vêtements et tissus", alimentation: "Supermarchés", chaussures: "Chaussures" };
/* Affiche +243814388354 sous la forme +243 814 388 354 */
const phoneShow = p => String(p).replace(/^(\+243)(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3 $4");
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
})();
