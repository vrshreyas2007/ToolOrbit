"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileImage,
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
import { PdfDropzone } from "@/components/tools/pdf/PdfDropzone";
import {
  downloadBlob,
  formatBytes,
  stripExtension,
} from "@/lib/browser-utils";
import {
  imagesToPdf,
  pdfBytesToBlob,
  type PdfMarginOption,
  type PdfOrientationOption,
  type PdfPageSizeOption,
} from "@/lib/pdf-processing";

interface ImageQueueItem {
  id: string;
  file: File;
  previewUrl: string;
}

interface GeneratedPdfResult {
  blob: Blob;
  filename: string;
  imageCount: number;
}

const PAGE_SIZE_OPTIONS: Array<{
  value: PdfPageSizeOption;
  label: string;
  hint: string;
}> = [
  { value: "fit", label: "Fit to Image", hint: "Matches each image size" },
  { value: "a4", label: "A4", hint: "210 × 297 mm" },
  { value: "letter", label: "Letter", hint: "8.5 × 11 in" },
];

const MARGIN_OPTIONS: Array<{
  value: PdfMarginOption;
  label: string;
  hint: string;
}> = [
  { value: "none", label: "None (0 pt)", hint: "Edge-to-edge" },
  { value: "small", label: "Small (24 pt)", hint: "Balanced border" },
  { value: "normal", label: "Normal (48 pt)", hint: "Wide print margin" },
];

export function JpgToPdfTool() {
  const [items, setItems] = React.useState<ImageQueueItem[]>([]);
  const [pageSize, setPageSize] = React.useState<PdfPageSizeOption>("a4");
  const [orientation, setOrientation] =
    React.useState<PdfOrientationOption>("portrait");
  const [marginMode, setMarginMode] = React.useState<PdfMarginOption>("small");
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<GeneratedPdfResult | null>(null);

  const itemsRef = React.useRef<ImageQueueItem[]>([]);
  React.useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Revoke any remaining object URLs on unmount
  React.useEffect(() => {
    return () => {
      for (const item of itemsRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  function handleFilesAccepted(files: File[]) {
    setError(null);
    setResult(null);

    const added: ImageQueueItem[] = files.map((file) => ({
      id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setItems((prev) => [...prev, ...added]);
  }

  function moveItem(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    setResult(null);
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  }

  function removeItem(id: string) {
    setResult(null);
    setError(null);
    setItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  }

  function handleReset() {
    for (const item of items) {
      URL.revokeObjectURL(item.previewUrl);
    }
    setItems([]);
    setPageSize("a4");
    setOrientation("portrait");
    setMarginMode("small");
    setIsGenerating(false);
    setError(null);
    setResult(null);
  }

  async function handleGeneratePdf() {
    if (items.length === 0) {
      setError("Add at least one JPG or PNG image first.");
      return;
    }

    setError(null);
    setIsGenerating(true);

    try {
      const bytes = await imagesToPdf(
        items.map((item) => item.file),
        pageSize,
        orientation,
        marginMode
      );
      const blob = pdfBytesToBlob(bytes);
      const baseName =
        items.length === 1
          ? stripExtension(items[0].file.name) || "image"
          : "toolorbit-images";
      const filename = `${baseName}.pdf`;

      setResult({
        blob,
        filename,
        imageCount: items.length,
      });
      downloadBlob(blob, filename);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to convert these images to a PDF."
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">JPG to PDF Converter</CardTitle>
              <CardDescription>
                Combine one or more JPG or PNG images into a clean multi-page
                PDF with custom page sizing and orientation.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {items.length > 0 && (
                <Badge variant="secondary" className="font-mono">
                  {items.length} {items.length === 1 ? "image" : "images"}
                </Badge>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                disabled={items.length === 0 && !error && !result}
                className="gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span>Reset</span>
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-5">
          <PdfDropzone
            accept="image/jpeg,image/png,.jpg,.jpeg,.png"
            multiple
            disabled={isGenerating}
            label="Drop JPG or PNG images here or click to browse"
            description="Images are converted locally in your browser without uploading."
            fileTypeHint="JPG, JPEG, or PNG • up to 50 MB each"
            onFilesAccepted={handleFilesAccepted}
            onError={(msg) => setError(msg)}
          />

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Page Size, Orientation & Margin Controls */}
          <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <span className="block text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Page Size
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {PAGE_SIZE_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={pageSize === option.value}
                      onClick={() => {
                        setPageSize(option.value);
                        setResult(null);
                      }}
                      className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                        pageSize === option.value
                          ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                          : "border-border bg-background hover:bg-muted/40"
                      }`}
                    >
                      <span className="block text-xs font-medium text-foreground sm:text-sm">
                        {option.label}
                      </span>
                      <span className="block text-[11px] text-muted-foreground">
                        {option.hint}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Orientation
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(["portrait", "landscape"] as const).map((option) => {
                    const isDisabled = pageSize === "fit";
                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={isDisabled}
                        aria-pressed={orientation === option && !isDisabled}
                        onClick={() => {
                          setOrientation(option);
                          setResult(null);
                        }}
                        className={`rounded-lg border px-3 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                          orientation === option && !isDisabled
                            ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                            : "border-border bg-background hover:bg-muted/40"
                        }`}
                      >
                        <span className="block text-xs font-medium capitalize text-foreground sm:text-sm">
                          {option}
                        </span>
                        <span className="block text-[11px] text-muted-foreground">
                          {isDisabled
                            ? "Auto-matched to image"
                            : option === "portrait"
                              ? "Vertical layout"
                              : "Horizontal layout"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="block text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Page Margin
                </span>
                {pageSize === "fit" && (
                  <span className="text-[11px] text-muted-foreground">
                    Margins are disabled when &ldquo;Fit to Image&rdquo; is
                    selected
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {MARGIN_OPTIONS.map((option) => {
                  const isDisabled = pageSize === "fit";
                  return (
                    <button
                      key={option.value}
                      type="button"
                      disabled={isDisabled}
                      aria-pressed={marginMode === option.value && !isDisabled}
                      onClick={() => {
                        setMarginMode(option.value);
                        setResult(null);
                      }}
                      className={`rounded-lg border px-2.5 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        marginMode === option.value && !isDisabled
                          ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                          : "border-border bg-background hover:bg-muted/40"
                      }`}
                    >
                      <span className="block text-xs font-medium text-foreground sm:text-sm">
                        {option.label}
                      </span>
                      <span className="block text-[11px] text-muted-foreground">
                        {isDisabled ? "0 pt in Fit mode" : option.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {items.length > 0 && (
            <div className="space-y-4">
              <ul className="divide-y divide-border rounded-xl border border-border bg-background">
                {items.map((item, index) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-xs font-semibold text-muted-foreground">
                        {index + 1}
                      </span>
                      <div className="size-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted/40">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.previewUrl}
                          alt={item.file.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {item.file.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatBytes(item.file.size)}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-auto">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        aria-label={`Move ${item.file.name} up`}
                        disabled={index === 0 || isGenerating}
                        onClick={() => moveItem(index, -1)}
                      >
                        <ArrowUp className="size-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        aria-label={`Move ${item.file.name} down`}
                        disabled={index === items.length - 1 || isGenerating}
                        onClick={() => moveItem(index, 1)}
                      >
                        <ArrowDown className="size-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${item.file.name}`}
                        disabled={isGenerating}
                        onClick={() => removeItem(item.id)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  size="lg"
                  onClick={handleGeneratePdf}
                  disabled={isGenerating}
                  className="gap-2"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      <span>Building PDF...</span>
                    </>
                  ) : (
                    <>
                      <FileImage className="size-4" aria-hidden="true" />
                      <span>Convert to PDF</span>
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
                    <span>Download PDF</span>
                  </Button>
                )}
              </div>
            </div>
          )}

          {result && (
            <div className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-foreground">
              <CheckCircle2
                className="size-4 shrink-0 text-success"
                aria-hidden="true"
              />
              <span>
                Converted <strong>{result.imageCount}</strong>{" "}
                {result.imageCount === 1 ? "image" : "images"} into{" "}
                <code className="font-mono text-xs">{result.filename}</code> (
                {formatBytes(result.blob.size)}).
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border border-border bg-card ring-0">
        <CardHeader>
          <CardTitle className="text-base">
            How to Convert JPG &amp; PNG Images to PDF
          </CardTitle>
          <CardDescription>
            Turn photos, scans, and screenshots into a single shareable PDF
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <ol className="list-decimal space-y-2 pl-4">
            <li>
              Add one or more JPG or PNG files using drag-and-drop or the file
              picker.
            </li>
            <li>
              Reorder images with the <strong>Up</strong> and{" "}
              <strong>Down</strong> buttons, then choose your preferred page
              size (<strong>Fit to Image</strong>, <strong>A4</strong>, or{" "}
              <strong>Letter</strong>), orientation, and page margin.
            </li>
            <li>
              Click <strong>Convert to PDF</strong> to generate and download the
              finished PDF document locally.
            </li>
          </ol>
          <p className="border-t border-border pt-3 text-xs">
            <strong>Tip:</strong> Choose <strong>Fit to Image</strong> to keep
            exact pixel proportions without margins, or <strong>A4</strong> /{" "}
            <strong>Letter</strong> to print neatly with balanced margins.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
