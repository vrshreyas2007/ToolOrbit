export const MAX_PDF_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

export interface SplitPdfOutput {
  filename: string;
  bytes: Uint8Array;
}

export type PdfPageSizeOption = "a4" | "letter" | "fit";
export type PdfOrientationOption = "portrait" | "landscape";

function normalizeErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
}

async function loadPdfDocument(file: File) {
  if (file.size === 0) {
    throw new Error(`"${file.name}" is empty (0 bytes).`);
  }

  const bytes = await file.arrayBuffer();
  const { PDFDocument } = await import("pdf-lib");

  try {
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
    if (doc.getPageCount() === 0) {
      throw new Error(`"${file.name}" does not contain any pages.`);
    }
    return doc;
  } catch (error) {
    const rawMessage =
      error instanceof Error ? error.message.toLowerCase() : "";
    if (
      rawMessage.includes("encrypt") ||
      rawMessage.includes("password") ||
      rawMessage.includes("decrypt")
    ) {
      throw new Error(
        `"${file.name}" is password-protected or encrypted. Remove its password before processing.`
      );
    }
    if (error instanceof Error && error.message.includes("does not contain any pages")) {
      throw error;
    }
    throw new Error(
      `"${file.name}" could not be opened as a valid PDF document.`
    );
  }
}

export function pdfBytesToBlob(bytes: Uint8Array): Blob {
  return new Blob([new Uint8Array(bytes).buffer], { type: "application/pdf" });
}

export async function readPdfPageCount(file: File): Promise<number> {
  const doc = await loadPdfDocument(file);
  return doc.getPageCount();
}

export async function renderPdfThumbnails(
  file: File,
  maxPages?: number
): Promise<string[]> {
  if (file.size === 0) {
    throw new Error(`"${file.name}" is empty (0 bytes).`);
  }

  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjs.getDocument({ data });
  const pdf = await loadingTask.promise;

  try {
    const total = pdf.numPages;
    const limit =
      typeof maxPages === "number" && maxPages > 0
        ? Math.min(maxPages, total)
        : total;

    const thumbnails: string[] = [];

    for (let pageNumber = 1; pageNumber <= limit; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      try {
        const baseViewport = page.getViewport({ scale: 1 });
        const targetWidth = 220;
        const scale = Math.min(
          1.5,
          Math.max(0.25, targetWidth / Math.max(baseViewport.width, 1))
        );
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));

        const context = canvas.getContext("2d");
        if (context) {
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
        }

        await page.render({ canvas, viewport }).promise;
        thumbnails.push(canvas.toDataURL("image/jpeg", 0.78));

        canvas.width = 0;
        canvas.height = 0;
      } finally {
        page.cleanup();
      }
    }

    return thumbnails;
  } finally {
    await pdf.cleanup();
    await loadingTask.destroy();
  }
}

export function parsePageRanges(input: string, totalPages: number): number[] {
  if (!Number.isInteger(totalPages) || totalPages < 1) {
    throw new Error("Document must have at least 1 page.");
  }

  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error(
      'Enter page numbers or ranges (for example: "1-3, 5, 7-8").'
    );
  }

  const segments = trimmed.split(",");
  const seen = new Set<number>();
  const ordered: number[] = [];

  for (const rawSegment of segments) {
    const segment = rawSegment.trim();
    if (!segment) {
      throw new Error(
        'Invalid range syntax: remove empty commas (for example: "1-3, 5").'
      );
    }

    const singleMatch = /^(\d+)$/.exec(segment);
    if (singleMatch) {
      const page = Number.parseInt(singleMatch[1], 10);
      if (page < 1 || page > totalPages) {
        throw new Error(
          `Page ${page} is out of range. This PDF has ${totalPages} ${totalPages === 1 ? "page" : "pages"}.`
        );
      }
      if (!seen.has(page)) {
        seen.add(page);
        ordered.push(page);
      }
      continue;
    }

    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(segment);
    if (rangeMatch) {
      const start = Number.parseInt(rangeMatch[1], 10);
      const end = Number.parseInt(rangeMatch[2], 10);

      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        throw new Error(
          `Range "${segment}" is out of range. Valid pages are 1 to ${totalPages}.`
        );
      }
      if (start > end) {
        throw new Error(
          `Range "${segment}" is backwards. Start page must be less than or equal to end page.`
        );
      }

      for (let page = start; page <= end; page += 1) {
        if (!seen.has(page)) {
          seen.add(page);
          ordered.push(page);
        }
      }
      continue;
    }

    throw new Error(
      `Invalid page range "${segment}". Use numbers and hyphens like "1-3, 5".`
    );
  }

  if (ordered.length === 0) {
    throw new Error("No valid pages were specified.");
  }

  return ordered;
}

export async function mergePdfs(files: File[]): Promise<Uint8Array> {
  if (files.length < 2) {
    throw new Error("Select at least two PDF files to merge.");
  }

  const { PDFDocument } = await import("pdf-lib");
  const merged = await PDFDocument.create();

  for (const file of files) {
    const source = await loadPdfDocument(file);
    const copiedPages = await merged.copyPages(source, source.getPageIndices());
    for (const page of copiedPages) {
      merged.addPage(page);
    }
  }

  return merged.save();
}

function stripPdfExtension(filename: string): string {
  return filename.toLowerCase().endsWith(".pdf")
    ? filename.slice(0, -4)
    : filename;
}

export async function splitPdf(
  file: File,
  mode: "all" | "ranges",
  rangeInput?: string
): Promise<SplitPdfOutput[]> {
  const source = await loadPdfDocument(file);
  const totalPages = source.getPageCount();
  const baseName = stripPdfExtension(file.name) || "document";
  const { PDFDocument } = await import("pdf-lib");

  if (mode === "all") {
    const outputs: SplitPdfOutput[] = [];
    const padWidth = String(totalPages).length;

    for (let index = 0; index < totalPages; index += 1) {
      const outDoc = await PDFDocument.create();
      const [copied] = await outDoc.copyPages(source, [index]);
      outDoc.addPage(copied);
      const bytes = await outDoc.save();
      const pageLabel = String(index + 1).padStart(padWidth, "0");
      outputs.push({
        filename: `${baseName}-page-${pageLabel}.pdf`,
        bytes,
      });
    }

    return outputs;
  }

  const trimmed = (rangeInput ?? "").trim();
  if (!trimmed) {
    throw new Error(
      'Enter one or more page ranges (for example: "1-3, 4-6").'
    );
  }

  const rawGroups = trimmed.split(",");
  const outputs: SplitPdfOutput[] = [];
  const usedFilenames = new Set<string>();

  for (let i = 0; i < rawGroups.length; i += 1) {
    const groupToken = rawGroups[i].trim();
    if (!groupToken) {
      throw new Error(
        'Invalid range syntax: remove empty commas (for example: "1-3, 4-6").'
      );
    }

    const pages = parsePageRanges(groupToken, totalPages);
    const outDoc = await PDFDocument.create();
    const indices = pages.map((page) => page - 1);
    const copied = await outDoc.copyPages(source, indices);
    for (const page of copied) {
      outDoc.addPage(page);
    }

    const safeRangeLabel = groupToken.replace(/\s+/g, "");
    let filename = `${baseName}-pages-${safeRangeLabel}.pdf`;
    if (usedFilenames.has(filename)) {
      filename = `${baseName}-part-${i + 1}-${safeRangeLabel}.pdf`;
    }
    usedFilenames.add(filename);

    outputs.push({
      filename,
      bytes: await outDoc.save(),
    });
  }

  return outputs;
}

async function convertImageToJpegBytes(file: File): Promise<Uint8Array> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error(`"${file.name}" could not be decoded as an image.`));
      element.src = objectUrl;
    });

    const width = Math.max(1, img.naturalWidth || img.width);
    const height = Math.max(1, img.naturalHeight || img.height);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Unable to initialize 2D canvas context for image.");
    }

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) {
            resolve(result);
          } else {
            reject(
              new Error(`Failed to convert "${file.name}" to JPEG format.`)
            );
          }
        },
        "image/jpeg",
        0.92
      );
    });

    canvas.width = 0;
    canvas.height = 0;

    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function imagesToPdf(
  files: File[],
  pageSize: PdfPageSizeOption,
  orientation: PdfOrientationOption
): Promise<Uint8Array> {
  if (files.length === 0) {
    throw new Error("Add at least one JPG or PNG image to convert.");
  }

  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.create();

  for (const file of files) {
    if (file.size === 0) {
      throw new Error(`"${file.name}" is empty (0 bytes).`);
    }

    const rawBytes = new Uint8Array(await file.arrayBuffer());
    const lowerName = file.name.toLowerCase();
    const isPng = file.type === "image/png" || lowerName.endsWith(".png");
    const isJpeg =
      file.type === "image/jpeg" ||
      file.type === "image/jpg" ||
      lowerName.endsWith(".jpg") ||
      lowerName.endsWith(".jpeg");

    let embedded;
    try {
      if (isPng) {
        embedded = await doc.embedPng(rawBytes);
      } else if (isJpeg) {
        embedded = await doc.embedJpg(rawBytes);
      } else {
        const fallbackBytes = await convertImageToJpegBytes(file);
        embedded = await doc.embedJpg(fallbackBytes);
      }
    } catch {
      try {
        const fallbackBytes = await convertImageToJpegBytes(file);
        embedded = await doc.embedJpg(fallbackBytes);
      } catch (fallbackError) {
        throw new Error(
          normalizeErrorMessage(
            fallbackError,
            `"${file.name}" could not be embedded. Please use a valid JPG or PNG image.`
          )
        );
      }
    }

    const imgWidth = Math.max(1, embedded.width);
    const imgHeight = Math.max(1, embedded.height);

    if (pageSize === "fit") {
      const page = doc.addPage([imgWidth, imgHeight]);
      page.drawImage(embedded, {
        x: 0,
        y: 0,
        width: imgWidth,
        height: imgHeight,
      });
      continue;
    }

    const baseSize: [number, number] =
      pageSize === "a4" ? [595.28, 841.89] : [612, 792];
    const [pageWidth, pageHeight] =
      orientation === "landscape"
        ? [baseSize[1], baseSize[0]]
        : [baseSize[0], baseSize[1]];

    const page = doc.addPage([pageWidth, pageHeight]);
    const margin = 24;
    const maxWidth = pageWidth - margin * 2;
    const maxHeight = pageHeight - margin * 2;
    const scale = Math.min(maxWidth / imgWidth, maxHeight / imgHeight);
    const drawWidth = imgWidth * scale;
    const drawHeight = imgHeight * scale;
    const x = (pageWidth - drawWidth) / 2;
    const y = (pageHeight - drawHeight) / 2;

    page.drawImage(embedded, {
      x,
      y,
      width: drawWidth,
      height: drawHeight,
    });
  }

  return doc.save();
}

export async function rotatePdf(
  file: File,
  rotations: Record<number, number> | number
): Promise<Uint8Array> {
  const doc = await loadPdfDocument(file);
  const { degrees } = await import("pdf-lib");
  const pages = doc.getPages();

  pages.forEach((page, index) => {
    const pageNumber = index + 1;
    const delta =
      typeof rotations === "number"
        ? rotations
        : (rotations[pageNumber] ?? 0);
    const normalizedDelta = ((delta % 360) + 360) % 360;
    if (normalizedDelta !== 0) {
      const currentAngle = page.getRotation().angle;
      page.setRotation(degrees((currentAngle + normalizedDelta) % 360));
    }
  });

  return doc.save();
}

export async function extractPdfPages(
  file: File,
  pageNumbers: number[]
): Promise<Uint8Array> {
  if (pageNumbers.length === 0) {
    throw new Error("Select at least one page to extract.");
  }

  const source = await loadPdfDocument(file);
  const totalPages = source.getPageCount();

  for (const page of pageNumbers) {
    if (!Number.isInteger(page) || page < 1 || page > totalPages) {
      throw new Error(
        `Page ${page} is out of range. This PDF has ${totalPages} ${totalPages === 1 ? "page" : "pages"}.`
      );
    }
  }

  const { PDFDocument } = await import("pdf-lib");
  const output = await PDFDocument.create();
  const indices = pageNumbers.map((page) => page - 1);
  const copiedPages = await output.copyPages(source, indices);
  for (const page of copiedPages) {
    output.addPage(page);
  }

  return output.save();
}

export async function bundleZip(items: SplitPdfOutput[]): Promise<Blob> {
  if (items.length === 0) {
    throw new Error("No files available to bundle into a ZIP archive.");
  }

  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();

  for (const item of items) {
    zip.file(item.filename, item.bytes);
  }

  return zip.generateAsync({ type: "blob" });
}
