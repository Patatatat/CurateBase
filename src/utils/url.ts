/**
 * URL validation, formatting, and normalization helpers.
 * Strictly allows http: and https: URLs for links and external navigation.
 */

export interface UrlValidationResult {
  valid: boolean;
  formattedUrl: string;
  normalizedUrl: string;
  error?: string;
}

const SAFE_PROTOCOLS = new Set(['http:', 'https:']);

export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return SAFE_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * Formats a user-entered URL string. If the user omits a protocol for a
 * domain-like input (e.g. "developer.mozilla.org/en-US/"), https:// is prepended.
 * Rejects dangerous or non-http(s) schemes such as javascript:, data:, file:, chrome:.
 */
export function validateAndFormatUrl(raw: string): UrlValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      formattedUrl: '',
      normalizedUrl: '',
      error: 'URL is required.',
    };
  }

  // Reject explicit non-http(s) schemes before attempting to prepend https://
  const schemeMatch = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(trimmed);
  if (schemeMatch && schemeMatch[1]) {
    const scheme = schemeMatch[1].toLowerCase();
    // Avoid treating host:port (like localhost:5173) as a custom scheme
    const isPort = /^localhost:\d+/i.test(trimmed) || /^127\.0\.0\.1:\d+/.test(trimmed);
    if (!isPort && scheme !== 'http' && scheme !== 'https') {
      return {
        valid: false,
        formattedUrl: '',
        normalizedUrl: '',
        error: `Unsupported URL scheme "${scheme}:". Only http and https links are allowed.`,
      };
    }
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      valid: false,
      formattedUrl: '',
      normalizedUrl: '',
      error: 'Please enter a valid web URL (for example, https://example.com/article).',
    };
  }

  if (!SAFE_PROTOCOLS.has(parsed.protocol)) {
    return {
      valid: false,
      formattedUrl: '',
      normalizedUrl: '',
      error: `Unsupported URL scheme "${parsed.protocol}". Only http and https links are allowed.`,
    };
  }

  // Require a dot in hostname or localhost / IPv6
  const host = parsed.hostname;
  if (!host || (!host.includes('.') && host !== 'localhost' && !host.startsWith('['))) {
    return {
      valid: false,
      formattedUrl: '',
      normalizedUrl: '',
      error: 'Please enter a URL with a valid domain name.',
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      valid: false,
      formattedUrl: '',
      normalizedUrl: '',
      error: 'URL cannot contain spaces.',
    };
  }

  const formattedUrl = parsed.toString();
  return {
    valid: true,
    formattedUrl,
    normalizedUrl: normalizeUrl(formattedUrl),
  };
}

/**
 * Normalizes a URL for duplicate detection without destroying meaningful query parameters:
 * - Lowercases scheme and hostname
 * - Removes default ports (:80 for http, :443 for https)
 * - Collapses duplicate consecutive slashes in pathname
 * - Strips harmless trailing slash on non-root paths (and keeps root consistent)
 * - Preserves ALL query parameters in their exact order/values
 * - Strips an empty trailing '#' hash fragment (keeps meaningful fragments like #section-2)
 */
export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  let parsed: URL;
  try {
    parsed = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    return trimmed.toLowerCase();
  }

  const protocol = parsed.protocol.toLowerCase();
  const hostname = parsed.hostname.toLowerCase();

  let port = parsed.port;
  if ((protocol === 'http:' && port === '80') || (protocol === 'https:' && port === '443')) {
    port = '';
  }

  let pathname = parsed.pathname.replace(/\/{2,}/g, '/');
  if (pathname.length > 1 && pathname.endsWith('/')) {
    pathname = pathname.slice(0, -1);
  }
  if (!pathname) {
    pathname = '/';
  }

  const search = parsed.search; // Preserves all query parameters intact
  const hash = parsed.hash && parsed.hash !== '#' ? parsed.hash : '';

  const origin = `${protocol}//${hostname}${port ? `:${port}` : ''}`;
  // Avoid trailing slash on pure root URLs without query/hash for clean equality
  const pathPart = pathname === '/' && !search && !hash ? '' : pathname;
  return `${origin}${pathPart}${search}${hash}`;
}

/**
 * Produces a readable fallback title from a URL when the user does not supply one.
 */
export function deriveFallbackTitle(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.replace(/^www\./i, '');
    const segments = parsed.pathname.split('/').filter(Boolean);
    const lastSegment = segments[segments.length - 1];
    if (lastSegment) {
      const cleaned = decodeURIComponent(lastSegment)
        .replace(/\.(html?|php|aspx?|md)$/i, '')
        .replace(/[-_]+/g, ' ')
        .trim();
      if (cleaned) {
        return `${cleaned} — ${host}`;
      }
    }
    return host;
  } catch {
    return rawUrl.trim() || 'Untitled reference';
  }
}

/**
 * Returns a clean hostname for display (strips leading www.).
 */
export function getDisplayHost(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./i, '');
  } catch {
    return rawUrl;
  }
}
