import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F8F7] px-6 text-center">
      <div className="max-w-md rounded-2xl border border-emerald-900/10 bg-white p-8 shadow-sm">
        <span className="inline-block rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#B45309]">
          404 • Halaman Tidak Ditemukan
        </span>
        <h1 className="mt-4 font-serif text-3xl font-bold text-[#064E3B]">
          Maaf, Halaman Tidak Tersedia
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Tautan yang Anda tuju mungkin telah dipindahkan, belum dipublikasikan, atau tidak tersedia di portal resmi pesantren.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#047857] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#064E3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}

