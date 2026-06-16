// File storage abstraction for uploaded images.
//
//  - Production (Vercel): set BLOB_READ_WRITE_TOKEN and uploads go to Vercel Blob
//    (durable cloud storage with a CDN URL).
//  - Local dev / persistent server: with no token, files are written to
//    /public/uploads and served from the same origin.
//
// Swapping to S3 / Cloudinary later means changing only this file.
import "server-only";
import { writeFile, mkdir } from "node:fs/promises";
import { join, extname } from "node:path";
import { randomUUID } from "node:crypto";

export const ALLOWED_IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

export function usingCloudStorage(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

/** Persist an uploaded image and return its public URL. */
export async function saveUpload(file: File): Promise<{ url: string }> {
  const ext = extname(file.name).toLowerCase() || ".jpg";
  const key = `products/${randomUUID()}${ext}`;

  if (usingCloudStorage()) {
    const { put } = await import("@vercel/blob");
    const blob = await put(key, file, {
      access: "public",
      token: process.env.BLOB_READ_WRITE_TOKEN,
      contentType: file.type || undefined,
    });
    return { url: blob.url };
  }

  // Local disk fallback.
  const dir = join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(join(dir, name), bytes);
  return { url: `/uploads/${name}` };
}
