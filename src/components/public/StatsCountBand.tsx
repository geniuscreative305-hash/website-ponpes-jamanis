"use client";

import React, { useEffect, useRef, useState } from "react";
import type { StatItem } from "@/db/schema";

interface StatsCountBandProps {
  stats: StatItem[];
}

function parseStatValue(raw: string): {
  prefix: string;
  target: number;
  suffix: string;
  useDotGrouping: boolean;
  valid: boolean;
} {
  const trimmed = String(raw || "").trim();
  const match = trimmed.match(/^([^\d]*)([\d.,]+)(.*)$/);
  if (!match) {
    return { prefix: "", target: 0, suffix: "", useDotGrouping: false, valid: false };
  }

  const prefix = match[1] || "";
  const numStr = match[2] || "0";
  const suffix = match[3] || "";
  const useDotGrouping = numStr.includes(".");
  const cleanDigits = numStr.replace(/[.,]/g, "");
  const target = Number(cleanDigits);

  if (Number.isNaN(target)) {
    return { prefix: "", target: 0, suffix: "", useDotGrouping: false, valid: false };
  }

  return { prefix, target, suffix, useDotGrouping, valid: true };
}

function AnimatedStatNumber({ rawValue, active }: { rawValue: string; active: boolean }) {
  const parsed = parseStatValue(rawValue);
  const [displayNum, setDisplayNum] = useState(0);

  useEffect(() => {
    if (!active || !parsed.valid) return;

    let rafId = 0;
    const duration = 1400;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayNum(Math.round(parsed.target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [active, parsed.target, parsed.valid]);

  if (!parsed.valid) {
    return <>{rawValue}</>;
  }

  const shown = active ? displayNum : 0;
  const formatted = parsed.useDotGrouping
    ? new Intl.NumberFormat("id-ID").format(shown)
    : String(shown);

  return (
    <>
      {parsed.prefix}
      {formatted}
      {parsed.suffix}
    </>
  );
}

export default function StatsCountBand({ stats }: StatsCountBandProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="border-y-4 border-[#B45309] bg-[#064E3B] py-12 text-white sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {stats.map((stat, idx) => (
            <div key={idx} className="text-center">
              <p className="font-serif text-3xl font-bold tracking-tight text-amber-300 sm:text-4xl lg:text-5xl">
                <AnimatedStatNumber rawValue={stat.value} active={hasEntered} />
              </p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-emerald-100 sm:text-sm">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

