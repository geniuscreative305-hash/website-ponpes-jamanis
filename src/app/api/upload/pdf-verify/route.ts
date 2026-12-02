import { requireApiAuth } from "@/lib/auth";
import { deleteBlobIfManaged, validateUploadedPdfBlob } from "@/lib/upload";
import { jsonError, jsonOk } from "@/lib/api-helpers";

export async function POST(request: Request) {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  let body: { url?: string };
  try {
    body = await request.json();
  } catch {
    return jsonError("Payload tidak valid.", 400);
  }

  const url = String(body.url || "").trim();
  if (!url || !url.includes(".blob.vercel-storage.com")) {
    return jsonError("URL dokumen Vercel Blob tidak valid.", 400);
  }

  const check = await validateUploadedPdfBlob(url);
  if (!check.valid) {
    await deleteBlobIfManaged(url);
    return jsonError(check.error || "File bukan PDF yang valid.", 400);
  }

  return jsonOk({ valid: true, sizeKb: check.sizeKb, url });
}

