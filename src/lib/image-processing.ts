import { stripExtension } from "@/lib/browser-utils";

export type ImageOutputMime = "image/jpeg" | "image/png" | "image/webp";

export const MAX_IMAGE_FILE_SIZE_BYTES = 30 * 1024 * 1024; // 30 MB
export const MAX_IMAGE_DIMENSION = 10000;
export const MIN_IMAGE_DIMENSION = 1;

export interface ProcessImageOptions {
  outputMime: ImageOutputMime;
  quality?: number;
  width?: number;
  height?: number;
  backgroundColor?: string;
}

export interface ProcessedImageResult {
  blob: Blob;
  width: number;
  height: number;
  originalSize: number;
  outputSize: number;
}

export interface FileValidationOptions {
  allowedMimes?: readonly string[];
  maxFileSize?: number;
  maxFiles?: number;
  existingCount?: number;
}

export interface FileValidationResult {
  validFiles: File[];
  errors: string[];
}

const EXTENSION_MIME_MAP: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  bmp: "image/bmp",
  avif: "image/avif",
};

const MIME_EXTENSION_MAP: Record<ImageOutputMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const MIME_LABEL_MAP: Record<string, string> = {
  "image/jpeg": "JPG",
  "image/jpg": "JPG",
  "image/png": "PNG",
  "image/webp": "WebP",
  "image/gif": "GIF",
  "image/bmp": "BMP",
  "image/avif": "AVIF",
};

/**
 * Infers a file's MIME type from File.type or falls back to its filename extension.
 */
export function inferImageMime(file: File): string {
  if (file.type) {
    return file.type === "image/jpg" ? "image/jpeg" : file.type.toLowerCase();
  }
  const dotIndex = file.name.lastIndexOf(".");
  if (dotIndex === -1) return "";
  const ext = file.name.slice(dotIndex + 1).toLowerCase();
  return EXTENSION_MIME_MAP[ext] ?? "";
}

/**
 * Maps an input MIME type to one of the supported Canvas export MIME types.
 */
export function resolveOutputMime(inputMime: string): ImageOutputMime {
  const normalized = inputMime.toLowerCase();
  if (normalized === "image/jpeg" || normalized === "image/jpg") {
    return "image/jpeg";
  }
  if (normalized === "image/webp") {
    return "image/webp";
  }
  return "image/png";
}

export function getExtensionForMime(mime: ImageOutputMime): string {
  return MIME_EXTENSION_MAP[mime];
}

export function getMimeLabel(mime: string): string {
  return MIME_LABEL_MAP[mime.toLowerCase()] ?? "Image";
}

export function buildOutputFilename(
  originalFilename: string,
  outputMime: ImageOutputMime,
  suffix = ""
): string {
  const base = stripExtension(originalFilename) || "image";
  const ext = getExtensionForMime(outputMime);
  return `${base}${suffix}.${ext}`;
}

export function formatSizeSavings(
  originalSize: number,
  outputSize: number
): { label: string; isSmaller: boolean; isLarger: boolean } {
  if (originalSize <= 0) {
    return { label: "0%", isSmaller: false, isLarger: false };
  }
  const diff = originalSize - outputSize;
  const pct = Math.round((Math.abs(diff) / originalSize) * 100);
  if (diff > 0) {
    return { label: `${pct}% smaller`, isSmaller: true, isLarger: false };
  }
  if (diff < 0) {
    return { label: `${pct}% larger`, isSmaller: false, isLarger: true };
  }
  return { label: "No size change", isSmaller: false, isLarger: false };
}

/**
 * Validates selected or dropped image files for MIME type, size, and count limits.
 */
export function validateImageFiles(
  files: File[],
  options: FileValidationOptions = {}
): FileValidationResult {
  const {
    allowedMimes,
    maxFileSize = MAX_IMAGE_FILE_SIZE_BYTES,
    maxFiles = 20,
    existingCount = 0,
  } = options;

  const validFiles: File[] = [];
  const errors: string[] = [];
  const maxSizeMb = Math.round(maxFileSize / (1024 * 1024));

  for (const file of files) {
    const mime = inferImageMime(file);
    if (!mime.startsWith("image/")) {
      errors.push(`"${file.name}" is not a supported image file.`);
      continue;
    }

    if (allowedMimes && allowedMimes.length > 0 && !allowedMimes.includes(mime)) {
      const expected = allowedMimes.map((m) => getMimeLabel(m)).join(", ");
      errors.push(
        `"${file.name}" (${getMimeLabel(mime)}) is not accepted here. Expected: ${expected}.`
      );
      continue;
    }

    if (file.size <= 0) {
      errors.push(`"${file.name}" appears to be empty.`);
      continue;
    }

    if (file.size > maxFileSize) {
      errors.push(
        `"${file.name}" exceeds the ${maxSizeMb} MB per-file size limit.`
      );
      continue;
    }

    if (existingCount + validFiles.length >= maxFiles) {
      errors.push(
        `Maximum of ${maxFiles} ${maxFiles === 1 ? "file" : "files"} allowed at once.`
      );
      break;
    }

    validFiles.push(file);
  }

  return { validFiles, errors };
}

/**
 * Validates and decodes an image File into an HTMLImageElement, always revoking
 * the temporary object URL in a finally block.
 */
export async function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  const mime = inferImageMime(file);
  if (!mime.startsWith("image/")) {
    throw new Error(`"${file.name}" is not a valid image file.`);
  }
  if (file.size <= 0) {
    throw new Error(`"${file.name}" is empty.`);
  }
  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    const maxMb = Math.round(MAX_IMAGE_FILE_SIZE_BYTES / (1024 * 1024));
    throw new Error(`"${file.name}" exceeds the ${maxMb} MB limit.`);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () =>
        reject(new Error(`Unable to decode "${file.name}" as an image.`));
      img.src = objectUrl;
    });

    if (typeof image.decode === "function") {
      try {
        await image.decode();
      } catch {
        // onload already succeeded; ignore decode errors on browsers with partial support
      }
    }

    if (image.naturalWidth <= 0 || image.naturalHeight <= 0) {
      throw new Error(`"${file.name}" has invalid image dimensions.`);
    }

    return image;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Renders an image File onto an HTML5 <canvas> and exports a new Blob locally.
 */
export async function processImage(
  file: File,
  options: ProcessImageOptions
): Promise<ProcessedImageResult> {
  const image = await loadImageFromFile(file);

  const targetWidth = Math.round(options.width ?? image.naturalWidth);
  const targetHeight = Math.round(options.height ?? image.naturalHeight);

  if (
    !Number.isFinite(targetWidth) ||
    !Number.isFinite(targetHeight) ||
    targetWidth < MIN_IMAGE_DIMENSION ||
    targetHeight < MIN_IMAGE_DIMENSION ||
    targetWidth > MAX_IMAGE_DIMENSION ||
    targetHeight > MAX_IMAGE_DIMENSION
  ) {
    throw new Error(
      `Output dimensions must be between ${MIN_IMAGE_DIMENSION} and ${MAX_IMAGE_DIMENSION} pixels.`
    );
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to initialize 2D canvas context in this browser.");
  }

  // JPEG has no alpha channel; fill background first to avoid black transparent regions.
  if (options.outputMime === "image/jpeg" || options.backgroundColor) {
    ctx.fillStyle = options.backgroundColor ?? "#ffffff";
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, targetWidth, targetHeight);

  const qualityArg =
    options.outputMime === "image/png"
      ? undefined
      : Math.min(1, Math.max(0.01, options.quality ?? 0.85));

  try {
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (!result) {
            reject(
              new Error(
                `Browser failed to encode "${file.name}" as ${getMimeLabel(options.outputMime)}.`
              )
            );
            return;
          }
          resolve(result);
        },
        options.outputMime,
        qualityArg
      );
    });

    return {
      blob,
      width: targetWidth,
      height: targetHeight,
      originalSize: file.size,
      outputSize: blob.size,
    };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

/**
 * Creates a preview Object URL from a Blob. Callers must revoke the URL when
 * replaced or on component unmount via URL.revokeObjectURL().
 */
export function createPreviewUrl(blob: Blob): string {
  return URL.createObjectURL(blob);
}

/**
 * Bundles multiple converted image Blobs into a single ZIP archive using lazy-loaded jszip.
 */
export async function createZipFromFiles(
  items: Array<{ filename: string; blob: Blob }>
): Promise<Blob> {
  if (items.length === 0) {
    throw new Error("No files available to bundle into a ZIP archive.");
  }

  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();
  const usedNames = new Map<string, number>();

  for (const item of items) {
    const count = usedNames.get(item.filename) ?? 0;
    usedNames.set(item.filename, count + 1);

    let uniqueName = item.filename;
    if (count > 0) {
      const dotIndex = item.filename.lastIndexOf(".");
      if (dotIndex > 0) {
        const namePart = item.filename.slice(0, dotIndex);
        const extPart = item.filename.slice(dotIndex);
        uniqueName = `${namePart} (${count + 1})${extPart}`;
      } else {
        uniqueName = `${item.filename} (${count + 1})`;
      }
    }

    zip.file(uniqueName, item.blob);
  }

  return zip.generateAsync({ type: "blob" });
}
