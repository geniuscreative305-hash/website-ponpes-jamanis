import { put } from "@vercel/blob";
import { requireApiAuth } from "@/lib/auth";
import { validateImageMagicBytes } from "@/lib/upload";
import { jsonError, jsonOk } from "@/lib/api-helpers";

export async function POST(request: Request) {
  const auth = await requireApiAuth(["super_admin", "editor"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return jsonError(
      "BLOB_READ_WRITE_TOKEN belum diatur di environment variable. Upload gambar membutuhkan Vercel Blob.",
      503
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Request form-data tidak valid.", 400);
  }

  const file = formData.get("file");
  const folder = String(formData.get("folder") || "media").replace(/[^a-z0-9-_]/gi, "");
  const isFavicon = formData.get("isFavicon") === "true";

  if (!(file instanceof File)) {
    return jsonError("Berkas gambar wajib dipilih.", 400);
  }

  // Hanya super_admin yang boleh mengunggah favicon/identitas situs
  if (isFavicon && auth.user.role !== "super_admin") {
    return jsonError("Hanya Super Admin yang dapat mengunggah favicon situs.", 403);
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const check = validateImageMagicBytes(buffer, file.type, isFavicon);
  if (!check.valid) {
    return jsonError(check.error || "File gambar ditolak.", 400);
  }

  const safeName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${check.ext}`;

  try {
    const blob = await put(safeName, buffer, {
      access: "public",
      contentType:
        check.ext === "svg"
          ? "image/svg+xml"
          : check.ext === "ico"
            ? "image/x-icon"
            : check.ext === "png"
              ? "image/png"
              : check.ext === "webp"
                ? "image/webp"
                : "image/jpeg",
    });

    return jsonOk({ url: blob.url, sizeKb: Math.max(1, Math.round(buffer.length / 1024)) });
  } catch (err) {
    return jsonError(
      `Gagal mengunggah ke Vercel Blob: ${(err as Error).message || "Periksa BLOB_READ_WRITE_TOKEN dan pastikan Blob Store bertipe Public."}`,
      500
    );
  }
}

