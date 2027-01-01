"use client";

import * as React from "react";
import { Archive, Download, Loader2, RotateCcw, Trash2 } from "lucide-react";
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
} from "@/lib/image-processing";

interface ConvertedWebpResult {
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  outputMime: ImageOutputMime;
  outputFilename: string;
  outputSize: number;
}

interface WebpEntry {
  id: string;
  file: File;
  inputMime: string;
  status: "processing" | "done" | "error";
  result?: ConvertedWebpResult;
  error?: string;
}

const ACCEPTED_MIMES = ["image/jpeg", "image/png", "image/webp"] as const;

const TARGET_FORMATS: Array<{
  mime: ImageOutputMime;
  label: string;
  hint: string;
}> = [
  {
    mime: "image/webp",
    label: "To WebP",
    hint: "Modern compact format with transparency",
  },
  {
    mime: "image/png",
    label: "To PNG",
    hint: "Lossless format preserving transparency",
  },
  {
    mime: "image/jpeg",
    label: "To JPG",
    hint: "Universal photo format (fills transparency)",
  },
];

export function WebpConverterTool() {
  const [entries, setEntries] = React.useState<WebpEntry[]>([]);
  const [targetMime, setTargetMime] =
    React.useState<ImageOutputMime>("image/webp");
  const [quality, setQuality] = React.useState<number>(85);
  const [backgroundColor, setBackgroundColor] =
    React.useState<string>("#FFFFFF");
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

  const convertBatch = React.useCallback(
    async (
      items: Array<{ id: string; file: File }>,
      outputMime: ImageOutputMime,
      targetQuality: number,
      targetBg: string,
      sessionId: number
    ) => {
      await Promise.all(
        items.map(async ({ id, file }) => {
          try {
            const processed = await processImage(file, {
              outputMime,
              quality: targetQuality / 100,
              backgroundColor:
                outputMime === "image/jpeg" ? targetBg : undefined,
            });
            if (sessionId !== sessionIdRef.current) return;

            const previewUrl = registerUrl(createPreviewUrl(processed.blob));
            const outputFilename = buildOutputFilename(file.name, outputMime);

            setEntries((prev) => {
              let found = false;
              const next = prev.map((entry) => {
                if (entry.id !== id) return entry;
                found = true;
                revokeUrl(entry.result?.previewUrl);
                return {
                  ...entry,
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
              if (!found) revokeUrl(previewUrl);
              return next;
            });
          } catch (err) {
            if (sessionId !== sessionIdRef.current) return;
            const message =
              err instanceof Error ? err.message : "Failed to convert image.";
            setEntries((prev) =>
              prev.map((entry) =>
                entry.id === id
                  ? { ...entry, status: "error", error: message }
                  : entry
              )
            );
          }
        })
      );
    },
    [registerUrl, revokeUrl]
  );

  function scheduleReconvert(
    nextMime: ImageOutputMime,
    nextQuality: number,
    nextBg: string,
    delayMs = 150
  ) {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    const sessionId = ++sessionIdRef.current;
    const sources = entries.map((e) => ({ id: e.id, file: e.file }));
    if (sources.length === 0) return;

    setEntries((prev) =>
      prev.map((entry) => ({
        ...entry,
        status: "processing",
        error: undefined,
      }))
    );

    debounceTimerRef.current = window.setTimeout(() => {
      void convertBatch(sources, nextMime, nextQuality, nextBg, sessionId);
    }, delayMs);
  }

  function handleFilesSelected(files: File[]) {
    setZipError(null);
    const queued = files.map((file) => ({
      id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
      file,
      inputMime: inferImageMime(file),
    }));

    // Convenience: if this is the first batch and every uploaded file is already WebP,
    // automatically switch target to PNG when user is still on default "image/webp".
    let effectiveMime = targetMime;
    if (
      entries.length === 0 &&
      targetMime === "image/webp" &&
      queued.every((item) => item.inputMime === "image/webp")
    ) {
      effectiveMime = "image/png";
      setTargetMime("image/png");
    }

    const sessionId = sessionIdRef.current;
    setEntries((prev) => [
      ...prev,
      ...queued.map((item) => ({
        id: item.id,
        file: item.file,
        inputMime: item.inputMime,
        status: "processing" as const,
      })),
    ]);
    void convertBatch(
      queued.map(({ id, file }) => ({ id, file })),
      effectiveMime,
      quality,
      backgroundColor,
      sessionId
    );
  }

  function handleTargetChange(nextMime: ImageOutputMime) {
    setTargetMime(nextMime);
    setZipError(null);
    scheduleReconvert(nextMime, quality, backgroundColor, 0);
  }

  function handleQualityChange(nextQuality: number) {
    setQuality(nextQuality);
    setZipError(null);
    scheduleReconvert(targetMime, nextQuality, backgroundColor, 160);
  }

  function handleBgChange(nextBg: string) {
    const normalized = nextBg.toUpperCase();
    setBackgroundColor(normalized);
    setZipError(null);
    scheduleReconvert(targetMime, quality, normalized, 80);
  }

  function handleRemove(id: string) {
    setZipError(null);
    setEntries((prev) => {
      const target = prev.find((e) => e.id === id);
      revokeUrl(target?.result?.previewUrl);
      return prev.filter((e) => e.id !== id);
    });
  }

  function handleReset() {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    sessionIdRef.current += 1;
    entries.forEach((e) => revokeUrl(e.result?.previewUrl));
    setEntries([]);
    setTargetMime("image/webp");
    setQuality(85);
    setBackgroundColor("#FFFFFF");
    setZipError(null);
    setIsZipping(false);
  }

  async function handleDownloadAllZip() {
    const ready = entries
      .filter(
        (e): e is WebpEntry & { result: ConvertedWebpResult } =>
          e.status === "done" && Boolean(e.result)
      )
      .map((e) => ({
        filename: e.result.outputFilename,
        blob: e.result.blob,
      }));

    if (ready.length === 0) return;

    setIsZipping(true);
    setZipError(null);
    try {
      const zipBlob = await createZipFromFiles(ready);
      downloadBlob(zipBlob, "toolorbit-webp-converted.zip");
    } catch (err) {
      setZipError(
        err instanceof Error ? err.message : "Failed to bundle ZIP archive."
      );
    } finally {
      setIsZipping(false);
    }
  }

  const readyEntries = entries.filter(
    (e): e is WebpEntry & { result: ConvertedWebpResult } =>
      e.status === "done" && Boolean(e.result)
  );
  const isAnyProcessing = entries.some((e) => e.status === "processing");
  const isPngTarget = targetMime === "image/png";

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">WebP Image Converter</CardTitle>
              <CardDescription>
                Convert JPG or PNG images to WebP, or convert WebP images back
                to PNG or JPG locally.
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
          {/* Format & Quality Controls */}
          <div className="grid gap-5 rounded-xl border border-border bg-muted/30 p-4 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="block text-sm font-medium text-foreground">
                Target Format
              </span>
              <div
                role="group"
                aria-label="Target output format"
                className="grid grid-cols-3 gap-2"
              >
                {TARGET_FORMATS.map((fmt) => (
                  <Button
                    key={fmt.mime}
                    type="button"
                    size="sm"
                    variant={targetMime === fmt.mime ? "default" : "outline"}
                    onClick={() => handleTargetChange(fmt.mime)}
                  >
                    {fmt.label}
                  </Button>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">
                {TARGET_FORMATS.find((f) => f.mime === targetMime)?.hint}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label
                  htmlFor="webp-quality"
                  className="font-medium text-foreground"
                >
                  Output Quality
                </label>
                <span className="font-mono text-sm font-semibold text-primary tabular-nums">
                  {isPngTarget ? "Lossless" : `${quality}%`}
                </span>
              </div>
              <input
                id="webp-quality"
                type="range"
                min={10}
                max={100}
                step={5}
                value={quality}
                disabled={isPngTarget}
                onChange={(e) => handleQualityChange(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-45"
              />
              <p className="text-[11px] text-muted-foreground">
                {isPngTarget
                  ? "PNG export is lossless in browser Canvas."
                  : "Lower values reduce file size; 80–90% is ideal for web."}
              </p>
            </div>

            {targetMime === "image/jpeg" && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 sm:col-span-2">
                <span className="text-xs font-medium text-foreground">
                  Background fill for transparent WebP/PNG regions:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {["#FFFFFF", "#000000"].map((hex) => (
                    <Button
                      key={hex}
                      type="button"
                      size="xs"
                      variant={backgroundColor === hex ? "default" : "outline"}
                      onClick={() => handleBgChange(hex)}
                      className="gap-1.5"
                    >
                      <span
                        className="size-2.5 rounded-full border border-border"
                        style={{ backgroundColor: hex }}
                        aria-hidden="true"
                      />
                      <span>{hex === "#FFFFFF" ? "White" : "Black"}</span>
                    </Button>
                  ))}
                  <label
                    htmlFor="webp-jpg-bg"
                    className="inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2 text-xs font-medium text-foreground hover:bg-muted"
                  >
                    <input
                      id="webp-jpg-bg"
                      type="color"
                      value={backgroundColor}
                      onChange={(e) => handleBgChange(e.target.value)}
                      aria-label="Custom JPEG background color"
                      className="size-3.5 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-[11px]">
                      {backgroundColor}
                    </span>
                  </label>
                </div>
              </div>
            )}
          </div>

          <ImageDropzone
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            allowedMimes={ACCEPTED_MIMES}
            multiple
            maxFiles={20}
            currentFileCount={entries.length}
            supportedFormatsLabel="WebP, JPG, or PNG"
            title="Drop WebP, JPG, or PNG images here or click to browse"
            onFilesSelected={handleFilesSelected}
          />

          {zipError && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {zipError}
            </p>
          )}

          {entries.length > 0 && (
            <ul className="space-y-3" aria-label="Converted images">
              {entries.map((entry) => {
                const savings = entry.result
                  ? formatSizeSavings(entry.file.size, entry.result.outputSize)
                  : null;

                return (
                  <li
                    key={entry.id}
                    className="flex flex-col gap-4 rounded-xl border border-border bg-background p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/40">
                        {entry.result ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={entry.result.previewUrl}
                            alt={`Converted preview of ${entry.file.name}`}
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
                            {entry.result
                              ? entry.result.outputFilename
                              : entry.file.name}
                          </span>
                          <Badge variant="secondary" className="text-[11px]">
                            {getMimeLabel(entry.inputMime)} &rarr;{" "}
                            {getMimeLabel(
                              entry.result
                                ? entry.result.outputMime
                                : targetMime
                            )}
                          </Badge>
                        </div>

                        {entry.status === "processing" && (
                          <p className="text-xs text-muted-foreground">
                            Converting to {getMimeLabel(targetMime)}...
                          </p>
                        )}

                        {entry.status === "error" && (
                          <p className="text-xs text-destructive">
                            {entry.error}
                          </p>
                        )}

                        {entry.status === "done" && entry.result && savings && (
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                            <span className="font-mono tabular-nums">
                              {formatBytes(entry.file.size)} &rarr;{" "}
                              <strong className="text-foreground">
                                {formatBytes(entry.result.outputSize)}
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
                              {entry.result.width} &times; {entry.result.height}{" "}
                              px
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-end gap-2">
                      {entry.result && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            downloadBlob(
                              entry.result!.blob,
                              entry.result!.outputFilename
                            )
                          }
                          className="gap-1.5"
                        >
                          <Download className="size-3.5" aria-hidden="true" />
                          <span>
                            Download {getMimeLabel(entry.result.outputMime)}
                          </span>
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${entry.file.name}`}
                        onClick={() => handleRemove(entry.id)}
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
          <CardTitle className="text-base">How to Use WebP Converter</CardTitle>
          <CardDescription>
            Bidirectional WebP, PNG, and JPG conversion in your browser
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <ol className="list-decimal space-y-2 pl-4">
            <li>
              Select a target format: <strong>To WebP</strong> (for smaller web
              assets), <strong>To PNG</strong> (for lossless compatibility), or{" "}
              <strong>To JPG</strong> (for universal photo sharing).
            </li>
            <li>
              Drop or select up to 20 WebP, JPG, or PNG images (up to 30 MB
              each). If you upload only WebP files initially, the tool defaults
              to PNG output automatically.
            </li>
            <li>
              Review size comparisons and previews, then download individual
              files or click <strong>Download All (.zip)</strong>.
            </li>
          </ol>
          <p className="border-t border-border pt-3 text-xs">
            <strong>Privacy guarantee:</strong> Conversions run 100% locally via
            HTML5 Canvas and JSZip without sending images to any server.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
