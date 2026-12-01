/**
 * Sanitizes rich text content before rendering to prevent Cross-Site Scripting (XSS).
 * Strips script tags, inline executable handlers (onerror, onload, onclick, etc.),
 * dangerous URL protocols (javascript:, vbscript:, data:text/html), and embedded objects.
 */
export function sanitizeRichText(dirty: string): string {
  if (!dirty || typeof dirty !== 'string') return '';

  let clean = dirty;

  // 1. Strip script tags and their inner content
  clean = clean.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

  // 2. Strip dangerous embed tags (iframe, object, embed, applet, form)
  clean = clean.replace(/<\/?(iframe|object|embed|applet|form|base|meta)\b[^>]*>/gi, '');

  // 3. Strip inline event handlers (e.g. onload=..., onclick=..., onerror=...)
  clean = clean.replace(/\s+on[a-z]+\s*=\s*(["'][^"']*["']|[^\s>]+)/gi, '');

  // 4. Strip dangerous pseudo-protocols in href/src
  clean = clean.replace(/(href|src)\s*=\s*["']?\s*(javascript|vbscript|data:text\/html):[^"'\s>]*/gi, '$1="#"');

  return clean;
}
