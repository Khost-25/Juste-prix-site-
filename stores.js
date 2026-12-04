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
