"use client";

import * as React from "react";
import { Download, Link2, Link2Off, Loader2, RotateCcw } from "lucide-react";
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
import { ImageDropzone } from "@/components/tools/image/ImageDropzone";
import { downloadBlob, formatBytes } from "@/lib/browser-utils";
import {
  type ImageOutputMime,
  MAX_IMAGE_DIMENSION,
  MIN_IMAGE_DIMENSION,
  buildOutputFilename,
  createPreviewUrl,
  getMimeLabel,
  inferImageMime,
  loadImageFromFile,
  processImage,
  resolveOutputMime,
} from "@/lib/image-processing";

type ResizerFormatOption = "original" | ImageOutputMime;

interface SourceMeta {
  file: File;
  inputMime: string;
  originalWidth: number;
  originalHeight: number;
}

interface ResizedPreview {
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  outputMime: ImageOutputMime;
  outputFilename: string;
  outputSize: number;
}

interface DimensionPreset {
  label: string;
  width: number;
  height: number;
}

const PERCENT_PRESETS = [25, 50, 75, 150] as const;

const COMMON_DIMENSION_PRESETS: readonly DimensionPreset[] = [
  { label: "Full HD", width: 1920, height: 1080 },
  { label: "HD", width: 1280, height: 720 },
  { label: "Social/OG", width: 1200, height: 630 },
  { label: "Square", width: 1080, height: 1080 },
  { label: "Web", width: 800, height: 600 },
] as const;

function parseDimensionInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  if (!Number.isFinite(num) || !Number.isInteger(num)) return null;
  return num;
}

function validateDimensionPair(
  widthRaw: string,
  heightRaw: string
): { width: number; height: number } | { error: string } {
  const width = parseDimensionInput(widthRaw);
  const height = parseDimensionInput(heightRaw);

  if (width === null || height === null) {
    return { error: "Enter whole numbers for both width and height." };
  }
  if (
    width < MIN_IMAGE_DIMENSION ||
    width > MAX_IMAGE_DIMENSION ||
    height < MIN_IMAGE_DIMENSION ||
    height > MAX_IMAGE_DIMENSION
  ) {
    return {
      error: `Dimensions must be between ${MIN_IMAGE_DIMENSION} and ${MAX_IMAGE_DIMENSION.toLocaleString("en-US")} px.`,
    };
  }
  return { width, height };
}

export function ImageResizerTool() {
  const [source, setSource] = React.useState<SourceMeta | null>(null);
  const [widthInput, setWidthInput] = React.useState<string>("");
  const [heightInput, setHeightInput] = React.useState<string>("");
  const [lockAspectRatio, setLockAspectRatio] = React.useState<boolean>(true);
  const [formatOption, setFormatOption] =
    React.useState<ResizerFormatOption>("original");
  const [quality, setQuality] = React.useState<number>(90);
  const [preview, setPreview] = React.useState<ResizedPreview | null>(null);
  const [isProcessing, setIsProcessing] = React.useState<boolean>(false);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  const activeUrlsRef = React.useRef<Set<string>>(new Set());
  const runIdRef = React.useRef<number>(0);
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

  const dimensionCheck = React.useMemo(() => {
    if (!source) return null;
    return validateDimensionPair(widthInput, heightInput);
  }, [source, widthInput, heightInput]);

  const dimensionError =
    dimensionCheck && "error" in dimensionCheck ? dimensionCheck.error : null;

  const triggerResize = React.useCallback(
    (
      nextSource: SourceMeta,
      nextWidthRaw: string,
      nextHeightRaw: string,
      nextFormat: ResizerFormatOption,
      nextQuality: number,
      delayMs = 150
    ) => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }

      const validation = validateDimensionPair(nextWidthRaw, nextHeightRaw);
      if ("error" in validation) {
        runIdRef.current += 1;
        setIsProcessing(false);
        return;
      }

      const runId = ++runIdRef.current;
      setIsProcessing(true);
      setLoadError(null);

      debounceTimerRef.current = window.setTimeout(async () => {
        const outputMime: ImageOutputMime =
          nextFormat === "original"
            ? resolveOutputMime(nextSource.inputMime)
            : nextFormat;

        try {
          const processed = await processImage(nextSource.file, {
            outputMime,
            quality: nextQuality / 100,
            width: validation.width,
            height: validation.height,
          });

          if (runId !== runIdRef.current) return;

          const previewUrl = registerUrl(createPreviewUrl(processed.blob));
          const outputFilename = buildOutputFilename(
            nextSource.file.name,
            outputMime,
            `-${processed.width}x${processed.height}`
          );

          setPreview((prev) => {
            revokeUrl(prev?.previewUrl);
            return {
              blob: processed.blob,
              previewUrl,
              width: processed.width,
              height: processed.height,
              outputMime,
              outputFilename,
              outputSize: processed.outputSize,
            };
          });
          setIsProcessing(false);
        } catch (err) {
          if (runId !== runIdRef.current) return;
          setIsProcessing(false);
          setLoadError(
            err instanceof Error ? err.message : "Failed to resize image."
          );
        }
      }, delayMs);
    },
    [registerUrl, revokeUrl]
  );

  async function handleFileSelected(files: File[]) {
    const file = files[0];
    if (!file) return;

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    const runId = ++runIdRef.current;
    setLoadError(null);
    setIsProcessing(true);

    try {
      const img = await loadImageFromFile(file);
      if (runId !== runIdRef.current) return;

      const meta: SourceMeta = {
        file,
        inputMime: inferImageMime(file),
        originalWidth: img.naturalWidth,
        originalHeight: img.naturalHeight,
      };
      const wStr = String(meta.originalWidth);
      const hStr = String(meta.originalHeight);

      setSource(meta);
      setWidthInput(wStr);
      setHeightInput(hStr);
      triggerResize(meta, wStr, hStr, formatOption, quality, 0);
    } catch (err) {
      if (runId !== runIdRef.current) return;
      setIsProcessing(false);
      setLoadError(
        err instanceof Error ? err.message : "Unable to load selected image."
      );
    }
  }

  function handleWidthChange(raw: string) {
    setWidthInput(raw);
    if (!source) return;

    let nextHeight = heightInput;
    if (lockAspectRatio) {
      const parsed = parseDimensionInput(raw);
      if (parsed !== null && parsed >= MIN_IMAGE_DIMENSION) {
        const scaled = Math.max(
          MIN_IMAGE_DIMENSION,
          Math.round((parsed * source.originalHeight) / source.originalWidth)
        );
        nextHeight = String(scaled);
        setHeightInput(nextHeight);
      }
    }

    triggerResize(source, raw, nextHeight, formatOption, quality, 200);
  }

  function handleHeightChange(raw: string) {
    setHeightInput(raw);
    if (!source) return;

    let nextWidth = widthInput;
    if (lockAspectRatio) {
      const parsed = parseDimensionInput(raw);
      if (parsed !== null && parsed >= MIN_IMAGE_DIMENSION) {
        const scaled = Math.max(
          MIN_IMAGE_DIMENSION,
          Math.round((parsed * source.originalWidth) / source.originalHeight)
        );
        nextWidth = String(scaled);
        setWidthInput(nextWidth);
      }
    }

    triggerResize(source, nextWidth, raw, formatOption, quality, 200);
  }

  function handleToggleAspectLock() {
    const nextLocked = !lockAspectRatio;
    setLockAspectRatio(nextLocked);

    if (nextLocked && source) {
      const parsedWidth = parseDimensionInput(widthInput);
      if (parsedWidth !== null && parsedWidth >= MIN_IMAGE_DIMENSION) {
        const syncedHeight = String(
          Math.max(
            MIN_IMAGE_DIMENSION,
            Math.round(
              (parsedWidth * source.originalHeight) / source.originalWidth
            )
          )
        );
        setHeightInput(syncedHeight);
        triggerResize(
          source,
          widthInput,
          syncedHeight,
          formatOption,
          quality,
          0
        );
      }
    }
  }

  function handleApplyPercent(percent: number) {
    if (!source) return;
    const w = Math.max(
      MIN_IMAGE_DIMENSION,
      Math.round((source.originalWidth * percent) / 100)
    );
    const h = Math.max(
      MIN_IMAGE_DIMENSION,
      Math.round((source.originalHeight * percent) / 100)
    );
    const wStr = String(w);
    const hStr = String(h);
    setWidthInput(wStr);
    setHeightInput(hStr);
    triggerResize(source, wStr, hStr, formatOption, quality, 0);
  }

  function handleApplyDimensionPreset(preset: DimensionPreset) {
    if (!source) return;
    const wStr = String(preset.width);
    const hStr = String(preset.height);
    setWidthInput(wStr);
    setHeightInput(hStr);
    triggerResize(source, wStr, hStr, formatOption, quality, 0);
  }

  function handleFormatChange(nextFormat: ResizerFormatOption) {
    setFormatOption(nextFormat);
    if (!source) return;
    triggerResize(source, widthInput, heightInput, nextFormat, quality, 0);
  }

  function handleQualityChange(nextQuality: number) {
    setQuality(nextQuality);
    if (!source) return;
    triggerResize(source, widthInput, heightInput, formatOption, nextQuality, 160);
  }

  function handleReset() {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    runIdRef.current += 1;
    revokeUrl(preview?.previewUrl);
    setSource(null);
    setPreview(null);
    setWidthInput("");
    setHeightInput("");
    setLockAspectRatio(true);
    setFormatOption("original");
    setQuality(90);
    setIsProcessing(false);
    setLoadError(null);
  }

  const effectiveOutputMime: ImageOutputMime | null = source
    ? formatOption === "original"
      ? resolveOutputMime(source.inputMime)
      : formatOption
    : null;

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Resize Image</CardTitle>
              <CardDescription>
                Scale by exact pixel dimensions, percentage presets, or common
                dimension presets directly in your browser.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {preview && (
                <Button
                  type="button"
                  size="sm"
                  disabled={isProcessing || Boolean(dimensionError)}
                  onClick={() =>
                    downloadBlob(preview.blob, preview.outputFilename)
                  }
                  className="gap-1.5"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  <span>Download Resized Image</span>
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                disabled={!source}
                className="gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span>Reset</span>
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-5">
          {!source ? (
            <ImageDropzone
              accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.gif,.bmp"
              multiple={false}
              supportedFormatsLabel="JPG, PNG, WebP, GIF, or BMP"
              onFilesSelected={handleFileSelected}
            />
          ) : (
            <>
              {/* Source & Output Summary Bar */}
              <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-semibold text-foreground">
                      {source.file.name}
                    </span>
                    <Badge variant="secondary">
                      {getMimeLabel(source.inputMime)}
                    </Badge>
                  </div>
                  <p className="font-mono text-xs text-muted-foreground">
                    Original: {source.originalWidth} &times;{" "}
                    {source.originalHeight} px &middot;{" "}
                    {formatBytes(source.file.size)}
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                >
                  Choose Another Image
                </Button>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                {/* Left Controls */}
                <div className="space-y-5 lg:col-span-6">
                  <div className="space-y-3 rounded-xl border border-border bg-muted/25 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">
                        Dimensions (px)
                      </span>
                      <Button
                        type="button"
                        variant={lockAspectRatio ? "secondary" : "outline"}
                        size="xs"
                        onClick={handleToggleAspectLock}
                        aria-pressed={lockAspectRatio}
                        className="gap-1.5"
                      >
                        {lockAspectRatio ? (
                          <Link2 className="size-3.5" aria-hidden="true" />
                        ) : (
                          <Link2Off className="size-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {lockAspectRatio
                            ? "Aspect Ratio Locked"
                            : "Aspect Ratio Unlocked"}
                        </span>
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="resize-width"
                          className="block text-xs font-medium text-muted-foreground"
                        >
                          Width (px)
                        </label>
                        <Input
                          id="resize-width"
                          type="number"
                          inputMode="numeric"
                          min={MIN_IMAGE_DIMENSION}
                          max={MAX_IMAGE_DIMENSION}
                          value={widthInput}
                          aria-invalid={Boolean(dimensionError)}
                          onChange={(e) => handleWidthChange(e.target.value)}
                          className="font-mono"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="resize-height"
                          className="block text-xs font-medium text-muted-foreground"
                        >
                          Height (px)
                        </label>
                        <Input
                          id="resize-height"
                          type="number"
                          inputMode="numeric"
                          min={MIN_IMAGE_DIMENSION}
                          max={MAX_IMAGE_DIMENSION}
                          value={heightInput}
                          aria-invalid={Boolean(dimensionError)}
                          onChange={(e) => handleHeightChange(e.target.value)}
                          className="font-mono"
                        />
                      </div>
                    </div>

                    {dimensionError && (
                      <p
                        role="alert"
                        className="text-xs font-medium text-destructive"
                      >
                        {dimensionError}
                      </p>
                    )}

                    <div className="space-y-1.5 pt-1">
                      <span className="block text-xs font-medium text-muted-foreground">
                        Percentage Presets
                      </span>
                      <div className="grid grid-cols-4 gap-2">
                        {PERCENT_PRESETS.map((pct) => (
                          <Button
                            key={pct}
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleApplyPercent(pct)}
                          >
                            {pct}%
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <span className="block text-xs font-medium text-muted-foreground">
                        Common Dimension Presets
                      </span>
                      <div
                        role="group"
                        aria-label="Common dimension presets"
                        className="grid grid-cols-2 gap-2 sm:grid-cols-3"
                      >
                        {COMMON_DIMENSION_PRESETS.map((preset) => {
                          const isActive =
                            widthInput.trim() === String(preset.width) &&
                            heightInput.trim() === String(preset.height);
                          return (
                            <Button
                              key={preset.label}
                              type="button"
                              variant={isActive ? "default" : "outline"}
                              size="sm"
                              onClick={() => handleApplyDimensionPreset(preset)}
                              className="h-auto flex-col items-start gap-0.5 px-2.5 py-1.5 text-left whitespace-normal"
                            >
                              <span className="font-mono text-xs font-semibold tabular-nums">
                                {preset.width}&times;{preset.height}
                              </span>
                              <span
                                className={`text-[10px] ${
                                  isActive
                                    ? "text-primary-foreground/85"
                                    : "text-muted-foreground"
                                }`}
                              >
                                {preset.label}
                              </span>
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Format & Quality */}
                  <div className="space-y-4 rounded-xl border border-border bg-muted/25 p-4">
                    <div className="space-y-2">
                      <span className="block text-sm font-medium text-foreground">
                        Output Format
                      </span>
                      <div className="grid grid-cols-4 gap-2">
                        {(
                          [
                            { value: "original", label: "Original" },
                            { value: "image/png", label: "PNG" },
                            { value: "image/jpeg", label: "JPEG" },
                            { value: "image/webp", label: "WebP" },
                          ] as const
                        ).map((opt) => (
                          <Button
                            key={opt.value}
                            type="button"
                            size="sm"
                            variant={
                              formatOption === opt.value ? "default" : "outline"
                            }
                            onClick={() => handleFormatChange(opt.value)}
                          >
                            {opt.label}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <label
                          htmlFor="resize-quality"
                          className="font-medium text-foreground"
                        >
                          Export Quality
                        </label>
                        <span className="font-mono text-sm font-semibold text-primary tabular-nums">
                          {effectiveOutputMime === "image/png"
                            ? "Lossless"
                            : `${quality}%`}
                        </span>
                      </div>
                      <input
                        id="resize-quality"
                        type="range"
                        min={10}
                        max={100}
                        step={5}
                        value={quality}
                        disabled={effectiveOutputMime === "image/png"}
                        onChange={(e) =>
                          handleQualityChange(Number(e.target.value))
                        }
                        className="h-2 w-full cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-45"
                      />
                      {effectiveOutputMime === "image/png" && (
                        <p className="text-[11px] text-muted-foreground">
                          PNG output is always lossless in browser Canvas.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Live Preview */}
                <div className="flex flex-col rounded-xl border border-border bg-muted/20 p-4 lg:col-span-6">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">
                      Live Resized Preview
                    </span>
                    {preview && !dimensionError && (
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        {preview.width} &times; {preview.height} px &middot;{" "}
                        <strong className="text-foreground">
                          {formatBytes(preview.outputSize)}
                        </strong>
                      </span>
                    )}
                  </div>

                  <div className="relative flex min-h-[240px] flex-1 items-center justify-center overflow-hidden rounded-lg border border-border bg-background/80 p-3">
                    {isProcessing && (
                      <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/70">
                        <Loader2
                          className="size-6 animate-spin text-primary"
                          aria-label="Resizing image"
                        />
                      </div>
                    )}

                    {preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={preview.previewUrl}
                        alt={`Resized preview (${preview.width} by ${preview.height} pixels)`}
                        className="max-h-[320px] max-w-full rounded object-contain"
                      />
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Preparing preview...
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {loadError && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {loadError}
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="border border-border bg-card ring-0">
        <CardHeader>
          <CardTitle className="text-base">How to Use Image Resizer</CardTitle>
          <CardDescription>
            Exact pixel scaling and proportional presets in your browser
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <ol className="list-decimal space-y-2 pl-4">
            <li>
              Drop or select an image to inspect its original pixel dimensions
              and file size.
            </li>
            <li>
              Type a target <strong>Width</strong> or <strong>Height</strong>{" "}
              (1–10,000 px) with <strong>Aspect Ratio Locked</strong> enabled,
              or click a quick percentage preset (25%, 50%, 75%, 150%) or common
              dimension preset (Full HD, HD, Social/OG, Square, Web).
            </li>
            <li>
              Pick your preferred output format and quality, verify the live
              preview, and click <strong>Download Resized Image</strong>.
            </li>
          </ol>
          <p className="border-t border-border pt-3 text-xs">
            <strong>Tip:</strong> Resizing uses high-smoothing browser Canvas
            resampling and never transmits your photo over the network.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
