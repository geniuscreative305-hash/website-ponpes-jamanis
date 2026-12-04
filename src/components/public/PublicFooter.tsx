import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import type { SiteSettingsDTO } from "@/lib/data";
import SmartImage from "./SmartImage";

interface PublicFooterProps {
  settings: SiteSettingsDTO;
}

export default function PublicFooter({ settings }: PublicFooterProps) {
  const year = new Date().getFullYear();
  const waClean = (settings.whatsappNumber || "").replace(/[^0-9]/g, "");

  return (
    <footer className="border-t-4 border-[#B45309] bg-[#064E3B] text-emerald-50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Kolom Identitas & Alamat */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-emerald-950/60 p-1.5">
                <SmartImage
                  src={settings.footerLogoUrl || settings.logoUrl}
                  fallbackSrc="/images/seed/logo-ponpes.svg"
                  alt={`Logo ${settings.siteName}`}
                  width={48}
                  height={48}
                  sizes="48px"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h2 className="font-serif text-lg font-bold tracking-wide text-white">
                  {settings.siteName}
                </h2>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                  {settings.tagline}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3 text-sm text-emerald-100/85">
              <p className="flex items-start gap-2.5 leading-relaxed">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{settings.address}</span>
              </p>
              {waClean && (
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-amber-400" />
                  <a
                    href={`https://wa.me/${waClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-white hover:underline"
                  >
                    WhatsApp Resmi: +{waClean}
                  </a>
                </p>
              )}
              {settings.email && (
                <p className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-amber-400" />
                  <a
                    href={`mailto:${settings.email}`}
                    className="transition hover:text-white hover:underline"
                  >
                    {settings.email}
                  </a>
                </p>
              )}
            </div>

            {/* Social Media Links */}
            <div className="mt-6 flex flex-wrap gap-2.5">
              {Object.entries(settings.socialLinksJson || {}).map(([platform, url]) => {
                if (!url) return null;
                return (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-700/80 bg-emerald-900/50 px-3 py-1.5 text-xs font-semibold capitalize text-emerald-100 transition hover:border-amber-400/60 hover:bg-[#047857] hover:text-white"
                  >
                    {platform}
                    <ArrowUpRight className="h-3 w-3 opacity-75" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Kolom Pendidikan */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Pendidikan
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-emerald-100/85">
              <li>
                <Link href="/pendidikan/ra-riyadlushorfi" className="transition hover:text-white">
                  Raudhatul Athfal (RA)
                </Link>
              </li>
              <li>
                <Link href="/pendidikan/mi-riyadlushorfi" className="transition hover:text-white">
                  Madrasah Ibtidaiyah (MI)
                </Link>
              </li>
              <li>
                <Link href="/pendidikan/mts-riyadlushorfi" className="transition hover:text-white">
                  MTs / SMP
                </Link>
              </li>
              <li>
                <Link href="/pendidikan/ma-riyadlushorfi" className="transition hover:text-white">
                  Madrasah Aliyah (MA)
                </Link>
              </li>
              <li>
                <Link
                  href="/pendidikan/perguruan-tinggi-riyadlushorfi"
                  className="transition hover:text-white"
                >
                  Perguruan Tinggi
                </Link>
              </li>
              <li>
                <Link
                  href="/pendidikan/takhassus-shorof-mantiq"
                  className="transition hover:text-white"
                >
                  Takhassus Shorof & Mantiq
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom Informasi Publik */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Informasi
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-emerald-100/85">
              <li>
                <Link href="/profil/sejarah" className="transition hover:text-white">
                  Sejarah Pondok
                </Link>
              </li>
              <li>
                <Link href="/asatidz" className="transition hover:text-white">
                  Dewan Pengasuh & Asatidz
                </Link>
              </li>
              <li>
                <Link href="/berita" className="transition hover:text-white">
                  Berita & Artikel
                </Link>
              </li>
              <li>
                <Link href="/agenda" className="transition hover:text-white">
                  Agenda & Pengajian
                </Link>
              </li>
              <li>
                <Link href="/unduhan" className="transition hover:text-white">
                  Pusat Unduhan PDF
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom PSB CTA */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Penerimaan Santri Baru
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-emerald-100/85">
              Informasi persyaratan, alur pendaftaran, serta pengisian formulir calon santri baru seluruh jenjang.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Link
                href="/info-psb"
                className="inline-flex items-center justify-center rounded-lg border border-emerald-400/40 bg-emerald-900/50 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                Panduan Info PSB
              </Link>
              {settings.psbExternalUrl && (
                <a
                  href={settings.psbExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#D97706] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#B45309]"
                >
                  Portal Pendaftaran Online
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-emerald-800/80 pt-6 text-xs text-emerald-200/75 sm:flex-row">
          <p>
            &copy; {year} {settings.siteName} — {settings.tagline}. Hak Cipta Dilindungi.
          </p>
          <p>Dikelola Resmi oleh Sekretariat Pesantren</p>
        </div>
      </div>
    </footer>
  );
}

