import xss from "xss";

const ALLOWED_HTML_WHITELIST: Record<string, string[]> = {
  p: ["class", "style"],
  br: [],
  strong: ["class"],
  b: ["class"],
  em: ["class"],
  i: ["class"],
  u: ["class"],
  s: ["class"],
  blockquote: ["class"],
  pre: ["class"],
  code: ["class"],
  details: ["class", "open"],
  summary: ["class"],
  h2: ["class"],
  h3: ["class"],
  h4: ["class"],
  ul: ["class"],
  ol: ["class"],
  li: ["class"],
  a: ["href", "target", "rel", "title", "class", "download"],
  img: ["src", "alt", "title", "class", "width", "height", "loading"],
  figure: ["class"],
  figcaption: ["class"],
  table: ["class"],
  thead: ["class"],
  tbody: ["class"],
  tr: ["class"],
  th: ["class", "colspan", "rowspan"],
  td: ["class", "colspan", "rowspan"],
  hr: ["class"],
  span: ["class", "dir"],
  div: ["class", "style", "dir"],
  video: ["src", "controls", "class", "poster", "preload"],
  audio: ["src", "controls", "class", "preload"],
  source: ["src", "type"],
  iframe: [
    "src",
    "title",
    "class",
    "width",
    "height",
    "allow",
    "allowfullscreen",
    "loading",
    "referrerpolicy",
  ],
};

function isAllowedEmbedUrl(rawSrc: string): boolean {
  try {
    const u = new URL(rawSrc.trim());
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    if (
      (host === "www.youtube.com" ||
        host === "youtube.com" ||
        host === "www.youtube-nocookie.com") &&
      u.pathname.startsWith("/embed/")
    ) {
      return true;
    }
    if (
      (host === "www.google.com" || host === "maps.google.com") &&
      u.pathname.startsWith("/maps/embed")
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function escapeAttr(val: string): string {
  return String(val || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function sanitizeHtmlContent(dirtyHtml: string): string {
  if (!dirtyHtml) return "";

  return xss(dirtyHtml, {
    whiteList: ALLOWED_HTML_WHITELIST,
    stripIgnoreTag: true,
    stripIgnoreTagBody: ["script", "style", "object", "embed", "noscript"],
    onTag(tag, html, options) {
      if (tag === "iframe") {
        if (options.isClosing) return "</iframe>";
        const srcMatch = html.match(/src\s*=\s*["']([^"']+)["']/i);
        if (!srcMatch || !isAllowedEmbedUrl(srcMatch[1])) {
          return "";
        }
      }
      return undefined;
    },
    onTagAttr(tag, name, value) {
      if (tag === "iframe" && name === "src") {
        if (!isAllowedEmbedUrl(value)) {
          return "";
        }
        return `src="${escapeAttr(value)}"`;
      }
      if (name === "style") {
        // Hanya izinkan properti tata letak aman seperti height, text-align, background-color, color
        const safeDecls = value
          .split(";")
          .map((d) => d.trim())
          .filter((d) =>
            /^(height|min-height|text-align|color|background-color|margin|padding)\s*:\s*[^;()]+$/i.test(
              d
            )
          );
        return safeDecls.length > 0 ? `style="${escapeAttr(safeDecls.join("; "))}"` : "";
      }
      return undefined;
    },
  });
}

export function sanitizeCustomCss(rawCss: string): string {
  return String(rawCss || "")
    .replace(/<\/?style[^>]*>/gi, "")
    .replace(/<\/?script[^>]*>/gi, "")
    .replace(/expression\s*\(/gi, "")
    .replace(/javascript\s*:/gi, "")
    .replace(/@import\b/gi, "")
    .slice(0, 25000);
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
