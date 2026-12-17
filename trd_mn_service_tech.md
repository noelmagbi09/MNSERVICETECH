# Technical Requirements Document (TRD) - MN SERVICE TECH

## 1. Architecture Globale du Système
L'application **MN SERVICE TECH** reposera sur une architecture web moderne, modulaire et évolutive, capable de supporter une boutique e-commerce et un portail de gestion de services.

* **Architecture :** Client-Serveur (Frontend SPA/SSR + API RESTful).
* **Approche :** Progressive Web App (PWA) pour offrir une expérience fluide sur mobile et ordinateur.

---

## 2. Stack Technique Recommandée

### 2.1. Frontend (Interface Utilisateur & Admin)
* **Framework :** Next.js (React) ou Vue.js (Nuxt) — *Recommandé pour le SEO et la rapidité d'affichage.*
* **Langage :** TypeScript (pour la robustesse du code).
* **Styling :** Tailwind CSS (design responsive rapide et léger).
* **Gestion d'état :** Zustand ou Redux Toolkit (gestion du panier et de la session utilisateur).

### 2.2. Backend & API
* **Runtime / Framework :** Node.js (NestJS ou Express) ou Python (Django/FastAPI) ou PHP (Laravel).
* **Authentification :** JWT (JSON Web Tokens) avec gestion des rôles (`CLIENT`, `ENTREPRISE`, `ADMIN`).
* **Notifications :**
  * Service d'emails transactionnels (Resend, SendGrid ou SMTP) pour les confirmations de commande et devis vers `noelmagbi09@gmail.com`.
  * Intégration API WhatsApp Business / Lien direct `wa.me/2250546428848`.

### 2.3. Base de Données & Stockage
* **Base de données principale :** PostgreSQL (relationnelle, idéale pour la gestion stricte des stocks, commandes et factures).
* **Stockage des médias (Images produits, PDF devis) :** AWS S3, Cloudflare R2 ou Cloudinary (avec optimisation automatique au format WebP pour économiser la bande passante mobile).

---

## 3. Modèle de Données (Schéma Conceptuel)

### 3.1. Entités Principales
* **`Users` (Utilisateurs) :**
  * `id` (UUID), `full_name` (String), `email` (String), `phone` (String), `company_name` (String, nullable), `role` (Enum: `CUSTOMER`, `B2B`, `ADMIN`), `password_hash` (String).
* **`Categories` (Catégories) :**
  * `id` (UUID), `name` (String), `slug` (String), `parent_id` (UUID, nullable), `icon` (String).
* **`Products` (Produits) :**
  * `id` (UUID), `category_id` (FK), `title` (String), `description` (Text), `condition` (Enum: `NEW`, `REFURBISHED`, `DIGITAL_LICENSE`), `price_xof` (Integer - stocké en entier sans décimales pour le FCFA), `stock_quantity` (Integer), `warranty_months` (Integer), `specifications` (JSONB), `images` (Array of URLs), `is_active` (Boolean).
* **`Orders` (Commandes) :**
  * `id` (UUID), `order_number` (String - ex: `MN-2026-0001`), `user_id` (FK, nullable pour commande invité), `customer_info` (JSONB: nom, tel, ville, commune), `total_amount_xof` (Integer), `payment_method` (Enum: `WAVE`, `ORANGE_MONEY`, `MTN_MOMO`, `MOOV`, `CASH_ON_DELIVERY`, `BANK_TRANSFER`), `payment_status` (Enum: `PENDING`, `PAID`, `FAILED`), `order_status` (Enum: `NEW`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`), `created_at` (Timestamp).
* **`OrderItems` (Détails de commande) :**
  * `id` (UUID), `order_id` (FK), `product_id` (FK), `quantity` (Integer), `unit_price_xof` (Integer).
* **`ServiceRequests` (Demandes de réparation / installation / devis B2B) :**
  * `id` (UUID), `request_type` (Enum: `REPAIR`, `INSTALLATION`, `B2B_SUBCONTRACTING`, `PROFORMA_QUOTE`), `client_type` (Enum: `INDIVIDUAL`, `COMPANY_SCHOOL`), `contact_name` (String), `company_name` (String, nullable), `phone` (String), `email` (String), `location` (String), `equipment_details` (Text), `status` (Enum: `NEW`, `CONTACTED`, `IN_PROGRESS`, `COMPLETED`), `created_at` (Timestamp).

---

## 4. Intégrations Clés (Spécificités Côte d'Ivoire)

### 4.1. Passerelle de Paiement (Agrégateur Local)
Pour accepter **Wave, Orange Money, MTN MoMo, Moov Money** et les cartes bancaires en **FCFA (XOF)** :
* **Fournisseurs recommandés :** **CinetPay**, **Paystack**, ou **FedaPay** / **TouchPay**.
* **Flux technique :**
  1. Le client valide son panier.
  2. Le backend crée la commande avec statut `PENDING` et appelle l'API de l'agrégateur avec le montant en `XOF`.
  3. L'utilisateur paie via le widget sécurisé.
  4. L'agrégateur envoie une notification serveur-à-serveur (**Webhook**) sécurisée par signature HMAC vers notre API pour passer la commande à `PAID` et décrémenter le stock.

### 4.2. Formatage de la Devise
* Toutes les valeurs monétaires sont stockées en base sous forme d'entiers (`Integer`) représentant le montant exact en **FCFA** (pas de centimes).
* Affichage frontend formaté selon la norme locale : `150 000 FCFA`.

---

## 5. Sécurité & Infrastructure

### 5.1. Sécurité Applicative
* **Validation des entrées :** Utilisation de schémas stricts (ex: Zod ou Joi) côté API pour prévenir les injections SQL et XSS.
* **Rate Limiting :** Protection contre les attaques par force brute sur les formulaires de devis et de connexion.
* **HTTPS & CORS :** Chiffrement TLS 1.3 obligatoire et restriction des origines API.

### 5.2. Hébergement & Déploiement (CI/CD)
* **Frontend :** Vercel ou Netlify (CDN global garantissant une faible latence depuis l'Afrique de l'Ouest).
* **Backend & Base de données :** Render, Railway ou VPS Ubuntu (DigitalOcean / Hetzner) avec Docker et sauvegardes automatiques quotidiennes de la base de données PostgreSQL.
* **Nom de domaine :** Acquisition d'un domaine professionnel (ex: `mnservicetech.ci` ou `mnservicetech.com`).

---

## 6. Phases de Développement Suggérées
* **Phase 1 (MVP - Semaines 1 à 3) :** Catalogue produits (Neuf, Occasion, Logiciels), fiches services, formulaire de devis B2B, commande via WhatsApp / Paiement à la livraison, Panel Admin basique.
* **Phase 2 (Semaines 4 à 5) :** Intégration de l'agrégateur de paiement Mobile Money (Wave/OM/MTN), génération automatique de factures PDF en FCFA.
* **Phase 3 (Semaine 6+) :** Espace client complet (suivi des réparations par numéro de ticket), optimisation SEO avancée et tests de charge.