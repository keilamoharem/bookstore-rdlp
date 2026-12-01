/**
 * ============================================================================
 * El Rincón de las Palabras - Sistema Interactivo Frontend (Vanilla JS)
 * Temática: Librería Cozy & Indie - True Crime / Misterio
 * 
 * Requisitos del proyecto:
 * 1. Renderizado de tarjetas de producto desde el código de JavaScript.
 * 2. Consulta de información de productos vía HTTP usando fetch (JSON local).
 * 3. Funcionalidad completa del carrito con persistencia en localStorage.
 * ============================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  /* ==========================================================================
     1. Constantes, Claves de Almacenamiento y Catálogo de Respaldo
     ========================================================================== */
  const STORAGE_KEYS = {
    CART: "rincon_libros_cart",
    THEME: "rincon_detective_mode",
  };

  const currencyFormatter = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });

  // Catálogo de respaldo idéntico a data/books.json por si el navegador
  // bloquea fetch por política CORS al abrirse localmente como file:/// sin servidor HTTP.
  const FALLBACK_BOOKS = [
    {
      id: "blackwood",
      category: "misterios-clasicos",
      title: "El enigma de Mansión Blackwood",
      author: "Lady Beatrice Sterling",
      price: 24500,
      rating: 5.0,
      reviews: 48,
      format: "Tapa dura",
      genre: "Misterio",
      cover: "img/libro-mansion-blackwood.svg",
      altText: "Portada del libro El Enigma de Mansión Blackwood con mansión victoriana bajo tormenta",
      badge: "Caso del mes",
      badgeClass: "badge-featured",
      pages: "384 páginas",
      publisher: "Blackwood House (1924 / Ed. Especial)",
      synopsis: "Siete invitados cenan bajo el fulgor de los candelabros mientras una tormenta aísla la colina de Devonshire. A medianoche, Lord Blackwood yace sin vida en una biblioteca cerrada con doble cerrojo interior."
    },
    {
      id: "cuervo",
      category: "misterios-goticos terror-psicologico",
      title: "El cuervo y las sombras",
      author: "Edgar A. Ravenswood",
      price: 22800,
      rating: 5.0,
      reviews: 56,
      format: "Encuadernación en tela",
      genre: "Misterio y terror psicológico",
      cover: "img/libro-cuervo-sombras.svg",
      altText: "Portada del libro El Cuervo y las Sombras con cuervo y ventana de noche",
      badge: "Clásico gótico",
      badgeClass: "badge-classic",
      pages: "296 páginas",
      publisher: "Ravenswood Press (1845 / Ed. Restaurada)",
      synopsis: "Un descenso a las profundidades de la paranoia y la culpa moral. Relatos de campanas a medianoche, aposentos en penumbra y el aleteo incesante de un ave negra que anuncia la caída de la cordura humana."
    },
    {
      id: "cianuro",
      category: "misterios-clasicos",
      title: "Cianuro a las cinco",
      author: "M. C. Hastings",
      price: 21900,
      rating: 5.0,
      reviews: 63,
      format: "Tapa blanda con solapas",
      genre: "Misterios clásicos",
      cover: "img/libro-cianuro-cinco.svg",
      altText: "Portada del libro Cianuro a las Cinco con taza de té de porcelana y veneno",
      badge: "Alta sociedad",
      badgeClass: "badge-award",
      pages: "320 páginas",
      publisher: "Mayfair Crime Library",
      synopsis: "Durante la distinguida hora del té en una residencia de Mayfair, el magnate de los ferrocarriles colapsa ante doce comensales. Una cucharilla de plata, un sutil olor a almendras amargas y ningún inocente creíble."
    },
    {
      id: "niebla",
      category: "true-crime",
      title: "El asesino de la niebla",
      author: "Inspector Arthur Finch",
      price: 26400,
      rating: 5.0,
      reviews: 71,
      format: "Archivo de investigación",
      genre: "Archivo policial y forense",
      cover: "img/libro-asesino-niebla.svg",
      altText: "Portada de El Asesino de la Niebla con farol de gas y adoquines victorianos",
      badge: "True crime",
      badgeClass: "badge-indie",
      pages: "448 páginas",
      publisher: "Scotland Yard Historical Guild",
      synopsis: "La recopilación definitiva de diarios y notas de campo de Scotland Yard. Una investigación forense meticulosa sobre los crímenes seriales que sembraron el pánico en los adoquines londinenses durante el otoño de 1888."
    },
    {
      id: "expreso",
      category: "misterios-clasicos",
      title: "La coartada del expreso de medianoche",
      author: "Juliette De la Tour",
      price: 23700,
      rating: 5.0,
      reviews: 58,
      format: "Edición de bolsillo",
      genre: "Crimen",
      cover: "img/libro-expreso-medianoche.svg",
      altText: "Portada del libro La Coartada del Expreso de Medianoche con locomotora a vapor y nieve",
      badge: "Misterio",
      badgeClass: "badge-featured",
      pages: "312 páginas",
      publisher: "Éditions du Suspense (París)",
      synopsis: "El tren nocturno queda inmovilizado en un desfiladero alpino por una avalancha. Al amanecer, un acaudalado diplomático es encontrado muerto en su camarote cerrado con cerrojo. Doce viajeros, doce coartadas blindadas."
    },
    {
      id: "corazon",
      category: "misterios-goticos terror-psicologico",
      title: "El corazón delator y otros crímenes",
      author: "Edgar Allan Poe",
      price: 19900,
      rating: 5.0,
      reviews: 84,
      format: "Papel ahuesado",
      genre: "Suspenso",
      cover: "img/libro-corazon-delator.svg",
      altText: "Portada del libro El Corazón Delator con farol victoriano y piso de madera",
      badge: "Obra maestra",
      badgeClass: "badge-classic",
      pages: "256 páginas",
      publisher: "Gothic Classic Editions",
      synopsis: "El crimen perfecto concebido con frialdad quirúrgica, destruido únicamente por los latidos ensordecedores que brotan de los maderos del suelo ante la atenta mirada de los oficiales de policía."
    }
  ];

  // Base de datos reactiva en memoria (se poblará con fetch)
  let booksDatabase = [];

  /* ==========================================================================
     2. Módulo de Notificaciones Toast ("Pistas del Detective")
     ========================================================================== */
  const toastContainer = document.getElementById("toast-container");

  function showToast(title, message, type = "case") {
    if (!toastContainer) return;

    const toast = document.createElement("div");
    toast.className = "toast-notification";
    toast.setAttribute("role", "status");

    const iconSvg =
      type === "cart"
        ? `<svg class="ui-icon toast-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M19 6h-2c0-2.76-2.24-5-5-5S7 3.24 7 6H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-7-3c1.66 0 3 1.34 3 3H9c0-1.66 1.34-3 3-3zm7 17H5V8h14v12z"/></svg>`
        : type === "theme"
          ? `<svg class="ui-icon toast-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 17.93V18a1 1 0 0 1-2 0v-.07A8 8 0 0 1 4.07 13H5a1 1 0 0 1 0-2h-.93A8 8 0 0 1 11 4.07V5a1 1 0 0 1 2 0v-.93A8 8 0 0 1 19.93 11H19a1 1 0 0 1 0 2h.93A8 8 0 0 1 13 19.93z"/></svg>`
          : `<svg class="ui-icon toast-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>`;

    toast.innerHTML = `
      ${iconSvg}
      <div class="toast-content">
        <span class="toast-title">${title}</span>
        <span class="toast-message">${message}</span>
      </div>
      <button type="button" class="toast-close" aria-label="Cerrar notificación">&times;</button>
    `;

    toastContainer.appendChild(toast);

    const closeBtn = toast.querySelector(".toast-close");
    const removeToast = () => {
      toast.classList.add("is-hiding");
      setTimeout(() => {
        if (toast.parentElement) toast.remove();
      }, 300);
    };

    closeBtn.addEventListener("click", removeToast);
    setTimeout(removeToast, 3600);
  }

  /* ==========================================================================
     3. Modo Detective (Lectura Nocturna con Lámpara Antigua)
     ========================================================================== */
  const themeToggleBtn = document.getElementById("btn-theme-toggle");

  function initTheme() {
    const isDetectiveMode = localStorage.getItem(STORAGE_KEYS.THEME) === "true";
    if (isDetectiveMode) {
      document.body.classList.add("detective-mode");
    }
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const isNowDark = document.body.classList.toggle("detective-mode");
      localStorage.setItem(STORAGE_KEYS.THEME, isNowDark ? "true" : "false");

      showToast(
        isNowDark ? "Modo detective activado" : "Modo lectura clásica",
        isNowDark
          ? "Atmósfera de lectura nocturna y archivo encendida."
          : "Iluminación cálida y pergamino restablecida.",
        "theme"
      );
    });
  }

  /* ==========================================================================
     4. Renderizado Dinámico de Tarjetas desde JavaScript
     ========================================================================== */
  const booksContainer = document.getElementById("books-container");

  // Generador de estrellas SVG para la valoración de los libros
  function renderStarIcons(rating = 5) {
    const starSvg = `
      <svg class="star-icon" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
      </svg>
    `.trim();
    const starCount = Math.min(Math.max(Math.round(rating), 1), 5);
    return starSvg.repeat(starCount);
  }

  // Creación del nodo DOM <article class="book-card"> a partir del objeto de datos
  function createBookCardElement(book, index) {
    const article = document.createElement("article");
    article.className = "book-card";
    article.id = `book-${book.id}`;

    // data-attributes semánticos para compatibilidad con accesibilidad e inspección
    article.dataset.id = book.id;
    article.dataset.category = book.category || "";
    article.dataset.title = book.title || "";
    article.dataset.author = book.author || "";
    article.dataset.price = book.price || 0;
    article.dataset.rating = book.rating || 5.0;
    article.dataset.reviews = book.reviews || "0";
    article.dataset.format = book.format || "Tapa blanda";
    article.dataset.genre = book.genre || "Misterio";
    article.dataset.cover = book.cover || "img/logo-bookstore.svg";
    article.dataset.badge = book.badge || "";
    article.dataset.pages = book.pages || "300 páginas";
    article.dataset.publisher = book.publisher || "Edición de Colección";
    article.dataset.synopsis = book.synopsis || "";

    const badgeClass = book.badgeClass || "badge-featured";
    const starsHtml = renderStarIcons(book.rating);

    article.innerHTML = `
      <div class="book-cover-wrapper">
        <button type="button" class="book-cover-trigger" data-quickview="${book.id}" aria-label="Abrir expediente de ${book.title}">
          <img src="${book.cover}"
            alt="${book.altText || ('Portada de ' + book.title)}"
            class="book-cover-img" width="400" height="600" loading="lazy" />
          <span class="book-badge ${badgeClass}">${book.badge}</span>
          <span class="cover-hover-hint">
            <svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" width="14" height="14">
              <path fill="currentColor" d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
            </svg>
            <span>Ver expediente</span>
          </span>
        </button>
      </div>
      <div class="book-card-body">
        <span class="book-genre">${book.genre}</span>
        <h3 class="book-title">
          <button type="button" class="book-title-link" data-quickview="${book.id}">${book.title}</button>
        </h3>
        <p class="book-author">Por ${book.author}</p>
        <div class="book-rating">
          <span class="stars-gold" aria-label="${book.rating} de 5 estrellas">
            ${starsHtml}
          </span>
          <span class="book-reviews">(${book.reviews} opiniones)</span>
        </div>
        <p class="book-synopsis">${book.synopsis}</p>
      </div>
      <div class="book-card-footer">
        <div class="book-price-block">
          <span class="book-price">${currencyFormatter.format(book.price)}</span>
          <span class="book-price-format">${book.format}</span>
        </div>
        <div class="book-card-actions">
          <button type="button" class="btn-secondary btn-quickview" data-quickview="${book.id}" aria-label="Ver detalles de ${book.title}">
            Expediente
          </button>
          <button type="button" class="btn-primary btn-add-cart" id="btn-add-${book.id}" data-add-cart="${book.id}">
            Añadir al carrito
          </button>
        </div>
      </div>
    `;

    return article;
  }

  /* ==========================================================================
     5. Consulta de Productos vía HTTP usando Fetch (data/books.json)
     ========================================================================== */
  function setupCatalog(booksData) {
    booksDatabase = booksData.map((book, index) => {
      const element = createBookCardElement(book, index);
      return {
        ...book,
        originalIndex: index,
        element: element,
      };
    });

    if (booksContainer) {
      booksContainer.innerHTML = "";
      booksDatabase.forEach((book) => {
        booksContainer.appendChild(book.element);
      });
    }

    // Inicializar o refrescar filtros con los libros cargados
    applyFiltersAndSort();
  }

  async function loadProducts() {
    // Si estamos en una página sin contenedor de catálogo (ej. contacto.html),
    // registramos el catálogo base en memoria para alimentar modales si fuesen requeridos.
    if (!booksContainer) {
      booksDatabase = FALLBACK_BOOKS.map((book, index) => ({
        ...book,
        originalIndex: index,
        element: null,
      }));
      return;
    }

    // Estado visual de carga inicial
    booksContainer.innerHTML = `
      <div class="catalog-loading" id="catalog-loading" style="width: 100%; text-align: center; padding: 3rem 1rem;">
        <p style="font-family: var(--font-heading); font-size: 1.35rem; color: var(--text-heading); margin-bottom: 0.5rem;">
          Consultando el archivo de expedientes...
        </p>
        <span style="font-size: 0.85rem; color: var(--text-muted); font-family: var(--font-mono);">
          Cargando catálogo vía HTTP fetch desde data/books.json...
        </span>
      </div>
    `;

    const isPagesDir =
      window.location.pathname.includes("/pages/") ||
      window.location.pathname.includes("\\pages\\");
    const jsonUrl = isPagesDir ? "../data/books.json" : "data/books.json";

    try {
      // Petición HTTP asincrónica usando la Fetch API
      const response = await fetch(jsonUrl);

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status} (${response.statusText})`);
      }

      const booksData = await response.json();
      console.info(`✓ Catálogo consultado exitosamente vía HTTP fetch desde '${jsonUrl}' (${booksData.length} obras).`);
      setupCatalog(booksData);
    } catch (error) {
      console.warn(
        "Aviso fetch: no fue posible cargar el JSON vía HTTP (frecuente al abrir directamente como archivo local file://). " +
        "Se activa el catálogo de respaldo integrado para garantizar previsualización ininterrumpida:",
        error
      );
      // Fallback seguro integrado para garantizar funcionamiento 100% autónomo
      setupCatalog(FALLBACK_BOOKS);
    }
  }

  /* ==========================================================================
     6. Módulo de Filtros, Búsqueda y Ordenamiento del Catálogo
     ========================================================================== */
  const searchInput = document.getElementById("catalog-search");
  const clearSearchBtn = document.getElementById("btn-clear-search");
  const sortSelect = document.getElementById("catalog-sort");
  const catalogStats = document.getElementById("catalog-stats");
  const emptyState = document.getElementById("catalog-empty-state");
  const resetFiltersBtn = document.getElementById("btn-reset-filters");
  const filterListItems = document.querySelectorAll("#filter-categories-list .filter-item");

  let currentCategory = "all";
  let currentSearchQuery = "";
  let currentSort = "featured";

  function applyFiltersAndSort() {
    if (!booksContainer || booksDatabase.length === 0) return;

    let visibleBooks = booksDatabase.filter((book) => {
      // 1. Filtro por categoría
      const matchesCategory =
        currentCategory === "all" ||
        (book.category && book.category.split(" ").includes(currentCategory));

      // 2. Filtro por término de búsqueda (título, autor, género o sinopsis)
      const query = currentSearchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        (book.title && book.title.toLowerCase().includes(query)) ||
        (book.author && book.author.toLowerCase().includes(query)) ||
        (book.genre && book.genre.toLowerCase().includes(query)) ||
        (book.synopsis && book.synopsis.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });

    // 3. Ordenamiento
    visibleBooks.sort((a, b) => {
      if (currentSort === "price-asc") return a.price - b.price;
      if (currentSort === "price-desc") return b.price - a.price;
      if (currentSort === "title-asc") return a.title.localeCompare(b.title);
      if (currentSort === "rating-desc") return b.rating - a.rating;
      return a.originalIndex - b.originalIndex;
    });

    // Reordenar y actualizar visibilidad en el DOM
    const visibleIds = new Set(visibleBooks.map((b) => b.id));

    booksDatabase.forEach((book) => {
      if (!book.element) return;
      if (visibleIds.has(book.id)) {
        book.element.classList.remove("is-hidden");
      } else {
        book.element.classList.add("is-hidden");
      }
    });

    // Reordenar los elementos en el contenedor según la lista ordenada
    visibleBooks.forEach((book) => {
      if (book.element) booksContainer.appendChild(book.element);
    });

    // Actualizar contador y estado vacío
    const count = visibleBooks.length;
    if (catalogStats) {
      catalogStats.textContent = `Mostrando ${count} expediente${
        count === 1 ? "" : "s"
      } literario${count === 1 ? "" : "s"}`;
    }

    if (emptyState) {
      if (count === 0) {
        emptyState.hidden = false;
        booksContainer.style.display = "none";
      } else {
        emptyState.hidden = true;
        booksContainer.style.display = "";
      }
    }

    // Visibilidad del botón de limpiar búsqueda
    if (clearSearchBtn) {
      clearSearchBtn.hidden = !currentSearchQuery;
    }
  }

  // Eventos de selección de categorías en el sidebar
  filterListItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      filterListItems.forEach((li) => li.classList.remove("active"));
      item.classList.add("active");
      currentCategory = item.dataset.category || "all";
      applyFiltersAndSort();
    });
  });

  // Evento de búsqueda en vivo con debounce leve
  let searchDebounceTimer;
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        currentSearchQuery = e.target.value;
        applyFiltersAndSort();
      }, 150);
    });
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", () => {
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      currentSearchQuery = "";
      applyFiltersAndSort();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      currentSort = e.target.value;
      applyFiltersAndSort();
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener("click", () => {
      currentCategory = "all";
      currentSearchQuery = "";
      currentSort = "featured";

      if (searchInput) searchInput.value = "";
      if (sortSelect) sortSelect.value = "featured";

      filterListItems.forEach((li) => {
        if (li.dataset.category === "all") li.classList.add("active");
        else li.classList.remove("active");
      });

      applyFiltersAndSort();
    });
  }

  /* ==========================================================================
     7. Carrito de Compras con Persistencia en localStorage
     ========================================================================== */
  const cartDrawer = document.getElementById("cart-drawer");
  const cartBackdrop = document.getElementById("ui-backdrop");
  const cartCounter = document.getElementById("cart-counter");
  const cartDrawerCount = document.getElementById("cart-drawer-count");
  const cartDrawerItems = document.getElementById("cart-drawer-items");
  const cartTotalAmount = document.getElementById("cart-total-amount");
  const cartToggleBtn = document.getElementById("btn-cart-toggle");
  const cartCloseBtn = document.getElementById("btn-close-cart");
  const clearCartBtn = document.getElementById("btn-clear-cart");
  const checkoutBtn = document.getElementById("btn-checkout");

  function getCart() {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CART);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    renderCart();
  }

  function addToCart(bookId, quantity = 1) {
    // Buscar en la base de datos de libros activa (o en el fallback)
    const book =
      booksDatabase.find((b) => b.id === bookId) ||
      FALLBACK_BOOKS.find((b) => b.id === bookId);

    if (!book) return;

    const cart = getCart();
    const existing = cart.find((item) => item.id === bookId);

    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({
        id: book.id,
        title: book.title,
        price: book.price,
        format: book.format,
        cover: book.cover,
        quantity: quantity,
      });
    }

    saveCart(cart);

    // Animación de impacto en el badge del carrito
    if (cartCounter) {
      cartCounter.classList.add("badge-bump");
      setTimeout(() => cartCounter.classList.remove("badge-bump"), 300);
    }

    showToast(
      "Expediente añadido al carrito",
      `«${book.title}» fue sumado a tu selección.`,
      "cart"
    );
  }

  function updateQuantity(bookId, delta) {
    let cart = getCart();
    const item = cart.find((i) => i.id === bookId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
      cart = cart.filter((i) => i.id !== bookId);
      showToast(
        "Expediente retirado",
        `Se eliminó «${item.title}» de tu carrito.`,
        "cart"
      );
    }

    saveCart(cart);
  }

  function removeFromCart(bookId) {
    let cart = getCart();
    const item = cart.find((i) => i.id === bookId);
    cart = cart.filter((i) => i.id !== bookId);
    saveCart(cart);

    if (item) {
      showToast(
        "Expediente retirado",
        `Se removió «${item.title}» del carrito.`,
        "cart"
      );
    }
  }

  function clearCart() {
    const cart = getCart();
    if (cart.length === 0) return;

    saveCart([]);
    showToast(
      "Carrito vaciado",
      "Todos los libros han sido archivados nuevamente.",
      "cart"
    );
  }

  function renderCart() {
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // Actualizar badges y totales
    if (cartCounter) cartCounter.textContent = totalItems;
    if (cartDrawerCount) cartDrawerCount.textContent = `(${totalItems})`;
    if (cartTotalAmount)
      cartTotalAmount.textContent = currencyFormatter.format(totalPrice);

    // Renderizar lista en el Drawer
    if (cartDrawerItems) {
      if (cart.length === 0) {
        cartDrawerItems.innerHTML = `
          <div class="cart-empty-message">
            <svg class="ui-icon" viewBox="0 0 24 24" width="48" height="48" aria-hidden="true">
              <path fill="currentColor" d="M19 6h-2c0-2.76-2.24-5-5-5S7 3.24 7 6H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-7-3c1.66 0 3 1.34 3 3H9c0-1.66 1.34-3 3-3zm7 17H5V8h14v12z"/>
            </svg>
            <h4>Tu carrito está vacío</h4>
            <p>Aún no has seleccionado ningún enigma. Explorá el catálogo de novedades y sumá tus primeros casos.</p>
          </div>
        `;
        if (checkoutBtn) checkoutBtn.disabled = true;
      } else {
        if (checkoutBtn) checkoutBtn.disabled = false;
        const isPagesDir =
          window.location.pathname.includes("/pages/") ||
          window.location.pathname.includes("\\pages\\");
        const prefix = isPagesDir ? "../" : "";

        cartDrawerItems.innerHTML = cart
          .map((item) => {
            const cleanCover = item.cover.replace(/^(\.\.\/)+/, "");
            const coverSrc = item.cover.startsWith("http")
              ? item.cover
              : `${prefix}${cleanCover}`;

            return `
            <div class="cart-item" data-id="${item.id}">
              <img src="${coverSrc}" alt="Portada de ${item.title}" class="cart-item-img" />
              <div class="cart-item-info">
                <h4 class="cart-item-title" title="${item.title}">${item.title}</h4>
                <span class="cart-item-format">${item.format}</span>
                <span class="cart-item-price">${currencyFormatter.format(item.price)}</span>
                <div class="cart-item-controls">
                  <button type="button" class="btn-qty" data-action="decrease" data-id="${item.id}" aria-label="Restar una unidad">-</button>
                  <span class="cart-item-quantity">${item.quantity}</span>
                  <button type="button" class="btn-qty" data-action="increase" data-id="${item.id}" aria-label="Sumar una unidad">+</button>
                  <button type="button" class="btn-remove-item" data-action="remove" data-id="${item.id}">Remover</button>
                </div>
              </div>
            </div>
          `;
          })
          .join("");
      }
    }
  }

  function openCartDrawer() {
    if (cartDrawer) {
      cartDrawer.classList.add("is-open");
      cartDrawer.setAttribute("aria-hidden", "false");
    }
    if (cartBackdrop) {
      cartBackdrop.classList.add("is-active");
      cartBackdrop.setAttribute("aria-hidden", "false");
    }
    if (cartToggleBtn) {
      cartToggleBtn.setAttribute("aria-expanded", "true");
    }
    document.body.style.overflow = "hidden";
  }

  function closeCartDrawer() {
    if (cartDrawer) {
      cartDrawer.classList.remove("is-open");
      cartDrawer.setAttribute("aria-hidden", "true");
    }
    if (cartBackdrop) {
      cartBackdrop.classList.remove("is-active");
      cartBackdrop.setAttribute("aria-hidden", "true");
    }
    if (cartToggleBtn) {
      cartToggleBtn.setAttribute("aria-expanded", "false");
    }
    document.body.style.overflow = "";
  }

  // Delegación de eventos para botones dentro del carrito
  if (cartDrawerItems) {
    cartDrawerItems.addEventListener("click", (e) => {
      const target = e.target.closest("button");
      if (!target) return;

      const action = target.dataset.action;
      const id = target.dataset.id;

      if (action === "increase") updateQuantity(id, 1);
      if (action === "decrease") updateQuantity(id, -1);
      if (action === "remove") removeFromCart(id);
    });
  }

  if (cartToggleBtn) cartToggleBtn.addEventListener("click", openCartDrawer);
  if (cartCloseBtn) cartCloseBtn.addEventListener("click", closeCartDrawer);
  if (clearCartBtn) clearCartBtn.addEventListener("click", clearCart);

  // Cierre de carrito al hacer clic en el backdrop
  if (cartBackdrop) {
    cartBackdrop.addEventListener("click", () => {
      closeCartDrawer();
      closeAllModals();
    });
  }

  // Añadir al carrito desde cualquier botón con data-add-cart
  document.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-add-cart]");
    if (addBtn) {
      e.preventDefault();
      const id = addBtn.dataset.addCart;
      addToCart(id, 1);
    }
  });

  /* ==========================================================================
     8. Modal de Expediente Completo (Quick View)
     ========================================================================== */
  const quickviewModal = document.getElementById("quickview-modal");
  const quickviewContent = document.getElementById("quickview-content");
  const closeQuickviewBtn = document.getElementById("btn-close-quickview");

  function openQuickview(bookId) {
    const book =
      booksDatabase.find((b) => b.id === bookId) ||
      FALLBACK_BOOKS.find((b) => b.id === bookId);

    if (!book || !quickviewModal || !quickviewContent) return;

    const ratingVal = typeof book.rating === "number" ? book.rating : 5.0;

    quickviewContent.innerHTML = `
      <div class="quickview-grid">
        <div class="quickview-cover-col">
          <img src="${book.cover}" alt="Portada de ${book.title}" class="quickview-img" />
          <span class="book-badge ${book.badgeClass || 'badge-featured'}">${book.badge || "Recomendado"}</span>
        </div>
        <div class="quickview-info-col">
          <div class="quickview-header">
            <span class="quickview-genre">${book.genre}</span>
            <h2 class="quickview-title" id="quickview-title">${book.title}</h2>
            <p class="quickview-author">${book.author}</p>
          </div>

          <div class="quickview-meta-grid">
            <div class="quickview-meta-item">
              <strong>Formato</strong>
              <span>${book.format}</span>
            </div>
            <div class="quickview-meta-item">
              <strong>Extensión</strong>
              <span>${book.pages}</span>
            </div>
            <div class="quickview-meta-item">
              <strong>Editorial</strong>
              <span>${book.publisher}</span>
            </div>
            <div class="quickview-meta-item">
              <strong>Valoración</strong>
              <span>★ ${ratingVal.toFixed(1)} (${book.reviews} opiniones)</span>
            </div>
          </div>

          <p class="quickview-synopsis">${book.synopsis}</p>

          <div class="quickview-footer">
            <span class="quickview-price-tag">${currencyFormatter.format(book.price)}</span>
            <button type="button" class="btn-primary" data-add-cart="${book.id}">
              Añadir a mis expedientes
            </button>
          </div>
        </div>
      </div>
    `;

    if (typeof quickviewModal.showModal === "function") {
      quickviewModal.showModal();
    } else {
      quickviewModal.setAttribute("open", "");
    }
    document.body.style.overflow = "hidden";
  }

  function closeQuickview() {
    if (!quickviewModal) return;
    if (typeof quickviewModal.close === "function") {
      quickviewModal.close();
    } else {
      quickviewModal.removeAttribute("open");
    }
    document.body.style.overflow = "";
  }

  if (closeQuickviewBtn) {
    closeQuickviewBtn.addEventListener("click", closeQuickview);
  }

  // Delegación de clics para abrir Quick View
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-quickview]");
    if (trigger) {
      e.preventDefault();
      const id = trigger.dataset.quickview;
      openQuickview(id);
    }
  });

  /* ==========================================================================
     9. Modal de Checkout / Despacho
     ========================================================================== */
  const checkoutModal = document.getElementById("checkout-modal");
  const checkoutSummaryBox = document.getElementById("checkout-summary-box");
  const closeCheckoutBtn = document.getElementById("btn-close-checkout");
  const dismissCheckoutBtn = document.getElementById("btn-dismiss-checkout");

  function openCheckoutModal() {
    const cart = getCart();
    if (cart.length === 0) return;

    closeCartDrawer();

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    if (checkoutSummaryBox) {
      checkoutSummaryBox.innerHTML = `
        <div style="display:flex; justify-content:space-between; margin-bottom: 0.5rem; font-weight:600;">
          <span>Casos seleccionados (${totalItems}):</span>
          <span style="font-family: var(--font-mono); color: var(--accent-terracotta);">${currencyFormatter.format(total)}</span>
        </div>
        <ul style="list-style:none; padding:0; margin:0 0 0.75rem 0; font-size:0.8rem; color:var(--text-muted);">
          ${cart.map((i) => `<li>• ${i.title} (${i.quantity} un.)</li>`).join("")}
        </ul>
        <div style="font-size:0.75rem; color:var(--accent-amber); border-top:1px dashed var(--border-warm); padding-top:0.4rem;">
          ✓ Marcapáginas con clave secreta incluido sin costo adicional.
        </div>
      `;
    }

    if (typeof checkoutModal.showModal === "function") {
      checkoutModal.showModal();
    } else {
      checkoutModal.setAttribute("open", "");
    }
    document.body.style.overflow = "hidden";
  }

  function closeCheckoutModal() {
    if (!checkoutModal) return;
    if (typeof checkoutModal.close === "function") {
      checkoutModal.close();
    } else {
      checkoutModal.removeAttribute("open");
    }
    document.body.style.overflow = "";
  }

  if (checkoutBtn) checkoutBtn.addEventListener("click", openCheckoutModal);
  if (closeCheckoutBtn) closeCheckoutBtn.addEventListener("click", closeCheckoutModal);
  if (dismissCheckoutBtn) dismissCheckoutBtn.addEventListener("click", closeCheckoutModal);

  function closeAllModals() {
    closeQuickview();
    closeCheckoutModal();
  }

  // Cerrar modales con tecla Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCartDrawer();
      closeAllModals();
    }
  });

  /* ==========================================================================
     10. Inicialización
     ========================================================================== */
  initTheme();
  renderCart();
  loadProducts();
});
