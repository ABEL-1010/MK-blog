import sanitizeHtml from 'sanitize-html';

/**
 * Sanitize rich-text HTML (article bodies) before it is stored, to prevent
 * stored XSS when the content is later rendered with dangerouslySetInnerHTML.
 *
 * Strategy: strict allowlist. Only the tags/attributes a blog editor legitimately
 * produces are kept; <script>, <style>, <iframe>, inline event handlers
 * (onclick, …) and javascript:/data: URLs are dropped entirely.
 */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    'p', 'br', 'hr', 'blockquote', 'pre', 'code', 'span', 'div',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'strong', 'b', 'em', 'i', 'u', 's', 'strike', 'mark', 'sub', 'sup',
    'ul', 'ol', 'li',
    'a', 'img', 'figure', 'figcaption',
    'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th',
  ],
  allowedAttributes: {
    a: ['href', 'title', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'width', 'height'],
    // Editor styling hooks (e.g. code-block language, alignment classes).
    '*': ['class'],
  },
  // Links and images may only use safe URL schemes — this blocks
  // javascript:, vbscript: and data: URLs.
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowProtocolRelative: false,
  // Force external links to be safe (no window.opener hijacking).
  transformTags: {
    a: (tagName, attribs) => {
      const rel = attribs.target === '_blank' ? 'noopener noreferrer' : attribs.rel;
      return { tagName, attribs: { ...attribs, ...(rel ? { rel } : {}) } };
    },
  },
};

export function sanitizeArticleHtml(html: string): string {
  return sanitizeHtml(html, OPTIONS);
}
