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
  buildOutputFilename,
  createPreviewUrl,
  createZipFromFiles,
  formatSizeSavings,
  processImage,
} from "@/lib/image-processing";

interface ConvertedJpgResult {
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  outputFilename: string;
  outputSize: number;
}

interface PngEntry {
  id: string;
  file: File;
  status: "processing" | "done" | "error";
  result?: ConvertedJpgResult;
  error?: string;
}

const ACCEPTED_MIMES = ["image/png"] as const;

const BACKGROUND_PRESETS = [
  { label: "White", value: "#FFFFFF" },
  { label: "Black", value: "#000000" },
  { label: "Slate", value: "#F1F5F9" },
] as const;

export function PngToJpgTool() {
  const [entries, setEntries] = React.useState<PngEntry[]>([]);
  const [quality, setQuality] = React.useState<number>(90);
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
      targetQuality: number,
      targetBg: string,
      sessionId: number
    ) => {
      await Promise.all(
        items.map(async ({ id, file }) => {
          try {
            const processed = await processImage(file, {
              outputMime: "image/jpeg",
              quality: targetQuality / 100,
              backgroundColor: targetBg,
            });
            if (sessionId !== sessionIdRef.current) return;

            const previewUrl = registerUrl(createPreviewUrl(processed.blob));
            const outputFilename = buildOutputFilename(file.name, "image/jpeg");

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
              err instanceof Error
                ? err.message
                : "Failed to convert PNG to JPG.";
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
      void convertBatch(sources, nextQuality, nextBg, sessionId);
    }, delayMs);
  }

  function handleFilesSelected(files: File[]) {
    setZipError(null);
    const queued = files.map((file) => ({
      id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
      file,
    }));
    const sessionId = sessionIdRef.current;

    setEntries((prev) => [
      ...prev,
      ...queued.map((item) => ({
        id: item.id,
        file: item.file,
        status: "processing" as const,
      })),
    ]);
    void convertBatch(queued, quality, backgroundColor, sessionId);
  }

  function handleQualityChange(nextQuality: number) {
    setQuality(nextQuality);
    setZipError(null);
    scheduleReconvert(nextQuality, backgroundColor, 160);
  }

  function handleBgChange(nextBg: string) {
    const normalized = nextBg.toUpperCase();
    setBackgroundColor(normalized);
    setZipError(null);
    scheduleReconvert(quality, normalized, 80);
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
    setQuality(90);
    setBackgroundColor("#FFFFFF");
    setZipError(null);
    setIsZipping(false);
  }

  async function handleDownloadAllZip() {
    const ready = entries
      .filter(
        (e): e is PngEntry & { result: ConvertedJpgResult } =>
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
      downloadBlob(zipBlob, "toolorbit-png-to-jpg.zip");
    } catch (err) {
      setZipError(
        err instanceof Error ? err.message : "Failed to bundle ZIP archive."
      );
    } finally {
      setIsZipping(false);
    }
  }

  const readyEntries = entries.filter(
    (e): e is PngEntry & { result: ConvertedJpgResult } =>
      e.status === "done" && Boolean(e.result)
  );
  const isAnyProcessing = entries.some((e) => e.status === "processing");

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Convert PNG to JPG</CardTitle>
              <CardDescription>
                Export PNG graphics to lightweight JPG files with a custom
                background fill for transparent areas.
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
          {/* Controls */}
          <div className="grid gap-5 rounded-xl border border-border bg-muted/30 p-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label
                  htmlFor="png-to-jpg-quality"
                  className="font-medium text-foreground"
                >
                  JPEG Quality
                </label>
                <span className="font-mono text-sm font-semibold text-primary tabular-nums">
                  {quality}%
                </span>
              </div>
              <input
                id="png-to-jpg-quality"
                type="range"
                min={50}
                max={100}
                step={5}
                value={quality}
                onChange={(e) => handleQualityChange(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>50% (Smaller)</span>
                <span>90% (Recommended)</span>
                <span>100% (Max)</span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-foreground">
                Background Fill (for Transparent Areas)
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {BACKGROUND_PRESETS.map((preset) => {
                  const isActive = backgroundColor === preset.value;
                  return (
                    <Button
                      key={preset.value}
                      type="button"
                      size="sm"
                      variant={isActive ? "default" : "outline"}
                      onClick={() => handleBgChange(preset.value)}
                      className="gap-1.5"
                    >
                      <span
                        className="size-3 rounded-full border border-border"
                        style={{ backgroundColor: preset.value }}
                        aria-hidden="true"
                      />
                      <span>{preset.label}</span>
                    </Button>
                  );
                })}

                <label
                  htmlFor="png-to-jpg-bg"
                  className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2 text-xs font-medium text-foreground hover:bg-muted"
                >
                  <input
                    id="png-to-jpg-bg"
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => handleBgChange(e.target.value)}
                    aria-label="Custom background fill color"
                    className="size-4 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <span className="font-mono">{backgroundColor}</span>
                </label>
              </div>
              <p className="text-[11px] text-muted-foreground">
                JPG does not support transparency; transparent pixels are filled
                with this color.
              </p>
            </div>
          </div>

          <ImageDropzone
            accept="image/png,.png"
            allowedMimes={ACCEPTED_MIMES}
            multiple
            maxFiles={20}
            currentFileCount={entries.length}
            supportedFormatsLabel="PNG"
            title="Drop PNG images here or click to browse"
            onFilesSelected={handleFilesSelected}
          />

          {zipError && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {zipError}
            </p>
          )}

          {entries.length > 0 && (
            <ul className="space-y-3" aria-label="Converted JPG files">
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
                            alt={`JPG preview of ${entry.file.name}`}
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
                            JPG
                          </Badge>
                        </div>

                        {entry.status === "processing" && (
                          <p className="text-xs text-muted-foreground">
                            Converting to JPG...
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
                          <span>Download JPG</span>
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
          <CardTitle className="text-base">How to Use PNG to JPG</CardTitle>
          <CardDescription>
            Customize background fill and JPEG quality in your browser
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <ol className="list-decimal space-y-2 pl-4">
            <li>
              Choose a <strong>Background Fill</strong> color (white, black, or
              any custom hex color) for transparent PNG pixels and set your{" "}
              <strong>JPEG Quality</strong> (90% default).
            </li>
            <li>
              Drop or select up to 20 <code>.png</code> files (up to 30 MB each).
            </li>
            <li>
              Inspect the live preview and file size savings, then click{" "}
              <strong>Download JPG</strong> or{" "}
              <strong>Download All (.zip)</strong>.
            </li>
          </ol>
          <p className="border-t border-border pt-3 text-xs">
            <strong>Tip:</strong> Changing the quality slider or background color
            automatically updates all loaded previews locally without
            re-uploading.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
