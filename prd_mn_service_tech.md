# Product Requirements Document (PRD) - MN SERVICE TECH

## 1. Présentation du Projet
* **Nom du produit :** MN SERVICE TECH
* **Type de produit :** Plateforme hybride E-commerce (B2C/B2B) & Vitrine de Services IT / Sous-traitance.
* **Zone géographique cible :** Côte d'Ivoire (Yamoussoukro, Abidjan et ensemble du territoire national).
* **Devise principale :** Franc CFA ($XOF$ / FCFA).
* **Contacts officiels de l'entreprise :**
  * **Téléphone / WhatsApp :** +225 05 46 42 88 48
  * **Email :** noelmagbi09@gmail.com

---

## 2. Objectifs et Vision
Créer une plateforme numérique de référence en Côte d'Ivoire permettant à **MN SERVICE TECH** de :
1. **Vendre en ligne** du matériel informatique (neuf et reconditionné/occasion), des accessoires et des licences logicielles.
2. **Promouvoir et réserver des prestations techniques** (réparation, installation, maintenance d'ordinateurs et d'imprimantes).
3. **Capturer des contrats B2B** de sous-traitance et de maintenance préventive/curative auprès des entreprises, écoles et établissements publics ou privés.

---

## 3. Personas & Cibles Utilisateurs
1. **Le Particulier / Étudiant (B2C) :** Recherche un ordinateur fiable (neuf ou occasion), un logiciel (Office, Antivirus) ou une réparation rapide avec un paiement facile (Mobile Money).
2. **Le Gestionnaire / Directeur d'Établissement (B2B) :** Recherche un prestataire de confiance pour équiper des bureaux/salles informatiques, sous-traiter la maintenance du parc informatique et d'impression, et obtenir des factures proforma officielles.
3. **L'Administrateur (Propriétaire - MN SERVICE TECH) :** Gère le catalogue produits, les stocks, les prix en FCFA, le suivi des commandes, les demandes d'intervention et les devis B2B.

---

## 4. Fonctionnalités Principales (Scope)

### 4.1. Module E-Commerce (Vente de Produits)
* **Catalogue par catégories :**
  * Ordinateurs Neufs (Laptops, Desktops, All-in-One).
  * Ordinateurs d'Occasion / Reconditionnés (avec indication claire de l'état : Grade A, B, garantie).
  * Équipements & Périphériques (Imprimantes, scanners, onduleurs, réseaux, accessoires).
  * Logiciels & Licences (Systèmes d'exploitation, Suites bureautiques, Antivirus, Logiciels de gestion).
* **Fiches Produits détaillées :** Photos HD, caractéristiques techniques, état (Neuf/Occasion), prix en **FCFA**, disponibilité en stock, durée de garantie.
* **Filtres et Recherche :** Filtrage par catégorie, état (neuf/occasion), marque, budget (min/max en FCFA).
* **Panier et Tunnel d'achat :** Ajout au panier, calcul des frais de livraison (selon la ville/commune en Côte d'Ivoire), validation de commande.
* **Moyens de paiement locaux :**
  * Mobile Money (Wave, Orange Money, MTN MoMo, Moov Money).
  * Paiement à la livraison (Cash on Delivery - sous conditions géographiques).
  * Virement bancaire / Chèque (pour les entreprises).

### 4.2. Module Services & Maintenance (B2C & B2B)
* **Présentation des prestations :**
  * Réparation et dépannage (PC portables, unités centrales, cartes mères, écrans).
  * Maintenance et réparation d'imprimantes (laser, jet d'encre, multifonctions).
  * Installation et configuration (Systèmes, réseaux locaux, logiciels, vidéosurveillance).
* **Prise de rendez-vous / Demande d'intervention en ligne :** Formulaire permettant au client de décrire la panne, choisir le type d'appareil, indiquer sa localisation et demander un diagnostic.
* **Bouton d'action rapide WhatsApp :** Redirection directe vers le `05 46 42 88 48` avec un message pré-rempli selon le produit ou le service consulté.

### 4.3. Espace Sous-traitance & Entreprises (B2B)
* **Page dédiée "Entreprises & Établissements" :** Présentation des contrats de maintenance annuels/mensuels, audits de parc informatique et fourniture en gros.
* **Générateur / Demande de Devis (Facture Proforma) :** Formulaire spécifique pour les institutions (Nom de l'entreprise, NCC/Registre de commerce optionnel, besoins détaillés, téléchargement ou réception par email).

### 4.4. Tableau de Bord Administrateur (Back-Office)
* Gestion CRUD (Ajout, Modification, Suppression) des produits, catégories et prix en FCFA.
* Gestion des commandes clients (statuts : *En attente, Payée, En livraison, Livrée, Annulée*).
* Gestion des tickets de maintenance et demandes de devis B2B.
* Gestion des bannières promotionnelles sur la page d'accueil.

---

## 5. Exigences Non-Fonctionnelles
* **Design & UX :** Interface moderne, professionnelle (couleurs suggérées : Bleu tech, Blanc, Gris anthracite), rassurante et **Mobile-First** (optimisée pour les smartphones utilisés en Côte d'Ivoire).
* **Performance :** Temps de chargement rapide même sur une connexion 3G/4G mobile (compression automatique des images).
* **Sécurité :** Certificat SSL (HTTPS), protection des données clients, sécurisation des transactions de paiement.
* **SEO Local :** Optimisation pour les recherches Google en Côte d'Ivoire (ex: *"achat ordinateur occasion Côte d'Ivoire"*, *"réparation imprimante entreprise"*).

---

## 6. Indicateurs de Performance (KPIs)
* Nombre de commandes validées par mois (en volume et en valeur FCFA).
* Nombre de demandes de devis B2B / sous-traitance générées.
* Taux de conversion des visiteurs vers un contact WhatsApp ou une commande.