import { del } from "@vercel/blob";

export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateImageMagicBytes(
  buffer: Buffer,
  mimeType: string,
  allowFaviconFormats = false
): { valid: boolean; ext: string; error?: string } {
  if (buffer.length === 0) {
    return { valid: false, ext: "", error: "File kosong." };
  }
  if (buffer.length > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, ext: "", error: "Ukuran gambar maksimal 2 MB." };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { valid: true, ext: "png" };
  }

  // JPEG: FF D8 FF
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { valid: true, ext: "jpg" };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { valid: true, ext: "webp" };
  }

  if (allowFaviconFormats) {
    // ICO: 00 00 01 00
    if (
      buffer.length >= 4 &&
      buffer[0] === 0x00 &&
      buffer[1] === 0x00 &&
      buffer[2] === 0x01 &&
      buffer[3] === 0x00
    ) {
      return { valid: true, ext: "ico" };
    }

    // SVG (khusus favicon, sanitasi ketat bebas script)
    if (mimeType === "image/svg+xml") {
      const text = buffer.toString("utf8").trim();
      const lower = text.toLowerCase();
      if (
        lower.includes("<svg") &&
        !lower.includes("<script") &&
        !lower.includes("javascript:") &&
        !/on\w+\s*=/.test(lower)
      ) {
        return { valid: true, ext: "svg" };
      }
      return {
        valid: false,
        ext: "",
        error: "File SVG mengandung konten berbahaya dan ditolak sistem.",
      };
    }
  }

  return {
    valid: false,
    ext: "",
    error: allowFaviconFormats
      ? "Format tidak valid. Gunakan WebP, PNG, JPG, ICO, atau SVG aman (maks 2 MB)."
      : "Format gambar tidak valid. Wajib WebP, PNG, atau JPG/JPEG asli (maks 2 MB).",
  };
}

export async function validateUploadedPdfBlob(
  blobUrl: string
): Promise<{ valid: boolean; sizeKb: number; error?: string }> {
  try {
    const headRes = await fetch(blobUrl, { method: "HEAD" });
    if (!headRes.ok) {
      return { valid: false, sizeKb: 0, error: "Dokumen tidak ditemukan di penyimpanan." };
    }

    const contentLength = Number(headRes.headers.get("content-length") || "0");
    if (contentLength <= 0 || contentLength > MAX_PDF_SIZE_BYTES) {
      return {
        valid: false,
        sizeKb: 0,
        error: "Ukuran PDF melebihi batas maksimal 10 MB.",
      };
    }

    const rangeRes = await fetch(blobUrl, {
      headers: { Range: "bytes=0-7" },
    });
    const arrBuf = await rangeRes.arrayBuffer();
    const header = Buffer.from(arrBuf).toString("ascii");
    if (!header.startsWith("%PDF-")) {
      return {
        valid: false,
        sizeKb: 0,
        error: "Magic bytes file tidak valid. File bukan dokumen PDF asli.",
      };
    }

    return {
      valid: true,
      sizeKb: Math.max(1, Math.round(contentLength / 1024)),
    };
  } catch {
    return { valid: false, sizeKb: 0, error: "Gagal memverifikasi keaslian file PDF." };
  }
}

export async function deleteBlobIfManaged(url?: string | null): Promise<void> {
  if (!url) return;
  if (!process.env.BLOB_READ_WRITE_TOKEN) return;
  if (!url.includes(".blob.vercel-storage.com")) return;

  try {
    await del(url);
  } catch (err) {
    console.warn("Gagal menghapus file lama dari Vercel Blob:", err);
  }
}

