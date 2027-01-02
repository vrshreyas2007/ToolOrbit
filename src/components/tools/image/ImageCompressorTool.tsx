"use client";

import * as React from "react";
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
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
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ImageDropzone } from "@/components/tools/image/ImageDropzone";
import { downloadBlob, formatBytes } from "@/lib/browser-utils";
import {
  type ImageOutputMime,
  buildOutputFilename,
  compressImageToTargetSize,
  createPreviewUrl,
  createZipFromFiles,
  formatSizeSavings,
  getMimeLabel,
  inferImageMime,
  processImage,
  resolveOutputMime,
} from "@/lib/image-processing";

type CompressionMode = "manual" | "target";
type CompressorFormatOption = "original" | "image/jpeg" | "image/webp";

const TARGET_PRESETS_KB = [20, 50, 100, 200, 500] as const;
const MIN_TARGET_KB = 1;
const MAX_TARGET_KB = 30720; // 30 MB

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
  originalWidth?: number;
  originalHeight?: number;
  wasResized?: boolean;
  targetBytes?: number;
  targetAchieved?: boolean;
  qualityUsed?: number;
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

interface CompressionJobConfig {
  mode: CompressionMode;
  quality: number;
  targetKb: number;
  formatOption: CompressorFormatOption;
}

const ACCEPTED_MIMES = ["image/jpeg", "image/png", "image/webp"] as const;

function parseCustomTargetKb(raw: string): { value: number | null; error: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { value: null, error: "Enter a target file size in KB (1 to 30,720)." };
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < MIN_TARGET_KB || parsed > MAX_TARGET_KB) {
    return {
      value: null,
      error: `Target size must be between ${MIN_TARGET_KB} KB and ${MAX_TARGET_KB.toLocaleString("en-US")} KB.`,
    };
  }
  return { value: Math.round(parsed), error: null };
}

export function ImageCompressorTool() {
  const [entries, setEntries] = React.useState<CompressorEntry[]>([]);
  const [mode, setMode] = React.useState<CompressionMode>("manual");
  const [quality, setQuality] = React.useState<number>(80);
  const [selectedPresetKb, setSelectedPresetKb] = React.useState<number | "custom">(100);
  const [customTargetInput, setCustomTargetInput] = React.useState<string>("100");
  const [formatOption, setFormatOption] =
    React.useState<CompressorFormatOption>("original");
  const [isZipping, setIsZipping] = React.useState(false);
  const [zipError, setZipError] = React.useState<string | null>(null);

  const activeUrlsRef = React.useRef<Set<string>>(new Set());
  const sessionIdRef = React.useRef<number>(0);
  const debounceTimerRef = React.useRef<number | null>(null);

  const customValidation = React.useMemo(
    () =>
      selectedPresetKb === "custom"
        ? parseCustomTargetKb(customTargetInput)
        : { value: selectedPresetKb, error: null },
    [selectedPresetKb, customTargetInput]
  );

  const activeTargetKb = customValidation.value;
  const targetInputError = mode === "target" ? customValidation.error : null;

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
      config: CompressionJobConfig,
      sessionId: number
    ) => {
      await Promise.all(
        itemsToProcess.map(async (source) => {
          const outputMime: ImageOutputMime =
            config.formatOption === "original"
              ? resolveOutputMime(source.inputMime)
              : config.formatOption;

          try {
            if (config.mode === "target") {
              const targetBytes = config.targetKb * 1024;
              const processed = await compressImageToTargetSize(source.file, {
                outputMime,
                targetBytes,
              });

              if (sessionId !== sessionIdRef.current) return;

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
                      originalWidth: processed.originalWidth,
                      originalHeight: processed.originalHeight,
                      wasResized: processed.wasResized,
                      targetBytes: processed.targetBytes,
                      targetAchieved: processed.targetAchieved,
                      qualityUsed: processed.qualityUsed,
                      outputMime,
                      outputFilename,
                      outputSize: processed.outputSize,
                    },
                  };
                });
                if (!found) revokeUrl(previewUrl);
                return next;
              });
            } else {
              const processed = await processImage(source.file, {
                outputMime,
                quality: config.quality / 100,
              });

              if (sessionId !== sessionIdRef.current) return;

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
                if (!found) revokeUrl(previewUrl);
                return next;
              });
            }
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
    config: CompressionJobConfig,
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
      void compressBatch(nextSources, config, sessionId);
    }, delayMs);
  }

  function handleFilesSelected(files: File[]) {
    setZipError(null);
    const effectiveTargetKb = activeTargetKb ?? 100;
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
    void compressBatch(
      newSources,
      {
        mode,
        quality,
        targetKb: effectiveTargetKb,
        formatOption,
      },
      sessionId
    );
  }

  function handleModeChange(nextMode: CompressionMode) {
    setMode(nextMode);
    setZipError(null);
    const sources = entries.map((e) => e.source);
    if (nextMode === "target" && activeTargetKb === null) return;
    scheduleRecompress(
      sources,
      {
        mode: nextMode,
        quality,
        targetKb: activeTargetKb ?? 100,
        formatOption,
      },
      0
    );
  }

  function handleQualityChange(nextQuality: number) {
    setQuality(nextQuality);
    setZipError(null);
    const sources = entries.map((e) => e.source);
    scheduleRecompress(
      sources,
      {
        mode: "manual",
        quality: nextQuality,
        targetKb: activeTargetKb ?? 100,
        formatOption,
      },
      160
    );
  }

  function handlePresetClick(preset: number | "custom") {
    setSelectedPresetKb(preset);
    setZipError(null);

    if (preset === "custom") {
      const parsed = parseCustomTargetKb(customTargetInput);
      if (parsed.value !== null && entries.length > 0) {
        scheduleRecompress(
          entries.map((e) => e.source),
          {
            mode: "target",
            quality,
            targetKb: parsed.value,
            formatOption,
          },
          0
        );
      }
      return;
    }

    setCustomTargetInput(String(preset));
    if (entries.length > 0) {
      scheduleRecompress(
        entries.map((e) => e.source),
        {
          mode: "target",
          quality,
          targetKb: preset,
          formatOption,
        },
        0
      );
    }
  }

  function handleCustomTargetChange(rawValue: string) {
    setSelectedPresetKb("custom");
    setCustomTargetInput(rawValue);
    setZipError(null);

    const parsed = parseCustomTargetKb(rawValue);
    if (parsed.value !== null && entries.length > 0) {
      scheduleRecompress(
        entries.map((e) => e.source),
        {
          mode: "target",
          quality,
          targetKb: parsed.value,
          formatOption,
        },
        240
      );
    }
  }

  function handleFormatChange(nextFormat: CompressorFormatOption) {
    setFormatOption(nextFormat);
    setZipError(null);
    if (mode === "target" && activeTargetKb === null) return;
    scheduleRecompress(
      entries.map((e) => e.source),
      {
        mode,
        quality,
        targetKb: activeTargetKb ?? 100,
        formatOption: nextFormat,
      },
      0
    );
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
    setMode("manual");
    setQuality(80);
    setSelectedPresetKb(100);
    setCustomTargetInput("100");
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
                Use manual quality or an automatic target KB limit to compress
                JPG, PNG, and WebP files locally in your browser.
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
                disabled={entries.length === 0 && mode === "manual" && quality === 80 && formatOption === "original"}
                className="gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span>Reset</span>
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-5">
          {/* Compression Mode Selector */}
          <div className="space-y-4 rounded-xl border border-border bg-muted/30 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-medium text-foreground">
                Compression Mode
              </span>
              <Tabs
                value={mode}
                onValueChange={(value) =>
                  handleModeChange(value as CompressionMode)
                }
              >
                <TabsList className="grid w-full grid-cols-2 sm:w-auto">
                  <TabsTrigger value="manual">Manual Quality</TabsTrigger>
                  <TabsTrigger value="target">Target File Size</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="grid gap-5 border-t border-border/70 pt-4 sm:grid-cols-2">
              {mode === "manual" ? (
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
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-foreground">
                      Maximum Target Size
                    </span>
                    {activeTargetKb !== null && (
                      <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                        &le; {activeTargetKb.toLocaleString("en-US")} KB
                      </span>
                    )}
                  </div>

                  <div
                    role="group"
                    aria-label="Target file size presets"
                    className="grid grid-cols-3 gap-1.5 sm:grid-cols-6"
                  >
                    {TARGET_PRESETS_KB.map((preset) => (
                      <Button
                        key={preset}
                        type="button"
                        size="xs"
                        variant={
                          selectedPresetKb === preset ? "default" : "outline"
                        }
                        onClick={() => handlePresetClick(preset)}
                        className="font-mono text-xs"
                      >
                        {preset} KB
                      </Button>
                    ))}
                    <Button
                      type="button"
                      size="xs"
                      variant={
                        selectedPresetKb === "custom" ? "default" : "outline"
                      }
                      onClick={() => handlePresetClick("custom")}
                      className="text-xs"
                    >
                      Custom
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="custom-target-kb"
                      className="shrink-0 text-xs font-medium text-muted-foreground"
                    >
                      Custom (KB):
                    </label>
                    <Input
                      id="custom-target-kb"
                      type="number"
                      min={MIN_TARGET_KB}
                      max={MAX_TARGET_KB}
                      step={1}
                      value={customTargetInput}
                      onChange={(e) => handleCustomTargetChange(e.target.value)}
                      placeholder="e.g. 75"
                      aria-invalid={Boolean(targetInputError)}
                      className="h-8 w-32 bg-card font-mono text-sm"
                    />
                    <span className="text-[11px] text-muted-foreground">
                      1–30,720 KB
                    </span>
                  </div>

                  {targetInputError ? (
                    <p
                      role="alert"
                      className="text-xs font-medium text-destructive"
                    >
                      {targetInputError}
                    </p>
                  ) : (
                    <p className="text-[11px] text-muted-foreground">
                      Optimizes quality first and scales dimensions proportionally
                      only if required to stay under the KB limit.
                    </p>
                  )}
                </div>
              )}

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
                  WebP or JPEG achieves the smallest KB sizes while preserving
                  visual detail.
                </p>
              </div>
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
                  <strong>lossless</strong> format, so quality sliders cannot
                  apply lossy compression to PNG files. Switch output format to{" "}
                  <strong>WebP</strong> or <strong>JPEG</strong> for smaller KB
                  targets without heavy downscaling.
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
            disabled={Boolean(targetInputError)}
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
                    className="flex flex-col gap-3 rounded-xl border border-border bg-background p-3.5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
                            {result &&
                              typeof result.targetAchieved === "boolean" &&
                              result.targetBytes !== undefined && (
                                result.targetAchieved ? (
                                  <Badge className="border border-success/30 bg-success/15 text-[11px] text-success">
                                    <CheckCircle2
                                      className="mr-1 size-3"
                                      aria-hidden="true"
                                    />
                                    Target met (&le;{" "}
                                    {Math.round(result.targetBytes / 1024)} KB)
                                  </Badge>
                                ) : (
                                  <Badge
                                    variant="destructive"
                                    className="text-[11px]"
                                  >
                                    <AlertTriangle
                                      className="mr-1 size-3"
                                      aria-hidden="true"
                                    />
                                    Target missed
                                  </Badge>
                                )
                              )}
                          </div>

                          {status === "processing" && (
                            <p className="text-xs text-muted-foreground">
                              {mode === "target"
                                ? "Optimizing quality and dimensions for target size..."
                                : "Compressing locally..."}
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
                                {result.wasResized &&
                                  result.originalWidth &&
                                  result.originalHeight &&
                                  ` (from ${result.originalWidth}×${result.originalHeight})`}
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
                    </div>

                    {status === "done" &&
                      result &&
                      result.targetAchieved === false &&
                      result.targetBytes !== undefined && (
                        <div
                          role="alert"
                          className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
                        >
                          <AlertTriangle
                            className="mt-0.5 size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>
                            Could not compress below{" "}
                            {Math.round(result.targetBytes / 1024)} KB (closest
                            achievable size is {formatBytes(result.outputSize)}{" "}
                            at {result.width} &times; {result.height} px).{" "}
                            {result.outputMime === "image/png"
                              ? "PNG is lossless in Canvas—try WebP or JPEG, or increase the target size."
                              : "Try choosing a larger custom KB target."}
                          </span>
                        </div>
                      )}
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
