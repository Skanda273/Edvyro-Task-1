(() => {
  "use strict";

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_PATTERN = /^[+\d\s()-]{7,20}$/;

  const state = {
    internships: [],
    meta: { page: 1, limit: 6, total: 0, totalPages: 0, hasNextPage: false, hasPrevPage: false },
    search: "",
    domain: "",
    workMode: "",
    sort: "featured",
    page: 1,
    loading: true,
    error: null,
    simulateFailure: false,
    appliedIds: new Set(),
    lastFocusedEl: null,
  };

  let searchDebounceTimer = null;

  const els = {
    totalRolesCount: document.getElementById("total-roles-count"),
    appliedCount: document.getElementById("applied-count"),
    searchInput: document.getElementById("search-input"),
    clearSearchBtn: document.getElementById("clear-search-btn"),
    domainFilter: document.getElementById("domain-filter"),
    modeFilter: document.getElementById("mode-filter"),
    sortSelect: document.getElementById("sort-select"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    resultsStatus: document.getElementById("results-status"),
    loadingState: document.getElementById("loading-state"),
    errorState: document.getElementById("error-state"),
    errorMessage: document.getElementById("error-message"),
    retryLoadBtn: document.getElementById("retry-load-btn"),
    emptyState: document.getElementById("empty-state"),
    emptyResetBtn: document.getElementById("empty-reset-btn"),
    internshipGrid: document.getElementById("internship-grid"),
    paginationNav: document.getElementById("pagination-nav"),
    prevPageBtn: document.getElementById("prev-page-btn"),
    nextPageBtn: document.getElementById("next-page-btn"),
    pageIndicator: document.getElementById("page-indicator"),
    simulateErrorBtn: document.getElementById("simulate-error-btn"),
    applyModal: document.getElementById("apply-modal"),
    applyRoleBadge: document.getElementById("apply-role-badge"),
    applyModalTitle: document.getElementById("apply-modal-title"),
    applyRoleSubtitle: document.getElementById("apply-role-subtitle"),
    modalCloseBtn: document.getElementById("modal-close-btn"),
    cancelApplyBtn: document.getElementById("cancel-apply-btn"),
    formAlert: document.getElementById("form-alert"),
    formSuccess: document.getElementById("form-success"),
    successMessage: document.getElementById("success-message"),
    applicationForm: document.getElementById("application-form"),
    internshipIdInput: document.getElementById("internship-id-input"),
    applicantName: document.getElementById("applicant-name"),
    applicantEmail: document.getElementById("applicant-email"),
    applicantPhone: document.getElementById("applicant-phone"),
    portfolioUrl: document.getElementById("portfolio-url"),
    coverNote: document.getElementById("cover-note"),
    coverNoteCounter: document.getElementById("cover-note-counter"),
    consentCheckbox: document.getElementById("consent-checkbox"),
    submitApplyBtn: document.getElementById("submit-apply-btn"),
  };

  const fieldElements = {
    applicantName: els.applicantName,
    applicantEmail: els.applicantEmail,
    phone: els.applicantPhone,
    portfolioUrl: els.portfolioUrl,
    coverNote: els.coverNote,
    consentAccepted: els.consentCheckbox,
  };

  function isSafeHttpUrl(rawUrl) {
    try {
      const parsed = new URL(rawUrl.trim());
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }

  function formatStipend(amount) {
    return `\u20B9${Number(amount).toLocaleString("en-IN")} / mo`;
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

  function buildCard(item) {
    const isClosed = item.status !== "open";
    const isApplied = state.appliedIds.has(item.id);

    const article = document.createElement("article");
    article.className = "internship-card";

    const top = document.createElement("div");
    top.className = "card-top";

    const badges = document.createElement("div");
    badges.className = "badge-group";

    const domainBadge = document.createElement("span");
    domainBadge.className = "badge";
    domainBadge.textContent = item.domain;
    badges.appendChild(domainBadge);

    if (isClosed) {
      const closedBadge = document.createElement("span");
      closedBadge.className = "badge badge--closed";
      closedBadge.textContent = "Closed";
      badges.appendChild(closedBadge);
    } else if (isApplied) {
      const appliedBadge = document.createElement("span");
      appliedBadge.className = "badge badge--applied";
      appliedBadge.textContent = "Applied";
      badges.appendChild(appliedBadge);
    }

    const modeTag = document.createElement("span");
    modeTag.className = "mode-tag";
    modeTag.textContent = item.workMode;

    top.append(badges, modeTag);

    const heading = document.createElement("div");
    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = item.title;

    const company = document.createElement("p");
    company.className = "card-company";
    company.textContent = `${item.company} \u2022 ${item.location}`;
    heading.append(title, company);

    const meta = document.createElement("dl");
    meta.className = "card-meta";
    meta.append(
      createMetaItem("Stipend", formatStipend(item.stipend)),
      createMetaItem("Duration", `${item.durationMonths} months`),
      createMetaItem("Deadline", formatDeadline(item.deadline)),
      createMetaItem("Status", isClosed ? "Closed" : "Open")
    );

    const summary = document.createElement("p");
    summary.className = "card-summary";
    summary.textContent = item.summary;

    const skills = document.createElement("ul");
    skills.className = "skills-list";
    (item.skills || []).forEach((skill) => {
      const li = document.createElement("li");
      li.className = "skill-pill";
      li.textContent = skill;
      skills.appendChild(li);
    });

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const applyBtn = document.createElement("button");
    applyBtn.type = "button";
    applyBtn.className = "btn btn-primary";
    applyBtn.disabled = isClosed || isApplied;
    if (isClosed) {
      applyBtn.textContent = "Applications closed";
    } else if (isApplied) {
      applyBtn.textContent = "Applied in this session";
    } else {
      applyBtn.textContent = "Apply now";
      applyBtn.addEventListener("click", (event) => {
        openApplyModal(item, event.currentTarget);
      });
    }

    actions.appendChild(applyBtn);
    article.append(top, heading, meta, summary, skills, actions);
    return article;
  }

  function render() {
    els.clearSearchBtn.hidden = state.search.length === 0;
    els.totalRolesCount.textContent = String(state.meta.total || 0);
    els.appliedCount.textContent = String(state.appliedIds.size);

    if (state.loading) {
      els.loadingState.hidden = false;
      els.errorState.hidden = true;
      els.emptyState.hidden = true;
      els.paginationNav.hidden = true;
      els.internshipGrid.replaceChildren();
      els.resultsStatus.textContent = "Loading internships from API\u2026";
      return;
    }

    els.loadingState.hidden = true;

    if (state.error) {
      els.errorState.hidden = false;
      els.errorMessage.textContent = state.error;
      els.emptyState.hidden = true;
      els.paginationNav.hidden = true;
      els.internshipGrid.replaceChildren();
      els.resultsStatus.textContent = "Failed to load internships.";
      return;
    }

    els.errorState.hidden = true;

    if (state.internships.length === 0) {
      els.emptyState.hidden = false;
      els.paginationNav.hidden = true;
      els.internshipGrid.replaceChildren();
      els.resultsStatus.textContent = "Showing 0 internships";
      return;
    }

    els.emptyState.hidden = true;

    const fragment = document.createDocumentFragment();
    state.internships.forEach((item) => {
      fragment.appendChild(buildCard(item));
    });
    els.internshipGrid.replaceChildren(fragment);

    els.resultsStatus.textContent = `Showing ${state.internships.length} of ${state.meta.total} internships (Page ${state.meta.page} of ${Math.max(1, state.meta.totalPages)})`;

    if (state.meta.totalPages > 1) {
      els.paginationNav.hidden = false;
      els.pageIndicator.textContent = `Page ${state.meta.page} of ${state.meta.totalPages}`;
      els.prevPageBtn.disabled = !state.meta.hasPrevPage;
      els.nextPageBtn.disabled = !state.meta.hasNextPage;
    } else {
      els.paginationNav.hidden = true;
    }
  }

  async function fetchInternships() {
    state.loading = true;
    state.error = null;
    render();

    if (state.simulateFailure) {
      state.simulateFailure = false;
      await new Promise((resolve) => setTimeout(resolve, 250));
      state.loading = false;
      state.error =
        "Simulated API outage: Unable to fetch /api/internships. Click Retry loading to recover.";
      render();
      return;
    }

    const params = new URLSearchParams({
      page: String(state.page),
      limit: String(state.meta.limit),
      sort: state.sort,
    });
    if (state.search.trim()) params.set("search", state.search.trim());
    if (state.domain) params.set("domain", state.domain);
    if (state.workMode) params.set("workMode", state.workMode);

    try {
      const response = await fetch(`/api/internships?${params.toString()}`, {
        headers: { Accept: "application/json" },
      });
      const payload = await response.json();

      if (!response.ok || !payload.success) {
        throw new Error(
          payload?.error?.message || `API returned status ${response.status}`
        );
      }

      state.internships = payload.data || [];
      state.meta = payload.meta || state.meta;
      state.loading = false;
      state.error = null;
      render();
    } catch (err) {
      state.loading = false;
      state.error = `API request failed: ${err.message}`;
      render();
    }
  }

  function clearFieldErrors() {
    els.formAlert.hidden = true;
    els.formAlert.textContent = "";
    Object.entries(fieldElements).forEach(([field, el]) => {
      el.removeAttribute("aria-invalid");
      const errEl = document.getElementById(`error-${field}`);
      if (errEl) {
        errEl.hidden = true;
        errEl.textContent = "";
      }
    });
  }

  function applyFieldErrors(details) {
    let firstInvalidEl = null;
    details.forEach(({ field, message }) => {
      const inputEl = fieldElements[field];
      const errEl = document.getElementById(`error-${field}`);
      if (inputEl) {
        inputEl.setAttribute("aria-invalid", "true");
        if (!firstInvalidEl) firstInvalidEl = inputEl;
      }
      if (errEl) {
        errEl.textContent = message;
        errEl.hidden = false;
      }
    });
    if (firstInvalidEl) {
      firstInvalidEl.focus();
    }
  }

  function validateClientForm() {
    const errors = [];
    const name = els.applicantName.value.trim();
    const email = els.applicantEmail.value.trim();
    const phone = els.applicantPhone.value.trim();
    const portfolioUrl = els.portfolioUrl.value.trim();
    const coverNote = els.coverNote.value.trim();
    const consentAccepted = els.consentCheckbox.checked;

    if (name.length < 2 || name.length > 80) {
      errors.push({
        field: "applicantName",
        message: "Full name must be between 2 and 80 characters.",
      });
    }
    if (!EMAIL_PATTERN.test(email) || email.length > 120) {
      errors.push({
        field: "applicantEmail",
        message: "Enter a valid email address.",
      });
    }
    const digitCount = phone.replace(/\D/g, "").length;
    if (!PHONE_PATTERN.test(phone) || digitCount < 7) {
      errors.push({
        field: "phone",
        message: "Enter a valid phone number (at least 7 digits).",
      });
    }
    if (!isSafeHttpUrl(portfolioUrl) || portfolioUrl.length > 300) {
      errors.push({
        field: "portfolioUrl",
        message: "Enter a valid URL starting with http:// or https://.",
      });
    }
    if (coverNote.length < 20 || coverNote.length > 1000) {
      errors.push({
        field: "coverNote",
        message: "Cover note must be between 20 and 1000 characters.",
      });
    }
    if (!consentAccepted) {
      errors.push({
        field: "consentAccepted",
        message: "Please confirm that your application details are accurate.",
      });
    }

    return {
      errors,
      payload: {
        internshipId: Number(els.internshipIdInput.value),
        applicantName: name,
        applicantEmail: email,
        phone,
        portfolioUrl,
        coverNote,
        consentAccepted,
      },
    };
  }

  function openApplyModal(item, triggerEl) {
    state.lastFocusedEl = triggerEl || document.activeElement;
    els.applicationForm.reset();
    els.coverNoteCounter.textContent = "0 / 1000";
    clearFieldErrors();
    els.formSuccess.hidden = true;
    els.applicationForm.hidden = false;
    els.submitApplyBtn.disabled = false;
    els.submitApplyBtn.textContent = "Submit Application";

    els.internshipIdInput.value = String(item.id);
    els.applyRoleBadge.textContent = `${item.domain} \u2022 ${item.workMode}`;
    els.applyModalTitle.textContent = `Apply: ${item.title}`;
    els.applyRoleSubtitle.textContent = `${item.company} \u2014 ${item.location}`;

    if (typeof els.applyModal.showModal === "function") {
      els.applyModal.showModal();
      els.applicantName.focus();
    }
  }

  function closeApplyModal() {
    if (els.applyModal.open) {
      els.applyModal.close();
    }
    if (
      state.lastFocusedEl &&
      typeof state.lastFocusedEl.focus === "function"
    ) {
      state.lastFocusedEl.focus();
    }
    state.lastFocusedEl = null;
  }

  async function handleApplicationSubmit(event) {
    event.preventDefault();
    clearFieldErrors();

    const { errors, payload } = validateClientForm();
    if (errors.length > 0) {
      applyFieldErrors(errors);
      return;
    }

    els.submitApplyBtn.disabled = true;
    els.submitApplyBtn.textContent = "Submitting\u2026";

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const apiError = result?.error || {};
        if (Array.isArray(apiError.details) && apiError.details.length > 0) {
          applyFieldErrors(apiError.details);
        }
        els.formAlert.textContent =
          apiError.message || "Could not submit your application. Please review and try again.";
        els.formAlert.hidden = false;
        els.submitApplyBtn.disabled = false;
        els.submitApplyBtn.textContent = "Submit Application";
        return;
      }

      const receipt = result.data;
      state.appliedIds.add(receipt.internshipId);
      els.applicationForm.hidden = true;
      els.formSuccess.hidden = false;
      els.successMessage.textContent = `Receipt #${receipt.applicationId}: Your application for ${receipt.roleTitle} at ${receipt.company} has been securely saved.`;
      render();
    } catch {
      els.formAlert.textContent =
        "Network error while submitting. Your details are preserved — please retry.";
      els.formAlert.hidden = false;
      els.submitApplyBtn.disabled = false;
      els.submitApplyBtn.textContent = "Submit Application";
    }
  }

  function resetFilters() {
    state.search = "";
    state.domain = "";
    state.workMode = "";
    state.sort = "featured";
    state.page = 1;

    els.searchInput.value = "";
    els.domainFilter.value = "";
    els.modeFilter.value = "";
    els.sortSelect.value = "featured";
    fetchInternships();
  }

  function bindEvents() {
    els.searchInput.addEventListener("input", (event) => {
      state.search = event.target.value;
      state.page = 1;
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(fetchInternships, 220);
    });

    els.clearSearchBtn.addEventListener("click", () => {
      state.search = "";
      state.page = 1;
      els.searchInput.value = "";
      fetchInternships();
      els.searchInput.focus();
    });

    els.domainFilter.addEventListener("change", (event) => {
      state.domain = event.target.value;
      state.page = 1;
      fetchInternships();
    });

    els.modeFilter.addEventListener("change", (event) => {
      state.workMode = event.target.value;
      state.page = 1;
      fetchInternships();
    });

    els.sortSelect.addEventListener("change", (event) => {
      state.sort = event.target.value;
      state.page = 1;
      fetchInternships();
    });

    els.resetFiltersBtn.addEventListener("click", resetFilters);
    els.emptyResetBtn.addEventListener("click", resetFilters);
    els.retryLoadBtn.addEventListener("click", fetchInternships);

    els.simulateErrorBtn.addEventListener("click", () => {
      state.simulateFailure = true;
      fetchInternships();
    });

    els.prevPageBtn.addEventListener("click", () => {
      if (state.meta.hasPrevPage) {
        state.page -= 1;
        fetchInternships();
      }
    });

    els.nextPageBtn.addEventListener("click", () => {
      if (state.meta.hasNextPage) {
        state.page += 1;
        fetchInternships();
      }
    });

    els.coverNote.addEventListener("input", () => {
      els.coverNoteCounter.textContent = `${els.coverNote.value.length} / 1000`;
    });

    els.applicationForm.addEventListener("submit", handleApplicationSubmit);
    els.modalCloseBtn.addEventListener("click", closeApplyModal);
    els.cancelApplyBtn.addEventListener("click", closeApplyModal);
    els.applyModal.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeApplyModal();
    });
  }

  bindEvents();
  fetchInternships();
})();
