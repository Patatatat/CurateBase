import { describe, expect, it } from 'vitest';
import {
  deriveFallbackTitle,
  getDisplayHost,
  isSafeHttpUrl,
  normalizeUrl,
  validateAndFormatUrl,
} from './url';

describe('url utilities', () => {
  it('validates and formats bare domains as https URLs', () => {
    const res = validateAndFormatUrl('developer.mozilla.org/en-US/docs/');
    expect(res.valid).toBe(true);
    expect(res.formattedUrl).toBe('https://developer.mozilla.org/en-US/docs/');
    expect(res.normalizedUrl).toBe('https://developer.mozilla.org/en-US/docs');
  });

  it('rejects empty, malformed, and unsafe non-http(s) URLs', () => {
    expect(validateAndFormatUrl('').valid).toBe(false);
    expect(validateAndFormatUrl('not a url').valid).toBe(false);
    expect(validateAndFormatUrl('javascript:alert(1)').valid).toBe(false);
    expect(validateAndFormatUrl('data:text/html,<h1>Hi</h1>').valid).toBe(false);
    expect(validateAndFormatUrl('chrome://bookmarks').valid).toBe(false);
    expect(validateAndFormatUrl('file:///etc/passwd').valid).toBe(false);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('https://example.com')).toBe(true);
  });

  it('normalizes scheme case, host case, default ports, duplicate slashes, and trailing slashes', () => {
    expect(normalizeUrl('HTTPS://EXAMPLE.COM:443/docs//guide/')).toBe(
      'https://example.com/docs/guide',
    );
    expect(normalizeUrl('http://example.com:80/')).toBe('http://example.com');
    expect(normalizeUrl('https://example.com/')).toBe(normalizeUrl('https://example.com'));
  });

  it('preserves meaningful query parameters and non-empty hashes', () => {
    const a = normalizeUrl('https://example.com/watch/?v=abc123&t=42');
    const b = normalizeUrl('https://example.com/watch?v=abc123&t=42');
    const c = normalizeUrl('https://example.com/watch?v=xyz999&t=42');
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(normalizeUrl('https://example.com/page#')).toBe('https://example.com/page');
    expect(normalizeUrl('https://example.com/page#section-2')).toBe(
      'https://example.com/page#section-2',
    );
  });

  it('derives readable fallback titles and display hostnames', () => {
    expect(deriveFallbackTitle('https://www.example.com/guides/indexeddb-basics.html')).toBe(
      'indexeddb basics — example.com',
    );
    expect(getDisplayHost('https://www.typescriptlang.org/docs/')).toBe('typescriptlang.org');
  });
});
