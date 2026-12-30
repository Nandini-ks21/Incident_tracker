const HttpError = require('./HttpError');

// Rejects non-strings, which also blocks query injection such as { "$ne": null }
function requireText(value, field, { min = 1, max = 200 } = {}) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (text.length < min || text.length > max) {
    throw new HttpError(400, `${field} must be ${min}-${max} characters`);
  }
  return text;
}

function requireOneOf(value, allowed, field) {
  if (!allowed.includes(value)) {
    throw new HttpError(400, `${field} must be one of: ${allowed.join(', ')}`);
  }
  return value;
}

module.exports = { requireText, requireOneOf };
