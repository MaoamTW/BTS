/* ===================================================
   JADE — script global
=================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // try/finally : si une étape échoue (ex. pas d'accès réseau pour les
  // icônes Lucide), la page se révèle quand même au lieu de rester
  // invisible indéfiniment.
  try {
    lucide.createIcons();

    applyStoredSettings();
    initTheme();
    initSidebar();
    initClock();
    initQuote();
    initLinks();
    initSubjects();
    initDocuments();
    initNotepad();
    initTasks();
    initSettings();
  } catch (error) {
    console.error("Erreur pendant l'initialisation de l'application :", error);
  } finally {
    // Révèle l'application (voir style.css : "html:not(.app-ready) .app")
    document.documentElement.classList.add("app-ready");
  }
});

/* ---------- Thème clair / sombre ---------- */
function initTheme() {
  const root = document.documentElement;
  const saved = localStorage.getItem("jade-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = saved || (prefersDark ? "dark" : "light");
  root.setAttribute("data-theme", theme);
  updateThemeIcons(theme);

  const toggle = (btn) => {
    btn?.addEventListener("click", () => {
      const current = root.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("jade-theme", next);
      updateThemeIcons(next);
    });
  };

  toggle(document.getElementById("themeToggle"));
  toggle(document.getElementById("themeToggleDesktop"));
}

function updateThemeIcons(theme) {
  const iconName = theme === "dark" ? "sun" : "moon";
  document.querySelectorAll(".theme-toggle, .theme-toggle-desktop").forEach((btn) => {
    btn.innerHTML = `<i data-lucide="${iconName}"></i>`;
  });
  document.querySelectorAll("#themePills .setting-pill").forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.theme === theme);
  });
  lucide.createIcons();
}

/* ---------- Sidebar : collapse (desktop) + drawer (mobile) ---------- */
function initSidebar() {
  const app = document.querySelector(".app");
  const collapseBtn = document.getElementById("sidebarToggle");
  const menuBtn = document.getElementById("menuBtn");
  const overlay = document.getElementById("overlay");
  const navItems = document.querySelectorAll(".nav .nav-item");
  const indicator = document.getElementById("navIndicator");
  let userCollapsed = false;

  function moveIndicator(el) {
    if (!indicator || !el) return;
    indicator.style.transform = `translateY(${el.offsetTop}px)`;
    indicator.style.opacity = "1";
  }

  const activeItem = document.querySelector(".nav .nav-item.active");
  requestAnimationFrame(() => moveIndicator(activeItem));

  collapseBtn?.addEventListener("click", () => {
    app.classList.toggle("collapsed");
    userCollapsed = app.classList.contains("collapsed");
    setTimeout(() => moveIndicator(document.querySelector(".nav .nav-item.active")), 50);
  });

  menuBtn?.addEventListener("click", () => {
    app.classList.add("mobile-open");
  });

  overlay?.addEventListener("click", () => {
    app.classList.remove("mobile-open");
  });

  navItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      navItems.forEach((n) => n.classList.remove("active"));
      item.classList.add("active");
      moveIndicator(item);
      app.classList.remove("mobile-open");
      const pageId = item.dataset.page;
      const title = item.querySelector("span")?.textContent;
      const topbarTitle = document.querySelector(".topbar-title");
      if (topbarTitle && title) topbarTitle.textContent = title;
      switchPage(pageId);
    });
  });

  // Collapse automatique en dessous d'une largeur d'écran (tablette),
  // sans forcer si l'utilisateur a fait son propre choix.
  function autoCollapse() {
    if (window.innerWidth <= 860) return; // mode drawer mobile, pas de collapse ici
    if (window.innerWidth <= 1180 && !userCollapsed) {
      app.classList.add("collapsed");
    } else if (window.innerWidth > 1180 && !userCollapsed) {
      app.classList.remove("collapsed");
    }
    setTimeout(() => moveIndicator(document.querySelector(".nav .nav-item.active")), 50);
  }

  window.addEventListener("resize", debounce(autoCollapse, 120));
  autoCollapse();

  window.addEventListener("resize", debounce(() => {
    moveIndicator(document.querySelector(".nav .nav-item.active"));
  }, 100));
}

function debounce(fn, delay) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}

/* ---------- Changement de page ---------- */
function switchPage(pageId) {
  const target = document.getElementById(`page-${pageId}`);
  if (!target) return; // page pas encore construite : on ne change rien
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  target.classList.add("active");
}

/* ---------- Horloge + date en temps réel ---------- */
function initClock() {
  const clockEl = document.getElementById("clock");
  const dateLabel = document.getElementById("dateLabel");
  const fullDate = document.getElementById("fullDate");

  const dayFormatter = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const fullFormatter = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  function tick() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, "0");
    const m = String(now.getMinutes()).padStart(2, "0");
    const s = String(now.getSeconds()).padStart(2, "0");

    if (clockEl) clockEl.textContent = `${h}:${m}:${s}`;
    if (dateLabel) dateLabel.textContent = capitalize(dayFormatter.format(now));
    if (fullDate) fullDate.textContent = capitalize(fullFormatter.format(now));
  }

  tick();
  setInterval(tick, 1000);
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/* ---------- Citation motivante (rotation aléatoire) ---------- */
function initQuote() {
  const quotes = [
    { text: "La discipline est le pont entre les objectifs et les résultats.", author: "Jim Rohn" },
    { text: "Le succès, c'est se relever à chaque échec sans perdre son enthousiasme.", author: "Winston Churchill" },
    { text: "Ce n'est pas la charge qui vous brise, c'est la façon dont vous la portez.", author: "Lou Holtz" },
    { text: "L'avenir appartient à ceux qui préparent aujourd'hui.", author: "Malcolm X" },
    { text: "Fais de chaque jour ton chef-d'œuvre.", author: "John Wooden" },
  ];

  const quoteText = document.getElementById("quoteText");
  const quoteAuthor = document.getElementById("quoteAuthor");
  if (!quoteText || !quoteAuthor) return;

  const pick = quotes[Math.floor(Math.random() * quotes.length)];
  quoteText.textContent = `« ${pick.text} »`;
  quoteAuthor.textContent = `— ${pick.author}`;
}

/* =====================================================================
   LIENS UTILES — gestionnaire de liens 100% dynamique
   =====================================================================
   Tout est stocké dans localStorage sous la clé LINKS_STORAGE_KEY :
     {
       categories: [ { id, name, order } ],
       links:      [ { id, name, url, description, icon, color,
                       categoryId, newTab, favorite, order } ],
       view: "grid" | "list"
     }
   Rien n'est codé en dur : ajouter/modifier/supprimer une catégorie ou
   un lien passe entièrement par l'interface (modales + menu ⋮).
   ===================================================================== */

const LINKS_STORAGE_KEY = "jade-links-manager";

// Catégories de départ, créées une seule fois si aucune donnée n'existe encore.
// L'utilisateur peut ensuite les renommer, en ajouter, en supprimer librement.
const DEFAULT_LINKS_STATE = {
  categories: [
    { id: "cat-ecole", name: "École", order: 0 },
    { id: "cat-travail", name: "Travail", order: 1 },
    { id: "cat-perso", name: "Personnel", order: 2 },
  ],
  links: [
    { id: "lnk-ent", name: "ENT", url: "#", description: "Espace numérique de travail.", icon: "building-2", color: "blue", categoryId: "cat-ecole", newTab: true, favorite: false, order: 0 },
    { id: "lnk-pronote", name: "Pronote", url: "#", description: "Notes, absences, bulletins.", icon: "notebook", color: "purple", categoryId: "cat-ecole", newTab: true, favorite: true, order: 1 },
    { id: "lnk-mail", name: "Mail", url: "#", description: "Boîte mail et messages importants.", icon: "mail", color: "red", categoryId: "cat-travail", newTab: true, favorite: false, order: 0 },
    { id: "lnk-spotify", name: "Spotify", url: "#", description: "Musique pour se concentrer.", icon: "music", color: "green", categoryId: "cat-perso", newTab: true, favorite: false, order: 0 },
  ],
  view: "grid",
};

// Icônes suggérées dans le sélecteur rapide (liste volontairement courte et utile)
const ICON_SUGGESTIONS = [
  "link-2", "building-2", "notebook", "calendar-clock", "users", "mail",
  "hard-drive", "palette", "music", "graduation-cap", "briefcase", "book-open",
  "globe", "video", "message-circle", "cloud", "code", "gamepad-2",
  "shopping-bag", "youtube", "instagram", "github", "wallet", "file-text",
];

let linksState = null;
let activeLinkCategory = "tous";
let linkSearchQuery = "";
let editingLinkId = null;
let editingCategoryId = null;
let selectedLinkColor = "blue";
let selectedLinkNewTab = true;
let contextMenuTargetId = null;
let draggedLinkId = null;
let draggedCategoryId = null;

/* ---------- Persistance ---------- */

function getLinksState() {
  if (linksState) return linksState;
  try {
    const raw = localStorage.getItem(LINKS_STORAGE_KEY);
    linksState = raw ? JSON.parse(raw) : structuredCloneSafe(DEFAULT_LINKS_STATE);
  } catch {
    linksState = structuredCloneSafe(DEFAULT_LINKS_STATE);
  }
  return linksState;
}

function saveLinksState() {
  localStorage.setItem(LINKS_STORAGE_KEY, JSON.stringify(linksState));
}

// Petit clone profond sans dépendance (structuredClone natif si dispo, sinon JSON)
function structuredCloneSafe(obj) {
  return typeof structuredClone === "function" ? structuredClone(obj) : JSON.parse(JSON.stringify(obj));
}

function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/* ---------- Initialisation ---------- */

function initLinks() {
  const grid = document.getElementById("linksGrid");
  if (!grid) return;

  getLinksState();

  // Boutons principaux
  document.getElementById("newLinkBtn")?.addEventListener("click", () => openLinkModal());
  document.getElementById("linkSearch")?.addEventListener("input", (e) => {
    linkSearchQuery = e.target.value.trim().toLowerCase();
    renderLinksPage();
  });

  // Vue grille / liste
  document.querySelectorAll(".view-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".view-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      getLinksState().view = btn.dataset.view;
      saveLinksState();
      renderLinksPage();
    });
  });

  initLinkModal();
  initCategoryModal();
  initLinkContextMenu();
  initQuickPanels();

  renderLinksPage();
}

/* ---------- Rendu principal de la page ---------- */

function renderLinksPage() {
  const state = getLinksState();

  // Vue grille/liste sauvegardée
  document.querySelectorAll(".view-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === state.view));
  const gridEls = [document.getElementById("linksGrid"), document.getElementById("favoritesGrid")];
  gridEls.forEach((el) => el?.classList.toggle("list-view", state.view === "list"));

  renderCategoryTabs();
  renderFavorites();
  renderLinksGrid();
}

/* ---------- Catégories (onglets réordonnables) ---------- */

function renderCategoryTabs() {
  const wrap = document.getElementById("linkCategoryTabs");
  if (!wrap) return;
  const state = getLinksState();
  const categories = state.categories.slice().sort((a, b) => a.order - b.order);

  const tabsHtml = categories
    .map(
      (cat) => `
    <button class="doc-cat link-cat-tab ${activeLinkCategory === cat.id ? "active" : ""}"
            data-cat="${cat.id}" draggable="true">
      <i data-lucide="folder"></i> ${escapeHtml(cat.name)}
    </button>`
    )
    .join("");

  wrap.innerHTML = `
    <button class="doc-cat ${activeLinkCategory === "tous" ? "active" : ""}" data-cat="tous">
      <i data-lucide="layout-grid"></i> Tous
    </button>
    ${tabsHtml}
    <button class="doc-cat add-category-btn" id="addCategoryTabBtn">
      <i data-lucide="plus"></i> Catégorie
    </button>`;

  wrap.querySelectorAll(".doc-cat[data-cat]").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeLinkCategory = tab.dataset.cat;
      renderLinksPage();
    });

    // Clic droit sur un onglet de catégorie = renommer / supprimer rapidement
    if (tab.dataset.cat !== "tous") {
      tab.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        const cat = getLinksState().categories.find((c) => c.id === tab.dataset.cat);
        if (!cat) return;
        const shouldDelete = confirm(`Supprimer la catégorie « ${cat.name} » ? Les liens qu'elle contient passeront dans "Tous".`);
        if (shouldDelete) deleteCategory(cat.id);
      });

      // Drag & drop de réordonnancement des catégories
      tab.addEventListener("dragstart", () => { draggedCategoryId = tab.dataset.cat; tab.classList.add("dragging"); });
      tab.addEventListener("dragend", () => { tab.classList.remove("dragging"); draggedCategoryId = null; });
      tab.addEventListener("dragover", (e) => e.preventDefault());
      tab.addEventListener("drop", (e) => {
        e.preventDefault();
        if (!draggedCategoryId || draggedCategoryId === tab.dataset.cat) return;
        reorderCategories(draggedCategoryId, tab.dataset.cat);
      });
    }
  });

  document.getElementById("addCategoryTabBtn")?.addEventListener("click", () => openCategoryModal());

  lucide.createIcons();
}

function reorderCategories(draggedId, targetId) {
  const state = getLinksState();
  const ordered = state.categories.slice().sort((a, b) => a.order - b.order);
  const fromIndex = ordered.findIndex((c) => c.id === draggedId);
  const toIndex = ordered.findIndex((c) => c.id === targetId);
  if (fromIndex === -1 || toIndex === -1) return;

  const [moved] = ordered.splice(fromIndex, 1);
  ordered.splice(toIndex, 0, moved);
  ordered.forEach((c, i) => (c.order = i));

  state.categories = ordered;
  saveLinksState();
  renderLinksPage();
}

function deleteCategory(categoryId) {
  const state = getLinksState();
  state.categories = state.categories.filter((c) => c.id !== categoryId);
  state.links.forEach((link) => {
    if (link.categoryId === categoryId) link.categoryId = null;
  });
  if (activeLinkCategory === categoryId) activeLinkCategory = "tous";
  saveLinksState();
  renderLinksPage();
}

/* ---------- Filtrage (catégorie active + recherche) ---------- */

function getFilteredLinks({ excludeFavorites = false } = {}) {
  const state = getLinksState();
  let links = state.links.slice();

  if (activeLinkCategory !== "tous") {
    links = links.filter((l) => l.categoryId === activeLinkCategory);
  }

  if (linkSearchQuery) {
    links = links.filter(
      (l) =>
        l.name.toLowerCase().includes(linkSearchQuery) ||
        l.description.toLowerCase().includes(linkSearchQuery)
    );
  }

  if (excludeFavorites) links = links.filter((l) => !l.favorite);

  return links.sort((a, b) => a.order - b.order);
}

/* ---------- Rendu : favoris ---------- */

function renderFavorites() {
  const block = document.getElementById("favoritesBlock");
  const grid = document.getElementById("favoritesGrid");
  if (!block || !grid) return;

  const favorites = getFilteredLinks().filter((l) => l.favorite);

  if (favorites.length === 0) {
    block.hidden = true;
    return;
  }

  block.hidden = false;
  grid.innerHTML = favorites.map((link) => renderLinkCard(link)).join("");
  attachLinkCardEvents(grid);
  lucide.createIcons();
}

/* ---------- Rendu : grille principale ---------- */

function renderLinksGrid() {
  const grid = document.getElementById("linksGrid");
  const emptyState = document.getElementById("linksEmpty");
  const sectionTitle = document.getElementById("categorySectionTitle");
  if (!grid) return;

  const state = getLinksState();
  const links = getFilteredLinks({ excludeFavorites: true });

  // Titre de section contextuel
  if (sectionTitle) {
    if (activeLinkCategory === "tous") {
      sectionTitle.textContent = linkSearchQuery ? "Résultats" : "Tous les liens";
    } else {
      const cat = state.categories.find((c) => c.id === activeLinkCategory);
      sectionTitle.textContent = cat ? cat.name : "Liens";
    }
  }

  if (links.length === 0) {
    grid.innerHTML = "";
    if (emptyState) emptyState.hidden = false;
    return;
  }

  if (emptyState) emptyState.hidden = true;
  grid.innerHTML = links.map((link) => renderLinkCard(link)).join("");
  attachLinkCardEvents(grid);
  lucide.createIcons();
}

/* ---------- Rendu d'une carte de lien ---------- */

function renderLinkCard(link) {
  const target = link.newTab ? `target="_blank" rel="noopener noreferrer"` : "";
  return `
    <div class="link-card fade-up" data-id="${link.id}" draggable="true">
      <button class="favorite-star ${link.favorite ? "active" : ""}" data-id="${link.id}" aria-label="Basculer favori">
        <i data-lucide="star"></i>
      </button>
      <button class="link-menu-btn" data-id="${link.id}" aria-label="Options">
        <i data-lucide="more-vertical"></i>
      </button>
      <div class="link-card-top">
        <div class="link-logo icon-${link.color}">
          <i data-lucide="${link.icon || "link-2"}"></i>
        </div>
        <h3>${escapeHtml(link.name)}</h3>
      </div>
      <p>${escapeHtml(link.description)}</p>
      <a class="link-open" href="${link.url}" ${target}>
        Ouvrir <i data-lucide="arrow-up-right"></i>
      </a>
    </div>`;
}

function attachLinkCardEvents(container) {
  // Favoris
  container.querySelectorAll(".favorite-star").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorite(btn.dataset.id);
    });
  });

  // Menu ⋮
  container.querySelectorAll(".link-menu-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openLinkContextMenu(btn, btn.dataset.id);
    });
  });

  // Drag & drop de réordonnancement des cartes
  container.querySelectorAll(".link-card").forEach((card) => {
    card.addEventListener("dragstart", () => { draggedLinkId = card.dataset.id; card.classList.add("dragging"); });
    card.addEventListener("dragend", () => { card.classList.remove("dragging"); draggedLinkId = null; });
    card.addEventListener("dragover", (e) => e.preventDefault());
    card.addEventListener("drop", (e) => {
      e.preventDefault();
      if (!draggedLinkId || draggedLinkId === card.dataset.id) return;
      reorderLinks(draggedLinkId, card.dataset.id);
    });
  });
}

function toggleFavorite(linkId) {
  const link = getLinksState().links.find((l) => l.id === linkId);
  if (!link) return;
  link.favorite = !link.favorite;
  saveLinksState();
  renderLinksPage();
}

function reorderLinks(draggedId, targetId) {
  const state = getLinksState();
  const dragged = state.links.find((l) => l.id === draggedId);
  const target = state.links.find((l) => l.id === targetId);
  if (!dragged || !target || dragged.categoryId !== target.categoryId) return;

  const sameGroup = state.links
    .filter((l) => l.categoryId === dragged.categoryId)
    .sort((a, b) => a.order - b.order);

  const fromIndex = sameGroup.findIndex((l) => l.id === draggedId);
  const toIndex = sameGroup.findIndex((l) => l.id === targetId);
  const [moved] = sameGroup.splice(fromIndex, 1);
  sameGroup.splice(toIndex, 0, moved);
  sameGroup.forEach((l, i) => (l.order = i));

  saveLinksState();
  renderLinksPage();
}

/* ---------- Modale : ajouter / modifier un lien ---------- */

function initLinkModal() {
  const overlay = document.getElementById("linkModalOverlay");
  if (!overlay) return;

  document.getElementById("closeLinkModal")?.addEventListener("click", closeLinkModal);
  document.getElementById("cancelLinkModal")?.addEventListener("click", closeLinkModal);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeLinkModal(); });

  // Sélection de couleur
  document.querySelectorAll("#linkColorSwatches .color-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      document.querySelectorAll("#linkColorSwatches .color-dot").forEach((d) => d.classList.remove("active"));
      dot.classList.add("active");
      selectedLinkColor = dot.dataset.color;
      updateIconPreview();
    });
  });

  // Ouvrir dans un nouvel onglet : Oui / Non
  document.querySelectorAll('.pill-group [data-newtab]').forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll('.pill-group [data-newtab]').forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      selectedLinkNewTab = pill.dataset.newtab === "oui";
    });
  });

  // Aperçu d'icône en direct + suggestions cliquables
  const iconInput = document.getElementById("linkIconInput");
  iconInput?.addEventListener("input", updateIconPreview);

  const suggestionsWrap = document.getElementById("iconSuggestions");
  if (suggestionsWrap) {
    suggestionsWrap.innerHTML = ICON_SUGGESTIONS.map(
      (icon) => `<button type="button" class="icon-suggestion" data-icon="${icon}"><i data-lucide="${icon}"></i></button>`
    ).join("");
    suggestionsWrap.querySelectorAll(".icon-suggestion").forEach((btn) => {
      btn.addEventListener("click", () => {
        iconInput.value = btn.dataset.icon;
        updateIconPreview();
      });
    });
  }

  document.getElementById("newCategoryFromModal")?.addEventListener("click", () => openCategoryModal(true));
  document.getElementById("saveLinkBtn")?.addEventListener("click", saveLinkFromModal);
}

function updateIconPreview() {
  const iconInput = document.getElementById("linkIconInput");
  const preview = document.getElementById("iconPreview");
  if (!preview) return;
  const iconName = (iconInput?.value || "link-2").trim() || "link-2";
  preview.className = `icon-preview icon-${selectedLinkColor}`;
  preview.innerHTML = `<i data-lucide="${iconName}"></i>`;
  lucide.createIcons();
}

function populateCategorySelect(selectedId) {
  const select = document.getElementById("linkCategorySelect");
  if (!select) return;
  const categories = getLinksState().categories.slice().sort((a, b) => a.order - b.order);
  select.innerHTML = categories.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("");
  if (selectedId) select.value = selectedId;
}

function openLinkModal(link = null) {
  editingLinkId = link ? link.id : null;
  document.getElementById("linkModalTitle").textContent = link ? "Modifier le lien" : "Nouveau lien";
  document.getElementById("linkNameInput").value = link ? link.name : "";
  document.getElementById("linkUrlInput").value = link ? link.url : "";
  document.getElementById("linkDescInput").value = link ? link.description : "";
  document.getElementById("linkIconInput").value = link ? link.icon : "";

  selectedLinkColor = link ? link.color : "blue";
  selectedLinkNewTab = link ? link.newTab : true;

  document.querySelectorAll("#linkColorSwatches .color-dot").forEach((d) => {
    d.classList.toggle("active", d.dataset.color === selectedLinkColor);
  });
  document.querySelectorAll('.pill-group [data-newtab]').forEach((p) => {
    p.classList.toggle("active", (p.dataset.newtab === "oui") === selectedLinkNewTab);
  });

  populateCategorySelect(link ? link.categoryId : (getLinksState().categories[0]?.id ?? null));
  updateIconPreview();

  document.getElementById("linkModalOverlay").classList.add("open");
  setTimeout(() => document.getElementById("linkNameInput").focus(), 100);
}

function closeLinkModal() {
  document.getElementById("linkModalOverlay").classList.remove("open");
  editingLinkId = null;
}

function saveLinkFromModal() {
  const name = document.getElementById("linkNameInput").value.trim();
  const url = document.getElementById("linkUrlInput").value.trim();
  const description = document.getElementById("linkDescInput").value.trim();
  const icon = document.getElementById("linkIconInput").value.trim() || "link-2";
  const categoryId = document.getElementById("linkCategorySelect").value || null;

  if (!name || !url) {
    if (!name) document.getElementById("linkNameInput").focus();
    else document.getElementById("linkUrlInput").focus();
    return;
  }

  const state = getLinksState();

  if (editingLinkId) {
    const link = state.links.find((l) => l.id === editingLinkId);
    if (link) {
      Object.assign(link, { name, url, description, icon, color: selectedLinkColor, categoryId, newTab: selectedLinkNewTab });
    }
  } else {
    const siblingCount = state.links.filter((l) => l.categoryId === categoryId).length;
    state.links.push({
      id: generateId("lnk"),
      name, url, description, icon,
      color: selectedLinkColor,
      categoryId,
      newTab: selectedLinkNewTab,
      favorite: false,
      order: siblingCount,
    });
  }

  saveLinksState();
  closeLinkModal();
  renderLinksPage();
}

/* ---------- Modale : catégories ---------- */

function initCategoryModal() {
  const overlay = document.getElementById("categoryModalOverlay");
  if (!overlay) return;

  document.getElementById("closeCategoryModal")?.addEventListener("click", closeCategoryModal);
  document.getElementById("cancelCategoryModal")?.addEventListener("click", closeCategoryModal);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeCategoryModal(); });
  document.getElementById("saveCategoryBtn")?.addEventListener("click", saveCategoryFromModal);
  document.getElementById("categoryNameInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") saveCategoryFromModal();
  });
}

function openCategoryModal(fromLinkModal = false) {
  editingCategoryId = null;
  document.getElementById("categoryModalTitle").textContent = "Nouvelle catégorie";
  document.getElementById("categoryNameInput").value = "";
  document.getElementById("categoryModalOverlay").dataset.fromLinkModal = fromLinkModal ? "1" : "0";
  document.getElementById("categoryModalOverlay").classList.add("open");
  setTimeout(() => document.getElementById("categoryNameInput").focus(), 100);
}

function closeCategoryModal() {
  document.getElementById("categoryModalOverlay").classList.remove("open");
}

function saveCategoryFromModal() {
  const name = document.getElementById("categoryNameInput").value.trim();
  if (!name) {
    document.getElementById("categoryNameInput").focus();
    return;
  }

  const state = getLinksState();
  const newCategory = { id: generateId("cat"), name, order: state.categories.length };
  state.categories.push(newCategory);
  saveLinksState();

  const cameFromLinkModal = document.getElementById("categoryModalOverlay").dataset.fromLinkModal === "1";
  closeCategoryModal();

  if (cameFromLinkModal) {
    populateCategorySelect(newCategory.id);
  } else {
    renderCategoryTabs();
  }
}

/* ---------- Menu contextuel ⋮ ---------- */

function initLinkContextMenu() {
  const menu = document.getElementById("linkContextMenu");
  if (!menu) return;

  menu.querySelectorAll(".context-item").forEach((item) => {
    item.addEventListener("click", () => {
      const action = item.dataset.action;
      const link = getLinksState().links.find((l) => l.id === contextMenuTargetId);
      closeAllContextPanels();
      if (!link) return;

      if (action === "edit") openLinkModal(link);
      if (action === "delete") {
        if (confirm(`Supprimer le lien « ${link.name} » ?`)) {
          getLinksState().links = getLinksState().links.filter((l) => l.id !== link.id);
          saveLinksState();
          renderLinksPage();
        }
      }
      if (action === "color") openQuickPanel("quickColorPanel");
      if (action === "icon") openQuickPanel("quickIconPanel");
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".context-menu") && !e.target.closest(".link-menu-btn")) {
      menu.classList.remove("open");
    }
  });
}

function openLinkContextMenu(triggerBtn, linkId) {
  contextMenuTargetId = linkId;
  const menu = document.getElementById("linkContextMenu");
  const rect = triggerBtn.getBoundingClientRect();
  menu.style.top = `${rect.bottom + window.scrollY + 6}px`;
  menu.style.left = `${Math.min(rect.left + window.scrollX, window.innerWidth - 220)}px`;
  menu.classList.add("open");
}

/* ---------- Panneaux rapides couleur / icône (depuis le menu ⋮) ---------- */

function initQuickPanels() {
  const colorPanel = document.getElementById("quickColorPanel");
  const iconPanel = document.getElementById("quickIconPanel");
  if (!colorPanel || !iconPanel) return;

  colorPanel.querySelectorAll(".color-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      const link = getLinksState().links.find((l) => l.id === contextMenuTargetId);
      if (link) {
        link.color = dot.dataset.color;
        saveLinksState();
        renderLinksPage();
      }
      closeAllContextPanels();
    });
  });

  iconPanel.innerHTML = ICON_SUGGESTIONS.map(
    (icon) => `<button type="button" class="icon-suggestion" data-icon="${icon}"><i data-lucide="${icon}"></i></button>`
  ).join("");
  iconPanel.querySelectorAll(".icon-suggestion").forEach((btn) => {
    btn.addEventListener("click", () => {
      const link = getLinksState().links.find((l) => l.id === contextMenuTargetId);
      if (link) {
        link.icon = btn.dataset.icon;
        saveLinksState();
        renderLinksPage();
      }
      closeAllContextPanels();
    });
  });
  lucide.createIcons();

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".quick-color-panel") && !e.target.closest(".quick-icon-panel") && !e.target.closest(".context-item")) {
      closeAllContextPanels();
    }
  });
}

function openQuickPanel(panelId) {
  document.getElementById(panelId)?.classList.add("open");
}

function closeAllContextPanels() {
  document.getElementById("linkContextMenu")?.classList.remove("open");
  document.getElementById("quickColorPanel")?.classList.remove("open");
  document.getElementById("quickIconPanel")?.classList.remove("open");
}

/* Note : escapeHtml() est une fonction utilitaire globale,
   partagée avec les autres modules (voir plus bas dans ce fichier). */

/* ===================================================
   Mes cours
   → Pour ajouter / modifier une matière : édite ce
     tableau, rien d'autre à toucher.
   → Chaque matière a son propre espace de documents,
     réparti en 6 catégories : pdf, ppt, word, image, lien, note.
=================================================== */
const SUBJECTS_DATA = [
  { id: "maths", name: "Mathématiques", icon: "sigma", color: "blue",
    files: { pdf: [], ppt: [], word: [], image: [], lien: [], note: [] } },
  { id: "francais", name: "Français", icon: "book-open", color: "pink",
    files: { pdf: [], ppt: [], word: [], image: [], lien: [], note: [] } },
  { id: "histoire", name: "Histoire-Géo", icon: "landmark", color: "orange",
    files: { pdf: [], ppt: [], word: [], image: [], lien: [], note: [] } },
  { id: "anglais", name: "Anglais", icon: "languages", color: "teal",
    files: { pdf: [], ppt: [], word: [], image: [], lien: [], note: [] } },
  { id: "physique", name: "Physique-Chimie", icon: "flask-conical", color: "purple",
    files: { pdf: [], ppt: [], word: [], image: [], lien: [], note: [] } },
  { id: "ciel", name: "CIEL", icon: "cpu", color: "green",
    files: { pdf: [], ppt: [], word: [], image: [], lien: [], note: [] } },
];

const CATEGORY_LABELS = {
  pdf: { label: "PDF", icon: "file-text" },
  ppt: { label: "PowerPoint", icon: "presentation" },
  word: { label: "Word", icon: "file-type" },
  image: { label: "Images", icon: "image" },
  lien: { label: "Liens", icon: "link-2" },
  note: { label: "Notes", icon: "notebook-pen" },
};

let activeSubjectId = null;
let activeCategory = "pdf";

function initSubjects() {
  const grid = document.getElementById("subjectsGrid");
  const backBtn = document.getElementById("backToSubjects");
  const tabs = document.querySelectorAll(".cat-tab");
  if (!grid) return;

  renderSubjects(grid);
  lucide.createIcons();

  backBtn?.addEventListener("click", () => {
    switchPage("cours");
    setNavActive("cours");
  });

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeCategory = tab.dataset.cat;
      renderCategoryContent();
    });
  });
}

function renderSubjects(grid) {
  grid.innerHTML = SUBJECTS_DATA.map((subject) => {
    const total = countDocuments(subject);
    return `
    <div class="subject-card fade-up" style="--subject-color: var(--${subject.color}); --subject-color-soft: var(--${subject.color}-soft);" data-subject="${subject.id}">
      <div class="subject-card-top">
        <div class="subject-icon"><i data-lucide="${subject.icon}"></i></div>
        <span class="subject-count">${total} document${total > 1 ? "s" : ""}</span>
      </div>
      <h3>${subject.name}</h3>
      <span class="subject-open">Ouvrir <i data-lucide="arrow-right"></i></span>
    </div>`;
  }).join("");

  grid.querySelectorAll(".subject-card").forEach((card) => {
    card.addEventListener("click", () => openSubject(card.dataset.subject));
  });
}

function countDocuments(subject) {
  return Object.values(subject.files).reduce((sum, arr) => sum + arr.length, 0);
}

function openSubject(subjectId) {
  const subject = SUBJECTS_DATA.find((s) => s.id === subjectId);
  if (!subject) return;
  activeSubjectId = subjectId;
  activeCategory = "pdf";

  document.getElementById("subjectHeaderName").textContent = subject.name;
  document.getElementById("subjectHeaderCount").textContent =
    `${countDocuments(subject)} document${countDocuments(subject) > 1 ? "s" : ""}`;

  const iconWrap = document.getElementById("subjectHeaderIcon");
  iconWrap.style.setProperty("--subject-color", `var(--${subject.color})`);
  iconWrap.style.setProperty("--subject-color-soft", `var(--${subject.color}-soft)`);
  iconWrap.innerHTML = `<i data-lucide="${subject.icon}"></i>`;

  document.querySelectorAll(".cat-tab").forEach((t) => t.classList.remove("active"));
  document.querySelector('.cat-tab[data-cat="pdf"]')?.classList.add("active");

  renderCategoryContent();
  lucide.createIcons();

  switchPage("matiere");
  setNavActive("cours");
}

function renderCategoryContent() {
  const subject = SUBJECTS_DATA.find((s) => s.id === activeSubjectId);
  const container = document.getElementById("categoryContent");
  if (!subject || !container) return;

  const items = subject.files[activeCategory] || [];
  const meta = CATEGORY_LABELS[activeCategory];

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i data-lucide="inbox"></i>
        <p>Aucun élément dans « ${meta.label} » pour l'instant.</p>
      </div>`;
  } else {
    container.innerHTML = items
      .map((item) => `<div class="link-card fade-up"><p>${item.name}</p></div>`)
      .join("");
  }

  lucide.createIcons();
}

/* Garde la sidebar synchronisée quand la navigation vient d'un bouton "retour" */
function setNavActive(pageId) {
  document.querySelectorAll(".nav .nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.page === pageId);
  });
  const activeItem = document.querySelector(".nav .nav-item.active");
  const indicator = document.getElementById("navIndicator");
  if (activeItem && indicator) {
    indicator.style.transform = `translateY(${activeItem.offsetTop}px)`;
    indicator.style.opacity = "1";
  }
  const title = activeItem?.querySelector("span")?.textContent;
  const topbarTitle = document.querySelector(".topbar-title");
  if (topbarTitle && title) topbarTitle.textContent = title;
}

/* ===================================================
   Documents — explorateur de fichiers
   → Tout est sauvegardé en local (localStorage), rien
     n'est envoyé sur un serveur.
   → Catégories : cours, pdf, word, ppt, image, autre
=================================================== */
const DOCS_STORAGE_KEY = "jade-documents";

const DOC_CATEGORY_META = {
  cours: { icon: "graduation-cap", color: "purple" },
  pdf: { icon: "file-text", color: "red" },
  word: { icon: "file-type", color: "blue" },
  ppt: { icon: "presentation", color: "orange" },
  image: { icon: "image", color: "green" },
  autre: { icon: "file-question", color: "teal" },
};

let docSearchQuery = "";
let docActiveCategory = "tous";
let docSortMode = "recent";

function initDocuments() {
  const grid = document.getElementById("docsGrid");
  if (!grid) return;

  const uploadBtn = document.getElementById("uploadBtn");
  const fileInput = document.getElementById("fileInput");
  const searchInput = document.getElementById("docSearch");
  const sortSelect = document.getElementById("docSort");
  const catButtons = document.querySelectorAll(".doc-cat");

  renderDocuments();

  uploadBtn?.addEventListener("click", () => fileInput?.click());

  fileInput?.addEventListener("change", (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach(addDocument);
    fileInput.value = "";
    renderDocuments();
  });

  searchInput?.addEventListener("input", () => {
    docSearchQuery = searchInput.value.trim().toLowerCase();
    renderDocuments();
  });

  sortSelect?.addEventListener("change", () => {
    docSortMode = sortSelect.value;
    renderDocuments();
  });

  catButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      catButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      docActiveCategory = btn.dataset.cat;
      renderDocuments();
    });
  });
}

function guessCategory(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) return "pdf";
  if (name.endsWith(".doc") || name.endsWith(".docx")) return "word";
  if (name.endsWith(".ppt") || name.endsWith(".pptx")) return "ppt";
  if (/\.(png|jpg|jpeg|gif|webp|svg)$/.test(name)) return "image";
  if (name.includes("cours")) return "cours";
  return "autre";
}

function addDocument(file) {
  const docs = getDocuments();
  docs.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: file.name,
    size: file.size,
    category: guessCategory(file),
    createdAt: Date.now(),
  });
  saveDocuments(docs);
}

function getDocuments() {
  try {
    const raw = localStorage.getItem(DOCS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveDocuments(docs) {
  localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(docs));
}

function deleteDocument(id) {
  const docs = getDocuments().filter((d) => d.id !== id);
  saveDocuments(docs);
  renderDocuments();
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

function renderDocuments() {
  const grid = document.getElementById("docsGrid");
  const emptyState = document.getElementById("docsEmpty");
  if (!grid) return;

  let docs = getDocuments();

  if (docActiveCategory !== "tous") {
    docs = docs.filter((d) => d.category === docActiveCategory);
  }

  if (docSearchQuery) {
    docs = docs.filter((d) => d.name.toLowerCase().includes(docSearchQuery));
  }

  docs = docs.slice().sort((a, b) => {
    if (docSortMode === "name") return a.name.localeCompare(b.name);
    if (docSortMode === "size") return b.size - a.size;
    return b.createdAt - a.createdAt;
  });

  if (docs.length === 0) {
    grid.innerHTML = "";
    if (emptyState) emptyState.hidden = false;
    return;
  }

  if (emptyState) emptyState.hidden = true;

  grid.innerHTML = docs
    .map((doc) => {
      const meta = DOC_CATEGORY_META[doc.category] || DOC_CATEGORY_META.autre;
      return `
      <div class="doc-card fade-up" data-id="${doc.id}">
        <div class="doc-icon icon-${meta.color}"><i data-lucide="${meta.icon}"></i></div>
        <p class="doc-name" title="${doc.name}">${doc.name}</p>
        <div class="doc-meta">
          <span>${formatSize(doc.size)}</span>
          <button class="doc-delete" data-id="${doc.id}" aria-label="Supprimer">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </div>`;
    })
    .join("");

  grid.querySelectorAll(".doc-delete").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteDocument(btn.dataset.id);
    });
  });

  lucide.createIcons();
}

/* ===================================================
   Bloc-notes
   → Éditeur riche basé sur contenteditable (aucune
     bibliothèque externe).
   → Sauvegarde automatique dans localStorage.
=================================================== */
const NOTES_STORAGE_KEY = "jade-notes-content";
let saveTimeout = null;

function initNotepad() {
  const editor = document.getElementById("editorArea");
  const toolbar = document.querySelector(".editor-toolbar");
  const saveStatus = document.getElementById("saveStatus");
  if (!editor) return;

  // Charger le contenu sauvegardé
  const saved = localStorage.getItem(NOTES_STORAGE_KEY);
  if (saved) editor.innerHTML = saved;

  // Boutons de mise en forme (gras, italique, souligné, listes)
  toolbar?.querySelectorAll(".editor-btn[data-cmd]").forEach((btn) => {
    btn.addEventListener("click", () => {
      editor.focus();
      document.execCommand(btn.dataset.cmd, false, null);
      updateToolbarState();
      queueSave(saveStatus, editor);
    });
  });

  // Boutons de titres / paragraphe
  toolbar?.querySelectorAll(".editor-btn[data-block]").forEach((btn) => {
    btn.addEventListener("click", () => {
      editor.focus();
      const tag = btn.dataset.block === "p" ? "P" : btn.dataset.block.toUpperCase();
      document.execCommand("formatBlock", false, tag);
      updateToolbarState();
      queueSave(saveStatus, editor);
    });
  });

  // Pastilles de couleur
  document.querySelectorAll(".color-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      editor.focus();
      document.execCommand("foreColor", false, dot.dataset.color);
      queueSave(saveStatus, editor);
    });
  });

  // Sauvegarde automatique à chaque frappe
  editor.addEventListener("input", () => queueSave(saveStatus, editor));
  editor.addEventListener("keyup", updateToolbarState);
  editor.addEventListener("mouseup", updateToolbarState);
}

function updateToolbarState() {
  document.querySelectorAll(".editor-btn[data-cmd]").forEach((btn) => {
    const isActive = document.queryCommandState(btn.dataset.cmd);
    btn.classList.toggle("active", !!isActive);
  });
}

function queueSave(saveStatus, editor) {
  if (saveStatus) {
    saveStatus.classList.add("saving");
    saveStatus.innerHTML = `<i data-lucide="loader-2"></i> Enregistrement…`;
    lucide.createIcons();
  }

  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    localStorage.setItem(NOTES_STORAGE_KEY, editor.innerHTML);
    if (saveStatus) {
      saveStatus.classList.remove("saving");
      saveStatus.innerHTML = `<i data-lucide="check"></i> Enregistré`;
      lucide.createIcons();
    }
  }, 500);
}

/* ===================================================
   Mes tâches
   → CRUD complet (ajouter / modifier / supprimer / cocher)
   → Priorité, date limite, barre de progression
   → Tout est sauvegardé dans localStorage.
=================================================== */
const TASKS_STORAGE_KEY = "jade-tasks";
let editingTaskId = null;
let selectedPriority = "moyenne";

function initTasks() {
  const list = document.getElementById("tasksList");
  if (!list) return;

  const newTaskBtn = document.getElementById("newTaskBtn");
  const overlay = document.getElementById("taskModalOverlay");
  const closeBtn = document.getElementById("closeTaskModal");
  const cancelBtn = document.getElementById("cancelTaskModal");
  const saveBtn = document.getElementById("saveTaskBtn");
  const pills = document.querySelectorAll(".priority-pill");

  renderTasks();

  newTaskBtn?.addEventListener("click", () => openTaskModal());
  closeBtn?.addEventListener("click", closeTaskModal);
  cancelBtn?.addEventListener("click", closeTaskModal);
  overlay?.addEventListener("click", (e) => {
    if (e.target === overlay) closeTaskModal();
  });

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      selectedPriority = pill.dataset.priority;
    });
  });

  saveBtn?.addEventListener("click", saveTaskFromModal);

  document.getElementById("taskTitleInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") saveTaskFromModal();
  });
}

function getTasks() {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTasks(tasks) {
  localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
}

function openTaskModal(task = null) {
  const overlay = document.getElementById("taskModalOverlay");
  const title = document.getElementById("taskModalTitle");
  const titleInput = document.getElementById("taskTitleInput");
  const dateInput = document.getElementById("taskDateInput");
  const pills = document.querySelectorAll(".priority-pill");

  editingTaskId = task ? task.id : null;
  title.textContent = task ? "Modifier la tâche" : "Nouvelle tâche";
  titleInput.value = task ? task.title : "";
  dateInput.value = task ? task.dueDate || "" : "";
  selectedPriority = task ? task.priority : "moyenne";

  pills.forEach((p) => p.classList.toggle("active", p.dataset.priority === selectedPriority));

  overlay.classList.add("open");
  setTimeout(() => titleInput.focus(), 100);
}

function closeTaskModal() {
  document.getElementById("taskModalOverlay").classList.remove("open");
  editingTaskId = null;
}

function saveTaskFromModal() {
  const titleInput = document.getElementById("taskTitleInput");
  const dateInput = document.getElementById("taskDateInput");
  const titleValue = titleInput.value.trim();
  if (!titleValue) {
    titleInput.focus();
    return;
  }

  const tasks = getTasks();

  if (editingTaskId) {
    const task = tasks.find((t) => t.id === editingTaskId);
    if (task) {
      task.title = titleValue;
      task.priority = selectedPriority;
      task.dueDate = dateInput.value || null;
    }
  } else {
    tasks.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: titleValue,
      priority: selectedPriority,
      dueDate: dateInput.value || null,
      done: false,
      createdAt: Date.now(),
    });
  }

  saveTasks(tasks);
  const wasNew = !editingTaskId;
  closeTaskModal();
  renderTasks(wasNew ? tasks[0].id : null);
}

function toggleTaskDone(id) {
  const tasks = getTasks();
  const task = tasks.find((t) => t.id === id);
  if (task) task.done = !task.done;
  saveTasks(tasks);
  renderTasks();
}

function deleteTask(id) {
  const tasks = getTasks().filter((t) => t.id !== id);
  saveTasks(tasks);
  renderTasks();
}

function formatDueDate(dateStr) {
  const date = new Date(dateStr + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((date - today) / (1000 * 60 * 60 * 24));

  const formatted = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(date);
  const overdue = diffDays < 0;

  let label = formatted;
  if (diffDays === 0) label = "Aujourd'hui";
  else if (diffDays === 1) label = "Demain";

  return { label, overdue };
}

const PRIORITY_LABELS = { basse: "Basse", moyenne: "Moyenne", haute: "Haute" };

function renderTasks(justAddedId) {
  const list = document.getElementById("tasksList");
  const emptyState = document.getElementById("tasksEmpty");
  if (!list) return;

  const tasks = getTasks();

  const priorityOrder = { haute: 0, moyenne: 1, basse: 2 };
  const sorted = tasks.slice().sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return b.createdAt - a.createdAt;
  });

  if (sorted.length === 0) {
    list.innerHTML = "";
    if (emptyState) emptyState.hidden = false;
  } else {
    if (emptyState) emptyState.hidden = true;

    list.innerHTML = sorted
      .map((task) => {
        let dateBadge = "";
        if (task.dueDate) {
          const { label, overdue } = formatDueDate(task.dueDate);
          dateBadge = `<span class="task-badge badge-date ${overdue && !task.done ? "overdue" : ""}">
            <i data-lucide="calendar"></i> ${label}
          </span>`;
        }

        return `
        <div class="task-card ${task.done ? "done" : ""} ${task.id === justAddedId ? "task-enter" : ""}" data-id="${task.id}">
          <button class="task-checkbox ${task.done ? "checked" : ""}" data-id="${task.id}" aria-label="Cocher">
            <i data-lucide="check"></i>
          </button>
          <div class="task-body">
            <span class="task-title">${escapeHtml(task.title)}</span>
            <div class="task-meta">
              <span class="task-badge badge-${task.priority}">${PRIORITY_LABELS[task.priority]}</span>
              ${dateBadge}
            </div>
          </div>
          <div class="task-actions">
            <button class="task-action-btn edit" data-id="${task.id}" aria-label="Modifier"><i data-lucide="pencil"></i></button>
            <button class="task-action-btn delete" data-id="${task.id}" aria-label="Supprimer"><i data-lucide="trash-2"></i></button>
          </div>
        </div>`;
      })
      .join("");
  }

  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  const progressLabel = document.getElementById("progressLabel");
  const progressPercent = document.getElementById("progressPercent");
  const progressFill = document.getElementById("progressFill");

  if (progressLabel) progressLabel.textContent = `${done} / ${total} tâche${total > 1 ? "s" : ""} terminée${done > 1 ? "s" : ""}`;
  if (progressPercent) progressPercent.textContent = `${percent}%`;
  if (progressFill) progressFill.style.width = `${percent}%`;

  list.querySelectorAll(".task-checkbox").forEach((btn) => {
    btn.addEventListener("click", () => toggleTaskDone(btn.dataset.id));
  });

  list.querySelectorAll(".task-action-btn.edit").forEach((btn) => {
    btn.addEventListener("click", () => {
      const task = getTasks().find((t) => t.id === btn.dataset.id);
      if (task) openTaskModal(task);
    });
  });

  list.querySelectorAll(".task-action-btn.delete").forEach((btn) => {
    btn.addEventListener("click", () => deleteTask(btn.dataset.id));
  });

  lucide.createIcons();
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

/* ===================================================
   Paramètres
   → Nom, photo, couleur principale, thème, taille du
     texte, animations. Tout est sauvegardé en local
     (localStorage) et appliqué globalement à chaque
     chargement, sur toutes les pages.
=================================================== */
const SETTINGS_STORAGE_KEY = "jade-settings";

function getSettings() {
  const defaults = {
    name: "Jade",
    photo: null,
    accent: null,
    fontSize: "medium",
    animations: true,
  };
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch {
    return defaults;
  }
}

function saveSettings(settings) {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}

/* Appliqué au tout début du chargement, sur chaque page */
function applyStoredSettings() {
  const settings = getSettings();

  applyName(settings.name);
  applyPhoto(settings.photo);
  applyAccent(settings.accent);
  applyFontSize(settings.fontSize);
  applyAnimations(settings.animations);
}

function applyName(name) {
  document.querySelectorAll(".user-name").forEach((el) => (el.textContent = name));
  const greeting = document.querySelector(".greeting");
  if (greeting && document.getElementById("page-accueil")) {
    const wave = greeting.querySelector(".wave");
    greeting.childNodes[0].textContent = `Bonjour ${name} `;
    if (wave) greeting.appendChild(wave);
  }
  document.querySelectorAll(".avatar .avatar-fallback, #settingsAvatarFallback").forEach((el) => {
    el.textContent = name.charAt(0).toUpperCase() || "?";
  });
}

function applyPhoto(photoDataUrl) {
  if (!photoDataUrl) return;
  document.querySelectorAll(".avatar img, #settingsAvatarImg").forEach((img) => {
    img.src = photoDataUrl;
    img.style.display = "block";
  });
  document.querySelectorAll(".avatar .avatar-fallback, #settingsAvatarFallback").forEach((el) => {
    el.style.display = "none";
  });
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function applyAccent(hex) {
  if (!hex) return;
  const root = document.documentElement;
  root.style.setProperty("--accent", hex);
  root.style.setProperty("--accent-soft", hexToRgba(hex, 0.14));

  document.querySelectorAll(".accent-dot").forEach((dot) => {
    dot.classList.toggle("active", dot.dataset.accent.toLowerCase() === hex.toLowerCase());
  });
}

function applyFontSize(size) {
  document.documentElement.setAttribute("data-fontsize", size);
  document.querySelectorAll("#fontSizePills .setting-pill").forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.size === size);
  });
}

function applyAnimations(enabled) {
  document.documentElement.classList.toggle("no-animations", !enabled);
  const toggle = document.getElementById("animationsToggle");
  const label = document.getElementById("animationsToggleLabel");
  if (toggle) toggle.checked = enabled;
  if (label) label.textContent = enabled ? "Activées" : "Désactivées";
}

function initSettings() {
  const nameInput = document.getElementById("nameInput");
  const photoInput = document.getElementById("photoInput");
  const avatarWrap = document.getElementById("settingsAvatarWrap");
  const accentDots = document.querySelectorAll(".accent-dot");
  const accentCustom = document.getElementById("accentCustomInput");
  const themePills = document.querySelectorAll("#themePills .setting-pill");
  const fontPills = document.querySelectorAll("#fontSizePills .setting-pill");
  const animationsToggle = document.getElementById("animationsToggle");

  if (!nameInput) return; // page pas présente

  const settings = getSettings();
  nameInput.value = settings.name;

  let nameSaveTimeout = null;
  nameInput.addEventListener("input", () => {
    applyName(nameInput.value || "Jade");
    clearTimeout(nameSaveTimeout);
    nameSaveTimeout = setTimeout(() => {
      const s = getSettings();
      s.name = nameInput.value.trim() || "Jade";
      saveSettings(s);
    }, 400);
  });

  avatarWrap?.addEventListener("click", () => photoInput?.click());

  photoInput?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      applyPhoto(dataUrl);
      const s = getSettings();
      s.photo = dataUrl;
      saveSettings(s);
    };
    reader.readAsDataURL(file);
  });

  accentDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const hex = dot.dataset.accent;
      applyAccent(hex);
      const s = getSettings();
      s.accent = hex;
      saveSettings(s);
    });
  });

  accentCustom?.addEventListener("input", () => {
    const hex = accentCustom.value;
    applyAccent(hex);
    const s = getSettings();
    s.accent = hex;
    saveSettings(s);
  });

  themePills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const theme = pill.dataset.theme;
      document.documentElement.setAttribute("data-theme", theme);
      localStorage.setItem("jade-theme", theme);
      updateThemeIcons(theme);
    });
  });

  fontPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const size = pill.dataset.size;
      applyFontSize(size);
      const s = getSettings();
      s.fontSize = size;
      saveSettings(s);
    });
  });

  animationsToggle?.addEventListener("change", () => {
    const enabled = animationsToggle.checked;
    applyAnimations(enabled);
    const s = getSettings();
    s.animations = enabled;
    saveSettings(s);
  });

  // Synchroniser l'état visuel initial des contrôles avec les préférences déjà enregistrées
  const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
  updateThemeIcons(currentTheme);
  if (settings.accent) applyAccent(settings.accent);
}
