"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

interface NavigationLoaderProps {
  faviconUrl?: string | null;
}

export default function NavigationLoader({ faviconUrl }: NavigationLoaderProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navigating, setNavigating] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const spinRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const defaultFaviconRef = useRef<string>(faviconUrl || "/images/seed/favicon.svg");

  useEffect(() => {
    if (faviconUrl) {
      defaultFaviconRef.current = faviconUrl;
    }
  }, [faviconUrl]);

  // Reset saat rute selesai berpindah
  useEffect(() => {
    setProgress(100);
    const doneTimeout = setTimeout(() => {
      setNavigating(false);
      setProgress(0);
    }, 180);
    return () => clearTimeout(doneTimeout);
  }, [pathname, searchParams]);

  // Dengarkan klik tautan internal
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        target.getAttribute("target") === "_blank"
      ) {
        return;
      }
      if (href !== pathname) {
        setNavigating(true);
        setProgress(25);
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [pathname]);

  // Animasi Top Progress Bar + Spinner pada Favicon Tab Browser
  useEffect(() => {
    if (!navigating) {
      if (timerRef.current) clearInterval(timerRef.current);
      if (spinRef.current) clearInterval(spinRef.current);
      const link = document.querySelector<HTMLLinkElement>('link[rel*="icon"]');
      if (link && defaultFaviconRef.current) {
        link.href = defaultFaviconRef.current;
      }
      return;
    }

    timerRef.current = setInterval(() => {
      setProgress((p) => (p < 88 ? p + (90 - p) * 0.2 : p));
    }, 180);

    // Spinner canvas pada favicon tab browser
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext("2d");
    let angle = 0;

    let linkEl = document.querySelector<HTMLLinkElement>('link[rel*="icon"]');
    if (!linkEl) {
      linkEl = document.createElement("link");
      linkEl.rel = "icon";
      document.head.appendChild(linkEl);
    }

    spinRef.current = setInterval(() => {
      if (!ctx || !linkEl) return;
      ctx.clearRect(0, 0, 32, 32);
      ctx.beginPath();
      ctx.arc(16, 16, 12, 0, Math.PI * 2);
      ctx.strokeStyle = "#d1fae5";
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(16, 16, 12, angle, angle + Math.PI * 1.15);
      ctx.strokeStyle = "#047857";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.stroke();

      angle += 0.45;
      linkEl.href = canvas.toDataURL("image/png");
    }, 80);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (spinRef.current) clearInterval(spinRef.current);
    };
  }, [navigating]);

  if (!navigating && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-1 bg-transparent"
    >
      <div
        className="h-full bg-linear-to-r from-[#064E3B] via-[#047857] to-[#D97706] shadow-sm transition-all duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

