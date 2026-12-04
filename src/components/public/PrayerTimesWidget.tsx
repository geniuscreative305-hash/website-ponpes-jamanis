"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Clock, MapPin } from "lucide-react";
import type { DailyPrayerTimes } from "@/lib/prayer-times";

interface PrayerTimesWidgetProps {
  initialData: DailyPrayerTimes;
  variant?: "compact" | "wide";
}

const JAKARTA_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

function getJakartaNowSeconds(): {
  clockText: string;
  dateKey: string;
  secondsToday: number;
} {
  const parts = JAKARTA_FORMATTER.formatToParts(new Date());

  const get = (t: string) => parts.find((p) => p.type === t)?.value || "00";
  const yyyy = get("year");
  const mm = get("month");
  const dd = get("day");
  const hh = Number(get("hour")) % 24;
  const mi = Number(get("minute"));
  const ss = Number(get("second"));

  const clockText = `${String(hh).padStart(2, "0")}:${String(mi).padStart(
    2,
    "0"
  )}:${String(ss).padStart(2, "0")} WIB`;

  return {
    clockText,
    dateKey: `${yyyy}-${mm}-${dd}`,
    secondsToday: hh * 3600 + mi * 60 + ss,
  };
}

function toSeconds(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 3600 + (m || 0) * 60;
}

function formatCountdown(diffSeconds: number): string {
  const s = Math.max(0, diffSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(
    sec
  ).padStart(2, "0")}`;
}

export default function PrayerTimesWidget({
  initialData,
  variant = "compact",
}: PrayerTimesWidgetProps) {
  const [schedule, setSchedule] = useState<DailyPrayerTimes>(initialData);
  const [clockState, setClockState] = useState<{
    clockText: string;
    dateKey: string;
    secondsToday: number;
  } | null>(null);

  // Sinkronisasi awal real-time dari /api/prayer-times agar tidak tertahan cache ISR
  useEffect(() => {
    let active = true;
    const fetchLatest = async () => {
      try {
        const res = await fetch("/api/prayer-times", { cache: "no-store" });
        const json = await res.json();
        if (active && json?.ok && json.data) {
          setSchedule(json.data);
        }
      } catch {
        // Tetap gunakan data initialData jika offline
      }
    };

    void fetchLatest();
    setClockState(getJakartaNowSeconds());

    const timer = setInterval(() => {
      const next = getJakartaNowSeconds();
      setClockState(next);
      if (next.dateKey !== schedule.dateKey) {
        void fetchLatest();
      }
    }, 1000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [schedule.dateKey]);

  const slots = useMemo(
    () => [
      { key: "imsyak", label: "Imsyak", time: schedule.imsyak },
      { key: "subuh", label: "Subuh", time: schedule.subuh },
      { key: "dzuhur", label: "Dzuhur", time: schedule.dzuhur },
      { key: "ashar", label: "Ashar", time: schedule.ashar },
      { key: "maghrib", label: "Maghrib", time: schedule.maghrib },
      { key: "isya", label: "Isya", time: schedule.isya },
    ],
    [schedule]
  );

  const nextPrayer = useMemo(() => {
    if (!clockState) return null;
    const nowSec = clockState.secondsToday;
    for (const slot of slots) {
      const target = toSeconds(slot.time);
      if (target > nowSec) {
        return {
          key: slot.key,
          label: slot.label,
          countdown: formatCountdown(target - nowSec),
        };
      }
    }
    // Setelah Isya -> menuju Imsyak esok hari
    const tomorrowImsyak = 24 * 3600 - nowSec + toSeconds(schedule.imsyak);
    return {
      key: "imsyak",
      label: "Imsyak",
      countdown: formatCountdown(tomorrowImsyak),
    };
  }, [clockState, slots, schedule.imsyak]);

  return (
    <div className="rounded-2xl border border-emerald-900/15 bg-[#064E3B] p-6 text-white shadow-sm sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B45309] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
            <Clock className="h-3 w-3" />
            Waktu Sholat Real-Time
          </span>
          <h2 className="mt-3 font-serif text-2xl font-bold">
            Jadwal Sholat Kab. Pangandaran
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-emerald-100/90">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <span>{schedule.locationLabel}</span>
          </p>
        </div>

        <div className="rounded-xl border border-emerald-700/80 bg-emerald-950/60 px-3.5 py-2 text-right">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-300">
            Jam Saat Ini (WIB)
          </p>
          <p className="font-mono text-lg font-bold tracking-wider text-white">
            {clockState ? clockState.clockText : "--:--:-- WIB"}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-y border-emerald-800/80 py-2 text-xs">
        <span className="text-emerald-100/85">{schedule.dateLabel}</span>
        {nextPrayer && (
          <span className="font-semibold text-amber-300">
            Menuju {nextPrayer.label}:{" "}
            <span className="font-mono font-bold text-white">
              {nextPrayer.countdown}
            </span>
          </span>
        )}
      </div>

      <div
        className={`mt-5 grid gap-3 ${
          variant === "wide"
            ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
            : "grid-cols-3"
        }`}
      >
        {slots.map((slot) => {
          const isNext = nextPrayer?.key === slot.key;
          return (
            <div
              key={slot.key}
              className={`rounded-xl border p-3 text-center transition ${
                isNext
                  ? "border-amber-400 bg-[#047857] shadow-md ring-1 ring-amber-300/60"
                  : "border-emerald-700/80 bg-emerald-950/50"
              }`}
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                {slot.label}
              </p>
              <p className="mt-1 font-serif text-xl font-bold text-white">
                {slot.time}
              </p>
              {isNext && (
                <span className="mt-1 inline-block rounded bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-200">
                  Berikutnya
                </span>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-right text-[10px] text-emerald-200/70">
        Sumber: {schedule.sourceLabel} • Parigi, Kode Pos 46393
      </p>
    </div>
  );
}

