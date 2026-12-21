/**
 * MN SERVICE TECH - Store & Gestion d'état
 * Persistance Locale (LocalStorage), Panier, Commandes, Tickets et Admin
 */

const Store = {
  // Clés LocalStorage
  KEYS: {
    PRODUCTS: "mn_products_v1",
    CATALOGUE_VERSION: "mn_products_catalogue_version",
    CART: "mn_cart_v1",
    ORDERS: "mn_orders_v1",
    TICKETS: "mn_tickets_v1",
    QUOTES: "mn_quotes_v1",
    CLIENTS: "mn_clients_v1",
    CLIENT_SESSION: "mn_client_session_v1",
    COMPLAINTS: "mn_complaints_v1",
    ADMIN_AUTH: "mn_admin_auth_v1"
  },

  // Initialisation des données au premier lancement
  init() {
    if (!localStorage.getItem(this.KEYS.PRODUCTS)) {
      localStorage.setItem(this.KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
    }
    // Nouvelles marques / unités centrales : ajouter les produits par défaut
    // manquants UNE seule fois (les modifications et suppressions de l'admin
    // sont ensuite conservées).
    if (!localStorage.getItem(this.KEYS.CATALOGUE_VERSION)) {
      const stored = this.getProducts();
      const missing = INITIAL_PRODUCTS.filter(p => !stored.some(s => s.id === p.id));
      if (missing.length > 0) {
        localStorage.setItem(this.KEYS.PRODUCTS, JSON.stringify([...missing, ...stored]));
      }
      localStorage.setItem(this.KEYS.CATALOGUE_VERSION, "v2-marques-unites-centrales");
    }
    if (!localStorage.getItem(this.KEYS.CART)) {
      localStorage.setItem(this.KEYS.CART, JSON.stringify([]));
    }
    if (!localStorage.getItem(this.KEYS.ORDERS)) {
      // Exemples de commandes initiales pour la démonstration du Back-Office
      const sampleOrders = [
        {
          id: "MN-2026-1001",
          date: new Date(Date.now() - 86400000 * 2).toISOString(),
          customer: {
            fullName: "Kouamé Jean-Yves",
            phone: "+225 07 08 12 34 56",
            city: "Abidjan (Cocody, Plateau, Marcory, Treichville)",
            address: "Cocody Angré 8è Tranche, près de la pharmacie"
          },
          items: [
            {
              id: "prod-001",
              name: "HP EliteBook 840 G5 - Core i5 8è Gén",
              price: 175000,
              quantity: 1,
              image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80"
            }
          ],
          subtotal: 175000,
          shippingFee: 1500,
          total: 176500,
          paymentMethod: "WAVE",
          paymentStatus: "PAID",
          orderStatus: "PROCESSING",
          notes: "Appeler avant la livraison"
        },
        {
          id: "MN-2026-1002",
          date: new Date(Date.now() - 86400000).toISOString(),
          customer: {
            fullName: "Dr. Bamba Moussa",
            phone: "+225 05 55 44 33 22",
            city: "Yamoussoukro (Centre, 220 Logements, Assabou, etc.)",
            address: "Quartier Habitat face INP-HB Sud"
          },
          items: [
            {
              id: "prod-005",
              name: "Imprimante Epson EcoTank L3250 Wi-Fi 3-en-1",
              price: 135000,
              quantity: 1,
              image: "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=600&auto=format&fit=crop&q=80"
            },
            {
              id: "prod-007",
              name: "Licence Microsoft Office 2021 Professionnel Plus",
              price: 25000,
              quantity: 2,
              image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80"
            }
          ],
          subtotal: 185000,
          shippingFee: 1000,
          total: 186000,
          paymentMethod: "CASH_ON_DELIVERY",
          paymentStatus: "PENDING",
          orderStatus: "SHIPPED",
          notes: "Livraison prévue ce matin"
        }
      ];
      localStorage.setItem(this.KEYS.ORDERS, JSON.stringify(sampleOrders));
    }

    if (!localStorage.getItem(this.KEYS.TICKETS)) {
      const sampleTickets = [
        {
          id: "TKT-2026-081",
          date: new Date(Date.now() - 86400000 * 3).toISOString(),
          type: "REPAIR",
          clientName: "Soro Mamadou",
          phone: "+225 01 02 03 04 05",
          email: "soro.m@gmail.com",
          device: "PC Portable Dell Inspiron 15",
          location: "Yamoussoukro",
          issue: "L'écran reste noir à l'allumage avec 3 bips sonores. Besoin d'un diagnostic urgent.",
          status: "IN_PROGRESS"
        },
        {
          id: "TKT-2026-082",
          date: new Date(Date.now() - 86400000).toISOString(),
          type: "INSTALLATION",
          clientName: "Lycée Moderne Yamoussoukro",
          phone: "+225 07 48 99 22 11",
          email: "proviseur.lmy@edu.ci",
          device: "Salle informatique (20 postes + 2 imprimantes réseau)",
          location: "Yamoussoukro",
          issue: "Configuration du réseau local, partage des imprimantes et installation d'antivirus.",
          status: "CONTACTED"
        }
      ];
      localStorage.setItem(this.KEYS.TICKETS, JSON.stringify(sampleTickets));
    }

    if (!localStorage.getItem(this.KEYS.QUOTES)) {
      localStorage.setItem(this.KEYS.QUOTES, JSON.stringify([]));
    }
    if (!localStorage.getItem(this.KEYS.CLIENTS)) {
      localStorage.setItem(this.KEYS.CLIENTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(this.KEYS.COMPLAINTS)) {
      localStorage.setItem(this.KEYS.COMPLAINTS, JSON.stringify([]));
    }
  },

  // Formatage des prix en FCFA
  formatFCFA(amount) {
    if (typeof amount !== "number") amount = Number(amount) || 0;
    return new Intl.NumberFormat("fr-FR").format(Math.round(amount)) + " FCFA";
  },

  // Échappement HTML : toute donnée (saisie client, produit admin…)
  // injectée dans le DOM via innerHTML doit passer par ici pour éviter
  // les injections de HTML/script (XSS).
  escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  // Normalisation texte pour la recherche : minuscules + suppression
  // des accents ("reconditionne" trouve "Reconditionné").
  normalizeText(value) {
    return String(value ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  },

  // Génère un identifiant unique du type préfixe-année-XXXX
  // en vérifiant qu'il n'existe pas déjà (évite les collisions
  // qui rendaient le suivi ambigu).
  uniqueId(prefix, existingIds, digits = 4) {
    const year = new Date().getFullYear();
    const min = digits === 3 ? 100 : 1000;
    const max = digits === 3 ? 1000 : 10000;
    let id;
    do {
      id = `${prefix}-${year}-${Math.floor(min + Math.random() * (max - min))}`;
    } while (existingIds.includes(id));
    return id;
  },

  // Formatage date lisible
  formatDate(dateStr) {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return d.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  },

  // === PRODUITS ===
  getProducts() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.PRODUCTS)) || INITIAL_PRODUCTS;
    } catch (e) {
      return INITIAL_PRODUCTS;
    }
  },

  getProductById(id) {
    return this.getProducts().find(p => p.id === id);
  },

  saveProducts(products) {
    localStorage.setItem(this.KEYS.PRODUCTS, JSON.stringify(products));
    window.dispatchEvent(new CustomEvent("products-updated"));
  },

  addProduct(productData) {
    const products = this.getProducts();
    let newId;
    do {
      newId = "prod-" + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10);
    } while (products.some(p => p.id === newId));
    const newProduct = {
      ...productData,
      id: newId,
      price: Number(productData.price) || 0,
      oldPrice: Number(productData.oldPrice) || 0,
      stock: Number(productData.stock) || 0
    };
    products.unshift(newProduct);
    this.saveProducts(products);
    return newProduct;
  },

  updateProduct(id, updatedFields) {
    const products = this.getProducts();
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = { ...products[index], ...updatedFields };
      if (updatedFields.price) products[index].price = Number(updatedFields.price);
      if (updatedFields.stock !== undefined) products[index].stock = Number(updatedFields.stock);
      this.saveProducts(products);
      return products[index];
    }
    return null;
  },

  deleteProduct(id) {
    let products = this.getProducts();
    products = products.filter(p => p.id !== id);
    this.saveProducts(products);
  },

  resetProductsToDefault() {
    localStorage.setItem(this.KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
    window.dispatchEvent(new CustomEvent("products-updated"));
  },

  // === PANIER ===
  getCart() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.CART)) || [];
    } catch (e) {
      return [];
    }
  },

  saveCart(cart) {
    localStorage.setItem(this.KEYS.CART, JSON.stringify(cart));
    window.dispatchEvent(new CustomEvent("cart-updated"));
  },

  addToCart(productId, quantity = 1) {
    const product = this.getProductById(productId);
    if (!product) return false;

    const cart = this.getCart();
    const existingIndex = cart.findIndex(item => item.id === productId);

    if (existingIndex !== -1) {
      const newQty = cart[existingIndex].quantity + quantity;
      // Vérification du stock
      if (product.stock && newQty > product.stock) {
        cart[existingIndex].quantity = product.stock;
      } else {
        cart[existingIndex].quantity = newQty;
      }
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        category: product.category,
        condition: product.condition,
        price: product.price,
        image: product.image,
        quantity: Math.min(quantity, product.stock || 99)
      });
    }

    this.saveCart(cart);
    return true;
  },

  updateCartQuantity(productId, quantity) {
    let cart = this.getCart();
    const product = this.getProductById(productId);
    const item = cart.find(i => i.id === productId);

    if (item) {
      if (quantity <= 0) {
        cart = cart.filter(i => i.id !== productId);
      } else {
        const maxStock = product ? product.stock : 99;
        item.quantity = Math.min(quantity, maxStock);
      }
      this.saveCart(cart);
    }
  },

  removeFromCart(productId) {
    let cart = this.getCart();
    cart = cart.filter(i => i.id !== productId);
    this.saveCart(cart);
  },

  clearCart() {
    this.saveCart([]);
  },

  getCartCount() {
    return this.getCart().reduce((sum, item) => sum + item.quantity, 0);
  },

  getCartSubtotal() {
    return this.getCart().reduce((sum, item) => sum + (item.price * item.quantity), 0);
  },

  // === COMMANDES ===
  getOrders() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.ORDERS)) || [];
    } catch (e) {
      return [];
    }
  },

  saveOrders(orders) {
    localStorage.setItem(this.KEYS.ORDERS, JSON.stringify(orders));
    window.dispatchEvent(new CustomEvent("orders-updated"));
  },

  createOrder(orderData) {
    const orders = this.getOrders();
    const orderNumber = this.uniqueId("MN", orders.map(o => o.id));

    const newOrder = {
      id: orderNumber,
      date: new Date().toISOString(),
      customer: orderData.customer,
      clientId: orderData.clientId || "",
      items: orderData.items,
      subtotal: orderData.subtotal,
      shippingFee: orderData.shippingFee || 0,
      total: orderData.total,
      paymentMethod: orderData.paymentMethod, // WAVE, ORANGE_MONEY, MTN_MOMO, MOOV, CASH_ON_DELIVERY, BANK_TRANSFER
      paymentStatus: orderData.paymentStatus || "PENDING",
      orderStatus: "NEW", // NEW, PROCESSING, SHIPPED, DELIVERED, CANCELLED
      notes: orderData.notes || ""
    };

    // Décrémenter les stocks (jamais en dessous de 0)
    const products = this.getProducts();
    newOrder.items.forEach(item => {
      const prod = products.find(p => p.id === item.id);
      if (prod) {
        prod.stock = Math.max(0, (prod.stock || 0) - item.quantity);
      }
    });
    this.saveProducts(products);

    orders.unshift(newOrder);
    this.saveOrders(orders);
    this.clearCart();

    return newOrder;
  },

  updateOrderStatus(orderId, orderStatus, paymentStatus = null) {
    const orders = this.getOrders();
    const order = orders.find(o => o.id === orderId);
    if (order) {
      order.orderStatus = orderStatus;
      if (paymentStatus) order.paymentStatus = paymentStatus;
      this.saveOrders(orders);
      return order;
    }
    return null;
  },

  // === TICKETS DE MAINTENANCE / SERVICES ===
  getTickets() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.TICKETS)) || [];
    } catch (e) {
      return [];
    }
  },

  saveTickets(tickets) {
    localStorage.setItem(this.KEYS.TICKETS, JSON.stringify(tickets));
    window.dispatchEvent(new CustomEvent("tickets-updated"));
  },

  createTicket(ticketData) {
    const tickets = this.getTickets();
    const ticketId = this.uniqueId("TKT", tickets.map(t => t.id), 3);

    const newTicket = {
      id: ticketId,
      date: new Date().toISOString(),
      type: ticketData.type || "REPAIR",
      clientName: ticketData.clientName,
      phone: ticketData.phone,
      email: ticketData.email || "",
      clientId: ticketData.clientId || "",
      device: ticketData.device,
      location: ticketData.location,
      issue: ticketData.issue,
      status: "NEW" // NEW, CONTACTED, IN_PROGRESS, COMPLETED, CANCELLED
    };

    tickets.unshift(newTicket);
    this.saveTickets(tickets);
    return newTicket;
  },

  updateTicketStatus(ticketId, status) {
    const tickets = this.getTickets();
    const ticket = tickets.find(t => t.id === ticketId);
    if (ticket) {
      ticket.status = status;
      this.saveTickets(tickets);
      return ticket;
    }
    return null;
  },

  // === DEVIS B2B / PROFORMA ===
  getQuotes() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.QUOTES)) || [];
    } catch (e) {
      return [];
    }
  },

  saveQuotes(quotes) {
    localStorage.setItem(this.KEYS.QUOTES, JSON.stringify(quotes));
    window.dispatchEvent(new CustomEvent("quotes-updated"));
  },

  createQuote(quoteData) {
    const quotes = this.getQuotes();
    const quoteNumber = this.uniqueId("DEV", quotes.map(q => q.id));

    const newQuote = {
      id: quoteNumber,
      date: new Date().toISOString(),
      companyName: quoteData.companyName,
      contactPerson: quoteData.contactPerson,
      phone: quoteData.phone,
      email: quoteData.email,
      ncc: quoteData.ncc || "Non spécifié",
      address: quoteData.address || "Côte d'Ivoire",
      serviceType: quoteData.serviceType,
      items: quoteData.items || [],
      estimatedTotal: quoteData.estimatedTotal || 0,
      details: quoteData.details || "",
      status: "PENDING"
    };

    quotes.unshift(newQuote);
    this.saveQuotes(quotes);
    return newQuote;
  },

  // === COMPTES CLIENTS (ESPACE CLIENT) ===
  // Démo locale : les comptes et la session sont conservés dans le
  // navigateur (localStorage). Mot de passe haché simplement (non chiffré).

  hashPassword(password) {
    const s = String(password || "");
    let h = 5381;
    for (let i = 0; i < s.length; i++) {
      h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    }
    return "h" + h.toString(36);
  },

  // Clé de comparaison d'un numéro : les 10 derniers chiffres
  // (le préfixe pays +225 et les espaces/formatage sont ignorés).
  phoneKey(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    if (!digits) return "";
    return digits.length > 10 ? digits.slice(-10) : digits;
  },

  getClients() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.CLIENTS)) || [];
    } catch (e) {
      return [];
    }
  },

  saveClients(clients) {
    localStorage.setItem(this.KEYS.CLIENTS, JSON.stringify(clients));
  },

  getClientById(id) {
    return this.getClients().find(c => c.id === id) || null;
  },

  getCurrentClient() {
    const id = localStorage.getItem(this.KEYS.CLIENT_SESSION);
    if (!id) return null;
    const client = this.getClientById(id);
    if (!client) {
      localStorage.removeItem(this.KEYS.CLIENT_SESSION);
      return null;
    }
    return client;
  },

  // Rattache au compte les commandes (même téléphone) et les tickets
  // (même téléphone ou même email) passés en invité avant l'inscription.
  linkClientData(client) {
    const key = this.phoneKey(client.phone);
    const email = String(client.email || "").toLowerCase();
    let linkedOrders = 0;
    let linkedTickets = 0;

    const orders = this.getOrders();
    let ordersChanged = false;
    orders.forEach(o => {
      if (!o.clientId && key && o.customer && this.phoneKey(o.customer.phone) === key) {
        o.clientId = client.id;
        linkedOrders++;
        ordersChanged = true;
      }
    });
    if (ordersChanged) this.saveOrders(orders);

    const tickets = this.getTickets();
    let ticketsChanged = false;
    tickets.forEach(t => {
      const samePhone = key && this.phoneKey(t.phone) === key;
      const sameEmail = email && String(t.email || "").toLowerCase() === email;
      if (!t.clientId && (samePhone || sameEmail)) {
        t.clientId = client.id;
        linkedTickets++;
        ticketsChanged = true;
      }
    });
    if (ticketsChanged) this.saveTickets(tickets);

    return { orders: linkedOrders, tickets: linkedTickets };
  },

  registerClient(data) {
    const clients = this.getClients();
    const email = String(data.email || "").trim().toLowerCase();
    if (clients.some(c => c.email === email)) {
      return { error: "Un compte existe déjà avec cet email. Connectez-vous plutôt." };
    }
    const client = {
      id: "CLI-" + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10),
      fullName: String(data.fullName || "").trim(),
      email,
      phone: String(data.phone || "").trim(),
      city: String(data.city || "").trim(),
      address: String(data.address || "").trim(),
      passwordHash: this.hashPassword(data.password),
      createdAt: new Date().toISOString()
    };
    clients.push(client);
    this.saveClients(clients);
    const linked = this.linkClientData(client);
    localStorage.setItem(this.KEYS.CLIENT_SESSION, client.id);
    return { client, linked };
  },

  loginClient(email, password) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const client = this.getClients().find(c => c.email === cleanEmail);
    if (!client || client.passwordHash !== this.hashPassword(password)) return null;
    localStorage.setItem(this.KEYS.CLIENT_SESSION, client.id);
    const linked = this.linkClientData(client);
    return { client, linked };
  },

  logoutClient() {
    localStorage.removeItem(this.KEYS.CLIENT_SESSION);
  },

  updateClient(id, fields) {
    const clients = this.getClients();
    const client = clients.find(c => c.id === id);
    if (!client) return null;
    ["fullName", "phone", "city", "address"].forEach(key => {
      if (fields[key] !== undefined) client[key] = String(fields[key] || "").trim();
    });
    this.saveClients(clients);
    return client;
  },

  changeClientPassword(id, currentPassword, newPassword) {
    const clients = this.getClients();
    const client = clients.find(c => c.id === id);
    if (!client) return { error: "Compte introuvable." };
    if (client.passwordHash !== this.hashPassword(currentPassword)) {
      return { error: "Le mot de passe actuel est incorrect." };
    }
    client.passwordHash = this.hashPassword(newPassword);
    this.saveClients(clients);
    return { client };
  },

  getClientOrders(clientId) {
    if (!clientId) return [];
    return this.getOrders().filter(o => o.clientId === clientId);
  },

  getClientTickets(clientId) {
    if (!clientId) return [];
    return this.getTickets().filter(t => t.clientId === clientId);
  },

  // === RÉCLAMATIONS CLIENTS ===
  getComplaints() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.COMPLAINTS)) || [];
    } catch (e) {
      return [];
    }
  },

  saveComplaints(complaints) {
    localStorage.setItem(this.KEYS.COMPLAINTS, JSON.stringify(complaints));
    window.dispatchEvent(new CustomEvent("complaints-updated"));
  },

  createComplaint(data) {
    const complaints = this.getComplaints();
    const complaint = {
      id: this.uniqueId("REC", complaints.map(c => c.id)),
      date: new Date().toISOString(),
      name: String(data.name || "").trim(),
      phone: String(data.phone || "").trim(),
      email: String(data.email || "").trim(),
      reference: String(data.reference || "").trim(),
      subject: String(data.subject || "").trim(),
      message: String(data.message || "").trim(),
      status: "NEW", // NEW, IN_PROGRESS, RESOLVED, CANCELLED
      clientId: data.clientId || ""
    };
    complaints.unshift(complaint);
    this.saveComplaints(complaints);
    return complaint;
  },

  updateComplaintStatus(id, status) {
    const complaints = this.getComplaints();
    const complaint = complaints.find(c => c.id === id);
    if (complaint) {
      complaint.status = status;
      this.saveComplaints(complaints);
      return complaint;
    }
    return null;
  },

  deleteComplaint(id) {
    const complaints = this.getComplaints().filter(c => c.id !== id);
    this.saveComplaints(complaints);
  },

  // === ADMIN AUTHENTICATION ===
  isAdminAuthenticated() {
    return sessionStorage.getItem(this.KEYS.ADMIN_AUTH) === "true";
  },

  adminLogin(password) {
    // Mot de passe de démonstration
    if (password === "admin123" || password === "mntech2026") {
      sessionStorage.setItem(this.KEYS.ADMIN_AUTH, "true");
      return true;
    }
    return false;
  },

  adminLogout() {
    sessionStorage.removeItem(this.KEYS.ADMIN_AUTH);
  }
};

// Initialisation globale
Store.init();
