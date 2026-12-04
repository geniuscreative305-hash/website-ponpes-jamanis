"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, X, ArrowUpRight, Megaphone } from "lucide-react";
import type { MenuTreeItem, SiteSettingsDTO } from "@/lib/data";
import SmartImage from "./SmartImage";

interface PublicHeaderProps {
  settings: SiteSettingsDTO;
  menus: MenuTreeItem[];
}

const FALLBACK_MENUS: MenuTreeItem[] = [
  { id: 1, label: "Beranda", urlType: "internal", slugOrUrl: "/", openNewTab: false, sortOrder: 1, children: [] },
  {
    id: 2,
    label: "Profil",
    urlType: "internal",
    slugOrUrl: "/profil/sejarah",
    openNewTab: false,
    sortOrder: 2,
    children: [
      { id: 21, label: "Sejarah Pesantren", urlType: "internal", slugOrUrl: "/profil/sejarah", openNewTab: false, sortOrder: 1, children: [] },
      { id: 22, label: "Visi & Misi", urlType: "internal", slugOrUrl: "/profil/visi-misi", openNewTab: false, sortOrder: 2, children: [] },
      { id: 23, label: "Dewan Pengasuh & Asatidz", urlType: "internal", slugOrUrl: "/asatidz", openNewTab: false, sortOrder: 3, children: [] },
    ],
  },
  { id: 3, label: "Berita", urlType: "internal", slugOrUrl: "/berita", openNewTab: false, sortOrder: 3, children: [] },
  { id: 4, label: "Agenda", urlType: "internal", slugOrUrl: "/agenda", openNewTab: false, sortOrder: 4, children: [] },
  { id: 5, label: "Unduhan", urlType: "internal", slugOrUrl: "/unduhan", openNewTab: false, sortOrder: 5, children: [] },
  { id: 6, label: "Info PSB", urlType: "internal", slugOrUrl: "/info-psb", openNewTab: false, sortOrder: 6, children: [] },
];

export default function PublicHeader({ settings, menus }: PublicHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [mobileExpandedId, setMobileExpandedId] = useState<number | null>(null);

  const navItems = menus.length > 0 ? menus : FALLBACK_MENUS;

  const renderHref = (item: MenuTreeItem) => {
    if (item.urlType === "external") return item.slugOrUrl;
    return item.slugOrUrl.startsWith("/") ? item.slugOrUrl : `/${item.slugOrUrl}`;
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 shadow-xs backdrop-blur-md">
      {/* Top Announcement Bar */}
      {settings.announcementActive && settings.announcementText && (
        <div className="bg-[#064E3B] px-4 py-2 text-xs text-emerald-50 sm:text-sm">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B45309] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
              <Megaphone className="h-3 w-3" />
              Pengumuman
            </span>
            <span className="font-medium text-emerald-50/95">{settings.announcementText}</span>
            {settings.announcementLink && (
              <Link
                href={settings.announcementLink}
                target={settings.announcementLink.startsWith("http") ? "_blank" : undefined}
                rel={settings.announcementLink.startsWith("http") ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-1 font-semibold text-amber-300 underline decoration-amber-300/60 underline-offset-4 transition hover:text-white"
              >
                Selengkapnya
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Main Navigation Bar */}
      <div className="border-b border-emerald-900/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand Identity 2 Baris */}
          <Link
            href="/"
            className="group flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 rounded-lg"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-900/15 bg-[#064E3B] p-1 shadow-xs transition group-hover:scale-[1.03]">
              <SmartImage
                src={settings.logoUrl}
                fallbackSrc="/images/seed/logo-ponpes.svg"
                alt={`Logo ${settings.siteName}`}
                width={44}
                height={44}
                priority
                sizes="44px"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-serif text-sm font-bold tracking-wide text-[#064E3B] sm:text-base lg:text-[17px]">
                {settings.siteName.toUpperCase()}
              </span>
              <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B45309] sm:text-[11px]">
                {settings.tagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Navigasi Utama" className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const hasChildren = item.children && item.children.length > 0;
              const isExternal = item.urlType === "external" || item.openNewTab;
              const href = renderHref(item);

              if (hasChildren) {
                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => setOpenDropdownId(item.id)}
                    onMouseLeave={() => setOpenDropdownId(null)}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenDropdownId(openDropdownId === item.id ? null : item.id)
                      }
                      className="inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-slate-700 transition hover:bg-[#F6F8F7] hover:text-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                    >
                      {item.label}
                      <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                    </button>

                    {openDropdownId === item.id && (
                      <div className="absolute left-0 top-full w-60 pt-1.5">
                        <div className="rounded-xl border border-emerald-900/10 bg-white p-1.5 shadow-lg ring-1 ring-black/5">
                          {item.children.map((child) => {
                            const childExternal =
                              child.urlType === "external" || child.openNewTab;
                            return (
                              <Link
                                key={child.id}
                                href={renderHref(child)}
                                target={childExternal ? "_blank" : undefined}
                                rel={childExternal ? "noopener noreferrer" : undefined}
                                onClick={() => setOpenDropdownId(null)}
                                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-[#F6F8F7] hover:text-[#047857]"
                              >
                                <span>{child.label}</span>
                                {childExternal && (
                                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                                )}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={href}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-slate-700 transition hover:bg-[#F6F8F7] hover:text-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                >
                  {item.label}
                  {isExternal && <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />}
                </Link>
              );
            })}

            {settings.psbExternalUrl && (
              <Link
                href={settings.psbExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-2 inline-flex items-center gap-1.5 rounded-lg bg-[#047857] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition hover:bg-[#064E3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
              >
                Daftar PSB
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </nav>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="inline-flex items-center justify-center rounded-lg border border-emerald-900/15 p-2 text-[#064E3B] transition hover:bg-[#F6F8F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-emerald-900/10 bg-white px-4 py-4 lg:hidden">
            <nav aria-label="Navigasi Mobile" className="flex flex-col space-y-1">
              {navItems.map((item) => {
                const hasChildren = item.children && item.children.length > 0;
                const isExpanded = mobileExpandedId === item.id;
                const isExternal = item.urlType === "external" || item.openNewTab;

                if (hasChildren) {
                  return (
                    <div key={item.id} className="rounded-lg border border-slate-100">
                      <button
                        type="button"
                        onClick={() =>
                          setMobileExpandedId(isExpanded ? null : item.id)
                        }
                        className="flex w-full items-center justify-between px-3.5 py-2.5 text-sm font-semibold text-[#064E3B]"
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isExpanded && (
                        <div className="border-t border-slate-100 bg-[#F6F8F7] px-2 py-1.5">
                          {item.children.map((child) => {
                            const childExternal =
                              child.urlType === "external" || child.openNewTab;
                            return (
                              <Link
                                key={child.id}
                                href={renderHref(child)}
                                target={childExternal ? "_blank" : undefined}
                                rel={childExternal ? "noopener noreferrer" : undefined}
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center justify-between rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-white hover:text-[#047857]"
                              >
                                <span>{child.label}</span>
                                {childExternal && (
                                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                                )}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.id}
                    href={renderHref(item)}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-[#F6F8F7] hover:text-[#047857]"
                  >
                    <span>{item.label}</span>
                    {isExternal && <ArrowUpRight className="h-4 w-4 text-slate-400" />}
                  </Link>
                );
              })}

              {settings.psbExternalUrl && (
                <Link
                  href={settings.psbExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#047857] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Portal Pendaftaran PSB
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

