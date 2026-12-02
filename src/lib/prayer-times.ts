export interface DailyPrayerTimes {
  dateKey: string;
  dateLabel: string;
  locationLabel: string;
  sourceLabel: string;
  imsyak: string;
  subuh: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
}

function getJakartaDateParts() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const yyyy = parts.find((p) => p.type === "year")?.value || "2026";
  const mm = parts.find((p) => p.type === "month")?.value || "01";
  const dd = parts.find((p) => p.type === "day")?.value || "01";

  const dateLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(now);

  return { yyyy, mm, dd, dateKey: `${yyyy}-${mm}-${dd}`, dateLabel };
}

/**
 * Mengambil jadwal sholat harian resmi wilayah Jawa Barat, Kabupaten Pangandaran (46393 / Kec. Parigi).
 * Prioritas 1: Bimas Islam Kemenag RI (api.myquran.com ID Kota 1213 - KAB. PANGANDARAN).
 * Prioritas 2: Aladhan koordinat Parigi (-7.6947, 108.4875, metode Kemenag).
 */
export async function getParigiPrayerTimes(options?: {
  fresh?: boolean;
}): Promise<DailyPrayerTimes> {
  const { yyyy, mm, dd, dateKey, dateLabel } = getJakartaDateParts();
  const locationLabel = "Jawa Barat, Kab. Pangandaran (46393)";
  const fetchInit: RequestInit = options?.fresh
    ? { cache: "no-store" }
    : { next: { revalidate: 900 } };

  try {
    const kemenagUrl = `https://api.myquran.com/v2/sholat/jadwal/1213/${yyyy}/${mm}/${dd}`;
    const res = await fetch(kemenagUrl, fetchInit);
    if (res.ok) {
      const json = await res.json();
      const j = json?.data?.jadwal;
      if (j && j.subuh) {
        return {
          dateKey,
          dateLabel,
          locationLabel,
          sourceLabel: "Kemenag RI • Kab. Pangandaran",
          imsyak: String(j.imsak || "03:47").slice(0, 5),
          subuh: String(j.subuh || "03:57").slice(0, 5),
          dzuhur: String(j.dzuhur || "11:39").slice(0, 5),
          ashar: String(j.ashar || "15:03").slice(0, 5),
          maghrib: String(j.maghrib || "17:55").slice(0, 5),
          isya: String(j.isya || "19:10").slice(0, 5),
        };
      }
    }
  } catch {
    // Fallback ke Aladhan koordinat Parigi Pangandaran
  }

  try {
    const url = `https://api.aladhan.com/v1/timings/${dd}-${mm}-${yyyy}?latitude=-7.6947&longitude=108.4875&method=20`;
    const res = await fetch(url, fetchInit);
    if (res.ok) {
      const json = await res.json();
      const timings = json?.data?.timings;
      if (timings) {
        const clean = (t: string) => String(t || "").split(" ")[0].slice(0, 5);
        return {
          dateKey,
          dateLabel,
          locationLabel,
          sourceLabel: "Koordinat Parigi (-7.69°, 108.49°)",
          imsyak: clean(timings.Imsak) || "03:47",
          subuh: clean(timings.Fajr) || "03:57",
          dzuhur: clean(timings.Dhuhr) || "11:39",
          ashar: clean(timings.Asr) || "15:03",
          maghrib: clean(timings.Maghrib) || "17:55",
          isya: clean(timings.Isha) || "19:10",
        };
      }
    }
  } catch {
    // Fallback jadwal standar wilayah Pangandaran apabila kedua API eksternal tidak dapat diakses
  }

  return {
    dateKey,
    dateLabel,
    locationLabel,
    sourceLabel: "Standar Kab. Pangandaran",
    imsyak: "03:47",
    subuh: "03:57",
    dzuhur: "11:39",
    ashar: "15:03",
    maghrib: "17:55",
    isya: "19:10",
  };
}
