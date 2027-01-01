"use client";

import * as React from "react";
import {
  Archive,
  Download,
  Info,
  Loader2,
  RotateCcw,
  Trash2,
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
import { ImageDropzone } from "@/components/tools/image/ImageDropzone";
import { downloadBlob, formatBytes } from "@/lib/browser-utils";
import {
  type ImageOutputMime,
  buildOutputFilename,
  createPreviewUrl,
  createZipFromFiles,
  formatSizeSavings,
  getMimeLabel,
  inferImageMime,
  processImage,
  resolveOutputMime,
} from "@/lib/image-processing";

type CompressorFormatOption = "original" | "image/jpeg" | "image/webp";

interface SourceImageItem {
  id: string;
  file: File;
  inputMime: string;
}

interface CompressedResult {
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  outputMime: ImageOutputMime;
  outputFilename: string;
  outputSize: number;
}

interface CompressorEntry {
  source: SourceImageItem;
  status: "processing" | "done" | "error";
  result?: CompressedResult;
  error?: string;
}

const ACCEPTED_MIMES = ["image/jpeg", "image/png", "image/webp"] as const;

export function ImageCompressorTool() {
  const [entries, setEntries] = React.useState<CompressorEntry[]>([]);
  const [quality, setQuality] = React.useState<number>(80);
  const [formatOption, setFormatOption] =
    React.useState<CompressorFormatOption>("original");
  const [isZipping, setIsZipping] = React.useState(false);
  const [zipError, setZipError] = React.useState<string | null>(null);

  const activeUrlsRef = React.useRef<Set<string>>(new Set());
  const sessionIdRef = React.useRef<number>(0);
  const debounceTimerRef = React.useRef<number | null>(null);

  const registerUrl = React.useCallback((url: string) => {
    activeUrlsRef.current.add(url);
    return url;
  }, []);

  const revokeUrl = React.useCallback((url: string | undefined) => {
    if (!url) return;
    URL.revokeObjectURL(url);
    activeUrlsRef.current.delete(url);
  }, []);

  React.useEffect(() => {
    const urls = activeUrlsRef.current;
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const compressBatch = React.useCallback(
    async (
      itemsToProcess: SourceImageItem[],
      targetQuality: number,
      targetFormat: CompressorFormatOption,
      sessionId: number
    ) => {
      await Promise.all(
        itemsToProcess.map(async (source) => {
          const outputMime: ImageOutputMime =
            targetFormat === "original"
              ? resolveOutputMime(source.inputMime)
              : targetFormat;

          try {
            const processed = await processImage(source.file, {
              outputMime,
              quality: targetQuality / 100,
            });

            if (sessionId !== sessionIdRef.current) {
              return;
            }

            const previewUrl = registerUrl(createPreviewUrl(processed.blob));
            const outputFilename = buildOutputFilename(
              source.file.name,
              outputMime,
              "-compressed"
            );

            setEntries((prev) => {
              let found = false;
              const next = prev.map((entry) => {
                if (entry.source.id !== source.id) return entry;
                found = true;
                revokeUrl(entry.result?.previewUrl);
                return {
                  source,
                  status: "done" as const,
                  result: {
                    blob: processed.blob,
                    previewUrl,
                    width: processed.width,
                    height: processed.height,
                    outputMime,
                    outputFilename,
                    outputSize: processed.outputSize,
                  },
                };
              });
              if (!found) {
                revokeUrl(previewUrl);
              }
              return next;
            });
          } catch (err) {
            if (sessionId !== sessionIdRef.current) return;
            const message =
              err instanceof Error
                ? err.message
                : "Failed to compress image.";
            setEntries((prev) =>
              prev.map((entry) => {
                if (entry.source.id !== source.id) return entry;
                revokeUrl(entry.result?.previewUrl);
                return {
                  source,
                  status: "error",
                  error: message,
                };
              })
            );
          }
        })
      );
    },
    [registerUrl, revokeUrl]
  );

  function scheduleRecompress(
    nextSources: SourceImageItem[],
    nextQuality: number,
    nextFormat: CompressorFormatOption,
    delayMs = 150
  ) {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    const sessionId = ++sessionIdRef.current;

    if (nextSources.length === 0) return;

    setEntries((prev) =>
      prev.map((entry) => ({
        ...entry,
        status: "processing",
        error: undefined,
      }))
    );

    debounceTimerRef.current = window.setTimeout(() => {
      void compressBatch(nextSources, nextQuality, nextFormat, sessionId);
    }, delayMs);
  }

  function handleFilesSelected(files: File[]) {
    setZipError(null);
    const newSources: SourceImageItem[] = files.map((file) => ({
      id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
      file,
      inputMime: inferImageMime(file),
    }));

    const newEntries: CompressorEntry[] = newSources.map((source) => ({
      source,
      status: "processing",
    }));

    const sessionId = sessionIdRef.current;
    setEntries((prev) => [...prev, ...newEntries]);
    void compressBatch(newSources, quality, formatOption, sessionId);
  }

  function handleQualityChange(nextQuality: number) {
    setQuality(nextQuality);
    setZipError(null);
    const sources = entries.map((e) => e.source);
    scheduleRecompress(sources, nextQuality, formatOption, 160);
  }

  function handleFormatChange(nextFormat: CompressorFormatOption) {
    setFormatOption(nextFormat);
    setZipError(null);
    const sources = entries.map((e) => e.source);
    scheduleRecompress(sources, quality, nextFormat, 0);
  }

  function handleRemoveEntry(id: string) {
    setZipError(null);
    setEntries((prev) => {
      const target = prev.find((e) => e.source.id === id);
      revokeUrl(target?.result?.previewUrl);
      return prev.filter((e) => e.source.id !== id);
    });
  }

  function handleReset() {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    sessionIdRef.current += 1;
    entries.forEach((entry) => revokeUrl(entry.result?.previewUrl));
    setEntries([]);
    setQuality(80);
    setFormatOption("original");
    setZipError(null);
    setIsZipping(false);
  }

  async function handleDownloadAllZip() {
    const readyItems = entries
      .filter(
        (e): e is CompressorEntry & { result: CompressedResult } =>
          e.status === "done" && Boolean(e.result)
      )
      .map((e) => ({
        filename: e.result.outputFilename,
        blob: e.result.blob,
      }));

    if (readyItems.length === 0) return;

    setIsZipping(true);
    setZipError(null);
    try {
      const zipBlob = await createZipFromFiles(readyItems);
      downloadBlob(zipBlob, "toolorbit-compressed-images.zip");
    } catch (err) {
      setZipError(
        err instanceof Error ? err.message : "Failed to create ZIP archive."
      );
    } finally {
      setIsZipping(false);
    }
  }

  const readyEntries = entries.filter(
    (e): e is CompressorEntry & { result: CompressedResult } =>
      e.status === "done" && Boolean(e.result)
  );
  const isAnyProcessing = entries.some((e) => e.status === "processing");
  const hasPngKeepingOriginal =
    formatOption === "original" &&
    entries.some((e) => e.source.inputMime === "image/png");

  const totalOriginalBytes = readyEntries.reduce(
    (sum, e) => sum + e.source.file.size,
    0
  );
  const totalOutputBytes = readyEntries.reduce(
    (sum, e) => sum + e.result.outputSize,
    0
  );
  const totalSavings = formatSizeSavings(totalOriginalBytes, totalOutputBytes);

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Compress Images</CardTitle>
              <CardDescription>
                Adjust quality and output format to shrink JPG, PNG, and WebP
                files locally in your browser.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {readyEntries.length > 1 && (
                <Button
                  type="button"
                  size="sm"
                  onClick={handleDownloadAllZip}
                  disabled={isZipping || isAnyProcessing}
                  className="gap-1.5"
                >
                  {isZipping ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Archive className="size-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {isZipping ? "Bundling ZIP..." : "Download All (.zip)"}
                  </span>
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                disabled={entries.length === 0}
                className="gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span>Reset</span>
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-5">
          {/* Compression Controls */}
          <div className="grid gap-5 rounded-xl border border-border bg-muted/30 p-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label
                  htmlFor="compressor-quality"
                  className="font-medium text-foreground"
                >
                  Compression Quality
                </label>
                <span className="font-mono text-sm font-semibold text-primary tabular-nums">
                  {quality}%
                </span>
              </div>
              <input
                id="compressor-quality"
                type="range"
                min={10}
                max={100}
                step={5}
                value={quality}
                onChange={(e) => handleQualityChange(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>10% (Smallest file)</span>
                <span>80% (Balanced)</span>
                <span>100% (Highest quality)</span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-foreground">
                Output Format
              </span>
              <div
                role="group"
                aria-label="Output image format"
                className="grid grid-cols-3 gap-2"
              >
                {(
                  [
                    { value: "original", label: "Keep Original" },
                    { value: "image/jpeg", label: "JPEG" },
                    { value: "image/webp", label: "WebP" },
                  ] as const
                ).map((opt) => (
                  <Button
                    key={opt.value}
                    type="button"
                    size="sm"
                    variant={formatOption === opt.value ? "default" : "outline"}
                    onClick={() => handleFormatChange(opt.value)}
                    className="w-full"
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">
                WebP usually delivers the smallest size with sharp visual clarity.
              </p>
            </div>
          </div>

          {hasPngKeepingOriginal && (
            <div
              role="note"
              className="flex flex-col gap-3 rounded-xl border border-primary/25 bg-accent/60 p-4 text-xs text-foreground sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2.5">
                <Info
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <p className="leading-relaxed">
                  <strong>PNG note:</strong> Browser Canvas exports PNG as a{" "}
                  <strong>lossless</strong> format, so the quality slider does
                  not apply lossy compression to PNG files. Switch output format
                  to <strong>WebP</strong> or <strong>JPEG</strong> for
                  significant size reduction.
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => handleFormatChange("image/webp")}
                >
                  Use WebP
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => handleFormatChange("image/jpeg")}
                >
                  Use JPEG
                </Button>
              </div>
            </div>
          )}

          <ImageDropzone
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            allowedMimes={ACCEPTED_MIMES}
            multiple
            maxFiles={20}
            currentFileCount={entries.length}
            supportedFormatsLabel="JPG, PNG, or WebP"
            onFilesSelected={handleFilesSelected}
          />

          {zipError && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {zipError}
            </p>
          )}

          {/* Batch Summary */}
          {readyEntries.length > 0 && (
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-muted/40 p-4 sm:grid-cols-4">
              <div>
                <div className="text-xs text-muted-foreground">Files Ready</div>
                <div className="mt-0.5 font-mono text-base font-semibold text-foreground tabular-nums">
                  {readyEntries.length} / {entries.length}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Original Total</div>
                <div className="mt-0.5 font-mono text-base font-semibold text-foreground tabular-nums">
                  {formatBytes(totalOriginalBytes)}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">
                  Compressed Total
                </div>
                <div className="mt-0.5 font-mono text-base font-semibold text-foreground tabular-nums">
                  {formatBytes(totalOutputBytes)}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Net Savings</div>
                <div
                  className={`mt-0.5 font-mono text-base font-semibold tabular-nums ${
                    totalSavings.isSmaller
                      ? "text-success"
                      : totalSavings.isLarger
                        ? "text-destructive"
                        : "text-foreground"
                  }`}
                >
                  {totalSavings.label}
                </div>
              </div>
            </div>
          )}

          {/* Results List */}
          {entries.length > 0 && (
            <ul className="space-y-3" aria-label="Compressed images">
              {entries.map((entry) => {
                const { source, status, result, error } = entry;
                const savings = result
                  ? formatSizeSavings(source.file.size, result.outputSize)
                  : null;

                return (
                  <li
                    key={source.id}
                    className="flex flex-col gap-4 rounded-xl border border-border bg-background p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/40">
                        {result ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={result.previewUrl}
                            alt={`Compressed preview of ${source.file.name}`}
                            className="size-full object-contain"
                          />
                        ) : (
                          <Loader2
                            className="size-5 animate-spin text-muted-foreground"
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-medium text-foreground">
                            {result ? result.outputFilename : source.file.name}
                          </span>
                          <Badge variant="secondary" className="text-[11px]">
                            {getMimeLabel(
                              result ? result.outputMime : source.inputMime
                            )}
                          </Badge>
                        </div>

                        {status === "processing" && (
                          <p className="text-xs text-muted-foreground">
                            Compressing locally...
                          </p>
                        )}

                        {status === "error" && (
                          <p className="text-xs text-destructive">{error}</p>
                        )}

                        {status === "done" && result && savings && (
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                            <span className="font-mono tabular-nums">
                              {formatBytes(source.file.size)} &rarr;{" "}
                              <strong className="text-foreground">
                                {formatBytes(result.outputSize)}
                              </strong>
                            </span>
                            <span
                              className={`font-medium ${
                                savings.isSmaller
                                  ? "text-success"
                                  : savings.isLarger
                                    ? "text-destructive"
                                    : "text-muted-foreground"
                              }`}
                            >
                              ({savings.label})
                            </span>
                            <span className="font-mono text-[11px]">
                              {result.width} &times; {result.height} px
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-end gap-2">
                      {result && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            downloadBlob(result.blob, result.outputFilename)
                          }
                          className="gap-1.5"
                        >
                          <Download className="size-3.5" aria-hidden="true" />
                          <span>Download</span>
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${source.file.name}`}
                        onClick={() => handleRemoveEntry(source.id)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="border border-border bg-card ring-0">
        <CardHeader>
          <CardTitle className="text-base">How to Use Image Compressor</CardTitle>
          <CardDescription>
            Local HTML5 Canvas compression with zero server uploads
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <ol className="list-decimal space-y-2 pl-4">
            <li>
              Drop or select up to 20 JPG, PNG, or WebP images (up to 30 MB
              each).
            </li>
            <li>
              Adjust the <strong>Compression Quality</strong> slider (80% is a
              reliable starting point for web photos) and choose{" "}
              <strong>Keep Original</strong>, <strong>JPEG</strong>, or{" "}
              <strong>WebP</strong>.
            </li>
            <li>
              Compare original vs. compressed file sizes and download individual
              files or bundle everything into a single <code>.zip</code> archive.
            </li>
          </ol>
          <p className="border-t border-border pt-3 text-xs">
            <strong>Privacy &amp; format note:</strong> Everything runs inside
            your browser&apos;s Canvas API. Because PNG is lossless in Canvas,
            converting large PNG photos to WebP or JPEG yields much higher space
            savings.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
