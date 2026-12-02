export interface DailyPrayerTimes {
  dateLabel: string;
  locationLabel: string;
  imsyak: string;
  subuh: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
}

/**
 * Mengambil jadwal sholat harian wilayah Kec. Parigi / Kab. Pangandaran (Jawa Barat).
 * Menggunakan API Aladhan dengan koordinat Parigi (-7.6947, 108.4875, metode Kemenag/MWL)
 * yang di-cache 1 jam oleh Next.js, serta fallback jadwal standar Pangandaran jika offline.
 */
export async function getParigiPrayerTimes(): Promise<DailyPrayerTimes> {
  const nowJakarta = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" })
  );
  const dateFormatted = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  const dd = String(nowJakarta.getDate()).padStart(2, "0");
  const mm = String(nowJakarta.getMonth() + 1).padStart(2, "0");
  const yyyy = nowJakarta.getFullYear();

  try {
    const url = `https://api.aladhan.com/v1/timings/${dd}-${mm}-${yyyy}?latitude=-7.6947&longitude=108.4875&method=20`;
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (res.ok) {
      const json = await res.json();
      const timings = json?.data?.timings;
      if (timings) {
        const clean = (t: string) => String(t || "").split(" ")[0].slice(0, 5);
        return {
          dateLabel: dateFormatted,
          locationLabel: "Parigi, Kab. Pangandaran (WIB)",
          imsyak: clean(timings.Imsak) || "04:05",
          subuh: clean(timings.Fajr) || "04:15",
          dzuhur: clean(timings.Dhuhr) || "11:46",
          ashar: clean(timings.Asr) || "15:08",
          maghrib: clean(timings.Maghrib) || "17:55",
          isya: clean(timings.Isha) || "19:08",
        };
      }
    }
  } catch {
    // Fallback jadwal standar wilayah Pangandaran apabila API eksternal tidak dapat diakses
  }

  return {
    dateLabel: dateFormatted,
    locationLabel: "Parigi, Kab. Pangandaran (WIB)",
    imsyak: "04:05",
    subuh: "04:15",
    dzuhur: "11:46",
    ashar: "15:08",
    maghrib: "17:55",
    isya: "19:08",
  };
}

