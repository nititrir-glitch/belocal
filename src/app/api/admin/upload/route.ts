// Admin image upload. Delegates persistence to src/server/storage.ts, which
// uses Vercel Blob in production (BLOB_READ_WRITE_TOKEN) or local disk in dev.
import { NextResponse, type NextRequest } from "next/server";
import { extname } from "node:path";
import { getSession } from "@/server/auth/session";
import { saveUpload, ALLOWED_IMAGE_EXT, MAX_UPLOAD_BYTES } from "@/server/storage";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "STAFF")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "File too large (max 8MB)" }, { status: 400 });
  }
  const ext = extname(file.name).toLowerCase() || ".jpg";
  if (!ALLOWED_IMAGE_EXT.has(ext)) {
    return NextResponse.json({ error: "Unsupported image type" }, { status: 400 });
  }

  const { url } = await saveUpload(file);
  return NextResponse.json({ url });
}
