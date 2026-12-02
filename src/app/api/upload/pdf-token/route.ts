import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { MAX_PDF_SIZE_BYTES } from "@/lib/upload";

export async function POST(request: Request): Promise<NextResponse> {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { ok: false, error: "BLOB_READ_WRITE_TOKEN belum diatur di environment." },
      { status: 503 }
    );
  }

  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname.toLowerCase().endsWith(".pdf")) {
          throw new Error("Hanya berkas berekstensi .pdf yang diperbolehkan.");
        }
        return {
          allowedContentTypes: ["application/pdf"],
          maximumSizeInBytes: MAX_PDF_SIZE_BYTES,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ userId: auth.user.id }),
        };
      },
      onUploadCompleted: async () => {
        // Verifikasi magic bytes dieksekusi di /api/upload/pdf-verify sebelum simpan DB
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: (error as Error).message || "Gagal menyiapkan upload PDF." },
      { status: 400 }
    );
  }
}

