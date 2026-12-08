/**
 * Client-side image handling for the (backend-less) prototype.
 *
 * Browsers can't persist File objects in localStorage, so every uploaded image
 * is read, downscaled on a <canvas>, and stored as a compact data-URL string on
 * the record itself. Downscaling keeps localStorage well under its ~5 MB ceiling
 * even with product galleries.
 */

export interface ImageOptions {
  /** Longest edge in px the image is scaled down to (never scaled up). */
  maxDim?: number;
  /** JPEG/WebP quality 0–1. */
  quality?: number;
}

const DEFAULTS: Required<ImageOptions> = { maxDim: 1024, quality: 0.82 };

/** Read one image File and return a downscaled JPEG data-URL. */
export function fileToDataUrl(file: File, opts: ImageOptions = {}): Promise<string> {
  const { maxDim, quality } = { ...DEFAULTS, ...opts };

  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Not an image file"));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not decode image"));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          // Fall back to the raw data-URL if canvas is unavailable.
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        // SVGs / transparency fall back to PNG; everything else compresses to JPEG.
        const mime = file.type === "image/png" || file.type === "image/svg+xml"
          ? "image/png"
          : "image/jpeg";
        resolve(canvas.toDataURL(mime, quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/** Read many image Files (e.g. a gallery multi-select) into data-URLs. */
export async function filesToDataUrls(
  files: FileList | File[],
  opts: ImageOptions = {}
): Promise<string[]> {
  const arr = Array.from(files).filter((f) => f.type.startsWith("image/"));
  const out: string[] = [];
  for (const f of arr) {
    try {
      out.push(await fileToDataUrl(f, opts));
    } catch {
      /* skip unreadable files */
    }
  }
  return out;
}
