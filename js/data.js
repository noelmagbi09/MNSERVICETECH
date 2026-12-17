/**
 * MN SERVICE TECH - Données initiales
 * Catalogue Produits, Services & Données d'entreprise
 */

const COMPANY_INFO = {
  name: "MN SERVICE TECH",
  tagline: "Vente de matériel informatique & Prestations techniques de pointe",
  phone: "+225 05 46 42 88 48",
  whatsapp: "2250546428848",
  email: "noelmagbi09@gmail.com",
  locations: ["Yamoussoukro", "Abidjan", "Livraison partout en Côte d'Ivoire"],
  currency: "FCFA",
  openingHours: "Lun - Sam : 08h00 - 18h30",
  ncc: "CI-ABJ-03-2026-B12-99845"
};

const CATEGORIES = [
  { id: "all", name: "Tous les produits", icon: "bi-grid-fill" },
  { id: "laptop-new", name: "Ordinateurs Neufs", icon: "bi-laptop" },
  { id: "laptop-used", name: "Ordinateurs Reconditionnés / Occasion", icon: "bi-arrow-repeat" },
  { id: "peripherals", name: "Périphériques & Imprimantes", icon: "bi-printer-fill" },
  { id: "software", name: "Logiciels & Licences", icon: "bi-shield-check" },
  { id: "accessories", name: "Accessoires & Réseau", icon: "bi-router-fill" }
];

const INITIAL_PRODUCTS = [
  {
    id: "prod-001",
    name: "HP EliteBook 840 G5 - Core i5 8è Gén",
    category: "laptop-used",
    condition: "Occasion certifiée (Grade A)",
    badge: "Top Vente",
    price: 175000,
    oldPrice: 195000,
    stock: 8,
    warranty: "6 mois de garantie",
    image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "Intel Core i5-8350U (jusqu'à 3.6 GHz)",
      ram: "16 Go DDR4",
      storage: "512 Go SSD NVMe",
      screen: "14 pouces Full HD IPS Anti-reflets",
      battery: "Autonomie 4h à 6h",
      os: "Windows 11 Pro activé"
    },
    description: "Ordinateur portable professionnel ultra-robuste en aluminium. Idéal pour professionnels, comptables, étudiants et gestionnaires. Clavier rétroéclairé, lecteur d'empreinte digitale, état esthétique impeccable."
  },
  {
    id: "prod-002",
    name: "Dell Latitude 7490 - Core i7 8è Gén",
    category: "laptop-used",
    condition: "Occasion certifiée (Grade A)",
    badge: "Haute Performance",
    price: 215000,
    oldPrice: 240000,
    stock: 5,
    warranty: "6 mois de garantie",
    image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "Intel Core i7-8650U (4 Coeurs / 8 Threads)",
      ram: "16 Go DDR4",
      storage: "512 Go SSD M.2",
      screen: "14 pouces Full HD",
      battery: "Batterie d'origine excellente autonomie",
      os: "Windows 11 Pro 64-bit"
    },
    description: "Modèle haut de gamme pour les utilisateurs exigeants. Parfait pour la bureautique lourde, le multitâche, le traitement de données et la retouche graphique."
  },
  {
    id: "prod-003",
    name: "HP Laptop 15s Neuf - Intel Core i5 12è Gén",
    category: "laptop-new",
    condition: "Produit Neuf scellé",
    badge: "Neuf Scellé",
    price: 365000,
    oldPrice: 395000,
    stock: 4,
    warranty: "12 mois de garantie constructeur",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "Intel Core i5-1235U (10 Coeurs)",
      ram: "16 Go DDR4 3200MHz",
      storage: "512 Go SSD PCIe NVMe",
      screen: "15.6 pouces FHD micro-edge",
      battery: "Charge rapide (50% en 45 min)",
      os: "Windows 11 Home authentique"
    },
    description: "Dernière génération de processeur Intel pour une fluidité absolue. Design élégant et fin, parfait pour le travail hybride et les présentations d'affaires."
  },
  {
    id: "prod-004",
    name: "Lenovo ThinkPad T480 - Core i5 Robuste",
    category: "laptop-used",
    condition: "Occasion certifiée (Grade A)",
    badge: "Double Batterie",
    price: 165000,
    oldPrice: 185000,
    stock: 6,
    warranty: "6 mois de garantie",
    image: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "Intel Core i5-8250U",
      ram: "8 Go DDR4 (Extensible à 32 Go)",
      storage: "256 Go SSD ultra rapide",
      screen: "14 pouces HD Anti-éblouissement",
      battery: "Système PowerBridge double batterie",
      os: "Windows 10 / 11 Pro au choix"
    },
    description: "La légende de la solidité ThinkPad avec son clavier ergonomique inégalé et son système de double batterie assurant une mobilité maximale lors des coupures de courant."
  },
  {
    id: "prod-005",
    name: "Imprimante Epson EcoTank L3250 Wi-Fi 3-en-1",
    category: "peripherals",
    condition: "Produit Neuf",
    badge: "Économique",
    price: 135000,
    oldPrice: 150000,
    stock: 7,
    warranty: "1 an de garantie",
    image: "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=600&auto=format&fit=crop&q=80",
    specs: {
      type: "Multifonction jet d'encre couleur (Impression, Scan, Copie)",
      connectivity: "Wi-Fi, Wi-Fi Direct, USB",
      capacity: "Réservoirs d'encre rechargeables haute capacité",
      yield: "Jusqu'à 8 100 pages en noir et 6 500 pages en couleur",
      compatibility: "Windows, Mac, Android, iOS (App Epson Smart Panel)"
    },
    description: "L'imprimante la plus économique du marché ivoirien. Dites adieu aux cartouches coûteuses grâce aux bouteilles d'encre faciles à recharger. Idéale pour PME, écoles et bureaux."
  },
  {
    id: "prod-006",
    name: "HP LaserJet Pro M404dn Réseau Recto-Verso",
    category: "peripherals",
    condition: "Produit Neuf",
    badge: "Spécial Bureaux",
    price: 220000,
    oldPrice: 245000,
    stock: 3,
    warranty: "1 an de garantie",
    image: "https://images.unsplash.com/photo-1558611848-73f7eb4001a1?w=600&auto=format&fit=crop&q=80",
    specs: {
      type: "Laser Monochrome Ultra-rapide",
      speed: "Jusqu'à 38 pages par minute",
      duplex: "Recto-verso automatique intégré",
      network: "Ethernet Gigabit réseau local",
      security: "Sécurité dynamique HP intégrée"
    },
    description: "Conçue pour soutenir les cadences soutenues d'entreprises, cabinets juridiques, comptables et établissements scolaires. Rapidité, netteté et robustesse légendaire."
  },
  {
    id: "prod-007",
    name: "Licence Microsoft Office 2021 Professionnel Plus",
    category: "software",
    condition: "Licence Numérique Permanente",
    badge: "À vie (Sans abonnement)",
    price: 25000,
    oldPrice: 40000,
    stock: 99,
    warranty: "Garantie à vie & Assistance d'installation",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80",
    specs: {
      apps: "Word, Excel, PowerPoint, Outlook, Access, Publisher, OneNote",
      license: "Clé officielle 25 caractères pour 1 PC",
      duration: "Achat unique, utilisation permanente sans renouvellement",
      delivery: "Envoi immédiat par WhatsApp & Email"
    },
    description: "La suite bureautique officielle indispensable pour vos documents professionnels, bilans financiers, présentations et gestion de courrier. Activation officielle en ligne."
  },
  {
    id: "prod-008",
    name: "Licence Antivirus Kaspersky Total Security (1 PC / 1 An)",
    category: "software",
    condition: "Licence Numérique",
    badge: "Protection Maximale",
    price: 15000,
    oldPrice: 22000,
    stock: 50,
    warranty: "1 an de mises à jour quotidiennes",
    image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&auto=format&fit=crop&q=80",
    specs: {
      protection: "Anti-ransomware, pare-feu, protection bancaire et paiement",
      devices: "1 poste de travail",
      duration: "365 jours de protection active",
      delivery: "Clé d'activation transmise instantanément"
    },
    description: "Protégez vos données sensibles, comptes bancaires et fichiers d'entreprise contre les virus, rançongiciels, logiciels espions et attaques réseau."
  },
  {
    id: "prod-009",
    name: "Onduleur APC Back-UPS 800VA AVR (Protection Surtension)",
    category: "accessories",
    condition: "Produit Neuf",
    badge: "Indispensable en CI",
    price: 68000,
    oldPrice: 78000,
    stock: 10,
    warranty: "1 an de garantie",
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80",
    specs: {
      power: "800VA / 450 Watts avec régulation automatique de tension (AVR)",
      outlets: "4 prises protégées par batterie + surtension",
      backup: "15 à 30 minutes d'autonomie pour sauvegarder vos travaux",
      protection: "Protège contre les baisses de tension et coupures brutales"
    },
    description: "Le bouclier idéal contre les instabilités du réseau électrique en Côte d'Ivoire. Sauvegardez vos ordinateurs et serveurs contre les chocs de tension."
  },
  {
    id: "prod-010",
    name: "MacBook Air M1 (2020) 8Go / 256Go SSD - Gris Sidéral",
    category: "laptop-used",
    condition: "Occasion certifiée (État Neuf)",
    badge: "Puce Apple M1",
    price: 495000,
    oldPrice: 550000,
    stock: 2,
    warranty: "6 mois de garantie",
    image: "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "Apple Silicon M1 (8 coeurs CPU / 7 coeurs GPU)",
      ram: "8 Go mémoire unifiée",
      storage: "256 Go SSD haute vitesse",
      screen: "13.3 pouces Retina True Tone",
      battery: "État batterie 95%+ (Jusqu'à 15h d'autonomie)",
      os: "macOS Sequoia dernière version"
    },
    description: "Autonomie record et puissance phénoménale dans un silence total (sans ventilateur). Idéal pour les graphistes, créateurs de contenu et cadres d'entreprise."
  }
];

const SERVICES_DATA = [
  {
    id: "srv-repair-pc",
    icon: "bi-tools",
    title: "Diagnostic & Réparation d'Ordinateurs",
    subtitle: "PC Portables & Unités Centrales",
    priceFrom: "10 000 FCFA",
    features: [
      "Remplacement d'écran fissuré / dalle LCD",
      "Changement de clavier et connecteur de charge",
      "Réparation carte mère et circuit d'alimentation",
      "Éradication de virus et réinstallation Windows / Mac",
      "Optimisation vitesse (Passage au disque SSD ultra-rapide)"
    ],
    delay: "Diagnostic sous 24h à 48h"
  },
  {
    id: "srv-printers",
    icon: "bi-printer",
    title: "Maintenance & Dépannage d'Imprimantes",
    subtitle: "Laser, Jet d'encre & Photocopieurs",
    priceFrom: "15 000 FCFA",
    features: [
      "Débouchage de têtes d'impression (Epson, Canon, HP)",
      "Remplacement de rouleaux d'entraînement (Pick-up roller)",
      "Réparation d'unités de fusion et de transferts",
      "Nettoyage complet du bloc mécanique et capteurs",
      "Recharge et paramétrage réseau"
    ],
    delay: "Intervention en atelier ou sur site"
  },
  {
    id: "srv-networks",
    icon: "bi-hdd-network",
    title: "Réseaux d'Entreprise & Vidéosurveillance",
    subtitle: "Câblage, Baie de brassage & Wi-Fi",
    priceFrom: "Sur devis gratuit",
    features: [
      "Câblage structuré RJ45 Cat 6 / 6A",
      "Installation de routeurs professionnels et bornes Wi-Fi longue portée",
      "Configuration de serveurs locaux et partages de fichiers sécurisés",
      "Caméras de surveillance IP avec visionnage direct sur smartphone",
      "Système de contrôle d'accès biométrique"
    ],
    delay: "Étude et devis sous 24h"
  },
  {
    id: "srv-b2b-contract",
    icon: "bi-shield-shaded",
    title: "Contrats de Maintenance Préventive & Curative",
    subtitle: "Pour Écoles, PME & Administrations",
    priceFrom: "Forfait mensuel ou annuel adapté",
    features: [
      "Visites mensuelles de contrôle et nettoyage des équipements",
      "Intervention d'urgence prioritaire garantie sous 4 heures",
      "Prêt de matériel de remplacement en cas d'immobilisation",
      "Rapport d'audit technique trimestriel",
      "Tarifs préférentiels sur les pièces détachées"
    ],
    delay: "Convention personnalisée"
  }
];

const CITIES_SHIPPING = [
  { name: "Abidjan (Cocody, Plateau, Marcory, Treichville)", fee: 1500, delay: "Livraison le jour même" },
  { name: "Abidjan (Yopougon, Abobo, Koumassi, Port-Bouët)", fee: 2000, delay: "Livraison sous 24h" },
  { name: "Yamoussoukro (Centre, 220 Logements, Assabou, etc.)", fee: 1000, delay: "Livraison express en ville" },
  { name: "Bouaké, Daloa, San Pedro, Korhogo", fee: 3500, delay: "Expédition car / colis sous 24-48h" },
  { name: "Autre ville de l'intérieur (Côte d'Ivoire)", fee: 4000, delay: "Expédition sécurisée sous 48h" }
];
