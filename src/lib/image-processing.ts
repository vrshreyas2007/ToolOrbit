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

export interface TargetSizeCompressionOptions {
  outputMime: ImageOutputMime;
  /** Maximum target file size in exact bytes (minimum 1,000 bytes). */
  targetBytes: number;
  backgroundColor?: string;
}

export interface TargetSizeCompressionResult extends ProcessedImageResult {
  originalWidth: number;
  originalHeight: number;
  /** Exact maximum target limit in bytes that compression targeted. */
  targetBytes: number;
  targetAchieved: boolean;
  wasResized: boolean;
  qualityUsed?: number;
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
 * Renders an already-decoded HTMLImageElement onto an HTML5 <canvas> and exports a Blob.
 */
async function encodeDecodedImage(
  image: HTMLImageElement,
  originalName: string,
  originalSize: number,
  options: ProcessImageOptions
): Promise<ProcessedImageResult> {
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
                `Browser failed to encode "${originalName}" as ${getMimeLabel(options.outputMime)}.`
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
      originalSize,
      outputSize: blob.size,
    };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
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
  return encodeDecodedImage(image, file.name, file.size, options);
}

/**
 * Automatically adjusts quality and, if needed, proportional dimensions so the
 * encoded image fits within the exact maximum `targetBytes` limit (1,000 bytes
 * minimum, supporting both SI KB = 1,000 B and binary KiB = 1,024 B) while
 * preserving as much visual quality as practical.
 */
export async function compressImageToTargetSize(
  file: File,
  options: TargetSizeCompressionOptions
): Promise<TargetSizeCompressionResult> {
  if (!Number.isFinite(options.targetBytes) || options.targetBytes < 1000) {
    throw new Error(
      "Maximum target file size must be at least 1,000 bytes (1 KB)."
    );
  }

  const targetBytes = Math.floor(options.targetBytes);
  const image = await loadImageFromFile(file);
  const origW = image.naturalWidth;
  const origH = image.naturalHeight;
  const isLossless = options.outputMime === "image/png";

  const encode = (width: number, height: number, quality?: number) =>
    encodeDecodedImage(image, file.name, file.size, {
      outputMime: options.outputMime,
      width,
      height,
      quality,
      backgroundColor: options.backgroundColor,
    });

  // 1. Try at full original dimensions first.
  const highQuality = isLossless ? undefined : 0.92;
  let bestCandidate = await encode(origW, origH, highQuality);
  let bestQuality = highQuality;

  if (bestCandidate.outputSize <= targetBytes) {
    return {
      ...bestCandidate,
      originalWidth: origW,
      originalHeight: origH,
      targetBytes,
      targetAchieved: true,
      wasResized: false,
      qualityUsed: bestQuality,
    };
  }

  // 2. For lossy formats, binary-search quality at full dimensions before scaling down.
  const minQualityBeforeResize = 0.25;
  if (!isLossless) {
    const lowQualityCheck = await encode(origW, origH, minQualityBeforeResize);
    if (lowQualityCheck.outputSize < bestCandidate.outputSize) {
      bestCandidate = lowQualityCheck;
      bestQuality = minQualityBeforeResize;
    }

    if (lowQualityCheck.outputSize <= targetBytes) {
      let low = minQualityBeforeResize;
      let high = 0.92;
      let winning = lowQualityCheck;
      let winningQ = minQualityBeforeResize;

      for (let i = 0; i < 7; i += 1) {
        const mid = Number(((low + high) / 2).toFixed(3));
        const attempt = await encode(origW, origH, mid);
        if (attempt.outputSize <= targetBytes) {
          winning = attempt;
          winningQ = mid;
          low = mid;
        } else {
          high = mid;
        }
      }

      return {
        ...winning,
        originalWidth: origW,
        originalHeight: origH,
        targetBytes,
        targetAchieved: true,
        wasResized: false,
        qualityUsed: winningQ,
      };
    }
  }

  // 3. Quality alone was not enough: binary-search proportional scale (min 32px longest side or original if smaller).
  const longestOrig = Math.max(origW, origH);
  const minScale = Math.min(1, 32 / longestOrig);
  const scaleQuality = isLossless ? undefined : 0.72;

  let lowScale = minScale;
  let highScale = 0.95;
  let bestScaledHit: ProcessedImageResult | null = null;
  let bestScaledQuality = scaleQuality;

  for (let i = 0; i < 7; i += 1) {
    const midScale = (lowScale + highScale) / 2;
    const w = Math.max(1, Math.round(origW * midScale));
    const h = Math.max(1, Math.round(origH * midScale));
    const attempt = await encode(w, h, scaleQuality);

    if (attempt.outputSize < bestCandidate.outputSize) {
      bestCandidate = attempt;
      bestQuality = scaleQuality;
    }

    if (attempt.outputSize <= targetBytes) {
      bestScaledHit = attempt;
      lowScale = midScale;
    } else {
      highScale = midScale;
    }
  }

  if (bestScaledHit) {
    // Refine quality upward at the winning dimensions for extra sharpness.
    if (!isLossless) {
      let qLow = 0.72;
      let qHigh = 0.92;
      for (let i = 0; i < 4; i += 1) {
        const qMid = Number(((qLow + qHigh) / 2).toFixed(3));
        const attempt = await encode(
          bestScaledHit.width,
          bestScaledHit.height,
          qMid
        );
        if (attempt.outputSize <= targetBytes) {
          bestScaledHit = attempt;
          bestScaledQuality = qMid;
          qLow = qMid;
        } else {
          qHigh = qMid;
        }
      }
    }

    return {
      ...bestScaledHit,
      originalWidth: origW,
      originalHeight: origH,
      targetBytes,
      targetAchieved: true,
      wasResized:
        bestScaledHit.width !== origW || bestScaledHit.height !== origH,
      qualityUsed: bestScaledQuality,
    };
  }

  // 4. Final fallback at minimum practical scale and minimum lossy quality.
  const minW = Math.max(1, Math.round(origW * minScale));
  const minH = Math.max(1, Math.round(origH * minScale));
  const finalQuality = isLossless ? undefined : 0.12;
  const fallback = await encode(minW, minH, finalQuality);
  if (fallback.outputSize < bestCandidate.outputSize) {
    bestCandidate = fallback;
    bestQuality = finalQuality;
  }

  return {
    ...bestCandidate,
    originalWidth: origW,
    originalHeight: origH,
    targetBytes,
    targetAchieved: bestCandidate.outputSize <= targetBytes,
    wasResized: bestCandidate.width !== origW || bestCandidate.height !== origH,
    qualityUsed: bestQuality,
  };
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
