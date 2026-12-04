# JustePrix Kinshasa : version en ligne

Le site complet : prix, boutique, comptes, commandes, abonnements. Un seul programme, sans dépendance. Il faut **Node 22 ou plus récent**.

## Essayer chez soi

    cd server
    JP_INSECURE_COOKIES=1 ADMIN_PHONE=0812345678 ADMIN_PASSWORD='un-long-mot-de-passe' node server.js

Ouvrez ensuite http://localhost:3000. Sur un vrai site, ne mettez jamais `JP_INSECURE_COOKIES`.

## Mettre en ligne

Choisissez un hébergement qui lance Node et sert le site en HTTPS. Réglez ces variables :

| Variable | Rôle |
|---|---|
| `ADMIN_PHONE`, `ADMIN_PASSWORD` | Votre compte administrateur (valide les abonnements, masque une offre). Le mot de passe doit faire 8 caractères au moins ; choisissez-en un long. |
| `PAY_NUMBERS` | Vos numéros de paiement, par exemple `{"mpesa":"+243812345678","airtel":"+243990000000"}`. Clés possibles : mpesa, airtel, orange, afrimoney. |
| `TRUST_PROXY=1` | **À mettre si l'hébergeur place un proxy devant le site** (c'est le cas presque partout). Sans cela, tous les visiteurs ont la même adresse aux yeux du site et les limites de tentatives les bloquent ensemble. |
| `DATA_DIR` | Dossier où sont gardés les comptes et commandes (fichier `state.json`). **Il doit survivre aux redémarrages** : un disque ou volume persistant. |
| `PORT`, `HOST` | Facultatifs. Le port est souvent imposé par l'hébergeur. |

Commande de démarrage : `node server.js` (dossier `server`).

## À faire régulièrement

- Sauvegardez `state.json` (il contient les comptes, les numéros de téléphone et les commandes).
- Validez les demandes d'abonnement : ouvrez Compte, puis Administration. Comparez la référence et le montant avec votre application Mobile Money avant de valider.

## Ce que fait le site, et ce qu'il ne fait pas

- Les clients commandent **sans compte**. Les commerçants et les abonnés ont un compte (téléphone et mot de passe).
- **Paiement des achats par Mobile Money (vérification manuelle).** Le vendeur indique ses numéros (M-Pesa, Airtel Money, Orange Money, Afrimoney) dans « Ma boutique ». Après la commande, le client voit le numéro et le montant, envoie l'argent depuis son téléphone, puis saisit la référence reçue par SMS. Le vendeur vérifie cette référence dans **sa propre** application Mobile Money et clique « Paiement reçu » ou « Non reçu ». Une référence refusée ne peut plus être renvoyée, et une même référence ne sert qu'une fois sur tout le site (achats et abonnements). **Le site ne déplace aucun argent et ne peut pas confirmer un paiement tout seul** : un paiement automatique demande un contrat avec un opérateur ou un agrégateur, puis une adaptation du serveur. Le paiement en espèces reste possible.
- Le site transmet la commande (WhatsApp, appel) et garde son suivi. Le client ne voit les numéros du vendeur qu'après avoir commandé.
- **Catégories de la boutique** : alimentation, produits ménagers, électroménager, électronique, chaussures, vêtements, beauté et soins, maison et meubles, construction, autres. Les onglets « Prix » ne contiennent que des prix relevés et sourcés : pour une télévision, un mixeur ou des chaussures, le prix est celui que le vendeur affiche, jamais un prix inventé par le site.
- **Personnalisation des boutiques (gratuite pour tous les vendeurs)** : logo (PNG, JPEG ou WebP, réduit automatiquement à 24 Ko au plus, jamais de SVG), 8 couleurs, slogan, présentation, horaires. Chaque boutique a sa vitrine. Les logos sont servis par `/logo/<id>` avec une politique de sécurité qui interdit tout script.
- **Images des produits** : chaque offre a un dessin (illustration originale du site, choisie selon le produit ou la catégorie). Le vendeur peut ajouter sa propre photo (PNG, JPEG ou WebP, réduite automatiquement à 36 Ko au plus, jamais de SVG) ; elle remplace le dessin et peut être retirée. Les photos sont servies par `/img/<id d'offre>` (type d'image réel, `nosniff`, politique de sécurité qui interdit tout script) et disparaissent avec l'offre ou si l'administrateur la masque. Le site n'utilise aucune photo trouvée sur le web : leurs droits d'auteur ne sont pas à nous.
- **Page d'accueil** : catégories, quelques prix repères sourcés, offres de boutiques, accès aux magasins réels et explication en trois étapes.
- **Magasins à Kinshasa** (`src/stores.js`) : annuaire de magasins réels (UAC et ses 7 points de vente, Kin Marché, Vlisco) avec leurs coordonnées **publiques**, chacune accompagnée de sa source et de sa date de relevé. Ces magasins ne vendent pas par JustePrix et leurs prix ne sont pas connus : le site ne leur attribue aucun prix. Un magasin sans numéro fiable est listé sans numéro. **Les numéros n'ont pas été vérifiés par un appel** : revérifiez-les avant la mise en ligne, puis changez `STORES_DATE`. Pour ajouter une enseigne, ajoutez une entrée dans `STORES` (aucune autre modification), puis relancez `python3 build.py`.
- **Boutiques de démonstration** : en mode démonstration (sans serveur), les boutiques fictives portent l'étiquette « Démo ». Sur votre serveur, aucune boutique fictive n'existe.
- Les abonnements se paient par Mobile Money vers vos numéros (`PAY_NUMBERS`) ; vous validez à la main. Il n'y a pas de paiement automatique : cela demande un contrat avec un opérateur ou un agrégateur.
- Les alertes de prix s'affichent quand la personne ouvre le site. Aucun SMS ni courriel n'est envoyé.
- Limites du Basique (2 articles et 10 recherches par jour) : comptées par appareil, par numéro de téléphone et par compte. Un client déterminé peut les contourner avec un autre téléphone et un autre numéro.
- Le mot de passe oublié n'a pas de procédure automatique : l'administrateur doit intervenir.

## Données personnelles

Le site garde le nom, le téléphone, la commune et l'adresse donnés pour une commande, et les transmet au vendeur concerné. Les mots de passe sont enregistrés chiffrés (scrypt). Prévoyez comment répondre à une personne qui demande la suppression de son compte.

## Tests

Depuis le dossier principal du projet (celui qui contient `server`, `src` et `test`) :

    node --test test/core.test.js test/server.test.js
