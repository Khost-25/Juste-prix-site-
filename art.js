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
