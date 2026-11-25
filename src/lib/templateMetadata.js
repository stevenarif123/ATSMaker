// Shared export formatting helpers

// Helper to normalize text - remove extra newlines and whitespace
export const normalizeText = (text) => {
  if (!text) return '';
  return text.replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
};

// Helper to format date range
export const formatDateRange = (startDate, endDate, isCurrent) => {
  const start = startDate || '';
  const end = isCurrent ? 'Present' : (endDate || '');
  return `${start} – ${end}`;
};

// Helper to format location
export const formatLocation = (city, state, country) => {
  const parts = [city, state, country].filter(Boolean);
  return parts.join(', ');
};

// Helper to sanitize and generate export filename
export const generateFilename = (fullName, versionName, extension) => {
  const sanitize = (str) =>
    String(str || '')
      .replace(/[\\/:*?"<>|]+/g, '')
      .trim()
      .replace(/\s+/g, '_');
  const name = sanitize(fullName) || 'Resume';
  const version = sanitize(versionName);
  return `${name}${version ? `-${version}` : ''}.${extension}`;
};

// Parse YYYY-MM-DD in local time to prevent UTC timezone day-shift
export const formatLocalDate = (
  dateString,
  locale = 'en-US',
  options = { year: 'numeric', month: 'long', day: 'numeric' }
) => {
  if (!dateString) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    const [y, m, d] = dateString.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(locale, options);
  }
  const parsed = new Date(dateString);
  return Number.isNaN(parsed.getTime())
    ? String(dateString)
    : parsed.toLocaleDateString(locale, options);
};
