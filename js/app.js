/**
 * MN SERVICE TECH - Application UI & Logique Métier
 */

const App = {
  currentCategory: "all",
  currentCondition: "all",
  currentSort: "default",
  searchQuery: "",
  selectedShippingFee: 1500,
  selectedShippingCity: "Abidjan (Cocody, Plateau, Marcory, Treichville)",
  editingProductId: null,
  overviewDays: 14,
  clientTab: "orders",
  currentInvoiceOrderId: null,
  chatGreeted: false,
  chatQuickReplies: [],

  init() {
    this.bindEvents();

    // Numéro WhatsApp centralisé (js/data.js) : aligner les liens statiques de la page
    document.querySelectorAll('a[href*="wa.me/"]').forEach(link => {
      link.href = link.href.replace(/wa\.me\/\d+/, `wa.me/${COMPANY_INFO.whatsapp}`);
    });
    this.updateCartBadge();
    this.renderProducts();
    this.renderHomeOffers();
    this.renderServices();
    this.renderShippingOptions();
    this.setupRouter();
    this.setupAdmin();
    this.updateClientMenu();
    if (Store.getCurrentClient()) Store.linkClientData(Store.getCurrentClient());
    this.renderFaq("");

    // Enregistrement du Service Worker pour PWA
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  },

  // === ROUTER SPA (Onglets / Vues) ===
  setupRouter() {
    const handleRoute = () => {
      const hash = window.location.hash || "#home";
      this.navigateTo(hash.replace("#", ""));
    };

    window.addEventListener("hashchange", handleRoute);
    handleRoute();
  },

  toggleMobileMenu() {
    const menu = document.getElementById("mobile-nav-menu");
    const btn = document.getElementById("mobile-menu-btn");
    if (!menu) return;
    const isHidden = menu.classList.toggle("hidden");
    if (btn) btn.setAttribute("aria-expanded", String(!isHidden));
  },

  goToCategory(catId) {
    this.setCategory(catId);
    if (window.location.hash !== "#shop") {
      window.location.hash = "#shop";
    } else {
      this.navigateTo("shop");
    }
  },

  navigateTo(pageId) {
    const mobileMenu = document.getElementById("mobile-nav-menu");
    if (mobileMenu) mobileMenu.classList.add("hidden");
    document.getElementById("mobile-menu-btn")?.setAttribute("aria-expanded", "false");

    const sections = ["home", "shop", "services", "b2b", "tracking", "client", "assistance", "admin"];
    const target = sections.includes(pageId) ? pageId : "home";

    // Espace client réservé aux utilisateurs connectés
    if (target === "client" && !Store.getCurrentClient()) {
      this.openClientAuth("login");
      return;
    }

    sections.forEach(id => {
      const el = document.getElementById(`view-${id}`);
      if (el) {
        if (id === target) {
          el.classList.remove("hidden");
          el.classList.add("animate-fade-in");
        } else {
          el.classList.add("hidden");
        }
      }

      // Mise à jour de la classe active sur les liens de menu
      const navLinks = document.querySelectorAll(`[data-nav="${id}"]`);
      navLinks.forEach(link => {
        if (id === target) {
          link.classList.add("text-blue-600", "font-bold", "border-b-2", "border-blue-600");
          link.classList.remove("text-slate-600");
        } else {
          link.classList.remove("text-blue-600", "font-bold", "border-b-2", "border-blue-600");
          link.classList.add("text-slate-600");
        }
      });
    });

    window.scrollTo({ top: 0, behavior: "smooth" });

    // Rafraîchir les données spécifiques selon la vue
    if (target === "admin") {
      this.refreshAdminDashboard();
    } else if (target === "shop") {
      this.renderProducts();
    } else if (target === "client") {
      this.renderClientSpace();
    } else if (target === "services") {
      this.prefillTicketForm();
    } else if (target === "assistance") {
      this.renderFaq(document.getElementById("faq-search")?.value || "");
      this.prefillComplaintForm();
    }
  },

  // === ÉVÉNEMENTS GLOBAUX ===
  bindEvents() {
    // Écoute des mises à jour du store
    window.addEventListener("cart-updated", () => {
      this.updateCartBadge();
      this.renderCartDrawer();
    });

    window.addEventListener("products-updated", () => {
      this.renderProducts();
      this.renderHomeOffers();
      if (window.location.hash === "#admin") {
        this.renderAdminProducts();
      }
    });

    window.addEventListener("orders-updated", () => {
      if (window.location.hash === "#admin") {
        this.renderAdminOrders();
      }
    });

    window.addEventListener("tickets-updated", () => {
      if (window.location.hash === "#admin") {
        this.renderAdminTickets();
      }
    });

    // Filtre recherche temps réel
    const searchInput = document.getElementById("search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.renderProducts();
      });
    }

    // Filtre prix max
    const priceRange = document.getElementById("price-range");
    const priceRangeLabel = document.getElementById("price-range-label");
    if (priceRange && priceRangeLabel) {
      priceRange.addEventListener("input", (e) => {
        const val = Number(e.target.value);
        priceRangeLabel.textContent = Store.formatFCFA(val);
        this.renderProducts();
      });
    }

    // Filtre tri
    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        this.currentSort = e.target.value;
        this.renderProducts();
      });
    }

    // Filtre état (Neuf / Occasion / Licences)
    const conditionSelect = document.getElementById("condition-select");
    if (conditionSelect) {
      conditionSelect.addEventListener("change", (e) => {
        this.currentCondition = e.target.value;
        this.renderProducts();
      });
    }

    // Touche Échap : fermer les modales / tiroirs ouverts
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      this.closeProductModal();
      this.closeCartDrawer();
      this.closeCheckoutModal();
      this.closeProformaModal();
      this.closeAddProductModal();
      this.closeTicketModal();
      this.closeClientAuth();
      this.closeInvoiceModal();
      this.closeChatbot();
      document.getElementById("order-success-modal")?.classList.add("hidden");
      this.updateScrollLock();
    });

    // Clic sur le fond assombri : fermer la modale concernée
    const backdropClosers = {
      "product-modal": () => this.closeProductModal(),
      "cart-drawer": () => this.closeCartDrawer(),
      "checkout-modal": () => this.closeCheckoutModal(),
      "order-success-modal": () => document.getElementById("order-success-modal")?.classList.add("hidden"),
      "ticket-success-modal": () => this.closeTicketModal(),
      "modal-proforma": () => this.closeProformaModal(),
      "admin-add-product-modal": () => this.closeAddProductModal(),
      "client-auth-modal": () => this.closeClientAuth(),
      "invoice-modal": () => this.closeInvoiceModal(),
      "complaint-success-modal": () => this.closeComplaintModal()
    };
    Object.entries(backdropClosers).forEach(([id, close]) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("click", (e) => {
          if (e.target === el) { close(); this.updateScrollLock(); }
        });
      }
    });

    // Suivi : lancer la recherche avec la touche Entrée
    const trackingInput = document.getElementById("tracking-input");
    if (trackingInput) {
      trackingInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") this.searchTracking();
      });
    }
  },

  // Verrouille le défilement de la page quand une modale est ouverte
  updateScrollLock() {
    const modalIds = ["product-modal", "cart-drawer", "checkout-modal", "order-success-modal", "ticket-success-modal", "modal-proforma", "admin-add-product-modal", "client-auth-modal", "invoice-modal", "complaint-success-modal"];
    const anyOpen = modalIds.some(id => {
      const el = document.getElementById(id);
      return el && !el.classList.contains("hidden");
    });
    document.body.classList.toggle("overflow-hidden", anyOpen);
  },

  // === NOTIFICATIONS TOAST ===
  showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    const bgClass = type === "success" ? "bg-emerald-600 text-white" : (type === "warning" ? "bg-amber-500 text-white" : "bg-blue-600 text-white");
    const icon = type === "success" 
      ? `<svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>`
      : `<svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;

    toast.className = `toast flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold animate-fade-in ${bgClass}`;
    toast.innerHTML = `${icon} <span>${Store.escapeHtml(message)}</span>`;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },

  // === RENDU DU CATALOGUE PRODUITS ===
  renderProducts() {
    const grid = document.getElementById("products-grid");
    if (!grid) return;

    const maxPrice = Number(document.getElementById("price-range")?.value || 800000);
    let products = Store.getProducts();

    // Filtre catégorie
    if (this.currentCategory !== "all") {
      products = products.filter(p => p.category === this.currentCategory);
    }

    // Filtre état
    if (this.currentCondition !== "all") {
      products = products.filter(p => {
        if (this.currentCondition === "new") return p.category === "laptop-new" || (p.condition?.includes("Neuf") && !p.condition?.includes("Occasion"));
        if (this.currentCondition === "used") return p.category === "laptop-used" || p.condition?.includes("Occasion");
        if (this.currentCondition === "software") return p.category === "software";
        return true;
      });
    }

    // Filtre budget
    products = products.filter(p => p.price <= maxPrice);

    // Filtre recherche (insensible à la casse et aux accents, par mots-clés)
    if (this.searchQuery) {
      const terms = Store.normalizeText(this.searchQuery).split(/\s+/).filter(Boolean);
      products = products.filter(p => {
        const text = Store.normalizeText(`${p.name} ${p.description || ""} ${this.getCategoryName(p.category)} ${JSON.stringify(p.specs || {})}`);
        return terms.every(term => text.includes(term));
      });
    }

    // Tri
    if (this.currentSort === "price-asc") {
      products.sort((a, b) => a.price - b.price);
    } else if (this.currentSort === "price-desc") {
      products.sort((a, b) => b.price - a.price);
    } else if (this.currentSort === "name") {
      products.sort((a, b) => a.name.localeCompare(b.name));
    }

    // Affichage des catégories pills
    this.renderCategoryPills();

    // Nombre de résultats
    const countEl = document.getElementById("products-count");
    if (countEl) countEl.textContent = `${products.length} produit(s) disponible(s)`;

    if (products.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full py-16 text-center text-slate-500 bg-white rounded-2xl border border-dashed border-slate-200 p-8">
          <svg class="w-16 h-16 mx-auto text-slate-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <p class="text-lg font-bold text-slate-700">Aucun produit ne correspond à vos filtres</p>
          <p class="text-sm mt-1">Essayez d'élargir votre budget ou de réinitialiser la recherche.</p>
          <button onclick="App.resetFilters()" class="mt-4 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-semibold hover:bg-blue-100 transition">
            Réinitialiser les filtres
          </button>
        </div>
      `;
      return;
    }

    grid.innerHTML = products.map(prod => this.productCardHTML(prod)).join("");
  },

  // Carte produit réutilisable (boutique + offres de l'accueil)
  productCardHTML(prod) {
    const esc = (v) => Store.escapeHtml(v);
    const discount = prod.oldPrice ? Math.round(((prod.oldPrice - prod.price) / prod.oldPrice) * 100) : 0;
    const inStock = prod.stock > 0;
    const stockBadge = inStock
      ? `<span class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>En Stock (${prod.stock})</span>`
      : `<span class="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full"><span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span>Rupture</span>`;

    return `
      <div class="bg-white rounded-2xl border border-slate-200/80 hover:border-blue-400 hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
        <div class="relative bg-slate-50 aspect-video sm:aspect-square overflow-hidden cursor-pointer" onclick="App.openProductModal('${prod.id}')">
          <img
            src="${esc(prod.image)}"
            alt="${esc(prod.name)}"
            loading="lazy"
            class="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            onerror="this.src='https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80'"
          />
          <div class="absolute top-3 left-3 flex flex-col gap-1 items-start">
            ${prod.badge ? `<span class="bg-blue-600 text-white font-bold text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-md shadow-sm">${esc(prod.badge)}</span>` : ""}
            ${discount > 0 ? `<span class="bg-rose-500 text-white font-bold text-[11px] px-2 py-0.5 rounded-md shadow-sm">-${discount}%</span>` : ""}
          </div>
          <div class="absolute bottom-3 left-3">
            <span class="text-[11px] sm:text-xs bg-slate-900/80 backdrop-blur text-white px-2.5 py-1 rounded-md font-medium">
              ${esc(prod.condition || "Garanti")}
            </span>
          </div>
        </div>
        <div class="p-3 sm:p-5 flex-1 flex flex-col justify-between">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-2">
              <span class="text-xs font-semibold uppercase text-blue-700 tracking-wider">
                ${esc(this.getCategoryName(prod.category))}
              </span>
              ${stockBadge}
            </div>
            <h3
              class="font-bold text-slate-900 text-sm sm:text-base line-clamp-2 hover:text-blue-600 cursor-pointer transition"
              onclick="App.openProductModal('${prod.id}')"
            >
              ${esc(prod.name)}
            </h3>
            <div class="mt-2.5 space-y-1 text-xs text-slate-600">
              ${prod.specs?.processor ? `<p class="flex items-center gap-1.5"><svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path></svg><span class="truncate">${esc(prod.specs.processor)}</span></p>` : ""}
              ${prod.specs?.ram ? `<p class="flex items-center gap-1.5"><svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10m4-10v10m4-10v10m4-10v10m4-10v10"></path></svg><span class="min-w-0 truncate">${esc(prod.specs.ram)} • ${esc(prod.specs.storage || "")}</span></p>` : ""}
              ${prod.warranty ? `<p class="text-emerald-600 font-semibold text-[11px]">🛡️ ${esc(prod.warranty)}</p>` : ""}
            </div>
          </div>
          <div class="mt-4 pt-3 border-t border-slate-100">
            <div class="flex items-baseline gap-2 mb-3">
              <span class="text-base sm:text-xl font-black text-slate-900 font-mono tracking-tight">
                ${Store.formatFCFA(prod.price)}
              </span>
              ${prod.oldPrice ? `<span class="text-xs text-slate-400 line-through font-mono">${Store.formatFCFA(prod.oldPrice)}</span>` : ""}
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onclick="App.addToCartAndNotify('${prod.id}')"
                ${!inStock ? "disabled" : ""}
                class="w-full py-2.5 px-3 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition active:scale-95"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                Panier
              </button>
              <a
                href="https://wa.me/${COMPANY_INFO.whatsapp}?text=${encodeURIComponent(`Bonjour MN SERVICE TECH, je souhaite commander : ${prod.name} au prix de ${Store.formatFCFA(prod.price)}. Est-il disponible ?`)}"
                target="_blank"
                class="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition active:scale-95"
              >
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // Offres du moment sur la page d'accueil : plus fortes remises en stock
  renderHomeOffers() {
    const grid = document.getElementById("home-offers-grid");
    if (!grid) return;

    const offers = Store.getProducts()
      .filter(p => p.stock > 0 && p.oldPrice > p.price)
      .sort((a, b) => ((b.oldPrice - b.price) / b.oldPrice) - ((a.oldPrice - a.price) / a.oldPrice))
      .slice(0, 4);

    grid.innerHTML = offers.length
      ? offers.map(prod => this.productCardHTML(prod)).join("")
      : `<p class="col-span-full text-sm text-slate-500 text-center py-8 bg-white rounded-2xl border border-dashed border-slate-200">Aucune promotion en cours pour le moment. <a href="#shop" class="text-blue-700 font-bold hover:underline">Voir tout le catalogue</a></p>`;
  },

  renderCategoryPills() {
    const container = document.getElementById("category-pills");
    if (!container) return;

    container.innerHTML = CATEGORIES.map(cat => {
      const isActive = this.currentCategory === cat.id;
      const activeClass = isActive 
        ? "bg-blue-700 text-white font-bold shadow-sm" 
        : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 font-medium";

      return `
        <button 
          onclick="App.setCategory('${cat.id}')"
          class="px-4 py-2 rounded-xl text-xs sm:text-sm whitespace-nowrap transition-all duration-200 ${activeClass}"
        >
          ${cat.name}
        </button>
      `;
    }).join("");
  },

  setCategory(catId) {
    this.currentCategory = catId;
    this.renderProducts();
  },

  resetFilters() {
    this.currentCategory = "all";
    this.currentCondition = "all";
    this.searchQuery = "";
    this.currentSort = "default";
    const searchInput = document.getElementById("search-input");
    if (searchInput) searchInput.value = "";
    const priceRange = document.getElementById("price-range");
    if (priceRange) {
      priceRange.value = 800000;
      document.getElementById("price-range-label").textContent = Store.formatFCFA(800000);
    }
    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) sortSelect.value = "default";
    const conditionSelect = document.getElementById("condition-select");
    if (conditionSelect) conditionSelect.value = "all";

    this.renderProducts();
  },

  getCategoryName(catId) {
    const c = CATEGORIES.find(cat => cat.id === catId);
    return c ? c.name : "Informatique";
  },

  // === FICHE PRODUIT MODALE ===
  openProductModal(productId) {
    const product = Store.getProductById(productId);
    if (!product) return;

    const modal = document.getElementById("product-modal");
    const content = document.getElementById("product-modal-content");
    if (!modal || !content) return;

    const specsRows = product.specs ? Object.entries(product.specs).map(([key, val]) => `
      <div class="flex justify-between py-2 border-b border-slate-100 text-xs">
        <span class="text-slate-500 uppercase font-semibold capitalize">${Store.escapeHtml(key.replace("_", " "))}</span>
        <span class="text-slate-900 font-medium text-right max-w-[65%]">${Store.escapeHtml(val)}</span>
      </div>
    `).join("") : "";

    content.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 p-4 sm:p-6">
        
        <!-- Image & Galerie -->
        <div class="bg-slate-50 rounded-2xl p-4 flex flex-col justify-center items-center">
          <img 
            src="${Store.escapeHtml(product.image)}" 
            alt="${Store.escapeHtml(product.name)}" 
            class="max-h-80 w-auto object-contain rounded-xl shadow-sm"
            onerror="this.src='https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80'"
          />
          <div class="mt-4 flex gap-2 w-full justify-center">
            <span class="text-xs bg-blue-100 text-blue-800 font-bold px-3 py-1 rounded-full">
              ${Store.escapeHtml(product.condition || "Garanti")}
            </span>
            ${product.warranty ? `<span class="text-xs bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-full">🛡️ ${Store.escapeHtml(product.warranty)}</span>` : ""}
          </div>
        </div>

        <!-- Détails -->
        <div class="flex flex-col justify-between">
          <div>
            <div class="flex justify-between items-start">
              <span class="text-xs font-bold text-blue-600 uppercase tracking-wider">${this.getCategoryName(product.category)}</span>
              <button onclick="App.closeProductModal()" class="text-slate-400 hover:text-slate-600 text-2xl font-light" aria-label="Fermer">&times;</button>
            </div>

            <h2 class="text-xl sm:text-2xl font-black text-slate-900 mt-2">${Store.escapeHtml(product.name)}</h2>
            
            <div class="flex items-baseline gap-3 my-3">
              <span class="text-2xl sm:text-3xl font-black text-blue-700 font-mono">${Store.formatFCFA(product.price)}</span>
              ${product.oldPrice ? `<span class="text-sm text-slate-400 line-through font-mono">${Store.formatFCFA(product.oldPrice)}</span>` : ""}
            </div>

            <p class="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4">${Store.escapeHtml(product.description || "")}</p>

            <!-- Spécifications -->
            <div class="bg-slate-50 p-4 rounded-xl mb-4">
              <h4 class="text-xs font-bold uppercase text-slate-700 tracking-wider mb-2">Caractéristiques Techniques</h4>
              ${specsRows}
            </div>
          </div>

          <!-- Actions -->
          <div class="space-y-3 pt-3 border-t border-slate-200">
            <div class="flex items-center gap-3">
              <label class="text-xs font-semibold text-slate-700">Quantité :</label>
              <div class="flex items-center border border-slate-300 rounded-lg overflow-hidden">
                <button onclick="App.adjustModalQty(-1)" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 font-bold text-slate-700">-</button>
                <input id="modal-qty" type="number" min="1" max="${product.stock || 10}" value="1" class="w-12 text-center text-sm font-bold border-none focus:ring-0">
                <button onclick="App.adjustModalQty(1)" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 font-bold text-slate-700">+</button>
              </div>
              <span class="text-xs text-slate-500">Stock restant : <strong>${product.stock}</strong></span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button 
                onclick="App.addModalProductToCart('${product.id}')"
                class="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-md transition"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
                Ajouter au Panier
              </button>

              <a 
                href="https://wa.me/${COMPANY_INFO.whatsapp}?text=${encodeURIComponent(`Bonjour MN SERVICE TECH, je souhaite commander immédiatement : ${product.name} à ${Store.formatFCFA(product.price)}. Pouvez-vous me livrer ?`)}"
                target="_blank"
                class="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-md transition"
              >
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.007c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86.174.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.144.39-.086s1.011.477 1.184.564.289.13.332.202c.043.073.043.419-.101.824z"/></svg>
                Commander sur WhatsApp
              </a>
            </div>
          </div>

        </div>
      </div>
    `;

    modal.classList.remove("hidden");
    this.updateScrollLock();
  },

  adjustModalQty(delta) {
    const input = document.getElementById("modal-qty");
    if (!input) return;
    const max = parseInt(input.max) || 99;
    input.value = Math.min(max, Math.max(1, (parseInt(input.value) || 1) + delta));
  },

  addModalProductToCart(productId) {
    const qtyInput = document.getElementById("modal-qty");
    const qty = qtyInput ? parseInt(qtyInput.value) || 1 : 1;
    Store.addToCart(productId, qty);
    this.closeProductModal();
    this.showToast("Article ajouté à votre panier avec succès !");
    this.openCartDrawer();
  },

  closeProductModal() {
    const modal = document.getElementById("product-modal");
    if (modal) modal.classList.add("hidden");
    this.updateScrollLock();
  },

  addToCartAndNotify(productId) {
    Store.addToCart(productId, 1);
    this.showToast("Produit ajouté au panier !");
  },

  updateCartBadge() {
    const count = Store.getCartCount();
    const badges = document.querySelectorAll(".cart-count-badge");
    badges.forEach(b => {
      b.textContent = count;
      if (count > 0) {
        b.classList.remove("hidden");
      } else {
        b.classList.add("hidden");
      }
    });
  },

  // === PANIER DRAWER & TUNNEL D'ACHAT ===
  openCartDrawer() {
    this.renderCartDrawer();
    const drawer = document.getElementById("cart-drawer");
    if (drawer) drawer.classList.remove("hidden");
    this.updateScrollLock();
  },

  closeCartDrawer() {
    const drawer = document.getElementById("cart-drawer");
    if (drawer) drawer.classList.add("hidden");
    this.updateScrollLock();
  },

  renderShippingOptions() {
    const select = document.getElementById("shipping-city-select");
    if (!select) return;

    select.innerHTML = CITIES_SHIPPING.map((opt, i) => `
      <option value="${i}" ${i === 0 ? "selected" : ""}>
        ${opt.name} - ${Store.formatFCFA(opt.fee)} (${opt.delay})
      </option>
    `).join("");

    select.addEventListener("change", (e) => {
      const selected = CITIES_SHIPPING[parseInt(e.target.value)];
      if (selected) {
        this.selectedShippingFee = selected.fee;
        this.selectedShippingCity = selected.name;
        this.renderCartTotals();
      }
    });
  },

  renderCartDrawer() {
    const itemsContainer = document.getElementById("cart-items-list");
    if (!itemsContainer) return;

    const cart = Store.getCart();

    if (cart.length === 0) {
      itemsContainer.innerHTML = `
        <div class="py-12 text-center text-slate-400">
          <svg class="w-16 h-16 mx-auto mb-3 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
          <p class="font-bold text-slate-700">Votre panier est vide</p>
          <p class="text-xs text-slate-500 mt-1">Découvrez nos ordinateurs et accessoires en promotion.</p>
          <button onclick="App.closeCartDrawer(); window.location.hash='#shop';" class="mt-4 px-4 py-2 bg-blue-700 text-white rounded-lg text-xs font-bold">
            Aller à la Boutique
          </button>
        </div>
      `;
      this.renderCartTotals();
      return;
    }

    itemsContainer.innerHTML = cart.map(item => `
      <div class="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
        <img src="${Store.escapeHtml(item.image)}" alt="${Store.escapeHtml(item.name)}" class="w-14 h-14 object-cover rounded-lg bg-white p-1 border border-slate-200">
        
        <div class="flex-1 min-w-0">
          <h4 class="font-bold text-xs text-slate-900 truncate">${Store.escapeHtml(item.name)}</h4>
          <p class="text-xs font-mono font-bold text-blue-700 mt-0.5">${Store.formatFCFA(item.price)}</p>

          <div class="flex items-center gap-2 mt-2">
            <div class="flex items-center border border-slate-200 rounded-lg bg-white overflow-hidden">
              <button onclick="Store.updateCartQuantity('${item.id}', ${item.quantity - 1})" class="px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100">-</button>
              <span class="px-2 text-xs font-bold text-slate-800">${item.quantity}</span>
              <button onclick="Store.updateCartQuantity('${item.id}', ${item.quantity + 1})" class="px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100">+</button>
            </div>
            
            <button onclick="Store.removeFromCart('${item.id}')" class="text-slate-400 hover:text-rose-500 text-xs ml-auto transition">
              Supprimer
            </button>
          </div>
        </div>
      </div>
    `).join("");

    this.renderCartTotals();
  },

  renderCartTotals() {
    const subtotal = Store.getCartSubtotal();
    const shipping = subtotal > 0 ? this.selectedShippingFee : 0;
    const total = subtotal + shipping;

    const subtotalEl = document.getElementById("cart-subtotal");
    const shippingEl = document.getElementById("cart-shipping");
    const totalEl = document.getElementById("cart-total");

    if (subtotalEl) subtotalEl.textContent = Store.formatFCFA(subtotal);
    if (shippingEl) shippingEl.textContent = Store.formatFCFA(shipping);
    if (totalEl) totalEl.textContent = Store.formatFCFA(total);

    const checkoutBtn = document.getElementById("btn-open-checkout");
    if (checkoutBtn) {
      checkoutBtn.disabled = subtotal === 0;
    }
  },

  // === TUNNEL DE COMMANDE (CHECKOUT) ===
  openCheckoutModal() {
    if (Store.getCart().length === 0) {
      this.showToast("Votre panier est vide !", "warning");
      return;
    }
    this.closeCartDrawer();
    const modal = document.getElementById("checkout-modal");
    if (modal) modal.classList.remove("hidden");
    this.updateScrollLock();

    // Résumé dans le formulaire de paiement
    const subtotal = Store.getCartSubtotal();
    const total = subtotal + this.selectedShippingFee;

    const modalTotal = document.getElementById("checkout-modal-total");
    if (modalTotal) modalTotal.textContent = Store.formatFCFA(total);

    // Pré-remplissage automatique si le client est connecté
    const client = Store.getCurrentClient();
    if (client) {
      const nameInput = document.getElementById("checkout-name");
      if (nameInput && !nameInput.value) nameInput.value = client.fullName || "";
      const phoneInput = document.getElementById("checkout-phone");
      if (phoneInput && !phoneInput.value) phoneInput.value = client.phone || "";
      const addressInput = document.getElementById("checkout-address");
      if (addressInput && !addressInput.value) addressInput.value = client.address || "";
    }
  },

  closeCheckoutModal() {
    const modal = document.getElementById("checkout-modal");
    if (modal) modal.classList.add("hidden");
    this.updateScrollLock();
  },

  handleCheckoutSubmit(e) {
    e.preventDefault();

    const fullName = document.getElementById("checkout-name")?.value.trim();
    const phone = document.getElementById("checkout-phone")?.value.trim();
    const address = document.getElementById("checkout-address")?.value.trim();
    const paymentMethod = document.querySelector('input[name="payment_method"]:checked')?.value || "WAVE";
    const notes = document.getElementById("checkout-notes")?.value.trim();

    if (!fullName || !phone || !address) {
      this.showToast("Veuillez remplir vos informations complètes", "warning");
      return;
    }

    const subtotal = Store.getCartSubtotal();
    const total = subtotal + this.selectedShippingFee;

    const orderData = {
      customer: {
        fullName,
        phone,
        city: this.selectedShippingCity,
        address
      },
      items: Store.getCart(),
      subtotal,
      shippingFee: this.selectedShippingFee,
      total,
      paymentMethod,
      clientId: Store.getCurrentClient()?.id || "",
      paymentStatus: (paymentMethod === "CASH_ON_DELIVERY" || paymentMethod === "BANK_TRANSFER") ? "PENDING" : "PAID",
      notes
    };

    const createdOrder = Store.createOrder(orderData);
    this.closeCheckoutModal();

    // Affichage de la confirmation avec choix WhatsApp ou récapitulatif
    this.showOrderConfirmation(createdOrder);
  },

  showOrderConfirmation(order) {
    const modal = document.getElementById("order-success-modal");
    const content = document.getElementById("order-success-content");
    if (!modal || !content) return;

    const waMessage = `Bonjour MN SERVICE TECH, je viens de passer la commande N° ${order.id} d'un montant de ${Store.formatFCFA(order.total)} sur votre site.
Client : ${order.customer.fullName} (${order.customer.phone})
Ville : ${order.customer.city} - ${order.customer.address}
Mode de paiement : ${order.paymentMethod}
Merci de confirmer la prise en charge de ma commande.`;

    content.innerHTML = `
      <div class="text-center p-6 sm:p-8">
        <div class="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
        </div>

        <h3 class="text-2xl font-black text-slate-900 mb-1">Commande Enregistrée !</h3>
        <p class="text-xs text-slate-500 uppercase tracking-wider font-semibold">Référence de commande :</p>
        <p class="text-xl font-mono font-bold text-blue-700 my-2">${order.id}</p>

        <p class="text-slate-600 text-xs sm:text-sm max-w-md mx-auto mb-6">
          Merci pour votre confiance <strong>${Store.escapeHtml(order.customer.fullName)}</strong>. Votre commande sera livrée à <strong>${Store.escapeHtml(order.customer.address)}</strong>.
        </p>

        <div class="bg-slate-50 p-4 rounded-xl text-left border border-slate-200 mb-6 text-xs space-y-2">
          <div class="flex justify-between font-bold text-slate-800">
            <span>Articles (${order.items.length}) :</span>
            <span class="font-mono">${Store.formatFCFA(order.subtotal)}</span>
          </div>
          <div class="flex justify-between text-slate-600">
            <span>Frais de livraison :</span>
            <span class="font-mono">${Store.formatFCFA(order.shippingFee)}</span>
          </div>
          <div class="flex justify-between font-black text-sm text-blue-900 border-t border-slate-200 pt-2">
            <span>Total :</span>
            <span class="font-mono">${Store.formatFCFA(order.total)}</span>
          </div>
          <div class="flex justify-between text-slate-600 pt-1">
            <span>Mode de paiement :</span>
            <span class="font-semibold text-emerald-700">${Store.escapeHtml(order.paymentMethod)} (${order.paymentStatus === "PAID" ? "Validé" : "À la réception"})</span>
          </div>
        </div>

        <div class="space-y-3">
          <a 
            href="https://wa.me/${COMPANY_INFO.whatsapp}?text=${encodeURIComponent(waMessage)}" 
            target="_blank"
            class="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.007c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86.174.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.144.39-.086s1.011.477 1.184.564.289.13.332.202c.043.073.043.419-.101.824z"/></svg>
            Confirmer ma commande sur WhatsApp
          </a>

          <button 
            onclick="document.getElementById('order-success-modal').classList.add('hidden'); window.location.hash='#tracking';"
            class="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition"
          >
            Suivre l'acheminement de mon colis
          </button>
        </div>
      </div>
    `;

    modal.classList.remove("hidden");
    this.updateScrollLock();
  },

  // === RENDU DES SERVICES & FORMULAIRE SAV ===
  renderServices() {
    const container = document.getElementById("services-grid");
    if (!container) return;

    container.innerHTML = SERVICES_DATA.map(srv => `
      <div class="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:border-blue-500 hover:shadow-lg transition">
        <div>
          <div class="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center text-xl mb-4">
            <i class="bi ${Store.escapeHtml(srv.icon)}"></i>
          </div>

          <h3 class="font-bold text-lg text-slate-900">${Store.escapeHtml(srv.title)}</h3>
          <p class="text-xs text-blue-700 font-semibold mb-3">${Store.escapeHtml(srv.subtitle)}</p>

          <p class="text-xs font-mono font-bold text-slate-500 mb-4">
            Tarif indicatif : <span class="text-blue-700">${Store.escapeHtml(srv.priceFrom)}</span>
          </p>

          <ul class="space-y-2 text-xs text-slate-600 mb-6">
            ${srv.features.map(f => `<li class="flex items-start gap-2"><svg class="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg><span>${Store.escapeHtml(f)}</span></li>`).join("")}
          </ul>
        </div>

        <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
          <span class="text-[11px] text-slate-400">⏱️ ${Store.escapeHtml(srv.delay)}</span>
          <button 
            onclick="App.prefillServiceBooking('${srv.id}')"
            class="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold transition shadow-sm"
          >
            Réserver
          </button>
        </div>
      </div>
    `).join("");
  },

  prefillServiceBooking(serviceId) {
    const service = SERVICES_DATA.find(s => s.id === serviceId)
      || SERVICES_DATA.find(s => s.title === serviceId);
    if (!service) return;

    const typeMap = {
      "srv-repair-pc": "REPAIR",
      "srv-printers": "PRINTER",
      "srv-networks": "NETWORK",
      "srv-b2b-contract": "CONTRACT"
    };
    const typeSelect = document.getElementById("ticket-type");
    if (typeSelect && typeMap[service.id]) typeSelect.value = typeMap[service.id];

    const issueInput = document.getElementById("ticket-issue");
    if (issueInput) {
      const prefix = `Bonjour, je suis intéressé par le service « ${service.title} ». `;
      if (!issueInput.value.startsWith(prefix)) issueInput.value = prefix + issueInput.value;
    }

    const section = document.getElementById("service-booking-form");
    if (section) section.scrollIntoView({ behavior: "smooth" });
    const deviceInput = document.getElementById("ticket-device");
    if (deviceInput) deviceInput.focus({ preventScroll: true });
  },

  handleTicketSubmit(e) {
    e.preventDefault();

    const clientName = document.getElementById("ticket-name")?.value.trim();
    const phone = document.getElementById("ticket-phone")?.value.trim();
    const email = document.getElementById("ticket-email")?.value.trim();
    const device = document.getElementById("ticket-device")?.value.trim();
    const location = document.getElementById("ticket-location")?.value.trim();
    const issue = document.getElementById("ticket-issue")?.value.trim();
    const type = document.getElementById("ticket-type")?.value || "REPAIR";

    if (!clientName || !phone || !device || !issue) {
      this.showToast("Veuillez renseigner tous les champs obligatoires", "warning");
      return;
    }

    const ticket = Store.createTicket({
      clientName,
      phone,
      email,
      clientId: Store.getCurrentClient()?.id || "",
      device,
      location,
      issue,
      type
    });

    e.target.reset();

    const waMsg = `Bonjour MN SERVICE TECH, j'ai créé une demande d'intervention N° ${ticket.id} :
Appareil : ${ticket.device}
Panne constatée : ${ticket.issue}
Contact : ${ticket.clientName} (${ticket.phone})
Localisation : ${ticket.location}`;

    this.showToast(`Ticket ${ticket.id} créé avec succès !`);
    this.showTicketConfirmation(ticket, waMsg);
  },

  showTicketConfirmation(ticket, waMsg) {
    const modal = document.getElementById("ticket-success-modal");
    const content = document.getElementById("ticket-success-content");
    if (!modal || !content) return;

    content.innerHTML = `
      <div class="text-center p-6 sm:p-8">
        <div class="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        </div>

        <h3 class="text-2xl font-black text-slate-900 mb-1">Ticket SAV créé !</h3>
        <p class="text-xs text-slate-500 uppercase tracking-wider font-semibold">Votre numéro de dossier :</p>
        <p class="text-xl font-mono font-bold text-amber-600 my-2">${Store.escapeHtml(ticket.id)}</p>

        <p class="text-slate-600 text-xs sm:text-sm max-w-md mx-auto mb-6">
          Conservez ce numéro pour suivre la réparation de votre <strong>${Store.escapeHtml(ticket.device)}</strong>. Un technicien vous contactera sous 2 heures ouvrées.
        </p>

        <div class="space-y-3">
          <a href="https://wa.me/${COMPANY_INFO.whatsapp}?text=${encodeURIComponent(waMsg)}" target="_blank" class="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition">
            Envoyer ma demande sur WhatsApp
          </a>
          <button onclick="App.closeTicketModal(); document.getElementById('tracking-input').value='${ticket.id}'; window.location.hash='#tracking'; App.searchTracking();" class="w-full py-2.5 bg-slate-100 hover:bg-slate-700 rounded-xl font-bold text-xs transition">
            Suivre l'avancement de mon ticket
          </button>
        </div>
      </div>
    `;

    modal.classList.remove("hidden");
    this.updateScrollLock();
  },

  closeTicketModal() {
    const modal = document.getElementById("ticket-success-modal");
    if (modal) modal.classList.add("hidden");
    this.updateScrollLock();
  },

  // === GÉNÉRATEUR DEVIS B2B / FACTURE PROFORMA ===
  handleQuoteSubmit(e) {
    e.preventDefault();

    const companyName = document.getElementById("quote-company")?.value.trim();
    const contactPerson = document.getElementById("quote-contact")?.value.trim();
    const phone = document.getElementById("quote-phone")?.value.trim();
    const email = document.getElementById("quote-email")?.value.trim();
    const ncc = document.getElementById("quote-ncc")?.value.trim();
    const address = document.getElementById("quote-address")?.value.trim();
    const serviceType = document.getElementById("quote-type")?.value;
    const estimatedTotal = Number(document.getElementById("quote-amount")?.value || 0);
    const details = document.getElementById("quote-details")?.value.trim();

    if (!companyName || !phone || !details) {
      this.showToast("Veuillez fournir le nom de l'entreprise, votre contact et vos besoins.", "warning");
      return;
    }

    const quote = Store.createQuote({
      companyName,
      contactPerson,
      phone,
      email,
      ncc,
      address,
      serviceType,
      estimatedTotal: estimatedTotal > 0 ? estimatedTotal : 150000,
      details
    });

    this.showToast(`Devis ${quote.id} généré !`);
    this.openProformaModal(quote);
  },

  openProformaModal(quote) {
    const modal = document.getElementById("modal-proforma");
    const container = document.getElementById("proforma-view-container");
    if (!modal || !container) return;

    container.innerHTML = ProformaGenerator.generateHTML(quote);
    modal.classList.remove("hidden");
    this.updateScrollLock();
  },

  closeProformaModal() {
    const modal = document.getElementById("modal-proforma");
    if (modal) modal.classList.add("hidden");
    this.updateScrollLock();
  },

  // === SUIVI EN DIRECT (TRACKING) ===
  searchTracking() {
    const query = document.getElementById("tracking-input")?.value.trim().toUpperCase();
    const resultBox = document.getElementById("tracking-result");
    if (!query || !resultBox) return;

    resultBox.classList.remove("hidden");

    if (query.startsWith("MN-")) {
      // Recherche de commande
      const orders = Store.getOrders();
      const order = orders.find(o => o.id === query);

      if (order) {
        const statusMap = {
          NEW: { text: "Nouvelle commande reçue", step: 1, color: "text-blue-600" },
          PROCESSING: { text: "En cours de préparation en atelier", step: 2, color: "text-amber-600" },
          SHIPPED: { text: "En cours de livraison / Expédié", step: 3, color: "text-purple-600" },
          DELIVERED: { text: "Livré avec succès", step: 4, color: "text-emerald-600" },
          CANCELLED: { text: "Commande Annulée", step: 0, color: "text-rose-600" }
        };

        const st = statusMap[order.orderStatus] || statusMap.NEW;

        resultBox.innerHTML = `
          <div class="bg-white p-6 rounded-2xl border border-blue-200 shadow-sm animate-fade-in">
            <div class="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span class="text-xs font-bold text-blue-700 uppercase">Commande E-Commerce</span>
                <h3 class="text-lg font-mono font-black text-slate-900">${Store.escapeHtml(order.id)}</h3>
              </div>
              <span class="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 ${st.color}">
                ${st.text}
              </span>
            </div>

            ${order.orderStatus === "CANCELLED" ? `<div class="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold text-center">⚠ Cette commande a été annulée. Contactez-nous sur WhatsApp si vous souhaitez la réactiver.</div>` : ""}

            <!-- Progression visuelle -->
            <div class="grid grid-cols-4 gap-1.5 sm:gap-2 my-6 text-center text-[11px] sm:text-xs">
              <div class="p-2 rounded-lg ${st.step >= 1 ? "bg-blue-600 text-white font-bold" : "bg-slate-100 text-slate-400"}">1. Reçue</div>
              <div class="p-2 rounded-lg ${st.step >= 2 ? "bg-blue-600 text-white font-bold" : "bg-slate-100 text-slate-400"}">2. Préparation</div>
              <div class="p-2 rounded-lg ${st.step >= 3 ? "bg-blue-600 text-white font-bold" : "bg-slate-100 text-slate-400"}">3. Livraison</div>
              <div class="p-2 rounded-lg ${st.step >= 4 ? "bg-emerald-600 text-white font-bold" : "bg-slate-100 text-slate-400"}">4. Livré</div>
            </div>

            <div class="text-xs text-slate-600 space-y-1 bg-slate-50 p-4 rounded-xl">
              <p>👤 Client : <strong>${Store.escapeHtml(order.customer.fullName)}</strong> (${Store.escapeHtml(order.customer.phone)})</p>
              <p>📍 Adresse : <strong>${Store.escapeHtml(order.customer.city)}</strong> - ${Store.escapeHtml(order.customer.address)}</p>
              <p>💰 Montant Total : <strong class="text-slate-900 font-mono">${Store.formatFCFA(order.total)}</strong> (${Store.escapeHtml(order.paymentMethod)} - ${Store.escapeHtml(order.paymentStatus)})</p>
              <p>📅 Date de commande : ${Store.formatDate(order.date)}</p>
            </div>
          </div>
        `;
        return;
      }
    } else if (query.startsWith("TKT-")) {
      // Recherche de ticket SAV
      const tickets = Store.getTickets();
      const ticket = tickets.find(t => t.id === query);

      if (ticket) {
        const ticketStatusMap = {
          NEW: { text: "Demande enregistrée - En attente de rappel", step: 1, color: "text-blue-600" },
          CONTACTED: { text: "Client contacté - Rendez-vous fixé", step: 2, color: "text-indigo-600" },
          IN_PROGRESS: { text: "Appareil en cours de réparation en atelier", step: 3, color: "text-amber-600" },
          COMPLETED: { text: "Intervention terminée - Appareil prêt", step: 4, color: "text-emerald-600" },
          CANCELLED: { text: "Annulé", step: 0, color: "text-rose-600" }
        };

        const st = ticketStatusMap[ticket.status] || ticketStatusMap.NEW;

        resultBox.innerHTML = `
          <div class="bg-white p-6 rounded-2xl border border-amber-200 shadow-sm animate-fade-in">
            <div class="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span class="text-xs font-bold text-amber-600 uppercase">Ticket Maintenance & SAV</span>
                <h3 class="text-lg font-mono font-black text-slate-900">${Store.escapeHtml(ticket.id)}</h3>
              </div>
              <span class="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 ${st.color}">
                ${st.text}
              </span>
            </div>

            ${ticket.status === "CANCELLED"
              ? `<div class="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold text-center">⚠ Ce ticket a été annulé.</div>`
              : `
            <div class="grid grid-cols-4 gap-1.5 sm:gap-2 mt-4 text-center text-[11px] sm:text-xs">
              <div class="p-2 rounded-lg ${st.step >= 1 ? "bg-amber-500 text-white font-bold" : "bg-slate-100 text-slate-400"}">1. Reçu</div>
              <div class="p-2 rounded-lg ${st.step >= 2 ? "bg-amber-500 text-white font-bold" : "bg-slate-100 text-slate-400"}">2. Contacté</div>
              <div class="p-2 rounded-lg ${st.step >= 3 ? "bg-amber-500 text-white font-bold" : "bg-slate-100 text-slate-400"}">3. Réparation</div>
              <div class="p-2 rounded-lg ${st.step >= 4 ? "bg-emerald-600 text-white font-bold" : "bg-slate-100 text-slate-400"}">4. Prêt</div>
            </div>`}

            <div class="text-xs text-slate-600 space-y-2 bg-slate-50 p-4 rounded-xl mt-4">
              <p>🔧 Appareil : <strong class="text-slate-900">${Store.escapeHtml(ticket.device)}</strong></p>
              <p>📝 Description de la panne : <span class="italic text-slate-800">${Store.escapeHtml(ticket.issue)}</span></p>
              <p>👤 Demandeur : <strong>${Store.escapeHtml(ticket.clientName)}</strong> (${Store.escapeHtml(ticket.phone)})</p>
              <p>📍 Ville / Localisation : ${Store.escapeHtml(ticket.location)}</p>
              <p>📅 Date d'ouverture : ${Store.formatDate(ticket.date)}</p>
            </div>

            <div class="mt-4 text-center">
              <a href="https://wa.me/${COMPANY_INFO.whatsapp}?text=${encodeURIComponent(`Bonjour MN SERVICE TECH, je demande des nouvelles de mon ticket de réparation ${ticket.id} (${ticket.device}). Merci.`)}" target="_blank" class="text-xs font-bold text-emerald-700 hover:underline">
                Contacter directement le technicien WhatsApp
              </a>
            </div>
          </div>
        `;
        return;
      }
    }

    resultBox.innerHTML = `
      <div class="bg-rose-50 text-rose-800 p-6 rounded-2xl border border-rose-200 text-center text-sm">
        <p class="font-bold">Aucun dossier trouvé pour le numéro "${Store.escapeHtml(query)}"</p>
        <p class="text-xs mt-1 text-rose-600">Vérifiez la saisie (ex: MN-2026-1001 pour une commande ou TKT-2026-081 pour un ticket).</p>
      </div>
    `;
  },

  // === ASSISTANCE INTELLIGENTE (FAQ, CHATBOT, RÉCLAMATIONS) ===

  // ----- FAQ informatique (accordéon + recherche) -----
  renderFaq(filter = "") {
    const box = document.getElementById("faq-list");
    if (!box) return;
    const term = Store.normalizeText(filter);
    const waLink = `<a href="https://wa.me/${COMPANY_INFO.whatsapp}?text=${encodeURIComponent("Bonjour MN SERVICE TECH, j'ai besoin d'aide.")}" target="_blank" class="text-emerald-600 font-bold hover:underline">WhatsApp</a>`;
    let html = "";
    let globalIdx = 0;
    let visibleCount = 0;
    FAQ_DATA.forEach(cat => {
      const items = cat.items.filter(item => !term || Store.normalizeText(item.q + " " + item.a).includes(term));
      if (items.length === 0) return;
      html += `<h4 class="font-black text-slate-900 mt-5 mb-2 flex items-center gap-2"><span aria-hidden="true">${cat.icon}</span> ${Store.escapeHtml(cat.category)}</h4><div class="space-y-2">`;
      items.forEach(item => {
        visibleCount++;
        const answerHtml = Store.escapeHtml(item.a).split("{{WA}}").join(waLink);
        html += `
          <div class="border border-slate-200 rounded-2xl overflow-hidden">
            <button type="button" onclick="App.toggleFaq(${globalIdx})" aria-expanded="false" class="w-full flex items-center justify-between gap-3 px-4 py-3 text-left bg-white hover:bg-slate-50 transition">
              <span class="text-sm font-bold text-slate-800">${Store.escapeHtml(item.q)}</span>
              <span id="faq-chevron-${globalIdx}" class="text-blue-600 font-black transition-transform flex-shrink-0" aria-hidden="true">▾</span>
            </button>
            <div id="faq-answer-${globalIdx}" class="hidden px-4 py-3 bg-slate-50 border-t border-slate-100 text-sm text-slate-600 leading-relaxed">${answerHtml}</div>
          </div>`;
        globalIdx++;
      });
      html += `</div>`;
    });
    if (visibleCount === 0) {
      html = `
        <div class="text-center py-8">
          <p class="text-3xl mb-2" aria-hidden="true">🔎</p>
          <p class="font-bold text-slate-800">Aucun résultat pour « ${Store.escapeHtml(filter)} »</p>
          <p class="text-sm text-slate-500 mt-1">Essayez un autre mot-clé, ou demandez à l'assistant en bas à droite du site.</p>
        </div>`;
    }
    box.innerHTML = html;
  },

  filterFaq(value) {
    this.renderFaq(value || "");
  },

  toggleFaq(idx) {
    const answer = document.getElementById(`faq-answer-${idx}`);
    const chevron = document.getElementById(`faq-chevron-${idx}`);
    if (!answer) return;
    const isHidden = answer.classList.toggle("hidden");
    if (chevron) chevron.style.transform = isHidden ? "" : "rotate(180deg)";
    answer.previousElementSibling?.setAttribute("aria-expanded", String(!isHidden));
  },

  // ----- Chatbot automatique -----
  toggleChatbot() {
    const panel = document.getElementById("chat-panel");
    if (!panel) return;
    if (panel.classList.contains("hidden")) this.openChatbot();
    else this.closeChatbot();
  },

  openChatbot() {
    const panel = document.getElementById("chat-panel");
    const fab = document.getElementById("chat-fab");
    if (!panel) return;
    panel.classList.remove("hidden");
    panel.classList.add("flex", "flex-col");
    if (fab) fab.classList.add("hidden");
    const badge = document.getElementById("chat-fab-badge");
    if (badge) badge.classList.add("hidden");
    if (!this.chatGreeted) {
      this.chatGreeted = true;
      this.addChatBubble("bot", `Bonjour 👋 Bienvenue chez <strong>MN SERVICE TECH</strong> ! Je suis votre assistant automatique : je peux suivre votre commande ou votre réparation (donnez-moi le numéro, ex. <strong>MN-2026-1001</strong>), vous renseigner sur les livraisons, la garantie ou les paiements… ou chercher un produit pour vous. Que puis-je faire pour vous ?`);
      this.setChatQuickReplies();
    }
    const input = document.getElementById("chat-input");
    if (input) input.focus();
    this.scrollChatToBottom();
  },

  closeChatbot() {
    const panel = document.getElementById("chat-panel");
    const fab = document.getElementById("chat-fab");
    if (!panel) return;
    panel.classList.add("hidden");
    panel.classList.remove("flex", "flex-col");
    if (fab) fab.classList.remove("hidden");
  },

  setChatQuickReplies() {
    const box = document.getElementById("chat-quick-replies");
    if (!box) return;
    const replies = [
      "📦 Suivre ma commande",
      "🚚 Prix & délais de livraison",
      "🔧 Réparer mon appareil",
      "🛡️ Garantie",
      "🧾 Devis proforma B2B",
      "📞 Parler à un humain"
    ];
    this.chatQuickReplies = replies;
    box.innerHTML = replies.map((label, i) => `
      <button type="button" onclick="App.sendChatQuickReply(${i})" class="flex-shrink-0 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold hover:bg-blue-100 transition whitespace-nowrap">${Store.escapeHtml(label)}</button>`).join("");
  },

  sendChatQuickReply(index) {
    const text = (this.chatQuickReplies || [])[index];
    if (text) this.processChatMessage(text);
  },

  handleChatSubmit(e) {
    e.preventDefault();
    const input = document.getElementById("chat-input");
    const text = input?.value.trim();
    if (!text) return;
    input.value = "";
    this.processChatMessage(text);
  },

  addChatBubble(who, html) {
    const box = document.getElementById("chat-messages");
    if (!box) return null;
    const isUser = who === "user";
    const wrapper = document.createElement("div");
    wrapper.className = `flex ${isUser ? "justify-end" : "justify-start"} animate-fade-in`;
    wrapper.innerHTML = isUser
      ? `<div class="max-w-[85%] bg-blue-700 text-white px-3.5 py-2.5 rounded-2xl rounded-br-md text-sm leading-relaxed">${html}</div>`
      : `<div class="flex gap-2 max-w-[92%]"><span class="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-sm flex-shrink-0" aria-hidden="true">🤖</span><div class="bg-white border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-2xl rounded-tl-md text-sm leading-relaxed shadow-sm">${html}</div></div>`;
    box.appendChild(wrapper);
    this.scrollChatToBottom();
    return wrapper;
  },

  showChatTyping() {
    const box = document.getElementById("chat-messages");
    if (!box) return null;
    const wrapper = document.createElement("div");
    wrapper.className = "flex justify-start";
    wrapper.innerHTML = `<div class="flex gap-2 items-center"><span class="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-sm" aria-hidden="true">🤖</span><div class="bg-white border border-slate-200 px-4 py-3 rounded-2xl rounded-tl-md shadow-sm"><div class="chat-typing flex gap-1"><span></span><span></span><span></span></div></div></div>`;
    box.appendChild(wrapper);
    this.scrollChatToBottom();
    return wrapper;
  },

  scrollChatToBottom() {
    const box = document.getElementById("chat-messages");
    if (box) box.scrollTop = box.scrollHeight;
  },

  processChatMessage(rawText) {
    const text = String(rawText || "").trim();
    if (!text) return;
    this.addChatBubble("user", Store.escapeHtml(text));
    const typing = this.showChatTyping();
    setTimeout(() => {
      if (typing) typing.remove();
      this.addChatBubble("bot", this.botAnswer(text));
    }, 650);
  },

  chatGoView(viewId) {
    this.closeChatbot();
    if (window.location.hash !== `#${viewId}`) {
      window.location.hash = viewId;
    } else {
      this.navigateTo(viewId);
    }
  },

  chatGoComplaint() {
    this.closeChatbot();
    const goForm = () => {
      document.getElementById("complaint-form-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    if (window.location.hash !== "#assistance") {
      window.location.hash = "assistance";
      setTimeout(goForm, 300);
    } else {
      this.navigateTo("assistance");
      goForm();
    }
  },

  chatShowProduct(productId) {
    this.closeChatbot();
    this.openProductModal(productId);
  },

  botAnswer(rawText) {
    const text = String(rawText || "");
    const n = Store.normalizeText(text);
    const waBase = `https://wa.me/${COMPANY_INFO.whatsapp}`;
    const waBtn = (label, msg) => `<a href="${waBase}?text=${encodeURIComponent(msg)}" target="_blank" class="inline-block mt-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition mr-1">${label}</a>`;
    const actBtn = (label, fn) => `<button type="button" onclick="${fn}" class="inline-block mt-2 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition mr-1">${label}</button>`;

    // 1) Référence de commande (MN-XXXX) ou de ticket (TKT-XXX)
    const compact = text.toUpperCase().replace(/[^A-Z0-9]/g, "");
    const refMatch = compact.match(/(MN|TKT)\d{4,}/);
    if (refMatch) {
      const ref = refMatch[0];
      if (ref.startsWith("MN")) {
        const orderStatusText = { NEW: "reçue, en attente de préparation", PROCESSING: "en cours de préparation en atelier", SHIPPED: "expédiée et en cours de livraison", DELIVERED: "livrée avec succès", CANCELLED: "annulée" };
        const order = Store.getOrders().find(o => o.id.replace(/[^A-Z0-9]/gi, "").toUpperCase() === ref);
        if (order) {
          return `📦 Commande <strong>${Store.escapeHtml(order.id)}</strong> (du ${Store.formatDate(order.date)}) : <strong>${orderStatusText[order.orderStatus] || order.orderStatus}</strong>.<br>Montant total : <strong>${Store.formatFCFA(order.total)}</strong> — ${Store.escapeHtml(order.paymentMethod)} (${order.paymentStatus === "PAID" ? "payée" : "en attente de paiement"}).${actBtn("Voir le suivi détaillé", "App.chatGoView('tracking')")}`;
        }
        return `🔎 Je ne trouve pas la commande <strong>${Store.escapeHtml(ref)}</strong>. Vérifiez le numéro (format MN-2026-XXXX).${actBtn("Ouvrir le suivi", "App.chatGoView('tracking')")}`;
      }
      const ticketStatusText = { NEW: "enregistrée — nous vous rappellerons très vite", CONTACTED: "client contacté, rendez-vous fixé", IN_PROGRESS: "appareil en cours de réparation en atelier", COMPLETED: "terminée — votre appareil est prêt", CANCELLED: "annulée" };
      const ticket = Store.getTickets().find(t => t.id.replace(/[^A-Z0-9]/gi, "").toUpperCase() === ref);
      if (ticket) {
        return `🔧 Ticket <strong>${Store.escapeHtml(ticket.id)}</strong> (${Store.escapeHtml(ticket.device)}) : <strong>${ticketStatusText[ticket.status] || ticket.status}</strong>.<br><span class="italic">« ${Store.escapeHtml(ticket.issue)} »</span>${waBtn("💬 Nouvelles au technicien", `Bonjour MN SERVICE TECH, je demande des nouvelles de mon ticket ${ticket.id}. Merci.`)}`;
      }
      return `🔎 Je ne trouve pas le ticket <strong>${Store.escapeHtml(ref)}</strong>. Vérifiez le numéro (format TKT-2026-XXX).`;
    }

    // 2) Réclamation
    if (n.includes("reclam") || n.includes("plainte") || n.includes("mecontent") || n.includes("remboursement") || n.includes("insatisfait")) {
      return `😔 Je suis désolé pour ce désagrément. Vous pouvez déposer une réclamation officielle : elle reçoit un numéro de suivi <strong>REC-2026-XXXX</strong> et un responsable vous rappelle sous 24h ouvrées.${actBtn("📩 Formulaire de réclamation", "App.chatGoComplaint()")}${waBtn("💬 Ou sur WhatsApp", "Bonjour MN SERVICE TECH, je souhaite déposer une réclamation.")}`;
    }

    // 3) Suivi générique (avec raccourci espace client si connecté)
    if (n.includes("suivi") || n.includes("suivre ma commande") || n.includes("ou est ma commande") || n.includes("statut de ma commande")) {
      const client = Store.getCurrentClient();
      if (client) {
        const mine = Store.getClientOrders(client.id);
        if (mine.length > 0) {
          const last = mine[0];
          const shortStatus = { NEW: "reçue", PROCESSING: "en préparation", SHIPPED: "en livraison", DELIVERED: "livrée", CANCELLED: "annulée" };
          const first = Store.escapeHtml((client.fullName || "Client").trim().split(/\s+/)[0]);
          return `📦 Bonjour ${first} ! Votre dernière commande <strong>${Store.escapeHtml(last.id)}</strong> est : <strong>${shortStatus[last.orderStatus] || last.orderStatus}</strong>.${actBtn("Voir mes commandes", "App.chatGoView('client')")}`;
        }
      }
      return `📦 Donnez-moi le numéro de votre commande (ex. <strong>MN-2026-1001</strong>) et je vous dis où elle en est. Vous pouvez aussi passer par la page Suivi Dossier.${actBtn("Ouvrir le suivi", "App.chatGoView('tracking')")}`;
    }

    // 4) Salutations
    if (/(bonjour|bonsoir|salut|hello|coucou)/.test(n)) {
      return `Bonjour 👋 Comment puis-je vous aider ? Suivi de commande, prix de livraison, garantie, réparation, devis proforma… Posez-moi votre question ou touchez un raccourci ci-dessous.`;
    }

    // 5) Livraison : prix & délais
    if (n.includes("livraison") || n.includes("delai") || n.includes("expedition") || n.includes("livrer")) {
      const fees = CITIES_SHIPPING.map(c => `• <strong>${Store.escapeHtml(c.name.split("(")[0].trim())}</strong> : ${Store.formatFCFA(c.fee)} — ${Store.escapeHtml(c.delay)}`).join("<br>");
      return `🚚 Nos frais et délais de livraison :<br>${fees}<br>Le montant exact est calculé automatiquement dans le panier selon la ville choisie.`;
    }

    // 6) Garantie
    if (n.includes("garantie")) {
      return `🛡️ <strong>Produits neufs :</strong> 12 mois de garantie constructeur/atelier. <strong>Occasions reconditionnées :</strong> 6 mois de garantie atelier (matériel testé Grade A/B).<br>Pour faire jouer la garantie, ouvrez un dossier SAV avec votre numéro de commande.${actBtn("🔧 Ouvrir un dossier SAV", "App.chatGoView('services')")}`;
    }

    // 7) Dépannage rapide
    if ((n.includes("ecran") && n.includes("noir")) || n.includes("ne s'allume") || n.includes("ne demarre")) {
      return `🛠️ <strong>Écran noir à l'allumage — essayez ceci :</strong><br>1) Branchez le chargeur et attendez 15 min (batterie vide).<br>2) Débranchez les périphériques USB.<br>3) Maintenez le bouton power 10 secondes, puis rallumez.<br>Si le problème persiste, l'atelier diagnostique l'appareil sous 24h à 48h.${actBtn("🔧 Ouvrir un dossier SAV", "App.chatGoView('services')")}`;
    }
    if (n.includes("lent") || n.includes("virus") || n.includes("optimis")) {
      return `🛠️ <strong>PC devenu lent :</strong> redémarrez complètement, libérez 10 % d'espace disque, mettez l'antivirus à jour et lancez un scan complet. Si ça ne suffit pas, le passage à un SSD ou un nettoyage logiciel en atelier règle la plupart des cas.${actBtn("🔧 Demander une optimisation", "App.chatGoView('services')")}`;
    }
    if (n.includes("imprimante") && (n.includes("imprime") || n.includes("panne") || n.includes("bloque") || n.includes("encre") || n.includes("papier"))) {
      return `🖨️ <strong>Imprimante qui bloque :</strong> vérifiez le papier et l'encre/toner, retirez tout bourrage appareil éteint, redémarrez l'imprimante et l'ordinateur, puis lancez une impression test. Pour les bourrages répétés ou le réseau, l'atelier intervient sur Epson, Canon et HP.${actBtn("🔧 Ouvrir un dossier SAV", "App.chatGoView('services')")}`;
    }

    // 8) Réparation / SAV générique
    if (n.includes("reparation") || n.includes("reparer") || n.includes("sav") || n.includes("panne") || n.includes("depannage")) {
      return `🔧 Pour une réparation, ouvrez un dossier SAV en ligne : un technicien vous rappelle sous 2h ouvrées avec un devis indicatif (diagnostic PC : 10 000 FCFA, imprimante : 15 000 FCFA). Vous pourrez ensuite suivre l'avancement avec votre numéro TKT-2026-XXX.${actBtn("🔧 Ouvrir un dossier SAV", "App.chatGoView('services')")}${waBtn("💬 Décrire sur WhatsApp", "Bonjour MN SERVICE TECH, j'ai besoin d'une réparation.")}`;
    }

    // 9) Paiement
    if (n.includes("paiement") || n.includes("payer") || n.includes("wave") || n.includes("orange money") || n.includes("momo") || n.includes("especes")) {
      return `💳 Nous acceptons <strong>Wave, Orange Money, MTN MoMo</strong>, les <strong>espèces à la livraison</strong> et le <strong>virement bancaire</strong> pour les entreprises. Le paiement à la livraison est disponible dans la boutique.`;
    }

    // 10) B2B / proforma
    if (n.includes("proforma") || n.includes("devis") || n.includes("entreprise") || n.includes("b2b") || n.includes("ecole") || n.includes("administration")) {
      return `🏢 Pour les écoles, PME et administrations, notre générateur produit une <strong>facture proforma officielle A4</strong> en FCFA (montant en lettres) en quelques secondes, avec acompte de 50 % et solde à la livraison.${actBtn("🧾 Générer un devis proforma", "App.chatGoView('b2b')")}`;
    }

    // 11) Horaires / adresse / contact humain
    if (n.includes("horaire") || n.includes("ouvert") || n.includes("adresse") || n.includes("situe") || n.includes("contact") || n.includes("appeler") || n.includes("humain") || n.includes("telephone")) {
      return `📞 <strong>+225 05 46 42 88 48</strong> (appel & WhatsApp)<br>✉️ noelmagbi09@gmail.com<br>🕐 Lun – Sam : 08h00 – 18h30<br>📍 Yamoussoukro & Abidjan — livraison partout en Côte d'Ivoire.${waBtn("💬 Écrire à un humain", "Bonjour MN SERVICE TECH, je souhaite parler à quelqu'un.")}`;
    }

    // 12) Compte client
    if (n.includes("compte") || n.includes("inscrire") || n.includes("inscription") || n.includes("connecter")) {
      return `👤 L'<strong>Espace Client</strong> permet de créer un compte gratuit pour suivre commandes et réparations et télécharger vos factures PDF. Vos anciennes commandes passées avec le même numéro de téléphone sont rattachées automatiquement.${actBtn("👤 Accéder à l'espace client", "App.chatGoView('client')")}`;
    }

    // 13) Formation (à venir)
    if (n.includes("formation")) {
      return `🎓 Nos formations (Word, Excel, PowerPoint, maintenance, infographie, développement web) sont en cours de préparation. Pour être informé du lancement :${waBtn("💬 Être informé des formations", "Bonjour MN SERVICE TECH, je suis intéressé par vos formations.")}`;
    }

    // 14) Remerciement
    if (n.includes("merci")) {
      return `Avec plaisir ! 😊 Autre chose ? (suivi de commande, livraison, garantie, réparation…)`;
    }

    // 15) Recherche de produit dans le catalogue
    const stopwords = ["prix", "combien", "coute", "coutent", "cherche", "recherche", "rechercher", "veux", "acheter", "bonjour", "merci", "svp", "vous", "avez", "quel", "quelle", "quels", "quelles", "est", "les", "des", "une", "sur", "pour", "avec", "mon", "ma", "mes"];
    const terms = n.split(/[^a-z0-9]+/).filter(t => t.length > 2 && !stopwords.includes(t));
    if (terms.length > 0) {
      const matches = Store.getProducts().filter(p => {
        const hay = Store.normalizeText(`${p.name} ${p.category} ${p.condition || ""}`);
        return terms.every(t => hay.includes(t));
      });
      if (matches.length >= 1 && matches.length <= 4) {
        const list = matches.map(p => `• <strong>${Store.escapeHtml(p.name)}</strong> — ${Store.formatFCFA(p.price)} <button type="button" onclick="App.chatShowProduct('${p.id}')" class="text-blue-700 font-bold hover:underline">Voir</button>`).join("<br>");
        return `🔎 Voici ce que j'ai trouvé :<br>${list}`;
      }
      if (matches.length > 4) {
        return `🔎 Plusieurs produits correspondent. Précisez votre recherche (marque, modèle, budget)… ou parcourez toute la boutique.${actBtn("🛍️ Voir la boutique", "App.chatGoView('shop')")}`;
      }
    }

    // 16) Réponse par défaut
    return `🤔 Je n'ai pas bien compris, mais je peux vous aider pour : le <strong>suivi</strong> (donnez votre numéro MN-2026-XXXX), les <strong>prix de livraison</strong>, la <strong>garantie</strong>, une <strong>réparation</strong>, un <strong>devis proforma</strong> ou la recherche d'un <strong>produit</strong> (ex. « HP EliteBook »).${waBtn("📞 Parler à un humain sur WhatsApp", "Bonjour MN SERVICE TECH, j'ai une question.")}`;
  },

  // ----- Réclamations -----
  prefillComplaintForm() {
    const client = Store.getCurrentClient();
    if (!client) return;
    const setIfEmpty = (id, value) => {
      const el = document.getElementById(id);
      if (el && !el.value) el.value = value || "";
    };
    setIfEmpty("complaint-name", client.fullName);
    setIfEmpty("complaint-phone", client.phone);
    setIfEmpty("complaint-email", client.email);
  },

  handleComplaintSubmit(e) {
    e.preventDefault();
    const name = document.getElementById("complaint-name")?.value.trim();
    const phone = document.getElementById("complaint-phone")?.value.trim();
    const email = document.getElementById("complaint-email")?.value.trim();
    const reference = document.getElementById("complaint-reference")?.value.trim();
    const subject = document.getElementById("complaint-subject")?.value || "";
    const message = document.getElementById("complaint-message")?.value.trim();

    if (!name || !phone || !subject || !message) {
      this.showToast("Veuillez renseigner tous les champs obligatoires.", "warning");
      return;
    }

    const complaint = Store.createComplaint({
      name, phone, email, reference, subject, message,
      clientId: Store.getCurrentClient()?.id || ""
    });
    e.target.reset();
    this.showComplaintConfirmation(complaint);
  },

  showComplaintConfirmation(complaint) {
    const modal = document.getElementById("complaint-success-modal");
    const content = document.getElementById("complaint-success-content");
    if (!modal || !content) return;
    const waMsg = `Bonjour MN SERVICE TECH, je viens de déposer la réclamation ${complaint.id} (${complaint.subject}). Merci de me recontacter.`;
    content.innerHTML = `
      <div class="text-center p-6 sm:p-8">
        <div class="w-16 h-16 mx-auto rounded-full bg-rose-100 text-rose-600 flex items-center justify-center text-3xl mb-4" aria-hidden="true">📩</div>
        <h3 class="text-xl font-black text-slate-900">Réclamation enregistrée</h3>
        <p class="text-sm text-slate-500 mt-2">Votre numéro de suivi :</p>
        <p class="font-mono font-black text-rose-600 text-lg mt-1">${Store.escapeHtml(complaint.id)}</p>
        <p class="text-xs text-slate-500 mt-3">Un responsable vous rappellera au <strong>${Store.escapeHtml(complaint.phone)}</strong> sous 24h ouvrées.</p>
        <div class="flex flex-col sm:flex-row gap-2 justify-center mt-6">
          <a href="https://wa.me/${COMPANY_INFO.whatsapp}?text=${encodeURIComponent(waMsg)}" target="_blank" class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition">💬 Confirmer sur WhatsApp</a>
          <button onclick="App.closeComplaintModal()" class="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold transition">Fermer</button>
        </div>
      </div>`;
    modal.classList.remove("hidden");
    this.updateScrollLock();
  },

  closeComplaintModal() {
    const modal = document.getElementById("complaint-success-modal");
    if (!modal) return;
    modal.classList.add("hidden");
    this.updateScrollLock();
  },

  // Admin: Réclamations
  renderAdminComplaints() {
    const tbody = document.getElementById("admin-complaints-table-body");
    const badge = document.getElementById("admin-complaints-badge");
    const complaints = Store.getComplaints();
    const newCount = complaints.filter(c => c.status === "NEW").length;
    if (badge) {
      badge.textContent = String(newCount);
      badge.classList.toggle("hidden", newCount === 0);
    }
    if (!tbody) return;
    if (complaints.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-sm text-slate-400">Aucune réclamation pour le moment 🎉</td></tr>`;
      return;
    }
    tbody.innerHTML = complaints.map(c => {
      const waNum = Store.phoneKey(c.phone).length === 10
        ? "225" + Store.phoneKey(c.phone)
        : String(c.phone).replace(/[^0-9]/g, "");
      return `
      <tr class="border-b border-slate-100 text-xs hover:bg-slate-50">
        <td class="p-3 font-mono font-bold text-rose-600">${Store.escapeHtml(c.id)}</td>
        <td class="p-3">
          <p class="font-bold text-slate-800">${Store.escapeHtml(c.name)}</p>
          <p class="text-slate-500">${Store.escapeHtml(c.phone)}</p>
          ${c.email ? `<p class="text-[10px] text-slate-400">${Store.escapeHtml(c.email)}</p>` : ""}
        </td>
        <td class="p-3">
          <p class="font-semibold text-slate-900">${Store.escapeHtml(c.subject)}</p>
          <p class="text-[11px] text-slate-500 italic">${Store.escapeHtml(c.message)}</p>
        </td>
        <td class="p-3 font-mono text-slate-600">${Store.escapeHtml(c.reference || "-")}</td>
        <td class="p-3">
          <select onchange="Store.updateComplaintStatus('${c.id}', this.value); App.renderAdminComplaints();" aria-label="Statut de la réclamation ${Store.escapeHtml(c.id)}" class="text-xs rounded-lg border-slate-300 py-1 font-semibold">
            <option value="NEW" ${c.status === "NEW" ? "selected" : ""}>Nouveau</option>
            <option value="IN_PROGRESS" ${c.status === "IN_PROGRESS" ? "selected" : ""}>En cours</option>
            <option value="RESOLVED" ${c.status === "RESOLVED" ? "selected" : ""}>Résolu</option>
            <option value="CANCELLED" ${c.status === "CANCELLED" ? "selected" : ""}>Annulé</option>
          </select>
        </td>
        <td class="p-3 text-right">
          <div class="flex items-center justify-end gap-2">
            <a href="https://wa.me/${waNum}?text=${encodeURIComponent(`Bonjour ${c.name}, c'est MN SERVICE TECH au sujet de votre réclamation ${c.id} (${c.subject}).`)}" target="_blank" class="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded font-bold text-[11px] hover:bg-emerald-200">WhatsApp</a>
            <button onclick="App.deleteAdminComplaint('${c.id}')" class="text-rose-600 hover:underline font-bold">Supprimer</button>
          </div>
        </td>
      </tr>`;
    }).join("");
  },

  deleteAdminComplaint(id) {
    if (!confirm(`Supprimer la réclamation ${id} ?`)) return;
    Store.deleteComplaint(id);
    this.renderAdminComplaints();
    this.showToast("Réclamation supprimée.");
  },

  // === ESPACE CLIENT (COMPTES, SUIVI & FACTURES) ===

  updateClientMenu() {
    const client = Store.getCurrentClient();
    const firstName = client ? (client.fullName || "").trim().split(/\s+/)[0] : "";
    const label = client && firstName ? firstName : "Espace Client";
    const desktop = document.getElementById("client-nav-label");
    if (desktop) desktop.textContent = label;
    const mobile = document.getElementById("client-nav-label-mobile");
    if (mobile) mobile.textContent = label;
  },

  openClientAuth(mode = "login") {
    const modal = document.getElementById("client-auth-modal");
    if (!modal) return;
    this.switchAuthTab(mode);
    modal.classList.remove("hidden");
    this.updateScrollLock();
  },

  closeClientAuth() {
    const modal = document.getElementById("client-auth-modal");
    if (!modal) return;
    modal.classList.add("hidden");
    this.updateScrollLock();
  },

  switchAuthTab(mode) {
    const isLogin = mode !== "register";
    const loginForm = document.getElementById("client-login-form");
    const registerForm = document.getElementById("client-register-form");
    const loginTab = document.getElementById("auth-tab-login");
    const registerTab = document.getElementById("auth-tab-register");
    const errorBox = document.getElementById("client-auth-error");
    if (errorBox) errorBox.classList.add("hidden");

    if (loginForm) loginForm.classList.toggle("hidden", !isLogin);
    if (registerForm) registerForm.classList.toggle("hidden", isLogin);

    const activeClasses = ["bg-blue-700", "text-white", "shadow"];
    const inactiveClasses = ["bg-transparent", "text-slate-600"];
    [loginTab, registerTab].forEach(btn => {
      if (btn) btn.classList.remove(...activeClasses, ...inactiveClasses);
    });
    const activeBtn = isLogin ? loginTab : registerTab;
    const inactiveBtn = isLogin ? registerTab : loginTab;
    if (activeBtn) activeBtn.classList.add(...activeClasses);
    if (inactiveBtn) inactiveBtn.classList.add(...inactiveClasses);
  },

  showAuthError(message) {
    const errorBox = document.getElementById("client-auth-error");
    if (!errorBox) return;
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
  },

  handleClientRegister(e) {
    e.preventDefault();
    const fullName = document.getElementById("client-register-name")?.value.trim();
    const email = document.getElementById("client-register-email")?.value.trim();
    const phone = document.getElementById("client-register-phone")?.value.trim();
    const city = document.getElementById("client-register-city")?.value.trim();
    const address = document.getElementById("client-register-address")?.value.trim();
    const password = document.getElementById("client-register-password")?.value || "";
    const confirm = document.getElementById("client-register-confirm")?.value || "";

    if (!fullName || !email || !phone) {
      this.showAuthError("Veuillez remplir le nom, l'email et le téléphone.");
      return;
    }
    if (password.length < 6) {
      this.showAuthError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (password !== confirm) {
      this.showAuthError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    const result = Store.registerClient({ fullName, email, phone, city, address, password });
    if (result.error) {
      this.showAuthError(result.error);
      return;
    }
    this.afterClientAuth(result.client, result.linked, true);
  },

  handleClientLogin(e) {
    e.preventDefault();
    const email = document.getElementById("client-login-email")?.value.trim();
    const password = document.getElementById("client-login-password")?.value || "";
    const result = Store.loginClient(email, password);
    if (!result) {
      this.showAuthError("Email ou mot de passe incorrect. Vérifiez vos informations ou créez un compte.");
      return;
    }
    this.afterClientAuth(result.client, result.linked, false);
  },

  afterClientAuth(client, linked, isNew) {
    this.closeClientAuth();
    this.updateClientMenu();
    const firstName = (client.fullName || "").trim().split(/\s+/)[0] || "Client";
    let message = isNew
      ? `Bienvenue ${firstName} ! Votre compte a été créé avec succès.`
      : `Bon retour, ${firstName} !`;
    if (linked && (linked.orders > 0 || linked.tickets > 0)) {
      const parts = [];
      if (linked.orders > 0) parts.push(`${linked.orders} commande(s)`);
      if (linked.tickets > 0) parts.push(`${linked.tickets} réparation(s)`);
      message += ` ${parts.join(" et ")} retrouvé(es) et rattaché(es) à votre compte.`;
    }
    this.showToast(message);
    if (window.location.hash !== "#client") {
      window.location.hash = "client";
    } else {
      this.navigateTo("client");
    }
  },

  logoutClient() {
    Store.logoutClient();
    this.updateClientMenu();
    this.showToast("Vous êtes déconnecté. À bientôt !");
    if (window.location.hash === "#client") {
      window.location.hash = "home";
    } else {
      this.navigateTo("home");
    }
  },

  setClientTab(tab) {
    this.clientTab = ["orders", "tickets", "invoices", "account"].includes(tab) ? tab : "orders";
    ["orders", "tickets", "invoices", "account"].forEach(name => {
      const pane = document.getElementById(`client-pane-${name}`);
      if (pane) pane.classList.toggle("hidden", name !== this.clientTab);
      const btn = document.getElementById(`client-tab-btn-${name}`);
      if (btn) {
        const active = name === this.clientTab;
        btn.classList.toggle("bg-blue-700", active);
        btn.classList.toggle("text-white", active);
        btn.classList.toggle("shadow", active);
        btn.classList.toggle("bg-white", !active);
        btn.classList.toggle("text-slate-600", !active);
        btn.classList.toggle("border", !active);
        btn.classList.toggle("border-slate-200", !active);
      }
    });
    if (this.clientTab === "account") {
      const client = Store.getCurrentClient();
      if (client) this.renderClientAccount(client);
    }
  },

  renderClientSpace() {
    const client = Store.getCurrentClient();
    if (!client) return;

    const orders = Store.getClientOrders(client.id);
    const tickets = Store.getClientTickets(client.id);

    const avatar = document.getElementById("client-avatar");
    if (avatar) avatar.textContent = (client.fullName || "?").trim().charAt(0).toUpperCase();
    const welcomeName = document.getElementById("client-welcome-name");
    if (welcomeName) welcomeName.textContent = `Bonjour, ${client.fullName}`;
    const welcomeMeta = document.getElementById("client-welcome-meta");
    if (welcomeMeta) {
      const memberSince = client.createdAt
        ? new Date(client.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })
        : "";
      welcomeMeta.textContent = `${client.email}${client.phone ? " • " + client.phone : ""}${memberSince ? " • Membre depuis le " + memberSince : ""}`;
    }

    // Statistiques du compte
    const validOrders = orders.filter(o => o.orderStatus !== "CANCELLED");
    const totalSpent = validOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const openTickets = tickets.filter(t => ["NEW", "CONTACTED", "IN_PROGRESS"].includes(t.status));
    const doneTickets = tickets.filter(t => t.status === "COMPLETED");
    const statsBox = document.getElementById("client-stats");
    if (statsBox) {
      const statCard = (value, label) => `
        <div class="bg-white/10 rounded-2xl p-4 backdrop-blur">
          <p class="text-xl sm:text-2xl font-black">${value}</p>
          <p class="text-blue-100 text-[11px] sm:text-xs font-semibold uppercase tracking-wide mt-1">${label}</p>
        </div>`;
      statsBox.innerHTML =
        statCard(orders.length, "Commandes") +
        statCard(Store.formatFCFA(totalSpent), "Total dépensé") +
        statCard(openTickets.length, "Réparations en cours") +
        statCard(doneTickets.length, "Réparations terminées");
    }

    this.renderClientOrders(client, orders);
    this.renderClientTickets(client, tickets);
    this.renderClientInvoices(client, orders);
    this.setClientTab(this.clientTab || "orders");
  },

  clientOrderStepper(order) {
    const statusMap = {
      NEW: { text: "Nouvelle commande reçue", step: 1, color: "text-blue-600" },
      PROCESSING: { text: "En cours de préparation en atelier", step: 2, color: "text-amber-600" },
      SHIPPED: { text: "En cours de livraison / Expédié", step: 3, color: "text-purple-600" },
      DELIVERED: { text: "Livré avec succès", step: 4, color: "text-emerald-600" },
      CANCELLED: { text: "Commande annulée", step: 0, color: "text-rose-600" }
    };
    const st = statusMap[order.orderStatus] || statusMap.NEW;
    if (order.orderStatus === "CANCELLED") {
      return `<span class="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 ${st.color}">${st.text}</span>`;
    }
    const steps = ["1. Reçue", "2. Préparation", "3. Livraison", "4. Livré"];
    return `
      <div class="flex flex-wrap items-center gap-2">
        <span class="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 ${st.color}">${st.text}</span>
      </div>
      <div class="grid grid-cols-4 gap-1.5 sm:gap-2 my-4 text-center text-[11px] sm:text-xs">
        ${steps.map((label, i) => `<div class="p-2 rounded-lg ${st.step >= i + 1 ? "bg-blue-600 text-white font-bold" : "bg-slate-100 text-slate-400"}">${label}</div>`).join("")}
      </div>`;
  },

  clientTicketStepper(ticket) {
    const statusMap = {
      NEW: { text: "Demande enregistrée — en attente de rappel", step: 1, color: "text-blue-600" },
      CONTACTED: { text: "Client contacté — rendez-vous fixé", step: 2, color: "text-indigo-600" },
      IN_PROGRESS: { text: "Appareil en cours de réparation en atelier", step: 3, color: "text-amber-600" },
      COMPLETED: { text: "Intervention terminée — appareil prêt", step: 4, color: "text-emerald-600" },
      CANCELLED: { text: "Annulé", step: 0, color: "text-rose-600" }
    };
    const st = statusMap[ticket.status] || statusMap.NEW;
    if (ticket.status === "CANCELLED") {
      return `<span class="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 ${st.color}">${st.text}</span>`;
    }
    const steps = ["1. Reçu", "2. Contacté", "3. Réparation", "4. Prêt"];
    return `
      <div class="flex flex-wrap items-center gap-2">
        <span class="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 ${st.color}">${st.text}</span>
      </div>
      <div class="grid grid-cols-4 gap-1.5 sm:gap-2 my-4 text-center text-[11px] sm:text-xs">
        ${steps.map((label, i) => `<div class="p-2 rounded-lg ${st.step >= i + 1 ? "bg-amber-500 text-white font-bold" : "bg-slate-100 text-slate-400"}">${label}</div>`).join("")}
      </div>`;
  },

  renderClientOrders(client, orders) {
    const box = document.getElementById("client-pane-orders");
    if (!box) return;
    if (!orders || orders.length === 0) {
      box.innerHTML = `
        <div class="bg-white rounded-3xl border border-slate-200 p-10 text-center">
          <p class="text-4xl mb-3">📦</p>
          <p class="font-black text-slate-900">Aucune commande pour le moment</p>
          <p class="text-sm text-slate-500 mt-1 mb-5">Vos commandes passées sur la boutique apparaîtront ici, avec leur suivi de livraison en temps réel.</p>
          <a href="#shop" class="inline-block px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold transition">Découvrir la boutique</a>
        </div>`;
      return;
    }

    box.innerHTML = orders.map(order => {
      const itemsHTML = (order.items || []).map(item => `
        <div class="flex justify-between gap-3 text-sm py-1.5 border-b border-slate-50 last:border-0">
          <span class="text-slate-700">${Store.escapeHtml(item.name)} <span class="text-slate-400">× ${item.quantity}</span></span>
          <span class="font-mono text-slate-600 whitespace-nowrap">${Store.formatFCFA(item.price * item.quantity)}</span>
        </div>`).join("");
      const waMsg = `Bonjour MN SERVICE TECH, je demande des nouvelles de ma commande ${order.id} (statut : ${order.orderStatus}). Merci.`;
      return `
      <article class="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 mb-4 animate-fade-in">
        <div class="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 class="font-mono font-black text-slate-900">${Store.escapeHtml(order.id)}</h3>
            <p class="text-xs text-slate-500">Commandée le ${Store.formatDate(order.date)} • Livraison : ${Store.escapeHtml(order.customer?.city || "")}</p>
          </div>
          <p class="font-mono font-black text-blue-900">${Store.formatFCFA(order.total)}</p>
        </div>
        ${this.clientOrderStepper(order)}
        <div class="bg-slate-50 rounded-2xl p-4 mt-1">
          ${itemsHTML}
          <div class="flex justify-between text-xs text-slate-500 pt-2 gap-3 flex-wrap">
            <span>Sous-total : ${Store.formatFCFA(order.subtotal)} + Livraison : ${Store.formatFCFA(order.shippingFee)}</span>
            <span>Paiement : <strong>${Store.escapeHtml(order.paymentMethod)}</strong> (${order.paymentStatus === "PAID" ? "Payé" : "En attente"})</span>
          </div>
        </div>
        <div class="flex flex-wrap gap-2 mt-4">
          ${order.orderStatus !== "CANCELLED" ? `
          <button onclick="App.openInvoice('${order.id}')" class="px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold transition">🧾 Facture PDF</button>` : `<span class="px-4 py-2.5 rounded-xl bg-rose-50 text-rose-600 text-sm font-bold">Commande annulée</span>`}
          <a href="https://wa.me/${COMPANY_INFO.whatsapp}?text=${encodeURIComponent(waMsg)}" target="_blank" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition">💬 Suivi WhatsApp</a>
        </div>
      </article>`;
    }).join("");
  },

  renderClientTickets(client, tickets) {
    const box = document.getElementById("client-pane-tickets");
    if (!box) return;
    if (!tickets || tickets.length === 0) {
      box.innerHTML = `
        <div class="bg-white rounded-3xl border border-slate-200 p-10 text-center">
          <p class="text-4xl mb-3">🔧</p>
          <p class="font-black text-slate-900">Aucune réparation en cours</p>
          <p class="text-sm text-slate-500 mt-1 mb-5">Vos demandes de dépannage et de maintenance apparaîtront ici avec leur avancement en atelier.</p>
          <a href="#services" class="inline-block px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 text-sm font-bold transition">Ouvrir un dossier SAV</a>
        </div>`;
      return;
    }

    box.innerHTML = tickets.map(ticket => {
      const waMsg = `Bonjour MN SERVICE TECH, je demande des nouvelles de ma réparation ${ticket.id} (${ticket.device}). Merci.`;
      return `
      <article class="bg-white rounded-3xl border border-amber-200 shadow-sm p-5 sm:p-6 mb-4 animate-fade-in">
        <div class="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 class="font-mono font-black text-slate-900">${Store.escapeHtml(ticket.id)}</h3>
            <p class="text-xs text-slate-500">Ouvert le ${Store.formatDate(ticket.date)} • ${Store.escapeHtml(ticket.location || "")}</p>
          </div>
          <span class="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">${Store.escapeHtml(ticket.type || "REPAIR")}</span>
        </div>
        ${this.clientTicketStepper(ticket)}
        <div class="text-sm space-y-1.5 bg-slate-50 rounded-2xl p-4">
          <p>🔧 Appareil : <strong class="text-slate-900">${Store.escapeHtml(ticket.device)}</strong></p>
          <p>📝 Panne signalée : <span class="italic text-slate-700">${Store.escapeHtml(ticket.issue)}</span></p>
        </div>
        <div class="mt-4">
          <a href="https://wa.me/${COMPANY_INFO.whatsapp}?text=${encodeURIComponent(waMsg)}" target="_blank" class="inline-block px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition">💬 Contacter le technicien</a>
        </div>
      </article>`;
    }).join("");
  },

  renderClientInvoices(client, orders) {
    const box = document.getElementById("client-pane-invoices");
    if (!box) return;
    if (!orders || orders.length === 0) {
      box.innerHTML = `
        <div class="bg-white rounded-3xl border border-slate-200 p-10 text-center">
          <p class="text-4xl mb-3">🧾</p>
          <p class="font-black text-slate-900">Aucune facture disponible</p>
          <p class="text-sm text-slate-500 mt-1">Vos factures PDF seront disponibles ici dès votre première commande.</p>
        </div>`;
      return;
    }

    box.innerHTML = `
      <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[640px] text-sm">
            <thead>
              <tr class="bg-slate-800 text-white uppercase text-xs tracking-wider text-left">
                <th class="py-3 px-4">Facture</th>
                <th class="py-3 px-4">Date</th>
                <th class="py-3 px-4">Montant</th>
                <th class="py-3 px-4">Paiement</th>
                <th class="py-3 px-4 text-right">Téléchargement</th>
              </tr>
            </thead>
            <tbody>
              ${orders.map(order => `
              <tr class="border-b border-slate-100">
                <td class="py-3 px-4 font-mono font-bold text-slate-900">FAC-${Store.escapeHtml(order.id)}</td>
                <td class="py-3 px-4 text-slate-600">${Store.formatDate(order.date)}</td>
                <td class="py-3 px-4 font-mono font-bold text-blue-900 whitespace-nowrap">${Store.formatFCFA(order.total)}</td>
                <td class="py-3 px-4 text-slate-600">${order.paymentStatus === "PAID" ? "✅ Payée" : "⏳ En attente"}</td>
                <td class="py-3 px-4">
                  <div class="flex justify-end gap-2">
                    ${order.orderStatus !== "CANCELLED" ? `
                    <button onclick="App.openInvoice('${order.id}')" class="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition">Aperçu</button>
                    <button onclick="App.downloadInvoicePDF('${order.id}')" class="px-3 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition">⬇ PDF</button>` : `<span class="text-xs text-rose-500 font-bold">Annulée</span>`}
                  </div>
                </td>
              </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
      <p class="text-xs text-slate-400 mt-3">💡 Le bouton PDF ouvre la fenêtre d'impression du navigateur : choisissez « Enregistrer au format PDF » comme destination pour télécharger votre facture.</p>`;
  },

  renderClientAccount(client) {
    const setVal = (id, value) => { const el = document.getElementById(id); if (el) el.value = value || ""; };
    setVal("client-profile-name", client.fullName);
    setVal("client-profile-phone", client.phone);
    setVal("client-profile-email", client.email);
    setVal("client-profile-city", client.city);
    setVal("client-profile-address", client.address);
  },

  handleClientProfileSubmit(e) {
    e.preventDefault();
    const client = Store.getCurrentClient();
    if (!client) return;
    const fullName = document.getElementById("client-profile-name")?.value.trim();
    const phone = document.getElementById("client-profile-phone")?.value.trim();
    if (!fullName || !phone) {
      this.showToast("Le nom et le téléphone sont obligatoires.", "warning");
      return;
    }
    Store.updateClient(client.id, {
      fullName,
      phone,
      city: document.getElementById("client-profile-city")?.value.trim(),
      address: document.getElementById("client-profile-address")?.value.trim()
    });
    this.updateClientMenu();
    this.renderClientSpace();
    this.showToast("Vos coordonnées ont été mises à jour.");
  },

  handleClientPasswordSubmit(e) {
    e.preventDefault();
    const client = Store.getCurrentClient();
    if (!client) return;
    const current = document.getElementById("client-pwd-current")?.value || "";
    const next = document.getElementById("client-pwd-new")?.value || "";
    const confirm = document.getElementById("client-pwd-confirm")?.value || "";
    if (next.length < 6) {
      this.showToast("Le nouveau mot de passe doit contenir au moins 6 caractères.", "warning");
      return;
    }
    if (next !== confirm) {
      this.showToast("La confirmation ne correspond pas au nouveau mot de passe.", "warning");
      return;
    }
    const result = Store.changeClientPassword(client.id, current, next);
    if (result.error) {
      this.showToast(result.error, "warning");
      return;
    }
    e.target.reset();
    this.showToast("Votre mot de passe a été mis à jour.");
  },

  prefillTicketForm() {
    const client = Store.getCurrentClient();
    if (!client) return;
    const setIfEmpty = (id, value) => {
      const el = document.getElementById(id);
      if (el && !el.value) el.value = value || "";
    };
    setIfEmpty("ticket-name", client.fullName);
    setIfEmpty("ticket-phone", client.phone);
    setIfEmpty("ticket-email", client.email);
    setIfEmpty("ticket-location", client.city);
  },

  // === FACTURE CLIENT (APERÇU + TÉLÉCHARGEMENT PDF) ===

  openInvoice(orderId) {
    const client = Store.getCurrentClient();
    if (!client) { this.openClientAuth("login"); return; }
    const order = Store.getClientOrders(client.id).find(o => o.id === orderId);
    if (!order) {
      this.showToast("Facture introuvable pour cette commande.", "warning");
      return;
    }
    this.currentInvoiceOrderId = order.id;
    const preview = document.getElementById("invoice-preview");
    if (preview) preview.innerHTML = this.generateInvoiceHTML(order);
    const subtitle = document.getElementById("invoice-modal-subtitle");
    if (subtitle) subtitle.textContent = `Facture FAC-${order.id} — ${Store.formatFCFA(order.total)}`;
    const modal = document.getElementById("invoice-modal");
    if (modal) modal.classList.remove("hidden");
    this.updateScrollLock();
  },

  closeInvoiceModal() {
    const modal = document.getElementById("invoice-modal");
    if (!modal) return;
    modal.classList.add("hidden");
    this.updateScrollLock();
  },

  downloadInvoicePDF(orderId) {
    const targetId = orderId || this.currentInvoiceOrderId;
    if (!targetId) return;
    const client = Store.getCurrentClient();
    const order = client
      ? Store.getClientOrders(client.id).find(o => o.id === targetId)
      : Store.getOrders().find(o => o.id === targetId);
    if (!order) return;
    const root = document.getElementById("invoice-print-root");
    if (!root) return;
    root.innerHTML = this.generateInvoiceHTML(order);
    document.body.classList.add("printing-invoice");
    const cleanup = () => {
      document.body.classList.remove("printing-invoice");
      root.innerHTML = "";
    };
    window.addEventListener("afterprint", cleanup, { once: true });
    setTimeout(() => window.print(), 60);
    // Sécurité : si l'événement afterprint ne se déclenche pas (mobile)
    setTimeout(cleanup, 30000);
  },

  generateInvoiceHTML(order) {
    const PAYMENT_LABELS = {
      WAVE: "Wave",
      ORANGE_MONEY: "Orange Money",
      MTN_MOMO: "MTN MoMo",
      MOOV: "Moov Money",
      CASH_ON_DELIVERY: "Espèces à la livraison",
      BANK_TRANSFER: "Virement bancaire"
    };
    const STATUS_LABELS = {
      NEW: "Nouvelle", PROCESSING: "En préparation", SHIPPED: "Expédiée",
      DELIVERED: "Livrée", CANCELLED: "Annulée"
    };
    const client = order.clientId ? Store.getClientById(order.clientId) : null;
    const formattedDate = new Date(order.date || Date.now()).toLocaleDateString("fr-FR", {
      day: "2-digit", month: "long", year: "numeric"
    });
    const rowsHTML = (order.items || []).map((item, idx) => `
          <tr class="border-b border-slate-200">
            <td class="py-3 px-4 text-center font-semibold text-slate-500">${idx + 1}</td>
            <td class="py-3 px-4 text-slate-800"><span class="font-bold">${Store.escapeHtml(item.name)}</span></td>
            <td class="py-3 px-4 text-center text-slate-700">${item.quantity}</td>
            <td class="py-3 px-4 text-right text-slate-700 font-mono">${Store.formatFCFA(item.price)}</td>
            <td class="py-3 px-4 text-right text-slate-900 font-mono font-bold">${Store.formatFCFA(item.price * item.quantity)}</td>
          </tr>`).join("");
    const totalInWords = ProformaGenerator.numberToWordsFCFA(order.total);
    const paymentLabel = PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod;

    return `
      <div id="printable-invoice" class="bg-white p-6 sm:p-10 max-w-4xl mx-auto border border-slate-300 rounded-lg shadow-sm text-slate-800 print:border-none print:shadow-none print:p-0">
        <div class="flex flex-col sm:flex-row justify-between items-start border-b-2 border-primary-600 pb-6 gap-4">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <img src="icons/logo-mark.svg" alt="MN SERVICE TECH" class="w-12 h-12 flex-shrink-0">
              <h1 class="text-2xl font-black text-slate-900 tracking-tight">MN SERVICE TECH</h1>
            </div>
            <p class="text-xs text-blue-700 font-semibold uppercase tracking-wider">Solutions Informatiques & Maintenance B2B/B2C</p>
            <div class="mt-3 text-xs text-slate-600 space-y-1">
              <p>📍 Yamoussoukro & Abidjan, Côte d'Ivoire</p>
              <p>📞 Téléphone / WhatsApp : <strong>${Store.escapeHtml(COMPANY_INFO.phone)}</strong></p>
              <p>✉️ Email : <strong>${Store.escapeHtml(COMPANY_INFO.email)}</strong></p>
              <p class="text-slate-400">RCCM / NCC : ${Store.escapeHtml(COMPANY_INFO.ncc)}</p>
            </div>
          </div>
          <div class="sm:text-right bg-slate-50 p-4 rounded-lg border border-slate-200 min-w-[240px]">
            <span class="inline-block bg-blue-100 text-blue-800 font-bold px-3 py-1 rounded text-xs uppercase tracking-wide mb-2">FACTURE</span>
            <p class="text-lg font-black text-slate-900 font-mono">FAC-${Store.escapeHtml(order.id)}</p>
            <p class="text-xs text-slate-600 mt-1">Date : <span class="font-semibold text-slate-800">${formattedDate}</span></p>
            <p class="text-xs text-slate-600">Statut : <span class="font-semibold text-slate-800">${Store.escapeHtml(STATUS_LABELS[order.orderStatus] || order.orderStatus)}</span></p>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 my-6 p-4 rounded-lg bg-slate-50 border border-slate-200">
          <div>
            <span class="text-xs font-bold uppercase text-slate-400 tracking-wider">Émetteur :</span>
            <p class="font-bold text-slate-900 text-sm mt-1">MN SERVICE TECH — Direction Commerciale</p>
            <p class="text-xs text-slate-600">Vente de matériel informatique & interventions techniques</p>
            <p class="text-xs text-slate-600">Yamoussoukro / Abidjan, Côte d'Ivoire</p>
          </div>
          <div>
            <span class="text-xs font-bold uppercase text-blue-600 tracking-wider">Facturé à (Client) :</span>
            <p class="font-bold text-slate-900 text-base mt-1">${Store.escapeHtml(order.customer?.fullName || "")}</p>
            <p class="text-xs text-slate-600">📞 Tél : ${Store.escapeHtml(order.customer?.phone || "")}</p>
            ${client?.email ? `<p class="text-xs text-slate-600">✉️ Email : ${Store.escapeHtml(client.email)}</p>` : ""}
            <p class="text-xs text-slate-600">📍 ${Store.escapeHtml(order.customer?.city || (client ? client.city : ""))}${order.customer?.address ? " — " + Store.escapeHtml(order.customer.address) : ""}</p>
            ${order.notes ? `<p class="text-xs text-slate-500 italic">Note de livraison : ${Store.escapeHtml(order.notes)}</p>` : ""}
          </div>
        </div>

        <div class="overflow-x-auto mb-6">
          <table class="w-full min-w-[600px] text-left text-sm border-collapse">
            <thead>
              <tr class="bg-slate-800 text-white uppercase text-xs tracking-wider">
                <th class="py-3 px-4 text-center w-12">N°</th>
                <th class="py-3 px-4">Désignation</th>
                <th class="py-3 px-4 text-center w-20">Qté</th>
                <th class="py-3 px-4 text-right w-36">Prix Unitaire</th>
                <th class="py-3 px-4 text-right w-36">Montant Total</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHTML}
            </tbody>
          </table>
        </div>

        <div class="flex flex-col sm:flex-row justify-between items-start gap-6 border-t-2 border-slate-200 pt-4">
          <div class="text-xs text-slate-600 max-w-sm space-y-2">
            <p class="italic text-slate-700 bg-amber-50 p-2 rounded border border-amber-200">
              <strong>Arrêtée la présente facture à la somme de :</strong><br>
              <span class="font-semibold text-slate-900 text-sm">${totalInWords}</span>
            </p>
            <div>
              <p class="font-bold text-slate-800 mb-1">Modalités :</p>
              <ul class="list-disc list-inside space-y-0.5 text-slate-600">
                <li>Paiement par ${Store.escapeHtml(paymentLabel)} — statut : ${order.paymentStatus === "PAID" ? "Payée" : "En attente de paiement"}.</li>
                <li>Matériel garanti conformément aux fiches constructeurs.</li>
                <li>Facture générée depuis votre espace client MN SERVICE TECH.</li>
              </ul>
            </div>
          </div>

          <div class="w-full sm:w-72 bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm space-y-2">
            <div class="flex justify-between text-slate-600">
              <span>Sous-total articles :</span>
              <span class="font-mono font-semibold">${Store.formatFCFA(order.subtotal)}</span>
            </div>
            <div class="flex justify-between text-slate-600">
              <span>Frais de livraison :</span>
              <span class="font-mono font-semibold">${Store.formatFCFA(order.shippingFee)}</span>
            </div>
            <div class="flex justify-between text-base font-black text-blue-900 border-t border-slate-300 pt-2">
              <span>NET À PAYER :</span>
              <span class="font-mono">${Store.formatFCFA(order.total)}</span>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-8 mt-12 pt-6 border-t border-slate-200 text-xs">
          <div class="text-center">
            <p class="font-bold text-slate-700">Pour le Client</p>
            <p class="text-slate-400 mt-1">${Store.escapeHtml(order.customer?.fullName || "")}</p>
            <div class="h-20 border-b border-dashed border-slate-300 mt-4"></div>
          </div>
          <div class="text-center">
            <p class="font-bold text-slate-700">Pour MN SERVICE TECH</p>
            <p class="text-blue-700 font-semibold mt-1">La Direction Commerciale</p>
            <div class="h-20 flex flex-col items-center justify-center mt-4">
              <span class="inline-block border-2 border-blue-700 text-blue-700 px-4 py-1 rounded font-black tracking-widest uppercase rotate-[-6deg] opacity-80">
                MN SERVICE TECH
              </span>
            </div>
          </div>
        </div>

        <div class="mt-8 pt-4 border-t border-slate-200 flex flex-wrap justify-end gap-3 print:hidden">
          <button onclick="App.downloadInvoicePDF('${order.id}')" class="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-bold text-sm shadow flex items-center gap-2 transition">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4h10z"></path></svg>
            Imprimer / Télécharger en PDF
          </button>
        </div>
      </div>`;
  },

  // === ESPACE ADMINISTRATEUR (BACK-OFFICE) ===
  setupAdmin() {
    const loginForm = document.getElementById("admin-login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const pwd = document.getElementById("admin-password")?.value;
        if (Store.adminLogin(pwd)) {
          this.showToast("Authentification réussie !");
          this.refreshAdminDashboard();
        } else {
          this.showToast("Mot de passe incorrect (Indice: admin123)", "warning");
        }
      });
    }
  },

  adminLogout() {
    Store.adminLogout();
    this.refreshAdminDashboard();
    this.showToast("Déconnexion effectuée.");
  },

  refreshAdminDashboard() {
    const authBox = document.getElementById("admin-auth-box");
    const dashboardBox = document.getElementById("admin-dashboard-box");

    if (!authBox || !dashboardBox) return;

    if (Store.isAdminAuthenticated()) {
      authBox.classList.add("hidden");
      dashboardBox.classList.remove("hidden");

      // Calcul des indicateurs clés (KPIs)
      const products = Store.getProducts();
      const orders = Store.getOrders();
      const tickets = Store.getTickets();
      const quotes = Store.getQuotes();

      const totalRevenue = orders
        .filter(o => o.orderStatus !== "CANCELLED")
        .reduce((sum, o) => sum + o.total, 0);

      document.getElementById("kpi-revenue").textContent = Store.formatFCFA(totalRevenue);
      document.getElementById("kpi-orders-count").textContent = orders.length;
      document.getElementById("kpi-tickets-count").textContent = tickets.filter(t => t.status !== "COMPLETED").length;
      document.getElementById("kpi-products-count").textContent = products.length;

      this.renderAdminProducts();
      this.renderAdminOrders();
      this.renderAdminTickets();
      this.renderAdminQuotes();
      this.renderAdminComplaints();
      this.renderAdminOverview();
    } else {
      authBox.classList.remove("hidden");
      dashboardBox.classList.add("hidden");
    }
  },

  setAdminTab(tabName) {
    const tabs = ["products", "orders", "tickets", "quotes", "complaints", "settings"];
    tabs.forEach(t => {
      const el = document.getElementById(`admin-tab-${t}`);
      const btn = document.getElementById(`btn-admin-tab-${t}`);
      if (el) {
        if (t === tabName) {
          el.classList.remove("hidden");
          btn?.classList.add("bg-blue-700", "text-white");
          btn?.classList.remove("bg-white", "text-slate-700");
        } else {
          el.classList.add("hidden");
          btn?.classList.remove("bg-blue-700", "text-white");
          btn?.classList.add("bg-white", "text-slate-700");
        }
      }
    });
  },

  // Admin: Produits
  renderAdminProducts() {
    const tbody = document.getElementById("admin-products-table-body");
    if (!tbody) return;

    const products = Store.getProducts();

    tbody.innerHTML = products.map(p => `
      <tr class="border-b border-slate-100 text-xs hover:bg-slate-50">
        <td class="p-3">
          <div class="flex items-center gap-3">
            <img src="${Store.escapeHtml(p.image)}" alt="" class="w-10 h-10 object-cover rounded bg-white border">
            <div>
              <p class="font-bold text-slate-900">${Store.escapeHtml(p.name)}</p>
              <span class="text-[10px] text-blue-700">${Store.escapeHtml(this.getCategoryName(p.category))}</span>
            </div>
          </div>
        </td>
        <td class="p-3 font-mono font-bold text-slate-800">${Store.formatFCFA(p.price)}</td>
        <td class="p-3">
          <span class="px-2 py-0.5 rounded-full font-bold ${p.stock > 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}">
            ${p.stock} unités
          </span>
        </td>
        <td class="p-3 text-slate-500">${Store.escapeHtml(p.condition || "-")}</td>
        <td class="p-3 text-right">
          <div class="flex items-center justify-end gap-2">
            <button onclick="App.adjustAdminStock('${p.id}', -1)" class="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 font-bold text-slate-700" aria-label="Diminuer le stock">−</button>
            <button onclick="App.adjustAdminStock('${p.id}', 1)" class="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 font-bold text-slate-700" aria-label="Augmenter le stock">+</button>
            <button onclick="App.openAddProductModal('${p.id}')" class="text-blue-700 hover:underline font-bold">Modifier</button>
            <button onclick="App.deleteAdminProduct('${p.id}')" class="text-rose-600 hover:underline font-bold">Supprimer</button>
          </div>
        </td>
      </tr>
    `).join("");
  },

  openAddProductModal(productId) {
    this.editingProductId = productId || null;

    const title = document.getElementById("admin-product-modal-title");
    if (title) title.textContent = productId ? "Modifier le produit" : "Ajouter un produit au catalogue";

    if (productId) {
      const p = Store.getProductById(productId);
      if (p) {
        const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ""; };
        setVal("admin-p-name", p.name);
        setVal("admin-p-category", p.category);
        setVal("admin-p-condition", p.condition);
        setVal("admin-p-price", p.price);
        setVal("admin-p-oldprice", p.oldPrice || "");
        setVal("admin-p-stock", p.stock);
        setVal("admin-p-image", p.image);
        setVal("admin-p-desc", p.description);
      }
    }

    const modal = document.getElementById("admin-add-product-modal");
    if (modal) modal.classList.remove("hidden");
    this.updateScrollLock();
  },

  closeAddProductModal() {
    this.editingProductId = null;
    const modal = document.getElementById("admin-add-product-modal");
    if (modal) modal.classList.add("hidden");
    this.updateScrollLock();
  },

  handleAdminAddProductSubmit(e) {
    e.preventDefault();
    const name = document.getElementById("admin-p-name")?.value.trim();
    const category = document.getElementById("admin-p-category")?.value;
    const condition = document.getElementById("admin-p-condition")?.value;
    const price = Number(document.getElementById("admin-p-price")?.value);
    const oldPrice = Number(document.getElementById("admin-p-oldprice")?.value || 0);
    const stock = Number(document.getElementById("admin-p-stock")?.value);
    const image = document.getElementById("admin-p-image")?.value.trim() || "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80";
    const desc = document.getElementById("admin-p-desc")?.value.trim();

    if (!name || !price) {
      this.showToast("Veuillez renseigner le nom et le prix en FCFA", "warning");
      return;
    }

    const promoPrice = oldPrice > price ? oldPrice : 0;

    if (this.editingProductId) {
      Store.updateProduct(this.editingProductId, {
        name, category, condition, price,
        oldPrice: promoPrice,
        stock, image, description: desc
      });
      this.showToast("Produit mis à jour avec succès !");
    } else {
      Store.addProduct({
        name, category, condition, price,
        oldPrice: promoPrice,
        stock, image,
        description: desc,
        warranty: "Garantie MN SERVICE TECH",
        specs: { info: desc }
      });
      this.showToast("Produit ajouté avec succès au catalogue !");
    }

    this.editingProductId = null;
    e.target.reset();
    this.closeAddProductModal();
  },

  adjustAdminStock(id, delta) {
    const product = Store.getProductById(id);
    if (!product) return;
    Store.updateProduct(id, { stock: Math.max(0, (product.stock || 0) + delta) });
  },

  deleteAdminProduct(id) {
    if (confirm("Êtes-vous sûr de vouloir supprimer cet article du catalogue ?")) {
      Store.deleteProduct(id);
      this.showToast("Produit retiré du catalogue.");
    }
  },

  // Admin: Commandes
  renderAdminOrders() {
    const tbody = document.getElementById("admin-orders-table-body");
    if (!tbody) return;

    const orders = Store.getOrders();

    tbody.innerHTML = orders.map(o => `
      <tr class="border-b border-slate-100 text-xs hover:bg-slate-50">
        <td class="p-3 font-mono font-bold text-blue-700">${o.id}</td>
        <td class="p-3">
          <p class="font-bold text-slate-800">${Store.escapeHtml(o.customer.fullName)}</p>
          <p class="text-slate-500">${Store.escapeHtml(o.customer.phone)}</p>
          <p class="text-[11px] text-slate-400">${Store.escapeHtml(o.customer.city)}</p>
        </td>
        <td class="p-3">
          <p class="font-mono font-bold text-slate-900">${Store.formatFCFA(o.total)}</p>
          <span class="text-[10px] text-slate-500">${Store.escapeHtml(o.paymentMethod)} (${Store.escapeHtml(o.paymentStatus)})</span>
        </td>
        <td class="p-3">
          <select 
            onchange="Store.updateOrderStatus('${o.id}', this.value)"
            class="text-xs rounded-lg border-slate-300 py-1 font-semibold"
          >
            <option value="NEW" ${o.orderStatus === "NEW" ? "selected" : ""}>Nouveau</option>
            <option value="PROCESSING" ${o.orderStatus === "PROCESSING" ? "selected" : ""}>En préparation</option>
            <option value="SHIPPED" ${o.orderStatus === "SHIPPED" ? "selected" : ""}>En livraison</option>
            <option value="DELIVERED" ${o.orderStatus === "DELIVERED" ? "selected" : ""}>Livré</option>
            <option value="CANCELLED" ${o.orderStatus === "CANCELLED" ? "selected" : ""}>Annulé</option>
          </select>
        </td>
        <td class="p-3 text-slate-400 font-mono text-[11px]">
          ${Store.formatDate(o.date)}
        </td>
      </tr>
    `).join("");
  },

  // Admin: Tickets
  renderAdminTickets() {
    const tbody = document.getElementById("admin-tickets-table-body");
    if (!tbody) return;

    const tickets = Store.getTickets();

    tbody.innerHTML = tickets.map(t => `
      <tr class="border-b border-slate-100 text-xs hover:bg-slate-50">
        <td class="p-3 font-mono font-bold text-amber-700">${t.id}</td>
        <td class="p-3">
          <p class="font-bold text-slate-800">${Store.escapeHtml(t.clientName)}</p>
          <p class="text-slate-500">${Store.escapeHtml(t.phone)}</p>
          <p class="text-[10px] text-slate-400">${Store.escapeHtml(t.location)}</p>
        </td>
        <td class="p-3">
          <p class="font-semibold text-slate-900">${Store.escapeHtml(t.device)}</p>
          <p class="text-[11px] text-slate-500 italic truncate max-w-xs">${Store.escapeHtml(t.issue)}</p>
        </td>
        <td class="p-3">
          <select 
            onchange="Store.updateTicketStatus('${t.id}', this.value)"
            class="text-xs rounded-lg border-slate-300 py-1 font-semibold"
          >
            <option value="NEW" ${t.status === "NEW" ? "selected" : ""}>Nouveau</option>
            <option value="CONTACTED" ${t.status === "CONTACTED" ? "selected" : ""}>Contacté</option>
            <option value="IN_PROGRESS" ${t.status === "IN_PROGRESS" ? "selected" : ""}>En réparation</option>
            <option value="COMPLETED" ${t.status === "COMPLETED" ? "selected" : ""}>Terminé / Clôturé</option>
            <option value="CANCELLED" ${t.status === "CANCELLED" ? "selected" : ""}>Annulé</option>
          </select>
        </td>
        <td class="p-3 text-right">
          <a href="https://wa.me/${t.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Bonjour ${t.clientName}, c'est MN SERVICE TECH concernant votre ticket ${t.id} (${t.device}).`)}" target="_blank" class="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded font-bold text-[11px] hover:bg-emerald-200">
            WhatsApp
          </a>
        </td>
      </tr>
    `).join("");
  },

  // Admin: Devis
  renderAdminQuotes() {
    const tbody = document.getElementById("admin-quotes-table-body");
    if (!tbody) return;

    const quotes = Store.getQuotes();

    tbody.innerHTML = quotes.map(q => `
      <tr class="border-b border-slate-100 text-xs hover:bg-slate-50">
        <td class="p-3 font-mono font-bold text-blue-700">${q.id}</td>
        <td class="p-3">
          <p class="font-bold text-slate-800">${Store.escapeHtml(q.companyName)}</p>
          <p class="text-slate-500">${Store.escapeHtml(q.contactPerson)} (${Store.escapeHtml(q.phone)})</p>
        </td>
        <td class="p-3 font-semibold text-slate-700">${Store.escapeHtml(q.serviceType)}</td>
        <td class="p-3 font-mono font-bold text-slate-900">${Store.formatFCFA(q.estimatedTotal)}</td>
        <td class="p-3 text-right">
          <button onclick="App.openProformaModal(Store.getQuotes().find(x => x.id === '${q.id}'))" class="px-3 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded font-bold text-xs">
            Afficher Proforma
          </button>
        </td>
      </tr>
    `).join("");
  },

  // === TABLEAU DE BORD PROFESSIONNEL (vue d'ensemble) ===
  renderAdminOverview() {
    const products = Store.getProducts();
    const el = (id) => document.getElementById(id);

    if (el("kpi-quotes-count")) el("kpi-quotes-count").textContent = Store.getQuotes().length;

    const lowCount = products.filter(p => (p.stock || 0) <= 3).length;
    const lowEl = el("kpi-low-stock-count");
    if (lowEl) {
      lowEl.textContent = lowCount;
      lowEl.className = `text-xl sm:text-2xl font-black font-mono mt-1 ${lowCount > 0 ? "text-rose-600" : "text-emerald-600"}`;
    }

    this.renderRevenueChart(this.overviewDays || 14);
    this.renderOrdersDonut();
    this.renderTopProducts();
    this.renderTicketsStats();
    this.renderLowStock();
    this.renderRecentActivity();

    [7, 14, 30].forEach(days => {
      const btn = el(`ov-period-${days}`);
      if (!btn) return;
      const active = days === (this.overviewDays || 14);
      btn.classList.toggle("bg-blue-700", active);
      btn.classList.toggle("text-white", active);
      btn.classList.toggle("bg-slate-100", !active);
      btn.classList.toggle("text-slate-600", !active);
    });
  },

  setOverviewPeriod(days) {
    this.overviewDays = days;
    this.renderAdminOverview();
  },

  renderRevenueChart(days) {
    const container = document.getElementById("ov-revenue-chart");
    const totalEl = document.getElementById("ov-revenue-total");
    if (!container) return;

    const dayMs = 86400000;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

    const buckets = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today.getTime() - i * dayMs);
      buckets.push({ date: d, key: keyOf(d), total: 0 });
    }
    const byKey = new Map(buckets.map(b => [b.key, b]));
    Store.getOrders()
      .filter(o => o.orderStatus !== "CANCELLED")
      .forEach(o => {
        const b = byKey.get(keyOf(new Date(o.date)));
        if (b) b.total += Number(o.total) || 0;
      });

    const periodTotal = buckets.reduce((sum, b) => sum + b.total, 0);
    if (totalEl) totalEl.textContent = `${Store.formatFCFA(periodTotal)} · ${days} jours`;

    const max = Math.max(...buckets.map(b => b.total), 0);
    if (max === 0) {
      container.innerHTML = `<div class="py-14 text-center text-sm text-slate-400"><i class="bi bi-graph-down text-3xl block mb-2 text-slate-300"></i>Aucune vente sur les ${days} derniers jours.</div>`;
      return;
    }

    const W = 680, H = 250, padT = 28, padB = 30, padX = 10;
    const chartH = H - padT - padB;
    const slot = (W - padX * 2) / buckets.length;
    const barW = Math.max(5, Math.min(42, slot * 0.62));
    const fmtDay = (d) => d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }).replace(".", "");
    const labelEvery = Math.max(1, Math.ceil(buckets.length / 8));

    let bars = "";
    buckets.forEach((b, i) => {
      const h = Math.max(3, (b.total / max) * chartH);
      const x = padX + slot * i + (slot - barW) / 2;
      const y = padT + chartH - h;
      const isToday = i === buckets.length - 1;
      bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${isToday ? "#f59e0b" : "#2563eb"}" opacity="${isToday ? 1 : 0.82}"><title>${fmtDay(b.date)} — ${Store.formatFCFA(b.total)}</title></rect>`;
      if (b.total > 0) bars += `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">${b.total >= 1000 ? Math.round(b.total / 1000) + "k" : b.total}</text>`;
      if (i % labelEvery === 0 || isToday) bars += `<text x="${(x + barW / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#94a3b8">${fmtDay(b.date)}</text>`;
    });

    const gridLines = [0, 0.25, 0.5, 0.75, 1].map(f => {
      const y = padT + chartH - f * chartH;
      return `<line x1="${padX}" y1="${y.toFixed(1)}" x2="${W - padX}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"${f === 0 ? "" : ' stroke-dasharray="3 4"'}/>`;
    }).join("");

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" class="w-full h-auto" role="img" aria-label="Chiffre d'affaires sur ${days} jours">
        ${gridLines}
        <text x="${padX}" y="14" font-size="11" font-weight="700" fill="#64748b">Max : ${Store.formatFCFA(max)} / jour</text>
        ${bars}
      </svg>
      <p class="text-[11px] text-slate-400 mt-1 flex items-center gap-3">
        <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-blue-700 inline-block"></span>CA du jour</span>
        <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block"></span>Aujourd'hui</span>
      </p>`;
  },

  renderOrdersDonut() {
    const container = document.getElementById("ov-orders-donut");
    if (!container) return;

    const defs = [
      { key: "NEW", label: "Nouveau", color: "#3b82f6" },
      { key: "PROCESSING", label: "En préparation", color: "#f59e0b" },
      { key: "SHIPPED", label: "En livraison", color: "#8b5cf6" },
      { key: "DELIVERED", label: "Livré", color: "#10b981" },
      { key: "CANCELLED", label: "Annulé", color: "#f43f5e" }
    ];
    const orders = Store.getOrders();
    const counts = defs.map(d => ({ ...d, count: orders.filter(o => o.orderStatus === d.key).length }));
    const total = orders.length;

    if (total === 0) {
      container.innerHTML = `<div class="py-10 text-center text-sm text-slate-400">Aucune commande pour le moment.</div>`;
      return;
    }

    const r = 70, C = 2 * Math.PI * r;
    let offset = 0;
    const circles = counts.filter(c => c.count > 0).map(c => {
      const len = (c.count / total) * C;
      const seg = `<circle cx="90" cy="90" r="${r}" fill="none" stroke="${c.color}" stroke-width="26" stroke-dasharray="${len.toFixed(1)} ${(C - len).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}"><title>${c.label} : ${c.count}</title></circle>`;
      offset += len;
      return seg;
    }).join("");

    const legend = counts.map(c => `
      <li class="flex items-center gap-2 text-xs">
        <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background:${c.color}"></span>
        <span class="text-slate-600 flex-1">${c.label}</span>
        <strong class="text-slate-900 font-mono">${c.count}</strong>
        <span class="text-slate-400 font-mono w-10 text-right">${Math.round((c.count / total) * 100)}%</span>
      </li>`).join("");

    container.innerHTML = `
      <div class="flex items-center gap-4">
        <div class="relative w-36 h-36 flex-shrink-0">
          <svg viewBox="0 0 180 180" class="w-full h-full -rotate-90" role="img" aria-label="Répartition des commandes par statut">${circles}</svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span class="text-2xl font-black text-slate-900 leading-none">${total}</span>
            <span class="text-[10px] uppercase tracking-wide text-slate-400 font-bold mt-1">commandes</span>
          </div>
        </div>
        <ul class="flex-1 space-y-2 min-w-0">${legend}</ul>
      </div>`;
  },

  renderTopProducts() {
    const container = document.getElementById("ov-top-products");
    if (!container) return;

    const map = new Map();
    Store.getOrders()
      .filter(o => o.orderStatus !== "CANCELLED")
      .forEach(o => {
        (o.items || []).forEach(it => {
          const cur = map.get(it.id) || { name: it.name, qty: 0, revenue: 0 };
          cur.qty += it.quantity || 0;
          cur.revenue += (it.price || 0) * (it.quantity || 0);
          map.set(it.id, cur);
        });
      });

    const top = [...map.values()].sort((x, y) => y.qty - x.qty || y.revenue - x.revenue).slice(0, 5);
    if (!top.length) {
      container.innerHTML = `<p class="py-8 text-center text-xs text-slate-400">Aucune vente enregistrée pour le moment.</p>`;
      return;
    }

    const maxQty = Math.max(...top.map(t => t.qty), 1);
    container.innerHTML = top.map((t, i) => `
      <div>
        <div class="flex items-baseline gap-2 text-xs mb-1">
          <span class="font-black text-slate-300 w-4 flex-shrink-0">${i + 1}.</span>
          <span class="font-semibold text-slate-800 flex-1 truncate">${Store.escapeHtml(t.name)}</span>
          <span class="font-mono text-slate-500 flex-shrink-0">×${t.qty}</span>
          <strong class="font-mono text-blue-700 flex-shrink-0">${Store.formatFCFA(t.revenue)}</strong>
        </div>
        <div class="h-2 rounded-full bg-slate-100 overflow-hidden ml-6"><div class="h-full bg-blue-600 rounded-full" style="width:${Math.round((t.qty / maxQty) * 100)}%"></div></div>
      </div>`).join("");
  },

  renderTicketsStats() {
    const container = document.getElementById("ov-tickets-stats");
    if (!container) return;

    const defs = [
      { key: "NEW", label: "Nouveau", color: "#3b82f6" },
      { key: "CONTACTED", label: "Contacté", color: "#6366f1" },
      { key: "IN_PROGRESS", label: "En réparation", color: "#f59e0b" },
      { key: "COMPLETED", label: "Terminé / prêt", color: "#10b981" },
      { key: "CANCELLED", label: "Annulé", color: "#f43f5e" }
    ];
    const tickets = Store.getTickets();
    const max = Math.max(1, ...defs.map(d => tickets.filter(t => t.status === d.key).length));

    container.innerHTML = defs.map(d => {
      const n = tickets.filter(t => t.status === d.key).length;
      return `
        <div>
          <div class="flex justify-between text-xs mb-1">
            <span class="text-slate-600 font-medium">${d.label}</span>
            <strong class="text-slate-900 font-mono">${n}</strong>
          </div>
          <div class="h-2.5 rounded-full bg-slate-100 overflow-hidden"><div class="h-full rounded-full" style="width:${Math.round((n / max) * 100)}%;background:${d.color}"></div></div>
        </div>`;
    }).join("") + `<p class="text-[11px] text-slate-400 pt-1">${tickets.length} ticket(s) au total</p>`;
  },

  renderLowStock() {
    const container = document.getElementById("ov-low-stock");
    if (!container) return;

    const low = Store.getProducts().filter(p => (p.stock || 0) <= 3).sort((x, y) => x.stock - y.stock);
    if (!low.length) {
      container.innerHTML = `<div class="flex items-center gap-2 text-sm text-emerald-600 font-semibold py-3"><i class="bi bi-check-circle-fill"></i> Aucune alerte : tous les stocks dépassent 3 unités.</div>`;
      return;
    }

    container.innerHTML = low.map(p => `
      <button onclick="App.setAdminTab('products')" class="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 text-left transition">
        <img src="${Store.escapeHtml(p.image)}" alt="" class="w-10 h-10 rounded-lg object-cover border border-slate-200 bg-white flex-shrink-0">
        <span class="flex-1 min-w-0">
          <span class="block text-xs font-bold text-slate-800 truncate">${Store.escapeHtml(p.name)}</span>
          <span class="block text-[11px] text-slate-400">${Store.escapeHtml(this.getCategoryName(p.category))}</span>
        </span>
        <span class="text-[11px] font-black px-2 py-0.5 rounded-full flex-shrink-0 ${p.stock === 0 ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"}">${p.stock === 0 ? "Rupture" : `Stock : ${p.stock}`}</span>
      </button>`).join("");
  },

  renderRecentActivity() {
    const ordersEl = document.getElementById("ov-recent-orders");
    const ticketsEl = document.getElementById("ov-recent-tickets");

    const orderPill = { NEW: "bg-blue-50 text-blue-700", PROCESSING: "bg-amber-50 text-amber-700", SHIPPED: "bg-purple-50 text-purple-700", DELIVERED: "bg-emerald-50 text-emerald-700", CANCELLED: "bg-rose-50 text-rose-700" };
    const orderLabel = { NEW: "Nouveau", PROCESSING: "En préparation", SHIPPED: "En livraison", DELIVERED: "Livré", CANCELLED: "Annulé" };
    const ticketPill = { NEW: "bg-blue-50 text-blue-700", CONTACTED: "bg-indigo-50 text-indigo-700", IN_PROGRESS: "bg-amber-50 text-amber-700", COMPLETED: "bg-emerald-50 text-emerald-700", CANCELLED: "bg-rose-50 text-rose-700" };
    const ticketLabel = { NEW: "Nouveau", CONTACTED: "Contacté", IN_PROGRESS: "En réparation", COMPLETED: "Terminé / prêt", CANCELLED: "Annulé" };

    if (ordersEl) {
      const recent = [...Store.getOrders()].sort((x, y) => new Date(y.date) - new Date(x.date)).slice(0, 5);
      ordersEl.innerHTML = recent.length ? recent.map(o => `
        <button onclick="App.setAdminTab('orders')" class="w-full flex items-center gap-3 py-2.5 px-1 rounded-lg text-left hover:bg-slate-50 transition">
          <span class="flex-1 min-w-0">
            <span class="block font-mono font-bold text-xs text-blue-700">${Store.escapeHtml(o.id)}</span>
            <span class="block text-xs text-slate-600 truncate">${Store.escapeHtml(o.customer?.fullName || "-")} · ${Store.formatDate(o.date)}</span>
          </span>
          <span class="text-xs font-mono font-bold text-slate-900 flex-shrink-0">${Store.formatFCFA(o.total)}</span>
          <span class="text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${orderPill[o.orderStatus] || ""}">${orderLabel[o.orderStatus] || Store.escapeHtml(o.orderStatus)}</span>
        </button>`).join("")
        : `<p class="py-6 text-center text-xs text-slate-400">Aucune commande pour le moment.</p>`;
    }

    if (ticketsEl) {
      const recent = [...Store.getTickets()].sort((x, y) => new Date(y.date) - new Date(x.date)).slice(0, 5);
      ticketsEl.innerHTML = recent.length ? recent.map(t => `
        <button onclick="App.setAdminTab('tickets')" class="w-full flex items-center gap-3 py-2.5 px-1 rounded-lg text-left hover:bg-slate-50 transition">
          <span class="flex-1 min-w-0">
            <span class="block font-mono font-bold text-xs text-amber-700">${Store.escapeHtml(t.id)}</span>
            <span class="block text-xs text-slate-600 truncate">${Store.escapeHtml(t.device)} · ${Store.escapeHtml(t.clientName)}</span>
          </span>
          <span class="text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${ticketPill[t.status] || ""}">${ticketLabel[t.status] || Store.escapeHtml(t.status)}</span>
        </button>`).join("")
        : `<p class="py-6 text-center text-xs text-slate-400">Aucun ticket pour le moment.</p>`;
    }
  },

  exportAdminData() {
    const data = {
      exportedAt: new Date().toISOString(),
      company: "MN SERVICE TECH",
      whatsapp: COMPANY_INFO.whatsapp,
      products: Store.getProducts(),
      orders: Store.getOrders(),
      tickets: Store.getTickets(),
      quotes: Store.getQuotes(),
      complaints: Store.getComplaints()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mn-service-tech-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    this.showToast("Données exportées (JSON)");
  },

  resetDemoData() {
    if (confirm("Réinitialiser le catalogue et les données d'exemple de MN SERVICE TECH ?")) {
      Store.resetProductsToDefault();
      this.refreshAdminDashboard();
      this.showToast("Données réinitialisées avec succès.");
    }
  }
};

// Démarrage dès chargement du DOM
document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
