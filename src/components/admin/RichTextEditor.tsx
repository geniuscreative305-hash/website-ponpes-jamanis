"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Underline,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  minHeight?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  minHeight = "220px",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [sourceMode, setSourceMode] = useState(false);
  const [linkInputOpen, setLinkInputOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");

  useEffect(() => {
    if (!sourceMode && editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || "";
    }
  }, [value, sourceMode]);

  const exec = (command: string, arg?: string) => {
    if (sourceMode) return;
    document.execCommand(command, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const applyCustomLink = () => {
    if (linkUrl.trim()) {
      exec("createLink", linkUrl.trim());
    }
    setLinkInputOpen(false);
    setLinkUrl("https://");
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-1 border-b border-slate-200 bg-[#F6F8F7] px-2.5 py-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => exec("bold")}
            title="Tebal"
            className="rounded-md p-1.5 text-slate-700 hover:bg-white hover:text-[#047857]"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => exec("italic")}
            title="Miring"
            className="rounded-md p-1.5 text-slate-700 hover:bg-white hover:text-[#047857]"
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => exec("underline")}
            title="Garis Bawah"
            className="rounded-md p-1.5 text-slate-700 hover:bg-white hover:text-[#047857]"
          >
            <Underline className="h-4 w-4" />
          </button>
          <span className="mx-1 h-4 w-px bg-slate-300" />
          <button
            type="button"
            onClick={() => exec("formatBlock", "H2")}
            title="Subjudul Besar (H2)"
            className="rounded-md p-1.5 text-slate-700 hover:bg-white hover:text-[#047857]"
          >
            <Heading2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => exec("formatBlock", "H3")}
            title="Subjudul Kecil (H3)"
            className="rounded-md p-1.5 text-slate-700 hover:bg-white hover:text-[#047857]"
          >
            <Heading3 className="h-4 w-4" />
          </button>
          <span className="mx-1 h-4 w-px bg-slate-300" />
          <button
            type="button"
            onClick={() => exec("insertUnorderedList")}
            title="Daftar Poin"
            className="rounded-md p-1.5 text-slate-700 hover:bg-white hover:text-[#047857]"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => exec("insertOrderedList")}
            title="Daftar Bernomor"
            className="rounded-md p-1.5 text-slate-700 hover:bg-white hover:text-[#047857]"
          >
            <ListOrdered className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => exec("formatBlock", "BLOCKQUOTE")}
            title="Kutipan"
            className="rounded-md p-1.5 text-slate-700 hover:bg-white hover:text-[#047857]"
          >
            <Quote className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setLinkInputOpen(!linkInputOpen)}
            title="Sisipkan Tautan"
            className="rounded-md p-1.5 text-slate-700 hover:bg-white hover:text-[#047857]"
          >
            <LinkIcon className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setSourceMode(!sourceMode)}
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
            sourceMode
              ? "bg-[#064E3B] text-white"
              : "bg-white text-slate-600 hover:text-[#047857]"
          }`}
        >
          <Code className="h-3.5 w-3.5" />
          {sourceMode ? "Visual" : "HTML"}
        </button>
      </div>

      {linkInputOpen && !sourceMode && (
        <div className="flex items-center gap-2 border-b border-slate-200 bg-emerald-50/50 px-3 py-2">
          <input
            type="text"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://... atau /halaman"
            className="flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs focus:border-[#047857] focus:outline-none"
          />
          <button
            type="button"
            onClick={applyCustomLink}
            className="rounded-md bg-[#047857] px-3 py-1 text-xs font-semibold text-white hover:bg-[#064E3B]"
          >
            Terapkan
          </button>
          <button
            type="button"
            onClick={() => setLinkInputOpen(false)}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600"
          >
            Batal
          </button>
        </div>
      )}

      {sourceMode ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ minHeight }}
          className="w-full p-4 font-mono text-xs text-slate-800 focus:outline-none"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
          style={{ minHeight }}
          className="editorial-prose max-h-[420px] overflow-y-auto p-4 text-sm focus:outline-none"
        />
      )}
    </div>
  );
}
