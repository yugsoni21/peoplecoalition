import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";
import { put } from "@vercel/blob";

const UPLOAD_ROOT = process.env.UPLOAD_DIR ?? "public/uploads";

/** Save a file locally; returns public URL path (e.g. /uploads/xxx.webp). */
export async function saveLocalUpload(
  buffer: Buffer,
  originalName: string,
  mimeType: string,
): Promise<{ publicPath: string; filename: string; size: number }> {
  if (getStorageDriver() === "blob") {
    return saveBlobUpload(buffer, originalName, mimeType);
  }

  const ext = path.extname(originalName) || guessExt(mimeType);
  const filename = `${Date.now()}-${randomBytes(8).toString("hex")}${ext}`;
  const dir = path.join(process.cwd(), UPLOAD_ROOT);
  await mkdir(dir, { recursive: true });
  const full = path.join(dir, filename);
  await writeFile(full, buffer);
  const publicPath = `/uploads/${filename}`;
  return { publicPath, filename, size: buffer.length };
}

function guessExt(mime: string): string {
  const map: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/svg+xml": ".svg",
  };
  return map[mime] ?? "";
}

async function saveBlobUpload(
  buffer: Buffer,
  originalName: string,
  mimeType: string,
): Promise<{ publicPath: string; filename: string; size: number }> {
  const ext = path.extname(originalName) || guessExt(mimeType);
  const filename = `${Date.now()}-${randomBytes(8).toString("hex")}${ext}`;
  const blob = await put(`uploads/${filename}`, buffer, {
    access: "public",
    addRandomSuffix: false,
    contentType: mimeType || "application/octet-stream",
  });
  return { publicPath: blob.url, filename, size: buffer.length };
}

/**
 * Production: swap `saveLocalUpload` for S3/Cloudinary.
 * - Set STORAGE_DRIVER=s3 and AWS_* or CLOUDINARY_* env vars.
 * - Return CDN URL from your provider.
 * See README "Storage" section.
 */
export function getStorageDriver(): "local" | "s3" | "blob" {
  const configured = process.env.STORAGE_DRIVER;
  if (configured === "s3") return "s3";
  if (configured === "blob") return "blob";

  // Auto-enable blob storage on Vercel when token is configured.
  if (process.env.VERCEL && process.env.BLOB_READ_WRITE_TOKEN) {
    return "blob";
  }
  return "local";
}
