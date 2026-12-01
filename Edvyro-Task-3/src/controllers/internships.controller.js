const { mapRowToInternship } = require("../db/database");
const { AppError } = require("../middleware/errorHandler");
const {
  parsePositiveIntId,
  validateListQuery,
} = require("../validators/internship.validator");

const SORT_CLAUSES = {
  featured: "featured DESC, stipend DESC, id DESC",
  newest: "id DESC",
  stipend_desc: "stipend DESC, id DESC",
  stipend_asc: "stipend ASC, id ASC",
  deadline_asc: "deadline ASC, id ASC",
};

function escapeLikePattern(text) {
  return text.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

function createInternshipsController(db) {
  const getByIdStmt = db.prepare("SELECT * FROM internships WHERE id = ?");

  function listInternships(req, res) {
    const { errors, filters } = validateListQuery(req.query);
    if (errors.length > 0) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "Invalid query parameters.",
        errors
      );
    }

    const conditions = [];
    const params = [];

    if (filters.domain) {
      conditions.push("domain = ?");
      params.push(filters.domain);
    }

    if (filters.workMode) {
      conditions.push("work_mode = ?");
      params.push(filters.workMode);
    }

    if (filters.status) {
      conditions.push("status = ?");
      params.push(filters.status);
    }

    if (filters.search) {
      const pattern = `%${escapeLikePattern(filters.search)}%`;
      conditions.push(
        "(title LIKE ? ESCAPE '\\' OR company LIKE ? ESCAPE '\\' OR location LIKE ? ESCAPE '\\' OR summary LIKE ? ESCAPE '\\' OR skills LIKE ? ESCAPE '\\')"
      );
      params.push(pattern, pattern, pattern, pattern, pattern);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const orderBy = SORT_CLAUSES[filters.sort] || SORT_CLAUSES.featured;
    const offset = (filters.page - 1) * filters.limit;

    const { total } = db
      .prepare(`SELECT COUNT(*) AS total FROM internships ${whereClause}`)
      .get(...params);

    const rows = db
      .prepare(
        `SELECT * FROM internships ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`
      )
      .all(...params, filters.limit, offset);

    const totalPages = Math.ceil(total / filters.limit);

    res.status(200).json({
      success: true,
      data: rows.map(mapRowToInternship),
      meta: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages,
        hasNextPage: filters.page < totalPages,
        hasPrevPage: filters.page > 1 && totalPages > 0,
      },
    });
  }

  function getInternshipById(req, res) {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      throw new AppError(
        400,
        "INVALID_ID",
        "Internship id must be a positive integer."
      );
    }

    const row = getByIdStmt.get(id);
    if (!row) {
      throw new AppError(
        404,
        "NOT_FOUND",
        `Internship with id ${id} was not found.`
      );
    }

    res.status(200).json({
      success: true,
      data: mapRowToInternship(row),
    });
  }

  return {
    listInternships,
    getInternshipById,
  };
}

module.exports = {
  createInternshipsController,
};
