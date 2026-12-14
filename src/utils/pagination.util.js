const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

function parseListQuery(query) {
  const page = query.page === undefined ? DEFAULT_PAGE : Number(query.page);
  const limit = query.limit === undefined ? DEFAULT_LIMIT : Number(query.limit);
  const errors = [];

  if (!Number.isInteger(page) || page < 1) {
    errors.push('page must be a positive integer');
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    errors.push(`limit must be an integer between 1 and ${MAX_LIMIT}`);
  }

  if (query.maxDuration !== undefined) {
    const max = Number(query.maxDuration);
    if (!Number.isInteger(max) || max < 1) {
      errors.push('maxDuration must be a positive integer');
    }
  }

  return { page, limit, errors };
}

function paginate(items, page, limit) {
  const total = items.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;

  return {
    data: items.slice(start, start + limit),
    meta: { page, limit, total, totalPages },
  };
}

module.exports = { DEFAULT_PAGE, DEFAULT_LIMIT, MAX_LIMIT, parseListQuery, paginate };
