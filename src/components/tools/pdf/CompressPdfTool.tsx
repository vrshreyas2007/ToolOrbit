"use client";

import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileText,
  Info,
  Loader2,
  Minimize2,
  RotateCcw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PdfDropzone } from "@/components/tools/pdf/PdfDropzone";
import {
  downloadBlob,
  formatBytes,
  stripExtension,
} from "@/lib/browser-utils";
import {
  compressPdf,
  pdfBytesToBlob,
  readPdfPageCount,
  type PdfCompressionLevel,
  type PdfCompressionResult,
} from "@/lib/pdf-processing";

interface CompressedOutput {
  blob: Blob;
  filename: string;
  compression: PdfCompressionResult;
}

const COMPRESSION_LEVELS: Array<{
  value: PdfCompressionLevel;
  label: string;
  badge: string;
  description: string;
}> = [
  {
    value: "lossless",
    label: "Lossless Structure",
    badge: "100% Exact",
    description:
      "Repacks PDF object streams without altering text, vector paths, or image pixels.",
  },
  {
    value: "balanced",
    label: "Balanced (Preserve Text)",
    badge: "Recommended",
    description:
      "Re-encodes embedded JPEG images (68% quality, max 1600px) while keeping all text searchable.",
  },
  {
    value: "maximum",
    label: "Maximum",
    badge: "Smallest Size",
    description:
      "Stronger embedded JPEG compression (45% quality, max 1200px) while preserving text.",
  },
];

export function CompressPdfTool() {
  const [file, setFile] = React.useState<File | null>(null);
  const [pageCount, setPageCount] = React.useState<number>(0);
  const [level, setLevel] = React.useState<PdfCompressionLevel>("balanced");
  const [allowRasterFallback, setAllowRasterFallback] = React.useState(false);
  const [isLoadingFile, setIsLoadingFile] = React.useState(false);
  const [isCompressing, setIsCompressing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<CompressedOutput | null>(null);

  const loadTokenRef = React.useRef(0);
  const rasterCheckboxId = React.useId();

  async function handleFilesAccepted(files: File[]) {
    const selected = files[0];
    if (!selected) return;

    const token = ++loadTokenRef.current;
    setError(null);
    setResult(null);
    setIsLoadingFile(true);

    try {
      const count = await readPdfPageCount(selected);
      if (loadTokenRef.current !== token) return;
      setFile(selected);
      setPageCount(count);
    } catch (err) {
      if (loadTokenRef.current !== token) return;
      setFile(null);
      setPageCount(0);
      setError(
        err instanceof Error
          ? err.message
          : `"${selected.name}" could not be opened as a valid PDF.`
      );
    } finally {
      if (loadTokenRef.current === token) {
        setIsLoadingFile(false);
      }
    }
  }

  function handleReset() {
    loadTokenRef.current += 1;
    setFile(null);
    setPageCount(0);
    setLevel("balanced");
    setAllowRasterFallback(false);
    setIsLoadingFile(false);
    setIsCompressing(false);
    setError(null);
    setResult(null);
  }

  async function handleCompress() {
    if (!file) return;

    setError(null);
    setIsCompressing(true);

    try {
      const compression = await compressPdf(file, {
        level,
        allowRasterFallback: level !== "lossless" && allowRasterFallback,
      });
      const blob = pdfBytesToBlob(compression.bytes);
      const baseName = stripExtension(file.name) || "document";
      const filename = `${baseName}-compressed.pdf`;

      setResult({
        blob,
        filename,
        compression,
      });

      if (!compression.alreadyCompact) {
        downloadBlob(blob, filename);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to compress this PDF document."
      );
    } finally {
      setIsCompressing(false);
    }
  }

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Compress PDF</CardTitle>
              <CardDescription>
                Shrink PDF file size locally in your browser while preserving
                searchable text and document structure.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleReset}
              disabled={!file && !error && !result}
              className="gap-1.5 self-start text-muted-foreground hover:text-foreground sm:self-auto"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-5">
          {!file ? (
            <PdfDropzone
              accept="application/pdf,.pdf"
              multiple={false}
              disabled={isLoadingFile || isCompressing}
              label="Drop a PDF file here or click to choose"
              description="Compression runs 100% locally in your browser. Files never leave your device."
              fileTypeHint="Single PDF • up to 50 MB"
              onFilesAccepted={handleFilesAccepted}
              onError={(msg) => setError(msg)}
            />
          ) : (
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/30 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                  <FileText className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatBytes(file.size)} ({file.size.toLocaleString()} bytes)
                    {" • "}
                    <strong className="text-foreground">{pageCount}</strong>{" "}
                    {pageCount === 1 ? "page" : "pages"}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
                disabled={isCompressing}
              >
                Choose Different PDF
              </Button>
            </div>
          )}

          {isLoadingFile && (
            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-sm text-muted-foreground">
              <Loader2
                className="size-4 animate-spin text-primary"
                aria-hidden="true"
              />
              <span>Inspecting PDF document...</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {file && (
            <>
              <div className="space-y-3">
                <p className="text-sm font-medium text-foreground">
                  Compression Level
                </p>
                <div className="grid gap-3 md:grid-cols-3">
                  {COMPRESSION_LEVELS.map((option) => {
                    const isSelected = level === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        disabled={isCompressing}
                        aria-pressed={isSelected}
                        onClick={() => {
                          setLevel(option.value);
                          setError(null);
                          setResult(null);
                        }}
                        className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                          isSelected
                            ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                            : "border-border bg-background hover:bg-muted/40"
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-sm font-medium text-foreground">
                            {option.label}
                          </span>
                          <Badge
                            variant={isSelected ? "default" : "secondary"}
                            className="text-[10px]"
                          >
                            {option.badge}
                          </Badge>
                        </div>
                        <span className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                          {option.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-border bg-muted/20 p-4">
                <label
                  htmlFor={rasterCheckboxId}
                  className={`flex items-start gap-3 ${
                    level === "lossless" || isCompressing
                      ? "cursor-not-allowed opacity-60"
                      : "cursor-pointer"
                  }`}
                >
                  <input
                    id={rasterCheckboxId}
                    type="checkbox"
                    checked={allowRasterFallback}
                    disabled={level === "lossless" || isCompressing}
                    onChange={(event) => {
                      setAllowRasterFallback(event.target.checked);
                      setError(null);
                      setResult(null);
                    }}
                    className="mt-0.5 size-4 shrink-0 rounded border-input accent-primary"
                  />
                  <span className="space-y-1 text-sm">
                    <span className="block font-medium text-foreground">
                      Allow page rasterization fallback if text-preserving
                      compression yields &lt; 5% savings (converts pages to
                      images)
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {level === "lossless"
                        ? "Unavailable in Lossless Structure mode."
                        : "Only triggers when optimizing embedded JPEGs and object streams saves less than 5%. Text on rasterized pages will no longer be selectable."}
                    </span>
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  size="lg"
                  onClick={handleCompress}
                  disabled={isCompressing || isLoadingFile}
                  className="gap-2"
                >
                  {isCompressing ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Compressing PDF...</span>
                    </>
                  ) : (
                    <>
                      <Minimize2 className="size-4" aria-hidden="true" />
                      <span>Compress PDF</span>
                    </>
                  )}
                </Button>

                {result && (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => downloadBlob(result.blob, result.filename)}
                    className="gap-2"
                  >
                    <Download className="size-4" aria-hidden="true" />
                    <span>Download Compressed PDF</span>
                  </Button>
                )}
              </div>

              {result && (
                <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      {result.compression.alreadyCompact ? (
                        <Info
                          className="size-4 shrink-0 text-amber-600 dark:text-amber-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <CheckCircle2
                          className="size-4 shrink-0 text-success"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {result.compression.alreadyCompact
                          ? "PDF Is Already Compact"
                          : "Compression Complete"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {result.compression.textPreserved ? (
                        <Badge
                          variant="secondary"
                          className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        >
                          Text Preserved
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        >
                          Pages Rasterized
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-border bg-background p-3">
                      <span className="block text-xs text-muted-foreground">
                        Original Size
                      </span>
                      <span className="mt-1 block font-mono text-base font-semibold text-foreground">
                        {formatBytes(result.compression.originalSize)}
                      </span>
                      <span className="block font-mono text-[11px] text-muted-foreground">
                        {result.compression.originalSize.toLocaleString()} bytes
                      </span>
                    </div>

                    <div className="rounded-lg border border-border bg-background p-3">
                      <span className="block text-xs text-muted-foreground">
                        Resulting Size
                      </span>
                      <span className="mt-1 block font-mono text-base font-semibold text-foreground">
                        {formatBytes(result.compression.compressedSize)}
                      </span>
                      <span className="block font-mono text-[11px] text-muted-foreground">
                        {result.compression.compressedSize.toLocaleString()}{" "}
                        bytes
                      </span>
                    </div>

                    <div className="rounded-lg border border-border bg-background p-3">
                      <span className="block text-xs text-muted-foreground">
                        Size Reduction
                      </span>
                      <span
                        className={`mt-1 block font-mono text-base font-semibold ${
                          result.compression.alreadyCompact
                            ? "text-muted-foreground"
                            : "text-success"
                        }`}
                      >
                        {result.compression.alreadyCompact
                          ? "0.0%"
                          : `-${result.compression.savingsPercent.toFixed(1)}%`}
                      </span>
                      <span className="block text-[11px] text-muted-foreground">
                        {result.compression.alreadyCompact
                          ? "No reduction achieved"
                          : `Saved ${formatBytes(
                              result.compression.originalSize -
                                result.compression.compressedSize
                            )}`}
                      </span>
                    </div>
                  </div>

                  {result.compression.alreadyCompact ? (
                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-foreground">
                      This PDF is already compact (the re-saved output was{" "}
                      {formatBytes(result.compression.compressedSize)} vs.{" "}
                      {formatBytes(result.compression.originalSize)} original).
                      Documents made primarily of already-compressed streams,
                      subset fonts, or vector graphics cannot be shrunk further
                      without altering pages.
                      {level !== "lossless" && !allowRasterFallback && (
                        <>
                          {" "}
                          If you need a smaller file and do not require
                          selectable text, enable the{" "}
                          <strong>page rasterization fallback</strong> option
                          above and compress again.
                        </>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Saved as{" "}
                      <code className="font-mono text-foreground">
                        {result.filename}
                      </code>
                      {result.compression.recompressedImagesCount > 0 && (
                        <>
                          {" "}
                          • Re-compressed{" "}
                          <strong>
                            {result.compression.recompressedImagesCount}
                          </strong>{" "}
                          embedded JPEG{" "}
                          {result.compression.recompressedImagesCount === 1
                            ? "image"
                            : "images"}
                        </>
                      )}
                      {result.compression.rasterized &&
                        " • Pages rendered as compressed JPEG images because text-preserving optimization yielded less than 5% savings."}
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card className="border border-border bg-card ring-0">
        <CardHeader>
          <CardTitle className="text-base">How PDF Compression Works</CardTitle>
          <CardDescription>
            Smart, browser-local optimization that respects text and layout
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <ol className="list-decimal space-y-2 pl-4">
            <li>
              <strong>Lossless Structure</strong> rebuilds PDF object streams
              without touching fonts, vector shapes, or embedded images.
            </li>
            <li>
              <strong>Balanced</strong> and <strong>Maximum</strong> re-encode
              embedded JPEG photos at lower dimensions and quality while keeping
              every character of text selectable and searchable.
            </li>
            <li>
              If text-preserving optimization saves under 5%, you can optionally
              enable <strong>page rasterization fallback</strong> to convert
              pages into compressed JPEG pages.
            </li>
          </ol>
          <p className="border-t border-border pt-3 text-xs">
            <strong>Privacy guarantee:</strong> All PDF parsing, image
            re-encoding, and stream rebuilding happen inside your browser. Your
            documents never leave your computer.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
