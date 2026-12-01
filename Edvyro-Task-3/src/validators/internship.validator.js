const VALID_DOMAINS = [
  "Engineering",
  "Design",
  "Data & AI",
  "Product",
  "Marketing",
  "Cybersecurity",
];

const VALID_WORK_MODES = ["Remote", "Hybrid", "On-site"];
const VALID_STATUSES = ["open", "closed"];
const VALID_SORTS = [
  "featured",
  "newest",
  "stipend_desc",
  "stipend_asc",
  "deadline_asc",
];

function parsePositiveIntId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    return null;
  }
  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

function validateListQuery(query) {
  const errors = [];
  const filters = {
    page: 1,
    limit: 6,
    search: "",
    domain: null,
    workMode: null,
    status: null,
    sort: "featured",
  };

  if (query.page !== undefined) {
    const page = Number(query.page);
    if (!Number.isInteger(page) || page < 1) {
      errors.push({ field: "page", message: "page must be an integer >= 1." });
    } else {
      filters.page = page;
    }
  }

  if (query.limit !== undefined) {
    const limit = Number(query.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      errors.push({
        field: "limit",
        message: "limit must be an integer between 1 and 50.",
      });
    } else {
      filters.limit = limit;
    }
  }

  if (query.search !== undefined) {
    if (typeof query.search !== "string" || query.search.trim().length > 80) {
      errors.push({
        field: "search",
        message: "search must be a string up to 80 characters.",
      });
    } else {
      filters.search = query.search.trim();
    }
  }

  if (query.domain !== undefined && query.domain !== "") {
    if (!VALID_DOMAINS.includes(query.domain)) {
      errors.push({
        field: "domain",
        message: `domain must be one of: ${VALID_DOMAINS.join(", ")}.`,
      });
    } else {
      filters.domain = query.domain;
    }
  }

  if (query.workMode !== undefined && query.workMode !== "") {
    if (!VALID_WORK_MODES.includes(query.workMode)) {
      errors.push({
        field: "workMode",
        message: `workMode must be one of: ${VALID_WORK_MODES.join(", ")}.`,
      });
    } else {
      filters.workMode = query.workMode;
    }
  }

  if (query.status !== undefined && query.status !== "") {
    if (!VALID_STATUSES.includes(query.status)) {
      errors.push({
        field: "status",
        message: `status must be one of: ${VALID_STATUSES.join(", ")}.`,
      });
    } else {
      filters.status = query.status;
    }
  }

  if (query.sort !== undefined && query.sort !== "") {
    if (!VALID_SORTS.includes(query.sort)) {
      errors.push({
        field: "sort",
        message: `sort must be one of: ${VALID_SORTS.join(", ")}.`,
      });
    } else {
      filters.sort = query.sort;
    }
  }

  return { errors, filters };
}

module.exports = {
  VALID_DOMAINS,
  VALID_WORK_MODES,
  VALID_STATUSES,
  VALID_SORTS,
  parsePositiveIntId,
  validateListQuery,
};
