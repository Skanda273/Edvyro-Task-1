(() => {
  "use strict";

  const STORAGE_KEYS = {
    saved: "internboard_saved_ids_v1",
    applied: "internboard_applied_ids_v1",
  };

  const DOMAIN_CLASS_MAP = {
    Engineering: "badge--domain-engineering",
    Design: "badge--domain-design",
    "Data & AI": "badge--domain-data",
    Product: "badge--domain-product",
    Marketing: "badge--domain-marketing",
    Cybersecurity: "badge--domain-cybersecurity",
  };

  const ALLOWED_SEARCH_PATTERN = /^[a-zA-Z0-9\s.+/#&'-]*$/;

  const state = {
    internships: [],
    search: "",
    domain: "all",
    mode: "all",
    sort: "featured",
    savedOnly: false,
    savedIds: loadStoredIdSet(STORAGE_KEYS.saved),
    appliedIds: loadStoredIdSet(STORAGE_KEYS.applied),
    loading: true,
    error: null,
    activeModalId: null,
    lastFocusedElement: null,
  };

  // DOM References
  const els = {
    totalRolesCount: document.getElementById("total-roles-count"),
    headerSavedCount: document.getElementById("header-saved-count"),
    searchInput: document.getElementById("search-input"),
    clearSearchBtn: document.getElementById("clear-search-btn"),
    domainFilter: document.getElementById("domain-filter"),
    modeFilter: document.getElementById("mode-filter"),
    sortSelect: document.getElementById("sort-select"),
    savedOnlyBtn: document.getElementById("saved-only-btn"),
    savedOnlyCount: document.getElementById("saved-only-count"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    domainChips: document.getElementById("domain-chips"),
    resultsStatus: document.getElementById("results-status"),
    loadingState: document.getElementById("loading-state"),
    errorState: document.getElementById("error-state"),
    errorMessage: document.getElementById("error-message"),
    retryLoadBtn: document.getElementById("retry-load-btn"),
    emptyState: document.getElementById("empty-state"),
    emptyMessage: document.getElementById("empty-message"),
    emptyResetBtn: document.getElementById("empty-reset-btn"),
    validationBanner: document.getElementById("validation-banner"),
    validationMessage: document.getElementById("validation-message"),
    clearValidationBtn: document.getElementById("clear-validation-btn"),
    internshipGrid: document.getElementById("internship-grid"),
    simulateErrorBtn: document.getElementById("simulate-error-btn"),
    detailModal: document.getElementById("detail-modal"),
    modalCloseBtn: document.getElementById("modal-close-btn"),
    modalDomain: document.getElementById("modal-domain"),
    modalTitle: document.getElementById("modal-title"),
    modalCompany: document.getElementById("modal-company"),
    modalMeta: document.getElementById("modal-meta"),
    modalSummary: document.getElementById("modal-summary"),
    modalResponsibilities: document.getElementById("modal-responsibilities"),
    modalRequirements: document.getElementById("modal-requirements"),
    modalSkills: document.getElementById("modal-skills"),
    modalApplyStatus: document.getElementById("modal-apply-status"),
    modalSaveBtn: document.getElementById("modal-save-btn"),
    modalApplyBtn: document.getElementById("modal-apply-btn"),
  };

  function loadStoredIdSet(key) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? new Set(parsed) : new Set();
    } catch {
      return new Set();
    }
  }

  function persistIdSet(key, idSet) {
    try {
      window.localStorage.setItem(key, JSON.stringify(Array.from(idSet)));
    } catch {
      // Ignore storage quota or private browsing errors gracefully.
    }
  }

  function formatDeadline(isoDate) {
    const parsed = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function getDomainBadgeClass(domain) {
    return DOMAIN_CLASS_MAP[domain] || "badge--domain-engineering";
  }

  function createMetaItem(label, value) {
    const wrapper = document.createElement("div");
    wrapper.className = "card-meta-item";

    const dt = document.createElement("dt");
    dt.textContent = label;

    const dd = document.createElement("dd");
    dd.textContent = value;

    wrapper.append(dt, dd);
    return wrapper;
  }

  function updateSavedCounters() {
    const count = state.savedIds.size;
    els.headerSavedCount.textContent = String(count);
    els.savedOnlyCount.textContent = String(count);
  }

  function syncDomainControls(domain) {
    state.domain = domain;
    els.domainFilter.value = domain;

    const chipButtons = els.domainChips.querySelectorAll(".chip-btn");
    chipButtons.forEach((btn) => {
      const isSelected = btn.dataset.domain === domain;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });
  }

  function validateSearchQuery(rawQuery) {
    const trimmed = rawQuery.trim();
    if (!ALLOWED_SEARCH_PATTERN.test(trimmed)) {
      return "Special symbols like <, >, {, } are not allowed in search queries.";
    }
    return null;
  }

  function getFilteredInternships() {
    const query = state.search.trim().toLowerCase();

    const filtered = state.internships.filter((item) => {
      if (state.domain !== "all" && item.domain !== state.domain) {
        return false;
      }
      if (state.mode !== "all" && item.workMode !== state.mode) {
        return false;
      }
      if (state.savedOnly && !state.savedIds.has(item.id)) {
        return false;
      }
      if (query) {
        const haystack = [
          item.title,
          item.company,
          item.domain,
          item.location,
          item.workMode,
          item.summary,
          ...(item.skills || []),
        ]
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (state.sort) {
        case "stipend-desc":
          return (b.stipend || 0) - (a.stipend || 0);
        case "deadline-asc":
          return a.deadline.localeCompare(b.deadline);
        case "duration-asc":
          return (a.durationMonths || 0) - (b.durationMonths || 0);
        case "featured":
        default:
          if (Boolean(b.featured) !== Boolean(a.featured)) {
            return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
          }
          return (b.stipend || 0) - (a.stipend || 0);
      }
    });

    return sorted;
  }

  function buildInternshipCard(item) {
    const isSaved = state.savedIds.has(item.id);
    const isApplied = state.appliedIds.has(item.id);

    const article = document.createElement("article");
    article.className = "internship-card";
    article.setAttribute("aria-labelledby", `title-${item.id}`);

    // Top row: domain & featured badges + work mode
    const cardTop = document.createElement("div");
    cardTop.className = "card-top";

    const badgeGroup = document.createElement("div");
    badgeGroup.className = "badge-group";

    const domainBadge = document.createElement("span");
    domainBadge.className = `badge ${getDomainBadgeClass(item.domain)}`;
    domainBadge.textContent = item.domain;
    badgeGroup.appendChild(domainBadge);

    if (item.featured) {
      const featuredBadge = document.createElement("span");
      featuredBadge.className = "badge badge--featured";
      featuredBadge.textContent = "Featured";
      badgeGroup.appendChild(featuredBadge);
    }

    const modeTag = document.createElement("span");
    modeTag.className = "mode-tag";
    modeTag.textContent = item.workMode;

    cardTop.append(badgeGroup, modeTag);

    // Role Title & Company
    const headerGroup = document.createElement("div");
    const title = document.createElement("h3");
    title.className = "card-title";
    title.id = `title-${item.id}`;
    title.textContent = item.title;

    const company = document.createElement("p");
    company.className = "card-company";
    company.textContent = `${item.company} \u2022 ${item.location}`;

    headerGroup.append(title, company);

    // Key Metadata
    const metaList = document.createElement("dl");
    metaList.className = "card-meta";
    metaList.append(
      createMetaItem("Stipend", item.stipendDisplay),
      createMetaItem("Duration", item.duration),
      createMetaItem("Apply by", formatDeadline(item.deadline)),
      createMetaItem("Status", isApplied ? "Applied" : "Open")
    );

    // Summary
    const summary = document.createElement("p");
    summary.className = "card-summary";
    summary.textContent = item.summary;

    // Skills
    const skillsList = document.createElement("ul");
    skillsList.className = "skills-list";
    skillsList.setAttribute("aria-label", "Required skills");
    (item.skills || []).forEach((skill) => {
      const li = document.createElement("li");
      li.className = "skill-pill";
      li.textContent = skill;
      skillsList.appendChild(li);
    });

    // Actions
    const actions = document.createElement("div");
    actions.className = "card-actions";

    const detailsBtn = document.createElement("button");
    detailsBtn.type = "button";
    detailsBtn.className = "btn btn-secondary btn-details";
    detailsBtn.textContent = "View details";
    detailsBtn.setAttribute(
      "aria-label",
      `View details for ${item.title} at ${item.company}`
    );
    detailsBtn.addEventListener("click", (event) => {
      openDetailModal(item.id, event.currentTarget);
    });

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn btn-toggle";
    saveBtn.setAttribute("aria-pressed", String(isSaved));
    saveBtn.setAttribute(
      "aria-label",
      `${isSaved ? "Remove from saved" : "Save"} ${item.title} at ${item.company}`
    );
    saveBtn.textContent = isSaved ? "Saved" : "Save";
    saveBtn.addEventListener("click", () => {
      toggleSaveInternship(item.id);
    });

    actions.append(detailsBtn, saveBtn);
    article.append(
      cardTop,
      headerGroup,
      metaList,
      summary,
      skillsList,
      actions
    );

    return article;
  }

  function render() {
    updateSavedCounters();
    els.totalRolesCount.textContent = String(state.internships.length);
    els.clearSearchBtn.hidden = state.search.length === 0;
    els.savedOnlyBtn.setAttribute("aria-pressed", String(state.savedOnly));

    const validationError = validateSearchQuery(state.search);
    if (validationError) {
      els.validationBanner.hidden = false;
      els.validationMessage.textContent = validationError;
    } else {
      els.validationBanner.hidden = true;
      els.validationMessage.textContent = "";
    }

    // Loading state
    if (state.loading) {
      els.loadingState.hidden = false;
      els.errorState.hidden = true;
      els.emptyState.hidden = true;
      els.internshipGrid.replaceChildren();
      els.resultsStatus.textContent = "Loading internships\u2026";
      return;
    }

    els.loadingState.hidden = true;

    // Error state
    if (state.error) {
      els.errorState.hidden = false;
      els.errorMessage.textContent = state.error;
      els.emptyState.hidden = true;
      els.internshipGrid.replaceChildren();
      els.resultsStatus.textContent = "Unable to load internships.";
      return;
    }

    els.errorState.hidden = true;

    // Validation block prevents misleading partial matches
    if (validationError) {
      els.internshipGrid.replaceChildren();
      els.emptyState.hidden = true;
      els.resultsStatus.textContent = "Please fix the search input to view results.";
      return;
    }

    const results = getFilteredInternships();

    if (results.length === 0) {
      els.internshipGrid.replaceChildren();
      els.emptyState.hidden = false;

      if (state.savedOnly && state.savedIds.size === 0) {
        els.emptyMessage.textContent =
          "You have not saved any internships yet. Save a role to review it here.";
      } else if (state.search.trim()) {
        els.emptyMessage.textContent = `No internships matched "${state.search.trim()}" with the current filters.`;
      } else {
        els.emptyMessage.textContent =
          "No internships match the selected domain and work mode filters.";
      }

      els.resultsStatus.textContent = `Showing 0 of ${state.internships.length} internships`;
      return;
    }

    els.emptyState.hidden = true;

    const fragment = document.createDocumentFragment();
    results.forEach((item) => {
      fragment.appendChild(buildInternshipCard(item));
    });
    els.internshipGrid.replaceChildren(fragment);

    const roleWord = results.length === 1 ? "internship" : "internships";
    els.resultsStatus.textContent = `Showing ${results.length} of ${state.internships.length} ${roleWord}`;
  }

  function toggleSaveInternship(id) {
    if (state.savedIds.has(id)) {
      state.savedIds.delete(id);
    } else {
      state.savedIds.add(id);
    }
    persistIdSet(STORAGE_KEYS.saved, state.savedIds);
    render();

    if (state.activeModalId === id) {
      syncModalActionButtons(id);
    }
  }

  function syncModalActionButtons(id) {
    const isSaved = state.savedIds.has(id);
    const isApplied = state.appliedIds.has(id);

    els.modalSaveBtn.setAttribute("aria-pressed", String(isSaved));
    els.modalSaveBtn.textContent = isSaved ? "Saved" : "Save role";

    els.modalApplyBtn.disabled = isApplied;
    els.modalApplyBtn.textContent = isApplied ? "Application submitted" : "Apply now";

    if (isApplied) {
      els.modalApplyStatus.hidden = false;
      els.modalApplyStatus.textContent =
        "Your interest has been recorded locally for this demo role.";
    } else {
      els.modalApplyStatus.hidden = true;
      els.modalApplyStatus.textContent = "";
    }
  }

  function populateList(container, items) {
    const fragment = document.createDocumentFragment();
    items.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      fragment.appendChild(li);
    });
    container.replaceChildren(fragment);
  }

  function openDetailModal(id, triggerEl) {
    const item = state.internships.find((entry) => entry.id === id);
    if (!item) return;

    state.activeModalId = id;
    state.lastFocusedElement = triggerEl || document.activeElement;

    els.modalDomain.className = `badge ${getDomainBadgeClass(item.domain)}`;
    els.modalDomain.textContent = `${item.domain} \u2022 ${item.workMode}`;
    els.modalTitle.textContent = item.title;
    els.modalCompany.textContent = `${item.company} \u2014 ${item.location}`;
    els.modalSummary.textContent = item.summary;

    const metaFrag = document.createDocumentFragment();
    metaFrag.append(
      createMetaItem("Stipend", item.stipendDisplay),
      createMetaItem("Duration", item.duration),
      createMetaItem("Work Mode", item.workMode),
      createMetaItem("Deadline", formatDeadline(item.deadline))
    );
    els.modalMeta.replaceChildren(metaFrag);

    populateList(els.modalResponsibilities, item.responsibilities || []);
    populateList(els.modalRequirements, item.requirements || []);

    const skillsFrag = document.createDocumentFragment();
    (item.skills || []).forEach((skill) => {
      const li = document.createElement("li");
      li.className = "skill-pill";
      li.textContent = skill;
      skillsFrag.appendChild(li);
    });
    els.modalSkills.replaceChildren(skillsFrag);

    syncModalActionButtons(id);

    if (typeof els.detailModal.showModal === "function") {
      els.detailModal.showModal();
      els.modalCloseBtn.focus();
    }
  }

  function closeDetailModal() {
    if (els.detailModal.open) {
      els.detailModal.close();
    }
    state.activeModalId = null;
    if (
      state.lastFocusedElement &&
      typeof state.lastFocusedElement.focus === "function"
    ) {
      state.lastFocusedElement.focus();
    }
    state.lastFocusedElement = null;
  }

  function resetAllFilters() {
    state.search = "";
    state.mode = "all";
    state.sort = "featured";
    state.savedOnly = false;

    els.searchInput.value = "";
    els.modeFilter.value = "all";
    els.sortSelect.value = "featured";
    syncDomainControls("all");
    render();
  }

  async function loadInternships({ simulateError = false } = {}) {
    state.loading = true;
    state.error = null;
    render();

    if (simulateError) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      state.loading = false;
      state.error =
        "Simulated network error: Could not reach data/internships.json. Click Retry loading to recover.";
      render();
      return;
    }

    try {
      const response = await fetch("./data/internships.json", {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error("Internship dataset format is invalid.");
      }

      state.internships = data;
      state.loading = false;
      state.error = null;
      render();
    } catch (err) {
      // Allow opening index.html directly via file:// without a local server.
      if (
        window.location.protocol === "file:" &&
        Array.isArray(window.__INTERNSHIP_FALLBACK__)
      ) {
        state.internships = window.__INTERNSHIP_FALLBACK__;
        state.loading = false;
        state.error = null;
        render();
        return;
      }

      state.loading = false;
      state.error = `Could not load internship records (${err.message}). Please check your connection and try again.`;
      render();
    }
  }

  function bindEvents() {
    els.searchInput.addEventListener("input", (event) => {
      state.search = event.target.value;
      render();
    });

    els.clearSearchBtn.addEventListener("click", () => {
      state.search = "";
      els.searchInput.value = "";
      render();
      els.searchInput.focus();
    });

    els.clearValidationBtn.addEventListener("click", () => {
      state.search = "";
      els.searchInput.value = "";
      render();
      els.searchInput.focus();
    });

    els.domainFilter.addEventListener("change", (event) => {
      syncDomainControls(event.target.value);
      render();
    });

    els.domainChips.addEventListener("click", (event) => {
      const btn = event.target.closest(".chip-btn");
      if (!btn) return;
      syncDomainControls(btn.dataset.domain || "all");
      render();
    });

    els.modeFilter.addEventListener("change", (event) => {
      state.mode = event.target.value;
      render();
    });

    els.sortSelect.addEventListener("change", (event) => {
      state.sort = event.target.value;
      render();
    });

    els.savedOnlyBtn.addEventListener("click", () => {
      state.savedOnly = !state.savedOnly;
      render();
    });

    els.resetFiltersBtn.addEventListener("click", () => {
      resetAllFilters();
      els.searchInput.focus();
    });

    els.emptyResetBtn.addEventListener("click", () => {
      resetAllFilters();
      els.searchInput.focus();
    });

    els.retryLoadBtn.addEventListener("click", () => {
      loadInternships();
    });

    els.simulateErrorBtn.addEventListener("click", () => {
      loadInternships({ simulateError: true });
    });

    // Modal controls & accessible focus restoration
    els.modalCloseBtn.addEventListener("click", closeDetailModal);

    els.detailModal.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeDetailModal();
    });

    els.detailModal.addEventListener("click", (event) => {
      if (event.target === els.detailModal) {
        closeDetailModal();
      }
    });

    els.modalSaveBtn.addEventListener("click", () => {
      if (state.activeModalId) {
        toggleSaveInternship(state.activeModalId);
      }
    });

    els.modalApplyBtn.addEventListener("click", () => {
      if (!state.activeModalId) return;
      state.appliedIds.add(state.activeModalId);
      persistIdSet(STORAGE_KEYS.applied, state.appliedIds);
      syncModalActionButtons(state.activeModalId);
      render();
    });

    // Global keyboard shortcut: '/' focuses search when not typing in form fields
    document.addEventListener("keydown", (event) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        return;
      }
      if (els.detailModal.open) return;
      event.preventDefault();
      els.searchInput.focus();
    });
  }

  bindEvents();
  loadInternships();
})();
