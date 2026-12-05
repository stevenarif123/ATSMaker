// Shared export formatting helpers

// Helper to normalize text - remove extra newlines and whitespace
export const normalizeText = (text) => {
  if (!text) return '';
  return text.replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Month inputs store "YYYY-MM"; resumes and ATS parsers expect "Apr 2022".
// Full dates ("YYYY-MM-DD") are shown as month and year too. Anything else
// (a bare year, or free text from older data) is kept as typed.
export const formatMonthYear = (value) => {
  const text = String(value || '').trim();
  const match = text.match(/^(\d{4})-(\d{2})(?:-\d{2})?$/);
  if (!match) return text;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${month} ${match[1]}` : text;
};

// Helper to format date range
export const formatDateRange = (startDate, endDate, isCurrent) => {
  const start = formatMonthYear(startDate);
  const end = isCurrent ? 'Present' : formatMonthYear(endDate);
  if (start && end) return `${start} – ${end}`;
  return start || end;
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
