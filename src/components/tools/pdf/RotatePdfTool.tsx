"use client";

import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  RotateCcw,
  RotateCw,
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
  pdfBytesToBlob,
  readPdfPageCount,
  renderPdfThumbnails,
  rotatePdf,
} from "@/lib/pdf-processing";

interface RotatedResult {
  blob: Blob;
  filename: string;
  rotatedCount: number;
}

const MAX_THUMBNAIL_PAGES = 60;

export function RotatePdfTool() {
  const [file, setFile] = React.useState<File | null>(null);
  const [totalPages, setTotalPages] = React.useState<number>(0);
  const [thumbnails, setThumbnails] = React.useState<string[]>([]);
  const [rotations, setRotations] = React.useState<Record<number, number>>({});
  const [isLoadingFile, setIsLoadingFile] = React.useState(false);
  const [isLoadingThumbnails, setIsLoadingThumbnails] = React.useState(false);
  const [thumbnailNotice, setThumbnailNotice] = React.useState<string | null>(
    null
  );
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<RotatedResult | null>(null);

  const loadTokenRef = React.useRef(0);

  const rotatedPagesCount = React.useMemo(() => {
    let count = 0;
    for (let page = 1; page <= totalPages; page += 1) {
      if (((rotations[page] ?? 0) % 360 + 360) % 360 !== 0) {
        count += 1;
      }
    }
    return count;
  }, [rotations, totalPages]);

  async function handleFilesAccepted(files: File[]) {
    const selected = files[0];
    if (!selected) return;

    const token = ++loadTokenRef.current;
    setError(null);
    setResult(null);
    setThumbnails([]);
    setRotations({});
    setThumbnailNotice(null);
    setIsLoadingFile(true);

    try {
      const count = await readPdfPageCount(selected);
      if (loadTokenRef.current !== token) return;

      setFile(selected);
      setTotalPages(count);
      setIsLoadingFile(false);

      setIsLoadingThumbnails(true);
      try {
        const rendered = await renderPdfThumbnails(
          selected,
          MAX_THUMBNAIL_PAGES
        );
        if (loadTokenRef.current !== token) return;
        setThumbnails(rendered);
        if (count > MAX_THUMBNAIL_PAGES) {
          setThumbnailNotice(
            `Showing visual previews for the first ${MAX_THUMBNAIL_PAGES} pages. Remaining pages are shown as page cards and can still be rotated.`
          );
        }
      } catch {
        if (loadTokenRef.current === token) {
          setThumbnails([]);
          setThumbnailNotice(
            "Page previews could not be rendered for this PDF, but you can still rotate any page using the page cards below."
          );
        }
      } finally {
        if (loadTokenRef.current === token) {
          setIsLoadingThumbnails(false);
        }
      }
    } catch (err) {
      if (loadTokenRef.current !== token) return;
      setFile(null);
      setTotalPages(0);
      setIsLoadingFile(false);
      setError(
        err instanceof Error
          ? err.message
          : `"${selected.name}" could not be opened as a valid PDF.`
      );
    }
  }

  function rotateAllBy(deltaDegrees: number) {
    setResult(null);
    setRotations((prev) => {
      const next: Record<number, number> = {};
      for (let page = 1; page <= totalPages; page += 1) {
        next[page] = ((prev[page] ?? 0) + deltaDegrees) % 360;
      }
      return next;
    });
  }

  function rotateSinglePage(pageNumber: number) {
    setResult(null);
    setRotations((prev) => ({
      ...prev,
      [pageNumber]: ((prev[pageNumber] ?? 0) + 90) % 360,
    }));
  }

  function clearRotations() {
    setRotations({});
    setResult(null);
  }

  function handleReset() {
    loadTokenRef.current += 1;
    setFile(null);
    setTotalPages(0);
    setThumbnails([]);
    setRotations({});
    setIsLoadingFile(false);
    setIsLoadingThumbnails(false);
    setThumbnailNotice(null);
    setIsProcessing(false);
    setError(null);
    setResult(null);
  }

  async function handleApplyAndDownload() {
    if (!file || rotatedPagesCount === 0) return;
    setError(null);
    setIsProcessing(true);

    try {
      const rotatedBytes = await rotatePdf(file, rotations);
      const blob = pdfBytesToBlob(rotatedBytes);
      const baseName = stripExtension(file.name) || "document";
      const filename = `${baseName}-rotated.pdf`;

      setResult({
        blob,
        filename,
        rotatedCount: rotatedPagesCount,
      });
      downloadBlob(blob, filename);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to rotate and save this PDF."
      );
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Rotate PDF Pages</CardTitle>
              <CardDescription>
                Rotate all pages together or click individual pages to adjust
                orientation by 90°, 180°, or 270° locally in your browser.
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
              disabled={isLoadingFile}
              label="Drop a PDF file here or click to browse"
              description="Rotate individual pages or the whole document without uploading."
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
                    {formatBytes(file.size)} •{" "}
                    <strong className="text-foreground">{totalPages}</strong>{" "}
                    {totalPages === 1 ? "page" : "pages"} •{" "}
                    <span className="text-primary">
                      {rotatedPagesCount} modified
                    </span>
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
                disabled={isProcessing}
              >
                Choose Different PDF
              </Button>
            </div>
          )}

          {isLoadingFile && (
            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
              <span>Loading PDF document...</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {file && (
            <>
              {/* Global Rotation Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Rotate All:
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => rotateAllBy(90)}
                    disabled={isProcessing}
                    className="gap-1.5"
                  >
                    <RotateCw className="size-3.5" aria-hidden="true" />
                    <span>+90°</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => rotateAllBy(180)}
                    disabled={isProcessing}
                    className="gap-1.5"
                  >
                    <RotateCw className="size-3.5" aria-hidden="true" />
                    <span>180°</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => rotateAllBy(270)}
                    disabled={isProcessing}
                    className="gap-1.5"
                  >
                    <RotateCw className="size-3.5" aria-hidden="true" />
                    <span>270°</span>
                  </Button>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearRotations}
                  disabled={rotatedPagesCount === 0 || isProcessing}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Reset Angles
                </Button>
              </div>

              {isLoadingThumbnails && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="size-3.5 animate-spin text-primary" aria-hidden="true" />
                  <span>Rendering page thumbnails...</span>
                </div>
              )}

              {thumbnailNotice && (
                <p className="text-xs text-muted-foreground">
                  {thumbnailNotice}
                </p>
              )}

              {/* Page Grid */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {Array.from({ length: totalPages }, (_, idx) => {
                  const pageNumber = idx + 1;
                  const angle = ((rotations[pageNumber] ?? 0) % 360 + 360) % 360;
                  const thumb = thumbnails[idx];

                  return (
                    <div
                      key={pageNumber}
                      className={`flex flex-col justify-between rounded-xl border p-2.5 transition-colors ${
                        angle !== 0
                          ? "border-primary bg-primary/5 ring-1 ring-primary/25"
                          : "border-border bg-background"
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between gap-1">
                        <span className="font-mono text-xs font-medium text-muted-foreground">
                          Page {pageNumber}
                        </span>
                        {angle !== 0 && (
                          <Badge variant="default" className="h-4 px-1.5 font-mono text-[10px]">
                            +{angle}°
                          </Badge>
                        )}
                      </div>

                      <div className="flex aspect-[3/4] items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/40 p-2">
                        {thumb ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={thumb}
                            alt={`Page ${pageNumber}`}
                            style={{ transform: `rotate(${angle}deg)` }}
                            className="max-h-full max-w-full rounded bg-white object-contain shadow-xs transition-transform duration-200"
                          />
                        ) : (
                          <div
                            style={{ transform: `rotate(${angle}deg)` }}
                            className="flex flex-col items-center justify-center gap-1 text-muted-foreground transition-transform duration-200"
                          >
                            <FileText className="size-7" aria-hidden="true" />
                            <span className="font-mono text-xs font-semibold">
                              #{pageNumber}
                            </span>
                          </div>
                        )}
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => rotateSinglePage(pageNumber)}
                        disabled={isProcessing}
                        aria-label={`Rotate page ${pageNumber} by 90 degrees`}
                        className="mt-2.5 w-full gap-1.5"
                      >
                        <RotateCw className="size-3.5" aria-hidden="true" />
                        <span>Rotate +90°</span>
                      </Button>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  type="button"
                  size="lg"
                  onClick={handleApplyAndDownload}
                  disabled={rotatedPagesCount === 0 || isProcessing}
                  className="gap-2"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      <span>Rotating PDF...</span>
                    </>
                  ) : (
                    <>
                      <Download className="size-4" aria-hidden="true" />
                      <span>Apply &amp; Download Rotated PDF</span>
                    </>
                  )}
                </Button>

                {rotatedPagesCount === 0 && (
                  <span className="text-xs text-muted-foreground">
                    Rotate at least one page to enable download.
                  </span>
                )}

                {result && (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => downloadBlob(result.blob, result.filename)}
                    className="gap-2"
                  >
                    <Download className="size-4" aria-hidden="true" />
                    <span>Download Again</span>
                  </Button>
                )}
              </div>

              {result && (
                <div className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-foreground">
                  <CheckCircle2
                    className="size-4 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  <span>
                    Saved rotated PDF with <strong>{result.rotatedCount}</strong>{" "}
                    updated {result.rotatedCount === 1 ? "page" : "pages"} as{" "}
                    <code className="font-mono text-xs">{result.filename}</code>{" "}
                    ({formatBytes(result.blob.size)}).
                  </span>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card className="border border-border bg-card ring-0">
        <CardHeader>
          <CardTitle className="text-base">How to Rotate PDF Pages</CardTitle>
          <CardDescription>
            Fix sideways scans or upside-down pages permanently
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <ol className="list-decimal space-y-2 pl-4">
            <li>
              Upload your PDF file to inspect every page preview directly in
              your browser.
            </li>
            <li>
              Use the <strong>Rotate All</strong> buttons (+90°, 180°, 270°) for
              the entire document, or click <strong>Rotate +90°</strong> on
              individual page cards.
            </li>
            <li>
              Click <strong>Apply &amp; Download Rotated PDF</strong> to save
              the updated document locally with permanent page orientation.
            </li>
          </ol>
          <p className="border-t border-border pt-3 text-xs">
            <strong>Local processing:</strong> Page previews and rotation metadata
            are processed inside your browser with zero server uploads.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
