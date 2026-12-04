"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  BookOpen,
  ChevronDown,
  Code,
  Columns2,
  Columns3,
  Copy,
  Crop,
  FileText,
  Film,
  Heading2,
  Heading3,
  Heading4,
  Image as ImageIcon,
  Info,
  LayoutGrid,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  MousePointerClick,
  Music,
  Plus,
  Quote,
  Redo2,
  Save,
  Search,
  Send,
  ShieldCheck,
  Sigma,
  Sparkles,
  Table as TableIcon,
  Trash2,
  Type,
  Undo2,
  Upload,
} from "lucide-react";
import ImageCropModal, { resolveDefaultPreset } from "./ImageCropModal";

export type BlockType =
  | "paragraph"
  | "h2"
  | "h3"
  | "h4"
  | "ul"
  | "ol"
  | "quote"
  | "pre"
  | "code"
  | "details"
  | "pullquote"
  | "math"
  | "poetry"
  | "table"
  | "infobox"
  | "hr"
  | "image"
  | "gallery"
  | "cover"
  | "file"
  | "media_text"
  | "video"
  | "audio"
  | "link"
  | "columns2"
  | "columns3"
  | "button"
  | "spacer"
  | "html";

export interface EditorBlock {
  id: string;
  type: BlockType;
  data: Record<string, unknown>;
}

interface GutenbergBlockEditorProps {
  value: string;
  onChange: (html: string) => void;
  onQuickSave?: (targetStatus: "draft" | "published") => void;
  saving?: boolean;
  onNotify?: (msg: string, type?: "success" | "error") => void;
}

const BLOCK_CATALOG: Array<{
  category: "TEKS & STRUKTUR" | "MEDIA & TAUTAN" | "DESAIN & LAYOUT";
  type: BlockType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { category: "TEKS & STRUKTUR", type: "paragraph", label: "Paragraph", icon: AlignLeft },
  { category: "TEKS & STRUKTUR", type: "h2", label: "Heading H2", icon: Heading2 },
  { category: "TEKS & STRUKTUR", type: "h3", label: "Heading H3", icon: Heading3 },
  { category: "TEKS & STRUKTUR", type: "h4", label: "Heading H4", icon: Heading4 },
  { category: "TEKS & STRUKTUR", type: "ul", label: "List Poin", icon: List },
  { category: "TEKS & STRUKTUR", type: "ol", label: "List Angka", icon: ListOrdered },
  { category: "TEKS & STRUKTUR", type: "quote", label: "Quote (Maqolah)", icon: Quote },
  { category: "TEKS & STRUKTUR", type: "pre", label: "Preformatted", icon: Type },
  { category: "TEKS & STRUKTUR", type: "code", label: "Code (< >)", icon: Code },
  { category: "TEKS & STRUKTUR", type: "details", label: "Details (Accordion)", icon: ChevronDown },
  { category: "TEKS & STRUKTUR", type: "pullquote", label: "Pullquote", icon: Sparkles },
  { category: "TEKS & STRUKTUR", type: "math", label: "Math / Rumus", icon: Sigma },
  { category: "TEKS & STRUKTUR", type: "poetry", label: "Poetry / Syair", icon: BookOpen },
  { category: "TEKS & STRUKTUR", type: "table", label: "Table Interaktif", icon: TableIcon },
  { category: "TEKS & STRUKTUR", type: "infobox", label: "Info Box", icon: Info },
  { category: "TEKS & STRUKTUR", type: "hr", label: "Garis Pemisah", icon: Minus },

  { category: "MEDIA & TAUTAN", type: "image", label: "Image Upload", icon: ImageIcon },
  { category: "MEDIA & TAUTAN", type: "gallery", label: "Gallery Foto", icon: LayoutGrid },
  { category: "MEDIA & TAUTAN", type: "cover", label: "Cover Banner", icon: Sparkles },
  { category: "MEDIA & TAUTAN", type: "file", label: "File / Dokumen PDF", icon: FileText },
  { category: "MEDIA & TAUTAN", type: "media_text", label: "Media & Text", icon: Columns2 },
  { category: "MEDIA & TAUTAN", type: "video", label: "Video / YouTube", icon: Film },
  { category: "MEDIA & TAUTAN", type: "audio", label: "Audio Kajian", icon: Music },
  { category: "MEDIA & TAUTAN", type: "link", label: "Tautan / Link", icon: Link2 },

  { category: "DESAIN & LAYOUT", type: "columns2", label: "2 Kolom", icon: Columns2 },
  { category: "DESAIN & LAYOUT", type: "columns3", label: "3 Kolom", icon: Columns3 },
  { category: "DESAIN & LAYOUT", type: "button", label: "Tombol CTA", icon: MousePointerClick },
  { category: "DESAIN & LAYOUT", type: "spacer", label: "Spacer (Jarak)", icon: ArrowDown },
  { category: "DESAIN & LAYOUT", type: "html", label: "Custom HTML", icon: Code },
];

function uid(): string {
  return `blk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function escapeHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function toYoutubeEmbed(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    let id = "";
    if (u.hostname.includes("youtu.be")) id = u.pathname.replace("/", "");
    else if (u.hostname.includes("youtube.com")) {
      if (u.pathname.startsWith("/embed/")) id = u.pathname.split("/embed/")[1]?.split("/")[0] || "";
      else id = u.searchParams.get("v") || "";
    }
    return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

function createDefaultBlock(type: BlockType): EditorBlock {
  const defaults: Record<BlockType, Record<string, unknown>> = {
    paragraph: { text: "" },
    h2: { text: "" },
    h3: { text: "" },
    h4: { text: "" },
    ul: { items: [""] },
    ol: { items: [""] },
    quote: { text: "", cite: "" },
    pre: { text: "" },
    code: { text: "" },
    details: { summary: "Pertanyaan / Judul Accordion", content: "" },
    pullquote: { text: "", cite: "" },
    math: { text: "E = mc^2" },
    poetry: { text: "", dir: "rtl" },
    table: {
      headers: ["Kolom 1", "Kolom 2"],
      rows: [["Data 1", "Data 2"]],
    },
    infobox: { variant: "emerald", title: "Catatan Penting", text: "" },
    hr: {},
    image: { url: "", caption: "" },
    gallery: { images: [] as string[] },
    cover: { url: "", title: "Judul Banner", subtitle: "" },
    file: { url: "", label: "Unduh Dokumen PDF" },
    media_text: { url: "", title: "", text: "" },
    video: { url: "" },
    audio: { url: "", title: "Rekaman Kajian / Murottal" },
    link: { url: "https://", label: "Buka Tautan Terkait", desc: "" },
    columns2: { col1: "", col2: "" },
    columns3: { col1: "", col2: "", col3: "" },
    button: { label: "Daftar Sekarang", url: "/info-psb", variant: "emerald" },
    spacer: { height: 32 },
    html: { html: "" },
  };
  return { id: uid(), type, data: defaults[type] || {} };
}

function serializeBlock(block: EditorBlock): string {
  const d = block.data;
  switch (block.type) {
    case "paragraph":
      return `<p>${escapeHtml(String(d.text || "")).replace(/\n/g, "<br/>")}</p>`;
    case "h2":
      return `<h2>${escapeHtml(String(d.text || ""))}</h2>`;
    case "h3":
      return `<h3>${escapeHtml(String(d.text || ""))}</h3>`;
    case "h4":
      return `<h4>${escapeHtml(String(d.text || ""))}</h4>`;
    case "ul": {
      const items = Array.isArray(d.items) ? d.items : [];
      return `<ul>${items.map((i) => `<li>${escapeHtml(String(i || ""))}</li>`).join("")}</ul>`;
    }
    case "ol": {
      const items = Array.isArray(d.items) ? d.items : [];
      return `<ol>${items.map((i) => `<li>${escapeHtml(String(i || ""))}</li>`).join("")}</ol>`;
    }
    case "quote":
      return `<blockquote><p>${escapeHtml(String(d.text || ""))}</p>${
        d.cite ? `<p><strong>— ${escapeHtml(String(d.cite))}</strong></p>` : ""
      }</blockquote>`;
    case "pre":
      return `<pre>${escapeHtml(String(d.text || ""))}</pre>`;
    case "code":
      return `<pre><code>${escapeHtml(String(d.text || ""))}</code></pre>`;
    case "details":
      return `<details class="ponpes-details"><summary>${escapeHtml(
        String(d.summary || "Lihat Detail")
      )}</summary><div class="ponpes-details-body"><p>${escapeHtml(
        String(d.content || "")
      ).replace(/\n/g, "<br/>")}</p></div></details>`;
    case "pullquote":
      return `<blockquote class="ponpes-pullquote"><p>${escapeHtml(
        String(d.text || "")
      )}</p>${d.cite ? `<span>— ${escapeHtml(String(d.cite))}</span>` : ""}</blockquote>`;
    case "math":
      return `<div class="ponpes-math"><code>${escapeHtml(String(d.text || ""))}</code></div>`;
    case "poetry":
      return `<div class="ponpes-poetry" dir="${
        d.dir === "rtl" ? "rtl" : "ltr"
      }">${escapeHtml(String(d.text || "")).replace(/\n/g, "<br/>")}</div>`;
    case "table": {
      const headers = Array.isArray(d.headers) ? d.headers : [];
      const rows = Array.isArray(d.rows) ? d.rows : [];
      return `<div class="ponpes-table-wrap"><table><thead><tr>${headers
        .map((h) => `<th>${escapeHtml(String(h || ""))}</th>`)
        .join("")}</tr></thead><tbody>${rows
        .map(
          (row) =>
            `<tr>${(Array.isArray(row) ? row : [])
              .map((c) => `<td>${escapeHtml(String(c || ""))}</td>`)
              .join("")}</tr>`
        )
        .join("")}</tbody></table></div>`;
    }
    case "infobox": {
      const variant = d.variant === "gold" ? "ponpes-infobox-gold" : "ponpes-infobox-emerald";
      return `<div class="ponpes-infobox ${variant}"><h4>${escapeHtml(
        String(d.title || "Informasi")
      )}</h4><p>${escapeHtml(String(d.text || "")).replace(/\n/g, "<br/>")}</p></div>`;
    }
    case "hr":
      return `<hr/>`;
    case "image":
      return d.url
        ? `<figure class="ponpes-figure"><img src="${escapeHtml(
            String(d.url)
          )}" alt="${escapeHtml(String(d.caption || "Dokumentasi Pesantren"))}" loading="lazy"/>${
            d.caption ? `<figcaption>${escapeHtml(String(d.caption))}</figcaption>` : ""
          }</figure>`
        : "";
    case "gallery": {
      const imgs = Array.isArray(d.images) ? d.images.filter(Boolean) : [];
      if (imgs.length === 0) return "";
      return `<div class="ponpes-gallery-grid">${imgs
        .map(
          (u) =>
            `<figure class="ponpes-figure"><img src="${escapeHtml(
              String(u)
            )}" alt="Galeri Artikel" loading="lazy"/></figure>`
        )
        .join("")}</div>`;
    }
    case "cover":
      return `<div class="ponpes-cover">${
        d.url
          ? `<img src="${escapeHtml(String(d.url))}" alt="${escapeHtml(
              String(d.title || "")
            )}" loading="lazy"/>`
          : ""
      }<div class="ponpes-cover-overlay"><h3>${escapeHtml(
        String(d.title || "")
      )}</h3><p>${escapeHtml(String(d.subtitle || ""))}</p></div></div>`;
    case "file":
      return d.url
        ? `<div class="ponpes-file-card"><span>${escapeHtml(
            String(d.label || "Dokumen PDF")
          )}</span><a href="${escapeHtml(
            String(d.url)
          )}" target="_blank" rel="noopener noreferrer" download>Unduh PDF</a></div>`
        : "";
    case "media_text":
      return `<div class="ponpes-media-text"><div class="ponpes-media-col">${
        d.url
          ? `<img src="${escapeHtml(String(d.url))}" alt="${escapeHtml(
              String(d.title || "Media")
            )}" loading="lazy"/>`
          : ""
      }</div><div class="ponpes-text-col">${
        d.title ? `<h3>${escapeHtml(String(d.title))}</h3>` : ""
      }<p>${escapeHtml(String(d.text || "")).replace(/\n/g, "<br/>")}</p></div></div>`;
    case "video": {
      const raw = String(d.url || "").trim();
      if (!raw) return "";
      const yt = toYoutubeEmbed(raw);
      if (yt) {
        return `<figure class="ponpes-video-wrap"><iframe src="${escapeHtml(
          yt
        )}" title="Video Embed" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></figure>`;
      }
      return `<figure class="ponpes-video-wrap"><video src="${escapeHtml(
        raw
      )}" controls preload="metadata"></video></figure>`;
    }
    case "audio":
      return d.url
        ? `<div class="ponpes-audio-card"><p><strong>${escapeHtml(
            String(d.title || "Audio Kajian")
          )}</strong></p><audio src="${escapeHtml(
            String(d.url)
          )}" controls preload="metadata"></audio></div>`
        : "";
    case "link":
      return d.url
        ? `<div class="ponpes-link-card"><a href="${escapeHtml(
            String(d.url)
          )}" target="_blank" rel="noopener noreferrer">${escapeHtml(
            String(d.label || d.url)
          )}</a>${d.desc ? `<p>${escapeHtml(String(d.desc))}</p>` : ""}</div>`
        : "";
    case "columns2":
      return `<div class="wp-block-columns wp-block-columns-2"><div class="wp-block-column"><p>${escapeHtml(
        String(d.col1 || "")
      ).replace(/\n/g, "<br/>")}</p></div><div class="wp-block-column"><p>${escapeHtml(
        String(d.col2 || "")
      ).replace(/\n/g, "<br/>")}</p></div></div>`;
    case "columns3":
      return `<div class="wp-block-columns wp-block-columns-3"><div class="wp-block-column"><p>${escapeHtml(
        String(d.col1 || "")
      ).replace(/\n/g, "<br/>")}</p></div><div class="wp-block-column"><p>${escapeHtml(
        String(d.col2 || "")
      ).replace(/\n/g, "<br/>")}</p></div><div class="wp-block-column"><p>${escapeHtml(
        String(d.col3 || "")
      ).replace(/\n/g, "<br/>")}</p></div></div>`;
    case "button": {
      const cls = d.variant === "gold" ? "ponpes-btn-gold" : "ponpes-btn-emerald";
      const url = String(d.url || "#");
      const ext = url.startsWith("http");
      return `<div class="ponpes-btn-wrap"><a class="${cls}" href="${escapeHtml(url)}"${
        ext ? ' target="_blank" rel="noopener noreferrer"' : ""
      }>${escapeHtml(String(d.label || "Klik di Sini"))}</a></div>`;
    }
    case "spacer":
      return `<div class="ponpes-spacer" style="height: ${Math.max(
        8,
        Math.min(160, Number(d.height) || 32)
      )}px"></div>`;
    case "html":
      return String(d.html || "");
    default:
      return "";
  }
}

function parseInitialHtmlToBlocks(html: string): EditorBlock[] {
  const clean = (html || "").trim();
  if (!clean) return [createDefaultBlock("paragraph")];
  if (typeof window === "undefined") return [{ id: uid(), type: "html", data: { html: clean } }];

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(clean, "text/html");
    const children = Array.from(doc.body.children);
    if (children.length === 0) {
      return [{ id: uid(), type: "paragraph", data: { text: doc.body.textContent || clean } }];
    }

    const parsed: EditorBlock[] = [];
    for (const el of children) {
      const tag = el.tagName.toLowerCase();
      if (tag === "p") {
        parsed.push({ id: uid(), type: "paragraph", data: { text: el.textContent || "" } });
      } else if (tag === "h2" || tag === "h3" || tag === "h4") {
        parsed.push({ id: uid(), type: tag, data: { text: el.textContent || "" } });
      } else if (tag === "ul" || tag === "ol") {
        const items = Array.from(el.querySelectorAll("li")).map((li) => li.textContent || "");
        parsed.push({ id: uid(), type: tag, data: { items: items.length ? items : [""] } });
      } else if (tag === "blockquote" && !el.classList.contains("ponpes-pullquote")) {
        parsed.push({
          id: uid(),
          type: "quote",
          data: { text: el.textContent || "", cite: "" },
        });
      } else if (tag === "hr") {
        parsed.push({ id: uid(), type: "hr", data: {} });
      } else {
        parsed.push({ id: uid(), type: "html", data: { html: el.outerHTML } });
      }
    }
    return parsed.length > 0 ? parsed : [createDefaultBlock("paragraph")];
  } catch {
    return [{ id: uid(), type: "html", data: { html: clean } }];
  }
}

export default function GutenbergBlockEditor({
  value,
  onChange,
  onQuickSave,
  saving = false,
  onNotify,
}: GutenbergBlockEditorProps) {
  const [mode, setMode] = useState<"visual" | "html">("visual");
  const [blockSearch, setBlockSearch] = useState("");
  const [blocks, setBlocks] = useState<EditorBlock[]>(() => parseInitialHtmlToBlocks(value));
  const [undoStack, setUndoStack] = useState<EditorBlock[][]>([]);
  const [redoStack, setRedoStack] = useState<EditorBlock[][]>([]);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const [blockCropModal, setBlockCropModal] = useState<{
    blockId: string;
    blockType: string;
    file: File | null;
    sourceUrl: string | null;
    onUrl: (url: string) => void;
  } | null>(null);

  const lastSerializedRef = useRef<string>(value);

  // Sync jika value eksternal berubah (misal saat klik Edit artikel/halaman lain)
  useEffect(() => {
    if (value !== lastSerializedRef.current) {
      lastSerializedRef.current = value;
      setBlocks(parseInitialHtmlToBlocks(value));
      setUndoStack([]);
      setRedoStack([]);
    }
  }, [value]);

  const commitBlocks = useCallback(
    (next: EditorBlock[], pushUndo = true) => {
      if (pushUndo) {
        setUndoStack((prev) => [...prev.slice(-35), blocks]);
        setRedoStack([]);
      }
      setBlocks(next);
      const serialized = next.map(serializeBlock).filter(Boolean).join("\n");
      lastSerializedRef.current = serialized;
      onChange(serialized);
    },
    [blocks, onChange]
  );

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r.slice(-35), blocks]);
    setUndoStack((u) => u.slice(0, -1));
    setBlocks(prev);
    const serialized = prev.map(serializeBlock).filter(Boolean).join("\n");
    lastSerializedRef.current = serialized;
    onChange(serialized);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u.slice(-35), blocks]);
    setRedoStack((r) => r.slice(0, -1));
    setBlocks(next);
    const serialized = next.map(serializeBlock).filter(Boolean).join("\n");
    lastSerializedRef.current = serialized;
    onChange(serialized);
  };

  const addBlock = (type: BlockType) => {
    commitBlocks([...blocks, createDefaultBlock(type)]);
  };

  const updateBlockData = (id: string, patch: Record<string, unknown>) => {
    commitBlocks(
      blocks.map((b) => (b.id === id ? { ...b, data: { ...b.data, ...patch } } : b)),
      false
    );
  };

  const moveBlock = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    [next[index], next[target]] = [next[target], next[index]];
    commitBlocks(next);
  };

  const duplicateBlock = (index: number) => {
    const orig = blocks[index];
    const clone: EditorBlock = {
      id: uid(),
      type: orig.type,
      data: JSON.parse(JSON.stringify(orig.data)),
    };
    const next = [...blocks];
    next.splice(index + 1, 0, clone);
    commitBlocks(next);
  };

  const removeBlock = (id: string) => {
    const next = blocks.filter((b) => b.id !== id);
    commitBlocks(next.length > 0 ? next : [createDefaultBlock("paragraph")]);
  };

  const executeBlockImageUpload = async (
    blockId: string,
    file: File,
    onUrl: (url: string) => void
  ) => {
    if (file.size > 2 * 1024 * 1024) {
      onNotify?.("Ukuran gambar maksimal 2 MB setelah dipotong.", "error");
      return;
    }
    setUploadingId(blockId);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "editor");
      const res = await fetch("/api/upload/image", { method: "POST", body: fd });
      const raw = await res.text();
      const json = raw ? JSON.parse(raw) : null;
      if (!res.ok || !json?.ok) {
        onNotify?.(json?.error || `Upload gambar gagal (HTTP ${res.status}).`, "error");
        return;
      }
      onUrl(json.data.url);
      setBlockCropModal(null);
      onNotify?.("Gambar berhasil diunggah ke CDN.", "success");
    } catch {
      onNotify?.("Gagal mengunggah gambar.", "error");
    } finally {
      setUploadingId(null);
    }
  };

  const uploadImageForBlock = (
    blockId: string,
    file: File,
    onUrl: (url: string) => void,
    blockType = "image"
  ) => {
    if (file.size > 5 * 1024 * 1024) {
      onNotify?.("Ukuran gambar awal maksimal 5 MB sebelum diatur frame.", "error");
      return;
    }
    setBlockCropModal({
      blockId,
      blockType,
      file,
      sourceUrl: null,
      onUrl,
    });
  };

  const uploadPdfForBlock = async (blockId: string, file: File, onUrl: (url: string) => void) => {
    if (file.size > 10 * 1024 * 1024) {
      onNotify?.("Ukuran PDF maksimal 10 MB.", "error");
      return;
    }
    setUploadingId(blockId);
    try {
      const blob = await upload(`editor-docs/${Date.now()}-${file.name}`, file, {
        access: "public",
        handleUploadUrl: "/api/upload/pdf-token",
      });
      const verify = await fetch("/api/upload/pdf-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: blob.url }),
      });
      const vJson = await verify.json();
      if (!verify.ok || !vJson.ok) {
        onNotify?.(vJson.error || "File bukan PDF valid.", "error");
        return;
      }
      onUrl(vJson.data.url);
      onNotify?.("Dokumen PDF berhasil diunggah & diverifikasi.", "success");
    } catch (err) {
      onNotify?.(`Upload PDF gagal: ${(err as Error).message}`, "error");
    } finally {
      setUploadingId(null);
    }
  };

  // Ringkasan Dokumen: Jumlah Kata & Estimasi Waktu Baca
  const docStats = useMemo(() => {
    const plain = (value || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const words = plain ? plain.split(" ").length : 0;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return { words, minutes };
  }, [value]);

  const filteredCatalog = useMemo(() => {
    const q = blockSearch.trim().toLowerCase();
    if (!q) return BLOCK_CATALOG;
    return BLOCK_CATALOG.filter(
      (b) => b.label.toLowerCase().includes(q) || b.category.toLowerCase().includes(q)
    );
  }, [blockSearch]);

  const categories = ["TEKS & STRUKTUR", "MEDIA & TAUTAN", "DESAIN & LAYOUT"] as const;

  return (
    <div className="overflow-hidden rounded-2xl border border-emerald-900/15 bg-white shadow-xs">
      {/* Toolbar Gutenberg Atas */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#F6F8F7] px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setMode("visual")}
              className={`rounded-md px-2.5 py-1 text-xs font-bold transition ${
                mode === "visual" ? "bg-[#064E3B] text-white" : "text-slate-600"
              }`}
            >
              Visual
            </button>
            <button
              type="button"
              onClick={() => setMode("html")}
              className={`rounded-md px-2.5 py-1 text-xs font-bold transition ${
                mode === "html" ? "bg-[#064E3B] text-white" : "text-slate-600"
              }`}
            >
              HTML
            </button>
          </div>

          <button
            type="button"
            disabled={undoStack.length === 0 || mode !== "visual"}
            onClick={handleUndo}
            title="Undo"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-emerald-50 disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={redoStack.length === 0 || mode !== "visual"}
            onClick={handleRedo}
            title="Redo"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-emerald-50 disabled:opacity-40"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>

          <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-[#064E3B]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#047857]" />
            Sanitasi Keamanan Aktif
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-500">
            {docStats.words} kata • ± {docStats.minutes} mnt baca
          </span>
          {onQuickSave && (
            <>
              <button
                type="button"
                disabled={saving}
                onClick={() => onQuickSave("draft")}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                Simpan Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => onQuickSave("published")}
                className="inline-flex items-center gap-1 rounded-lg bg-[#047857] px-3 py-1 text-xs font-bold text-white hover:bg-[#064E3B] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                Terbitkan
              </button>
            </>
          )}
        </div>
      </div>

      {mode === "html" ? (
        <textarea
          value={value}
          onChange={(e) => {
            lastSerializedRef.current = e.target.value;
            onChange(e.target.value);
            setBlocks(parseInitialHtmlToBlocks(e.target.value));
          }}
          rows={14}
          className="w-full p-4 font-mono text-xs text-slate-800 focus:outline-none"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Panel Kiri: BLOCKS & MEDIA */}
          <aside className="max-h-[560px] overflow-y-auto border-b border-slate-200 bg-[#F6F8F7] p-3 lg:col-span-4 lg:border-b-0 lg:border-r">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#064E3B]">
              BLOCKS &amp; MEDIA
            </p>
            <div className="relative mt-2">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={blockSearch}
                onChange={(e) => setBlockSearch(e.target.value)}
                placeholder="Cari blok..."
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs focus:border-[#047857] focus:outline-none"
              />
            </div>

            <div className="mt-3 space-y-4">
              {categories.map((cat) => {
                const items = filteredCatalog.filter((c) => c.category === cat);
                if (items.length === 0) return null;
                return (
                  <div key={cat}>
                    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                      {cat}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.type}
                            type="button"
                            onClick={() => addBlock(item.type)}
                            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-left text-[11px] font-semibold text-slate-700 transition hover:border-[#047857] hover:bg-emerald-50 hover:text-[#064E3B]"
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0 text-[#047857]" />
                            <span className="truncate">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Kanvas Blok Kanan */}
          <div className="max-h-[560px] space-y-3 overflow-y-auto bg-white p-4 lg:col-span-8">
            {blocks.map((block, index) => (
              <div
                key={block.id}
                className="rounded-xl border border-slate-200 bg-[#F6F8F7]/60 p-3.5 transition hover:border-[#047857]/40"
              >
                {/* Header Blok */}
                <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2">
                  <span className="rounded bg-[#064E3B] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    {BLOCK_CATALOG.find((c) => c.type === block.type)?.label || block.type}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveBlock(index, -1)}
                      disabled={index === 0}
                      className="rounded p-1 text-slate-500 hover:bg-white disabled:opacity-30"
                      title="Naik"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(index, 1)}
                      disabled={index === blocks.length - 1}
                      className="rounded p-1 text-slate-500 hover:bg-white disabled:opacity-30"
                      title="Turun"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateBlock(index)}
                      className="rounded p-1 text-slate-500 hover:bg-white"
                      title="Duplikasi"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBlock(block.id)}
                      className="rounded p-1 text-red-600 hover:bg-red-50"
                      title="Hapus Blok"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Body Editor Per Tipe Blok */}
                {(block.type === "paragraph" ||
                  block.type === "pre" ||
                  block.type === "code" ||
                  block.type === "math") && (
                  <textarea
                    rows={block.type === "paragraph" ? 3 : 2}
                    value={String(block.data.text || "")}
                    onChange={(e) => updateBlockData(block.id, { text: e.target.value })}
                    placeholder={
                      block.type === "math"
                        ? "Masukkan rumus / formula..."
                        : "Tulis teks paragraf di sini..."
                    }
                    className={`w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm focus:border-[#047857] focus:outline-none ${
                      block.type === "code" || block.type === "pre" ? "font-mono text-xs" : ""
                    }`}
                  />
                )}

                {(block.type === "h2" || block.type === "h3" || block.type === "h4") && (
                  <input
                    type="text"
                    value={String(block.data.text || "")}
                    onChange={(e) => updateBlockData(block.id, { text: e.target.value })}
                    placeholder={`Judul ${block.type.toUpperCase()}...`}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-serif text-base font-bold text-[#064E3B] focus:border-[#047857] focus:outline-none"
                  />
                )}

                {(block.type === "ul" || block.type === "ol") && (
                  <div className="space-y-1.5">
                    {(Array.isArray(block.data.items) ? block.data.items : [""]).map(
                      (item, i) => (
                        <div key={i} className="flex gap-1.5">
                          <span className="mt-2 text-xs font-bold text-slate-400">
                            {block.type === "ol" ? `${i + 1}.` : "•"}
                          </span>
                          <input
                            type="text"
                            value={String(item || "")}
                            onChange={(e) => {
                              const arr = [...(block.data.items as string[])];
                              arr[i] = e.target.value;
                              updateBlockData(block.id, { items: arr });
                            }}
                            placeholder="Butir daftar..."
                            className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const arr = (block.data.items as string[]).filter(
                                (_, idx) => idx !== i
                              );
                              updateBlockData(block.id, { items: arr.length ? arr : [""] });
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        updateBlockData(block.id, {
                          items: [...((block.data.items as string[]) || []), ""],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#047857] hover:underline"
                    >
                      <Plus className="h-3 w-3" /> Tambah Butir
                    </button>
                  </div>
                )}

                {(block.type === "quote" || block.type === "pullquote") && (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={String(block.data.text || "")}
                      onChange={(e) => updateBlockData(block.id, { text: e.target.value })}
                      placeholder="Tulis kutipan ayat, hadis, atau maqolah ulama..."
                      className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm italic"
                    />
                    <input
                      type="text"
                      value={String(block.data.cite || "")}
                      onChange={(e) => updateBlockData(block.id, { cite: e.target.value })}
                      placeholder="Sumber / Pengarang (opsional)..."
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                )}

                {block.type === "details" && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={String(block.data.summary || "")}
                      onChange={(e) => updateBlockData(block.id, { summary: e.target.value })}
                      placeholder="Judul Accordion..."
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#064E3B]"
                    />
                    <textarea
                      rows={2}
                      value={String(block.data.content || "")}
                      onChange={(e) => updateBlockData(block.id, { content: e.target.value })}
                      placeholder="Isi tersembunyi saat accordion dibuka..."
                      className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs"
                    />
                  </div>
                )}

                {block.type === "poetry" && (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <select
                        value={String(block.data.dir || "rtl")}
                        onChange={(e) => updateBlockData(block.id, { dir: e.target.value })}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold"
                      >
                        <option value="rtl">Arah Teks: Arab (RTL)</option>
                        <option value="ltr">Arah Teks: Indonesia (LTR)</option>
                      </select>
                    </div>
                    <textarea
                      rows={3}
                      dir={block.data.dir === "rtl" ? "rtl" : "ltr"}
                      value={String(block.data.text || "")}
                      onChange={(e) => updateBlockData(block.id, { text: e.target.value })}
                      placeholder="Tulis bait nadhom / syair..."
                      className="w-full rounded-lg border border-slate-200 bg-white p-3 text-center font-serif text-base"
                    />
                  </div>
                )}

                {block.type === "table" && (
                  <div className="space-y-2 overflow-x-auto">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const headers = [...((block.data.headers as string[]) || []), "Kolom"];
                          const rows = ((block.data.rows as string[][]) || []).map((r) => [
                            ...r,
                            "",
                          ]);
                          updateBlockData(block.id, { headers, rows });
                        }}
                        className="rounded bg-white px-2 py-1 text-[11px] font-bold text-[#047857] shadow-2xs"
                      >
                        + Kolom
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const cols = ((block.data.headers as string[]) || []).length;
                          const rows = [
                            ...((block.data.rows as string[][]) || []),
                            Array(cols).fill(""),
                          ];
                          updateBlockData(block.id, { rows });
                        }}
                        className="rounded bg-white px-2 py-1 text-[11px] font-bold text-[#047857] shadow-2xs"
                      >
                        + Baris
                      </button>
                    </div>
                    <table className="w-full border-collapse text-xs">
                      <thead>
                        <tr>
                          {((block.data.headers as string[]) || []).map((h, ci) => (
                            <th key={ci} className="border border-slate-200 bg-emerald-50 p-1">
                              <input
                                type="text"
                                value={h}
                                onChange={(e) => {
                                  const nextH = [...(block.data.headers as string[])];
                                  nextH[ci] = e.target.value;
                                  updateBlockData(block.id, { headers: nextH });
                                }}
                                className="w-full bg-transparent px-1 font-bold text-[#064E3B] focus:outline-none"
                              />
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {((block.data.rows as string[][]) || []).map((row, ri) => (
                          <tr key={ri}>
                            {row.map((cell, ci) => (
                              <td key={ci} className="border border-slate-200 bg-white p-1">
                                <input
                                  type="text"
                                  value={cell}
                                  onChange={(e) => {
                                    const nextR = (block.data.rows as string[][]).map((r) => [
                                      ...r,
                                    ]);
                                    nextR[ri][ci] = e.target.value;
                                    updateBlockData(block.id, { rows: nextR });
                                  }}
                                  className="w-full px-1 focus:outline-none"
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {block.type === "infobox" && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={String(block.data.title || "")}
                        onChange={(e) => updateBlockData(block.id, { title: e.target.value })}
                        placeholder="Judul Info Box"
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold"
                      />
                      <select
                        value={String(block.data.variant || "emerald")}
                        onChange={(e) => updateBlockData(block.id, { variant: e.target.value })}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <option value="emerald">Aksen Hijau Zamrud</option>
                        <option value="gold">Aksen Emas Pesantren</option>
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      value={String(block.data.text || "")}
                      onChange={(e) => updateBlockData(block.id, { text: e.target.value })}
                      placeholder="Isi catatan penting..."
                      className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs"
                    />
                  </div>
                )}

                {block.type === "hr" && (
                  <hr className="my-2 border-t-2 border-dashed border-[#D97706]/50" />
                )}

                {(block.type === "image" || block.type === "cover" || block.type === "media_text") && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#047857] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#064E3B]">
                        {uploadingId === block.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        Upload Gambar
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.webp"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f)
                              uploadImageForBlock(
                                block.id,
                                f,
                                (url) => updateBlockData(block.id, { url }),
                                block.type
                              );
                            e.target.value = "";
                          }}
                        />
                      </label>
                      {Boolean(block.data.url) &&
                        !String(block.data.url).toLowerCase().includes(".svg") && (
                          <button
                            type="button"
                            onClick={() =>
                              setBlockCropModal({
                                blockId: block.id,
                                blockType: block.type,
                                file: null,
                                sourceUrl: String(block.data.url),
                                onUrl: (url) => updateBlockData(block.id, { url }),
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[#047857]/30 bg-emerald-50/70 px-2.5 py-1.5 text-xs font-semibold text-[#064E3B] hover:bg-emerald-100"
                          >
                            <Crop className="h-3.5 w-3.5 text-[#047857]" />
                            Atur Frame
                          </button>
                        )}
                      <input
                        type="text"
                        value={String(block.data.url || "")}
                        onChange={(e) => updateBlockData(block.id, { url: e.target.value })}
                        placeholder="URL gambar..."
                        className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    {block.type === "image" && (
                      <input
                        type="text"
                        value={String(block.data.caption || "")}
                        onChange={(e) => updateBlockData(block.id, { caption: e.target.value })}
                        placeholder="Keterangan / caption gambar (opsional)"
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    )}
                    {block.type === "cover" && (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={String(block.data.title || "")}
                          onChange={(e) => updateBlockData(block.id, { title: e.target.value })}
                          placeholder="Judul Banner Cover"
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold"
                        />
                        <input
                          type="text"
                          value={String(block.data.subtitle || "")}
                          onChange={(e) => updateBlockData(block.id, { subtitle: e.target.value })}
                          placeholder="Subjudul Banner"
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    )}
                    {block.type === "media_text" && (
                      <div className="space-y-1.5">
                        <input
                          type="text"
                          value={String(block.data.title || "")}
                          onChange={(e) => updateBlockData(block.id, { title: e.target.value })}
                          placeholder="Judul samping gambar"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold"
                        />
                        <textarea
                          rows={2}
                          value={String(block.data.text || "")}
                          onChange={(e) => updateBlockData(block.id, { text: e.target.value })}
                          placeholder="Teks penjelasan di samping gambar..."
                          className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs"
                        />
                      </div>
                    )}
                  </div>
                )}

                {block.type === "gallery" && (
                  <div className="space-y-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#047857] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#064E3B]">
                      {uploadingId === block.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" />
                      )}
                      Tambah Foto ke Grid Galeri
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f)
                            uploadImageForBlock(
                              block.id,
                              f,
                              (url) => {
                                const prev = Array.isArray(block.data.images)
                                  ? block.data.images
                                  : [];
                                updateBlockData(block.id, { images: [...prev, url] });
                              },
                              "gallery"
                            );
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {((block.data.images as string[]) || []).map((u, gi) => (
                        <div key={gi} className="relative overflow-hidden rounded-lg border">
                          <img src={u} alt="" className="h-16 w-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              updateBlockData(block.id, {
                                images: (block.data.images as string[]).filter(
                                  (_, idx) => idx !== gi
                                ),
                              })
                            }
                            className="absolute right-1 top-1 rounded bg-red-600 p-0.5 text-white"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {block.type === "file" && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#B45309] px-3 py-1.5 text-xs font-bold text-white">
                        {uploadingId === block.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        Upload PDF (Maks 10 MB)
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f)
                              void uploadPdfForBlock(block.id, f, (url) =>
                                updateBlockData(block.id, { url })
                              );
                            e.target.value = "";
                          }}
                        />
                      </label>
                      <input
                        type="text"
                        value={String(block.data.label || "")}
                        onChange={(e) => updateBlockData(block.id, { label: e.target.value })}
                        placeholder="Label Tombol Unduh PDF"
                        className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <input
                      type="text"
                      value={String(block.data.url || "")}
                      onChange={(e) => updateBlockData(block.id, { url: e.target.value })}
                      placeholder="URL file PDF..."
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                )}

                {(block.type === "video" || block.type === "audio" || block.type === "link") && (
                  <div className="space-y-2">
                    {(block.type === "audio" || block.type === "link") && (
                      <input
                        type="text"
                        value={String(block.data.label || block.data.title || "")}
                        onChange={(e) =>
                          updateBlockData(
                            block.id,
                            block.type === "link"
                              ? { label: e.target.value }
                              : { title: e.target.value }
                          )
                        }
                        placeholder={
                          block.type === "audio"
                            ? "Judul Rekaman Kajian / Murottal"
                            : "Teks Tautan"
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                      />
                    )}
                    <input
                      type="text"
                      value={String(block.data.url || "")}
                      onChange={(e) => updateBlockData(block.id, { url: e.target.value })}
                      placeholder={
                        block.type === "video"
                          ? "URL YouTube atau file video MP4..."
                          : block.type === "audio"
                            ? "URL file audio MP3/M4A/OGG..."
                            : "URL tautan tujuan (https://... atau /halaman)"
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                )}

                {(block.type === "columns2" || block.type === "columns3") && (
                  <div
                    className={`grid gap-2 ${
                      block.type === "columns3" ? "sm:grid-cols-3" : "sm:grid-cols-2"
                    }`}
                  >
                    <textarea
                      rows={2}
                      value={String(block.data.col1 || "")}
                      onChange={(e) => updateBlockData(block.id, { col1: e.target.value })}
                      placeholder="Kolom 1..."
                      className="rounded-lg border border-slate-200 bg-white p-2 text-xs"
                    />
                    <textarea
                      rows={2}
                      value={String(block.data.col2 || "")}
                      onChange={(e) => updateBlockData(block.id, { col2: e.target.value })}
                      placeholder="Kolom 2..."
                      className="rounded-lg border border-slate-200 bg-white p-2 text-xs"
                    />
                    {block.type === "columns3" && (
                      <textarea
                        rows={2}
                        value={String(block.data.col3 || "")}
                        onChange={(e) => updateBlockData(block.id, { col3: e.target.value })}
                        placeholder="Kolom 3..."
                        className="rounded-lg border border-slate-200 bg-white p-2 text-xs"
                      />
                    )}
                  </div>
                )}

                {block.type === "button" && (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={String(block.data.label || "")}
                      onChange={(e) => updateBlockData(block.id, { label: e.target.value })}
                      placeholder="Teks Tombol"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={String(block.data.url || "")}
                      onChange={(e) => updateBlockData(block.id, { url: e.target.value })}
                      placeholder="URL Tujuan"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <select
                      value={String(block.data.variant || "emerald")}
                      onChange={(e) => updateBlockData(block.id, { variant: e.target.value })}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="emerald">Hijau Zamrud (#064E3B)</option>
                      <option value="gold">Emas Pesantren (#D97706)</option>
                    </select>
                  </div>
                )}

                {block.type === "spacer" && (
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-600">
                      Tinggi Spasi: {Number(block.data.height || 32)}px
                    </span>
                    <input
                      type="range"
                      min={12}
                      max={120}
                      step={4}
                      value={Number(block.data.height || 32)}
                      onChange={(e) =>
                        updateBlockData(block.id, { height: Number(e.target.value) })
                      }
                      className="flex-1 accent-[#047857]"
                    />
                  </div>
                )}

                {block.type === "html" && (
                  <textarea
                    rows={3}
                    value={String(block.data.html || "")}
                    onChange={(e) => updateBlockData(block.id, { html: e.target.value })}
                    placeholder="Kode HTML kustom atau embed Google Maps / YouTube..."
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 font-mono text-xs"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <ImageCropModal
        open={blockCropModal !== null}
        file={blockCropModal?.file ?? null}
        sourceUrl={blockCropModal?.sourceUrl ?? null}
        defaultPreset={resolveDefaultPreset("editor", false, blockCropModal?.blockType)}
        maxExportWidth={1400}
        onCancel={() => setBlockCropModal(null)}
        onConfirmFile={(croppedFile) =>
          blockCropModal
            ? executeBlockImageUpload(
                blockCropModal.blockId,
                croppedFile,
                blockCropModal.onUrl
              )
            : Promise.resolve()
        }
        onUseOriginal={(origFile) =>
          blockCropModal
            ? executeBlockImageUpload(
                blockCropModal.blockId,
                origFile,
                blockCropModal.onUrl
              )
            : Promise.resolve()
        }
      />
    </div>
  );
}

