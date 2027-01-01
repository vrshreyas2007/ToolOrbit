"use client";

import * as React from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Download,
  FileOutput,
  FileText,
  Loader2,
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
import { Input } from "@/components/ui/input";
import { PdfDropzone } from "@/components/tools/pdf/PdfDropzone";
import {
  downloadBlob,
  formatBytes,
  stripExtension,
} from "@/lib/browser-utils";
import {
  extractPdfPages,
  parsePageRanges,
  pdfBytesToBlob,
  readPdfPageCount,
  renderPdfThumbnails,
} from "@/lib/pdf-processing";

interface ExtractedResult {
  blob: Blob;
  filename: string;
  pageCount: number;
}

const MAX_THUMBNAIL_PAGES = 60;

export function PdfPageExtractorTool() {
  const [file, setFile] = React.useState<File | null>(null);
  const [totalPages, setTotalPages] = React.useState<number>(0);
  const [thumbnails, setThumbnails] = React.useState<string[]>([]);
  const [selectedPages, setSelectedPages] = React.useState<number[]>([]);
  const [rangeInput, setRangeInput] = React.useState("");
  const [isLoadingFile, setIsLoadingFile] = React.useState(false);
  const [isLoadingThumbnails, setIsLoadingThumbnails] = React.useState(false);
  const [thumbnailNotice, setThumbnailNotice] = React.useState<string | null>(
    null
  );
  const [isExtracting, setIsExtracting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<ExtractedResult | null>(null);

  const loadTokenRef = React.useRef(0);

  const selectedSet = React.useMemo(
    () => new Set(selectedPages),
    [selectedPages]
  );

  async function handleFilesAccepted(files: File[]) {
    const selected = files[0];
    if (!selected) return;

    const token = ++loadTokenRef.current;
    setError(null);
    setResult(null);
    setThumbnails([]);
    setSelectedPages([]);
    setRangeInput("");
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
            `Showing visual previews for the first ${MAX_THUMBNAIL_PAGES} pages. Remaining pages are shown as numbered cards and can still be selected.`
          );
        }
      } catch {
        if (loadTokenRef.current === token) {
          setThumbnails([]);
          setThumbnailNotice(
            "Page previews could not be rendered for this PDF, but you can still select pages using the numbered grid or range input."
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

  function togglePage(pageNumber: number) {
    setError(null);
    setResult(null);
    setSelectedPages((prev) => {
      if (prev.includes(pageNumber)) {
        return prev.filter((p) => p !== pageNumber);
      }
      return [...prev, pageNumber].sort((a, b) => a - b);
    });
  }

  function selectAllPages() {
    setError(null);
    setResult(null);
    setSelectedPages(Array.from({ length: totalPages }, (_, i) => i + 1));
  }

  function clearSelection() {
    setError(null);
    setResult(null);
    setSelectedPages([]);
  }

  function applyRangeSelection(event?: React.FormEvent) {
    if (event) event.preventDefault();
    if (!totalPages) return;
    setResult(null);

    try {
      const parsed = parsePageRanges(rangeInput, totalPages);
      setSelectedPages([...parsed].sort((a, b) => a - b));
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invalid page range expression."
      );
    }
  }

  function handleReset() {
    loadTokenRef.current += 1;
    setFile(null);
    setTotalPages(0);
    setThumbnails([]);
    setSelectedPages([]);
    setRangeInput("");
    setIsLoadingFile(false);
    setIsLoadingThumbnails(false);
    setThumbnailNotice(null);
    setIsExtracting(false);
    setError(null);
    setResult(null);
  }

  async function handleExtract() {
    if (!file || selectedPages.length === 0) {
      setError("Select at least one page to extract.");
      return;
    }

    setError(null);
    setIsExtracting(true);

    try {
      const extractedBytes = await extractPdfPages(file, selectedPages);
      const blob = pdfBytesToBlob(extractedBytes);
      const baseName = stripExtension(file.name) || "document";
      const filename = `${baseName}-extracted.pdf`;

      setResult({
        blob,
        filename,
        pageCount: selectedPages.length,
      });
      downloadBlob(blob, filename);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to extract the selected pages."
      );
    } finally {
      setIsExtracting(false);
    }
  }

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">PDF Page Extractor</CardTitle>
              <CardDescription>
                Pick specific pages from a PDF by clicking page previews or
                entering a quick range, then save them as a new PDF.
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
              description="Extract only the pages you need locally inside your browser."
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
                      {selectedPages.length} of {totalPages} selected
                    </span>
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
                disabled={isExtracting}
              >
                Choose Different PDF
              </Button>
            </div>
          )}

          {isLoadingFile && (
            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
              <span>Reading PDF document...</span>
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
              {/* Selection Controls */}
              <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/20 p-3.5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={selectAllPages}
                    disabled={isExtracting || selectedPages.length === totalPages}
                  >
                    Select All
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={clearSelection}
                    disabled={isExtracting || selectedPages.length === 0}
                  >
                    Clear Selection
                  </Button>
                  <Badge variant="secondary" className="font-mono">
                    {selectedPages.length} / {totalPages} selected
                  </Badge>
                </div>

                <form
                  onSubmit={applyRangeSelection}
                  className="flex w-full items-center gap-2 lg:w-auto"
                >
                  <label htmlFor="extract-range-input" className="sr-only">
                    Quick page range selection
                  </label>
                  <Input
                    id="extract-range-input"
                    value={rangeInput}
                    onChange={(event) => {
                      setRangeInput(event.target.value);
                      setError(null);
                    }}
                    placeholder="Quick range: e.g. 1-3, 5"
                    className="h-8 bg-background font-mono text-xs sm:w-56"
                  />
                  <Button
                    type="submit"
                    variant="secondary"
                    size="sm"
                    disabled={isExtracting}
                  >
                    Apply Range
                  </Button>
                </form>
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

              {/* Selectable Page Grid */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {Array.from({ length: totalPages }, (_, idx) => {
                  const pageNumber = idx + 1;
                  const isSelected = selectedSet.has(pageNumber);
                  const thumb = thumbnails[idx];

                  return (
                    <button
                      key={pageNumber}
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={`Page ${pageNumber}, ${isSelected ? "selected" : "not selected"}`}
                      disabled={isExtracting}
                      onClick={() => togglePage(pageNumber)}
                      className={`group relative flex flex-col rounded-xl border p-2.5 text-left transition-all outline-none focus-visible:ring-3 focus-visible:ring-primary/25 ${
                        isSelected
                          ? "border-primary bg-primary/5 ring-2 ring-primary/30"
                          : "border-border bg-background hover:border-primary/50 hover:bg-muted/30"
                      }`}
                    >
                      <div className="mb-2 flex w-full items-center justify-between gap-1">
                        <span className="font-mono text-xs font-medium text-muted-foreground">
                          Page {pageNumber}
                        </span>
                        <span
                          className={`inline-flex size-5 items-center justify-center rounded-full border text-xs transition-colors ${
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-background text-transparent"
                          }`}
                        >
                          <Check className="size-3" aria-hidden="true" />
                        </span>
                      </div>

                      <div className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/40 p-1.5">
                        {thumb ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={thumb}
                            alt={`Page ${pageNumber}`}
                            className="h-full w-full rounded bg-white object-contain"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center gap-1 text-muted-foreground">
                            <FileText className="size-7" aria-hidden="true" />
                            <span className="font-mono text-xs font-semibold">
                              #{pageNumber}
                            </span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  type="button"
                  size="lg"
                  onClick={handleExtract}
                  disabled={selectedPages.length === 0 || isExtracting}
                  className="gap-2"
                >
                  {isExtracting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      <span>Extracting Pages...</span>
                    </>
                  ) : (
                    <>
                      <FileOutput className="size-4" aria-hidden="true" />
                      <span>
                        Extract Selected Pages &amp; Download PDF
                      </span>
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
                    <span>Download Extracted PDF</span>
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
                    Extracted <strong>{result.pageCount}</strong>{" "}
                    {result.pageCount === 1 ? "page" : "pages"} into{" "}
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
          <CardTitle className="text-base">
            How to Extract Pages from a PDF
          </CardTitle>
          <CardDescription>
            Create a clean new PDF containing only the pages you select
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <ol className="list-decimal space-y-2 pl-4">
            <li>
              Upload your PDF file to view interactive thumbnails of its pages.
            </li>
            <li>
              Click individual page cards to toggle them, or enter a range like{" "}
              <code>1-3, 5</code> in the quick range box and click{" "}
              <strong>Apply Range</strong>.
            </li>
            <li>
              Click <strong>Extract Selected Pages &amp; Download PDF</strong> to
              save a new PDF containing only your chosen pages.
            </li>
          </ol>
          <p className="border-t border-border pt-3 text-xs">
            <strong>Privacy guarantee:</strong> Your PDF never leaves your
            device. Page rendering and extraction happen entirely inside your
            browser.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
