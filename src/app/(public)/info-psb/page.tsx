import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Download, FileText, HelpCircle, Phone } from "lucide-react";
import { getPublicDocuments, getPublicInstitutions, getPublicSiteSettings } from "@/lib/data";
import JsonLd from "@/components/public/JsonLd";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Informasi Pendaftaran Santri Baru (PSB)",
  description:
    "Panduan lengkap alur pendaftaran, persyaratan berkas, jadwal gelombang, dan brosur resmi Penerimaan Santri Baru Pondok Pesantren Riyadlushorfi Wal Mantiq.",
};

const STEPS = [
  {
    step: "01",
    title: "Pelajari Program & Unduh Brosur",
    desc: "Pilih jenjang pendidikan formal (RA, MI, MTs/SMP, MA, Perguruan Tinggi) serta program kepesantrenan yang diinginkan.",
  },
  {
    step: "02",
    title: "Isi Formulir Online di Portal PSB",
    desc: "Klik tombol Daftar Sekarang menuju portal resmi PSB pesantren dan lengkapi biodata calon santri serta wali.",
  },
  {
    step: "03",
    title: "Verifikasi Berkas & Seleksi",
    desc: "Serahkan berkas persyaratan fisik/unggah sesuai jadwal dan ikuti tes pemetaan baca Al-Qur'an serta wawancara.",
  },
  {
    step: "04",
    title: "Daftar Ulang & Masuk Asrama",
    desc: "Setelah dinyatakan diterima, lakukan daftar ulang sesuai ketentuan dan hadiri masa orientasi santri baru.",
  },
];

const FAQS = [
  {
    q: "Apakah santri yang sekolah formal (MTs/MA/PT) wajib mukim di asrama?",
    a: "Untuk pembinaan karakter, pengajian kitab kuning, dan tahfidz secara optimal, santri luar daerah diwajibkan mukim di asrama putra/putri pesantren.",
  },
  {
    q: "Apakah calon santri pemula yang belum bisa membaca kitab kuning bisa mendaftar?",
    a: "Sangat bisa. Pondok menyediakan kelas matrikulasi dasar Ilmu Shorof dan Nahwu dari nol sehingga santri baru dapat mengikuti secara bertahap.",
  },
  {
    q: "Bagaimana jika orang tua ingin berkonsultasi langsung sebelum mendaftar?",
    a: "Wali santri dapat menghubungi layanan WhatsApp resmi sekretariat atau datang langsung ke kantor sekretariat PSB di Babakan Jamanis, Parigi.",
  },
];

export default async function InfoPsbPage() {
  const [settings, docs, institutions] = await Promise.all([
    getPublicSiteSettings(),
    getPublicDocuments(),
    getPublicInstitutions(),
  ]);

  const psbDocs = docs.filter((d) => d.category === "PSB");
  const waClean = (settings.whatsappNumber || "").replace(/[^0-9]/g, "");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://riyadlushorfi.ponpes.id";

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Info PSB", item: `${siteUrl}/info-psb` },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />

      <div className="bg-[#064E3B] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-[#B45309] px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">
            Penerimaan Santri Baru
          </span>
          <h1 className="mt-4 font-serif text-3xl font-bold sm:text-4xl lg:text-5xl">
            Informasi Pendaftaran Santri Baru (PSB)
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
            Panduan resmi pendaftaran santri baru {settings.siteName} ({settings.tagline}).
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {settings.psbExternalUrl && (
              <a
                href={settings.psbExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#B45309]"
              >
                Buka Portal Formulir Pendaftaran PSB
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
            {waClean && (
              <a
                href={`https://wa.me/${waClean}?text=${encodeURIComponent("Assalamu'alaikum, saya ingin bertanya terkait pendaftaran santri baru (PSB).")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <Phone className="h-4 w-4" />
                Konsultasi WhatsApp Panitia
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="bg-[#F6F8F7] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
          {/* Alur Pendaftaran */}
          <section>
            <h2 className="font-serif text-2xl font-bold text-[#064E3B] sm:text-3xl">
              Alur Pendaftaran (Step-by-Step)
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xs"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#064E3B] font-serif text-base font-bold text-amber-300">
                    {s.step}
                  </span>
                  <h3 className="mt-4 font-serif text-lg font-bold text-[#064E3B]">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Persyaratan & Unduhan Brosur */}
          <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
              <h2 className="font-serif text-2xl font-bold text-[#064E3B]">
                Persyaratan Berkas Pendaftaran
              </h2>
              <ul className="mt-5 space-y-3 text-sm text-slate-700">
                {[
                  "Fotokopi Akta Kelahiran dan Kartu Keluarga (masing-masing 3 lembar).",
                  "Fotokopi KTP Orang Tua / Wali Santri.",
                  "Fotokopi Ijazah / Surat Keterangan Lulus yang dilegalisir (untuk MTs/MA/PT).",
                  "Pas foto terbaru berwarna ukuran 3x4 dan 4x6 (masing-masing 4 lembar).",
                  "Surat Keterangan Sehat dan NISN (Nomor Induk Siswa Nasional).",
                ].map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 border-t border-slate-100 pt-6">
                <h3 className="font-serif text-lg font-bold text-[#064E3B]">
                  Jenjang yang Tersedia
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {institutions.map((inst) => (
                    <Link
                      key={inst.id}
                      href={`/pendidikan/${inst.slugUrl}`}
                      className="rounded-lg border border-emerald-900/15 bg-[#F6F8F7] px-3 py-1.5 text-xs font-semibold text-[#064E3B] transition hover:bg-[#047857] hover:text-white"
                    >
                      {inst.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xs sm:p-8 lg:col-span-5">
              <h2 className="font-serif text-2xl font-bold text-[#064E3B]">
                Brosur &amp; Dokumen PSB Resmi
              </h2>
              <p className="mt-2 text-xs text-slate-600">
                Unduh brosur resmi rincian biaya dan jadwal gelombang dalam format PDF.
              </p>
              <div className="mt-5 space-y-3">
                {psbDocs.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Dokumen brosur PSB dapat diakses melalui menu Unduhan.
                  </p>
                ) : (
                  psbDocs.map((doc) => (
                    <a
                      key={doc.id}
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded-xl border border-emerald-900/15 bg-[#F6F8F7] p-4 transition hover:border-[#047857] hover:bg-emerald-50/60"
                    >
                      <div className="flex items-start gap-3">
                        <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
                        <div>
                          <p className="text-sm font-bold text-[#064E3B]">{doc.title}</p>
                          <p className="text-xs text-slate-500">PDF • {doc.fileSizeKb} KB</p>
                        </div>
                      </div>
                      <Download className="h-4 w-4 shrink-0 text-[#047857]" />
                    </a>
                  ))
                )}
              </div>
              <Link
                href="/unduhan"
                className="mt-4 inline-block text-xs font-bold text-[#047857] hover:underline"
              >
                Lihat Semua Dokumen di Pusat Unduhan &rarr;
              </Link>
            </div>
          </section>

          {/* FAQ */}
          <section className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-[#B45309]" />
              <h2 className="font-serif text-2xl font-bold text-[#064E3B]">
                Tanya Jawab Seputar PSB (FAQ)
              </h2>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {FAQS.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-100 bg-[#F6F8F7] p-5"
                >
                  <h3 className="font-serif text-base font-bold text-[#064E3B]">
                    {faq.q}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

