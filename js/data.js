/**
 * MN SERVICE TECH - Données initiales
 * Catalogue Produits, Services & Données d'entreprise
 */

const COMPANY_INFO = {
  name: "MN SERVICE TECH",
  tagline: "Vente de matériel informatique & Prestations techniques de pointe",
  phone: "+225 05 46 42 88 48",
  // 👉 NUMÉRO WHATSAPP OFFICIEL — pour le changer, modifier cette seule ligne :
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
  { id: "desktop", name: "Unités Centrales / PC Bureau", icon: "bi-pc-display-horizontal" },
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
  },
  {
    id: "prod-011",
    name: "ASUS Vivobook 15 - Ryzen 5 / 16 Go / 512 Go SSD",
    category: "laptop-new",
    condition: "Produit Neuf scellé",
    badge: "Nouveau",
    price: 320000,
    oldPrice: 350000,
    stock: 5,
    warranty: "12 mois de garantie constructeur",
    image: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "AMD Ryzen 5 7530U (6 cœurs)",
      ram: "16 Go DDR4",
      storage: "512 Go SSD NVMe",
      screen: "15.6 pouces Full HD anti-reflets",
      battery: "Autonomie jusqu'à 8h",
      os: "Windows 11 Famille"
    },
    description: "Ultra-portable polyvalent d'ASUS : châssis fin et léger, écran NanoEdge, idéal pour le travail, les études et la bureautique quotidienne."
  },
  {
    id: "prod-012",
    name: "Acer Aspire 5 - Intel Core i5 12è Gén",
    category: "laptop-new",
    condition: "Produit Neuf scellé",
    badge: "Bon Rapport Qualité-Prix",
    price: 285000,
    oldPrice: 315000,
    stock: 6,
    warranty: "12 mois de garantie constructeur",
    image: "https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "Intel Core i5-1235U (10 cœurs)",
      ram: "8 Go DDR4",
      storage: "512 Go SSD NVMe",
      screen: "15.6 pouces Full HD IPS",
      battery: "Autonomie jusqu'à 9h",
      os: "Windows 11 Famille"
    },
    description: "Le best-seller accessible d'Acer : performances solides, grand écran confortable et finition aluminium. Parfait premier ordinateur pour étudiants et familles."
  },
  {
    id: "prod-013",
    name: "MSI Modern 14 - Ryzen 5 Ultra-léger (1,19 kg)",
    category: "laptop-new",
    condition: "Produit Neuf scellé",
    badge: "Ultra-léger",
    price: 345000,
    oldPrice: 375000,
    stock: 4,
    warranty: "12 mois de garantie constructeur",
    image: "https://images.unsplash.com/photo-1484788984921-03950022c9ef?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "AMD Ryzen 5 7530U",
      ram: "16 Go DDR4",
      storage: "512 Go SSD NVMe",
      screen: "14 pouces Full HD 100% sRGB",
      battery: "Autonomie jusqu'à 12h",
      os: "Windows 11 Famille"
    },
    description: "Seulement 1,19 kg pour une mobilité totale entre Yamoussoukro et Abidjan. Écran fidèle aux couleurs, apprécié des créatifs et des professionnels nomades."
  },
  {
    id: "prod-014",
    name: "ASUS ROG Strix G15 - PC Gamer RTX 3050 / i7",
    category: "laptop-new",
    condition: "Produit Neuf scellé",
    badge: "Gaming RTX",
    price: 650000,
    oldPrice: 720000,
    stock: 3,
    warranty: "12 mois de garantie constructeur",
    image: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "Intel Core i7-12700H (14 cœurs)",
      ram: "16 Go DDR5",
      storage: "512 Go SSD NVMe",
      screen: "15.6 pouces 144 Hz Full HD",
      gpu: "NVIDIA GeForce RTX 3050 4 Go",
      os: "Windows 11 Famille"
    },
    description: "La puissance gaming ROG : écran 144 Hz fluide, carte graphique RTX pour jouer et créer en 3D, refroidissement renforcé double ventilateur."
  },
  {
    id: "prod-015",
    name: "Lenovo IdeaPad Slim 3 - Occasion Grade B",
    category: "laptop-used",
    condition: "Occasion certifiée (Grade B)",
    badge: "Petit Prix",
    price: 145000,
    oldPrice: 170000,
    stock: 7,
    warranty: "6 mois de garantie",
    image: "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "Intel Core i3-1115G4",
      ram: "8 Go DDR4",
      storage: "256 Go SSD",
      screen: "15.6 pouces HD anti-reflets",
      battery: "Batterie testée, autonomie honorable",
      os: "Windows 11 Pro activé"
    },
    description: "Notre occasion la plus abordable : traces d'usage légères sans impact sur le fonctionnement, 100% révisé et nettoyé en atelier. Idéal premier PC ou machine d'appoint."
  },
  {
    id: "prod-016",
    name: "Dell Inspiron 15 (3530) - Core i5 13è Gén",
    category: "laptop-new",
    condition: "Produit Neuf scellé",
    badge: "Nouveau",
    price: 335000,
    oldPrice: 365000,
    stock: 4,
    warranty: "12 mois de garantie constructeur",
    image: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "Intel Core i5-1335U (13è Gén)",
      ram: "8 Go DDR4",
      storage: "512 Go SSD NVMe",
      screen: "15.6 pouces Full HD 120 Hz",
      battery: "Charge rapide ExpressCharge",
      os: "Windows 11 Famille"
    },
    description: "La dernière génération Inspiron de Dell : processeur Intel 13è génération économe et rapide, écran 120 Hz agréable pour le travail comme pour les séries."
  },
  {
    id: "prod-017",
    name: "HP EliteDesk 800 G4 - Unité Centrale Professionnelle",
    category: "desktop",
    condition: "Occasion certifiée (Grade A)",
    badge: "Bureautique Pro",
    price: 185000,
    oldPrice: 210000,
    stock: 6,
    warranty: "6 mois de garantie",
    image: "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "Intel Core i5-8500",
      ram: "16 Go DDR4",
      storage: "512 Go SSD NVMe",
      screen: "Écran 22 pouces Full HD inclus",
      os: "Windows 11 Pro + Office 2021",
      connectivity: "USB-C, DisplayPort, 10 USB, lecteur SD"
    },
    description: "Tour professionnelle HP reconditionnée, testée et garantie : la machine de bureau fiable par excellence pour cabinets, administrations et PME. Écran, clavier et souris inclus."
  },
  {
    id: "prod-018",
    name: "Dell OptiPlex 5070 - Unité Centrale + Écran 22 pouces",
    category: "desktop",
    condition: "Occasion certifiée (Grade A)",
    badge: "Top Vente Bureau",
    price: 165000,
    oldPrice: 190000,
    stock: 5,
    warranty: "6 mois de garantie",
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "Intel Core i5-9500 (9è Gén)",
      ram: "8 Go DDR4",
      storage: "256 Go SSD + disque 1 To",
      screen: "Écran 22 pouces Full HD inclus",
      os: "Windows 11 Pro + Office 2021",
      connectivity: "Double sortie vidéo, Wi-Fi optionnel"
    },
    description: "L'OptiPlex, reference des parcs informatiques d'entreprises : double stockage SSD+disque pour système rapide et gros fichiers, prêt à travailler dès la livraison."
  },
  {
    id: "prod-019",
    name: "Lenovo ThinkCentre M720q Tiny - Mini PC",
    category: "desktop",
    condition: "Occasion certifiée (Grade A)",
    badge: "Mini PC",
    price: 195000,
    oldPrice: 225000,
    stock: 4,
    warranty: "6 mois de garantie",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "Intel Core i5-8500T (35W)",
      ram: "16 Go DDR4",
      storage: "512 Go SSD NVMe",
      screen: "Pilotage de 2 écrans 4K via USB-C",
      os: "Windows 11 Pro + Office 2021",
      connectivity: "Boîtier 1 litre, fixation VESA derrière l'écran"
    },
    description: "Un litre de volume, toute la puissance d'un PC de bureau : le mini PC ThinkCentre se fixe derrière l'écran. Parfait pour les espaces réduits, l'affichage et la bureautique."
  },
  {
    id: "prod-020",
    name: "PC Gamer sur Mesure Ryzen 5 / RTX 3060 (Assemblé en atelier)",
    category: "desktop",
    condition: "Produit Neuf assemblé",
    badge: "Gaming RGB",
    price: 650000,
    oldPrice: 720000,
    stock: 3,
    warranty: "12 mois de garantie atelier",
    image: "https://images.unsplash.com/photo-1624705002806-5d72df19c3ad?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "AMD Ryzen 5 5600 (6 cœurs / 12 threads)",
      ram: "16 Go DDR4 RGB 3200 MHz",
      storage: "1 To SSD NVMe Gen4",
      gpu: "NVIDIA GeForce RTX 3060 12 Go",
      screen: "Écran gaming 27 pouces QHD 165 Hz en option",
      os: "Windows 11 Pro + pilotes et jeux testés"
    },
    description: "Assemblé, câblé et testé par notre atelier de Yamoussoukro : boîtier RGB vitré, pièces neuves garanties, prêt à jouer en 1440p. Montage personnalisé sur demande."
  },
  {
    id: "prod-021",
    name: "Apple iMac 24 pouces (Puce M1) - Tout-en-un",
    category: "desktop",
    condition: "Occasion certifiée (État Neuf)",
    badge: "Puce M1",
    price: 545000,
    oldPrice: 600000,
    stock: 2,
    warranty: "6 mois de garantie",
    image: "https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=600&auto=format&fit=crop&q=80",
    specs: {
      processor: "Apple M1 (7 cœurs GPU)",
      ram: "8 Go de mémoire unifiée",
      storage: "256 Go SSD",
      screen: "24 pouces Retina 4.5K",
      os: "macOS Sequoia à jour",
      connectivity: "4 ports Thunderbolt / USB-C, Wi-Fi 6"
    },
    description: "Le tout-en-un iconique d'Apple : dalle Retina 4.5K éblouissante, silence absolu et puissance de la puce M1. Clavier et souris Apple inclus, état impeccable vérifié en atelier."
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

// Questions fréquentes affichées dans la page Assistance.
// Token {{WA}} remplacé par un lien WhatsApp au rendu.
const FAQ_DATA = [
  {
    category: "Commandes & Livraison",
    icon: "🚚",
    items: [
      { q: "Comment passer une commande ?", a: "Ajoutez vos articles au panier, cliquez sur « Commander », renseignez vos coordonnées et choisissez le mode de paiement. Vous recevez immédiatement un numéro de commande (MN-2026-XXXX) pour le suivi. La création d'un compte (Espace Client) est facultative mais recommandée pour retrouver vos commandes et factures." },
      { q: "Quels sont les frais et délais de livraison ?", a: "Yamoussoukro : 1 000 FCFA, livraison express en ville. Abidjan : 1 500 FCFA (Cocody, Plateau, Marcory, Treichville — le jour même) ou 2 000 FCFA (Yopougon, Abobo, Koumassi, Port-Bouët — sous 24h). Intérieur du pays : 3 500 à 4 000 FCFA, expédition sous 24-48h." },
      { q: "Comment suivre ma commande ?", a: "Dans la page « Suivi Dossier » avec votre numéro de commande (MN-2026-XXXX), dans votre Espace Client si vous êtes connecté, ou demandez simplement le numéro à l'assistant en bas à droite du site." },
      { q: "Puis-je retirer ma commande à l'atelier ?", a: "Oui, le retrait est possible à Yamoussoukro ou à Abidjan sur rendez-vous. Contactez-nous sur WhatsApp {{WA}} pour convenir de l'horaire." }
    ]
  },
  {
    category: "Paiements",
    icon: "💳",
    items: [
      { q: "Quels moyens de paiement acceptez-vous ?", a: "Wave, Orange Money, MTN MoMo, espèces à la livraison, et virement bancaire pour les entreprises (B2B). Les prix affichés sont en Francs CFA (XOF)." },
      { q: "Puis-je payer à la livraison ?", a: "Oui, l'option « Paiement à la livraison » est disponible : vous ne payez qu'à la réception de vos articles. Pour les paiements mobiles prépayés, vous recevez la confirmation immédiatement après la commande." },
      { q: "Proposez-vous le paiement en plusieurs fois ?", a: "Pour les entreprises, nos devis proforma prévoient un acompte de 50 % à la commande et le solde à la livraison. Pour un aménagement particulier, contactez-nous sur WhatsApp {{WA}}." }
    ]
  },
  {
    category: "Garanties & Retours",
    icon: "🛡️",
    items: [
      { q: "Quelle garantie couvre les ordinateurs neufs ?", a: "Les produits neufs scellés bénéficient de 12 mois de garantie constructeur ou atelier selon la fiche produit (écran, clavier, batterie selon conditions constructeur)." },
      { q: "Et pour le matériel reconditionné / occasion ?", a: "Nos occasions sont testées et certifiées Grade A ou B, avec 6 mois de garantie atelier. L'état exact (grade, batterie) est indiqué sur chaque fiche produit." },
      { q: "Comment faire jouer la garantie ?", a: "Ouvrez un dossier SAV (page Services & SAV) ou contactez-nous sur WhatsApp {{WA}} avec votre numéro de commande. Diagnostic sous 24h à 48h." },
      { q: "Puis-je retourner un article ?", a: "Oui, tout article non utilisé peut être retourné sous 7 jours. Contactez-nous sur WhatsApp {{WA}} avec votre numéro de commande, nous organisons la reprise." }
    ]
  },
  {
    category: "SAV & Réparations",
    icon: "🔧",
    items: [
      { q: "Comment ouvrir un dossier de réparation ?", a: "Remplissez le formulaire « Ouvrir un Dossier de Réparation / SAV » dans la page Services & SAV, ou écrivez-nous sur WhatsApp {{WA}}. Un technicien vous rappelle sous 2 heures ouvrées avec un devis indicatif." },
      { q: "Combien coûte un diagnostic ?", a: "Diagnostic PC : 10 000 FCFA (indicatif). Imprimantes : 15 000 FCFA. Réseaux d'entreprise : devis gratuit sous 24h. Le coût définitif dépend de la panne et des pièces nécessaires — aucun travail n'est facturé sans votre accord." },
      { q: "Puis-je suivre ma réparation en direct ?", a: "Oui : page « Suivi Dossier » avec votre numéro de ticket (TKT-2026-XXX), dans votre Espace Client, ou directement auprès de l'assistant du site en lui donnant votre numéro de ticket." }
    ]
  },
  {
    category: "Dépannage rapide",
    icon: "🛠️",
    items: [
      { q: "Mon ordinateur a l'écran noir à l'allumage", a: "1) Branchez le chargeur et attendez 15 minutes (batterie vide). 2) Débranchez tous les périphériques USB. 3) Maintenez le bouton power 10 secondes, puis rallumez. 4) Écoutez les bips éventuels. Si l'écran reste noir, déposez l'appareil à l'atelier : bouton « Ouvrir un dossier SAV » ci-dessus." },
      { q: "Mon PC est devenu très lent", a: "Redémarrez complètement, libérez de l'espace disque (10 % minimum), mettez l'antivirus à jour et faites un scan complet. Si la lenteur persiste, le passage à un SSD ou un nettoyage logiciel par nos techniciens règle la plupart des cas." },
      { q: "Mon imprimante n'imprime plus", a: "Vérifiez le papier et le niveau d'encre/toner, retirez tout bourrage (appareil éteint), redémarrez l'imprimante et l'ordinateur, puis relancez l'impression test. Pour le Wi-Fi ou les bourrages répétés, notre atelier intervient sur Epson, Canon et HP." },
      { q: "Je n'ai plus de connexion Wi-Fi ou Internet", a: "Redémarrez la box (30 secondes débranchée), vérifiez les voyants et les câbles, puis reconnectez votre appareil. Pour les entreprises, nous câblons et configurons réseaux RJ45 et bornes Wi-Fi longue portée — devis gratuit sous 24h via WhatsApp {{WA}}." }
    ]
  },
  {
    category: "Entreprises & B2B",
    icon: "🏢",
    items: [
      { q: "Comment obtenir une facture proforma officielle ?", a: "Utilisez le générateur dans la page « Espace B2B / Devis » : document A4 imprimable en FCFA avec le montant en lettres, vos RCCM/NCC, parfait pour les dossiers d'achat des écoles et administrations." },
      { q: "Proposez-vous des contrats de maintenance ?", a: "Oui, pour écoles, PME et administrations : visites mensuelles de contrôle, intervention d'urgence sous 4 heures, matériel de prêt et rapport d'audit trimestriel. Forfait mensuel ou annuel adapté — demandez une étude sur WhatsApp {{WA}}." },
      { q: "Équipez-vous des salles informatiques complètes ?", a: "Oui : parcs d'ordinateurs et imprimantes réseau clés en main, configuration et mise en service incluses. Envoyez-nous votre besoin sur WhatsApp {{WA}}, devis sous 24h." }
    ]
  }
];

