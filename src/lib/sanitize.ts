import xss from "xss";

const ALLOWED_HTML_WHITELIST: Record<string, string[]> = {
  p: ["class"],
  br: [],
  strong: ["class"],
  b: ["class"],
  em: ["class"],
  i: ["class"],
  u: ["class"],
  s: ["class"],
  blockquote: ["class"],
  h2: ["class"],
  h3: ["class"],
  h4: ["class"],
  ul: ["class"],
  ol: ["class"],
  li: ["class"],
  a: ["href", "target", "rel", "title", "class"],
  img: ["src", "alt", "title", "class", "width", "height"],
  table: ["class"],
  thead: ["class"],
  tbody: ["class"],
  tr: ["class"],
  th: ["class"],
  td: ["class"],
  hr: ["class"],
  span: ["class"],
  div: ["class"],
};

export function sanitizeHtmlContent(dirtyHtml: string): string {
  if (!dirtyHtml) return "";
  return xss(dirtyHtml, {
    whiteList: ALLOWED_HTML_WHITELIST,
    stripIgnoreTag: true,
    stripIgnoreTagBody: ["script", "style", "iframe", "object", "embed"],
  });
}

export function sanitizePlainText(input: string, maxLength = 500): string {
  return String(input || "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLength);
}

export function slugify(text: string): string {
  return String(text || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function normalizePageSlug(slug: string): string {
  return String(slug || "")
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .toLowerCase();
}

