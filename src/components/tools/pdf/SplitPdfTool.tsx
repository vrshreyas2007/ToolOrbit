"use client";

import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  RotateCcw,
  Scissors,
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
  bundleZip,
  pdfBytesToBlob,
  readPdfPageCount,
  renderPdfThumbnails,
  splitPdf,
} from "@/lib/pdf-processing";

type SplitMode = "all" | "ranges";

interface SplitResult {
  blob: Blob;
  filename: string;
  outputCount: number;
  isZip: boolean;
}

const MAX_PREVIEW_THUMBNAILS = 18;

export function SplitPdfTool() {
  const [file, setFile] = React.useState<File | null>(null);
  const [totalPages, setTotalPages] = React.useState<number>(0);
  const [thumbnails, setThumbnails] = React.useState<string[]>([]);
  const [isLoadingFile, setIsLoadingFile] = React.useState(false);
  const [isLoadingThumbnails, setIsLoadingThumbnails] = React.useState(false);
  const [mode, setMode] = React.useState<SplitMode>("all");
  const [rangeInput, setRangeInput] = React.useState("");
  const [isSplitting, setIsSplitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<SplitResult | null>(null);

  const loadTokenRef = React.useRef(0);

  async function handleFilesAccepted(files: File[]) {
    const selected = files[0];
    if (!selected) return;

    const token = ++loadTokenRef.current;
    setError(null);
    setResult(null);
    setThumbnails([]);
    setIsLoadingFile(true);

    try {
      const count = await readPdfPageCount(selected);
      if (loadTokenRef.current !== token) return;

      setFile(selected);
      setTotalPages(count);
      setRangeInput(count > 1 ? `1-${Math.ceil(count / 2)}, ${Math.ceil(count / 2) + 1}-${count}` : "1");
      setIsLoadingFile(false);

      setIsLoadingThumbnails(true);
      try {
        const rendered = await renderPdfThumbnails(
          selected,
          MAX_PREVIEW_THUMBNAILS
        );
        if (loadTokenRef.current === token) {
          setThumbnails(rendered);
        }
      } catch {
        // Fallback cleanly to numeric page summary if thumbnail rendering fails
        if (loadTokenRef.current === token) {
          setThumbnails([]);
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

  function handleReset() {
    loadTokenRef.current += 1;
    setFile(null);
    setTotalPages(0);
    setThumbnails([]);
    setIsLoadingFile(false);
    setIsLoadingThumbnails(false);
    setMode("all");
    setRangeInput("");
    setIsSplitting(false);
    setError(null);
    setResult(null);
  }

  async function handleSplit() {
    if (!file) return;
    setError(null);
    setIsSplitting(true);

    try {
      const outputs = await splitPdf(
        file,
        mode,
        mode === "ranges" ? rangeInput : undefined
      );

      if (outputs.length === 1) {
        const single = outputs[0];
        const blob = pdfBytesToBlob(single.bytes);
        setResult({
          blob,
          filename: single.filename,
          outputCount: 1,
          isZip: false,
        });
        downloadBlob(blob, single.filename);
      } else {
        const zipBlob = await bundleZip(outputs);
        const baseName = stripExtension(file.name) || "document";
        const filename = `${baseName}-split.zip`;
        setResult({
          blob: zipBlob,
          filename,
          outputCount: outputs.length,
          isZip: true,
        });
        downloadBlob(zipBlob, filename);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to split this PDF with the current settings."
      );
    } finally {
      setIsSplitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Split PDF</CardTitle>
              <CardDescription>
                Separate every page into its own PDF or split by custom page
                ranges into a single PDF or ZIP archive.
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
              label="Drop a PDF file here or click to choose"
              description="Processed locally in your browser. Nothing is sent to a server."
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
                    {totalPages === 1 ? "page" : "pages"}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
                disabled={isSplitting}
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
              <div className="space-y-3">
                <p className="text-sm font-medium text-foreground">
                  Split Mode
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("all");
                      setError(null);
                      setResult(null);
                    }}
                    aria-pressed={mode === "all"}
                    className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
                      mode === "all"
                        ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                        : "border-border bg-background hover:bg-muted/40"
                    }`}
                  >
                    <span className="text-sm font-medium text-foreground">
                      Extract every page as separate PDF
                    </span>
                    <span className="mt-1 text-xs text-muted-foreground">
                      Creates {totalPages} individual PDF{" "}
                      {totalPages === 1 ? "file" : "files"}{" "}
                      {totalPages > 1 ? "bundled in a ZIP archive" : ""}.
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMode("ranges");
                      setError(null);
                      setResult(null);
                    }}
                    aria-pressed={mode === "ranges"}
                    className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
                      mode === "ranges"
                        ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                        : "border-border bg-background hover:bg-muted/40"
                    }`}
                  >
                    <span className="text-sm font-medium text-foreground">
                      Custom page ranges
                    </span>
                    <span className="mt-1 text-xs text-muted-foreground">
                      Separate comma-listed ranges (e.g. 1-3, 4-6) into one PDF
                      per range.
                    </span>
                  </button>
                </div>
              </div>

              {mode === "ranges" && (
                <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-4">
                  <label
                    htmlFor="split-range-input"
                    className="block text-sm font-medium text-foreground"
                  >
                    Page Ranges (1 to {totalPages})
                  </label>
                  <Input
                    id="split-range-input"
                    value={rangeInput}
                    onChange={(event) => {
                      setRangeInput(event.target.value);
                      setError(null);
                      setResult(null);
                    }}
                    placeholder="e.g. 1-3, 4-6, 8"
                    className="bg-background font-mono"
                  />
                  <p className="text-xs text-muted-foreground">
                    Each comma-separated entry creates its own PDF file. Use a
                    single range like <code>1-3</code> to download one PDF, or
                    multiple ranges like <code>1-3, 4-6</code> for a ZIP
                    archive.
                  </p>
                </div>
              )}

              {/* Page preview strip */}
              {(isLoadingThumbnails || thumbnails.length > 0) && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">
                      Page Preview
                    </span>
                    {totalPages > MAX_PREVIEW_THUMBNAILS && (
                      <Badge variant="outline" className="text-[11px]">
                        Showing first {MAX_PREVIEW_THUMBNAILS} of {totalPages}{" "}
                        pages
                      </Badge>
                    )}
                  </div>
                  {isLoadingThumbnails ? (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      <span>Rendering page previews...</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                      {thumbnails.map((src, idx) => (
                        <div
                          key={idx}
                          className="overflow-hidden rounded-lg border border-border bg-background p-1.5 text-center"
                        >
                          <div className="flex aspect-[3/4] items-center justify-center overflow-hidden rounded bg-white">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={src}
                              alt={`Page ${idx + 1}`}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <span className="mt-1 block font-mono text-[11px] text-muted-foreground">
                            p.{idx + 1}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  size="lg"
                  onClick={handleSplit}
                  disabled={isSplitting || isLoadingFile}
                  className="gap-2"
                >
                  {isSplitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      <span>Splitting PDF...</span>
                    </>
                  ) : (
                    <>
                      <Scissors className="size-4" aria-hidden="true" />
                      <span>Split PDF</span>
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
                    <span>
                      Download {result.isZip ? "ZIP Archive" : "PDF"}
                    </span>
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
                    Created <strong>{result.outputCount}</strong>{" "}
                    {result.outputCount === 1 ? "PDF file" : "PDF files"} (
                    {formatBytes(result.blob.size)}) as{" "}
                    <code className="font-mono text-xs">{result.filename}</code>.
                  </span>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card className="border border-border bg-card ring-0">
        <CardHeader>
          <CardTitle className="text-base">How to Split a PDF</CardTitle>
          <CardDescription>
            Break large PDFs into individual pages or targeted sections
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <ol className="list-decimal space-y-2 pl-4">
            <li>
              Upload a single PDF file (up to 50 MB). ToolOrbit reads its page
              count and previews directly in your browser.
            </li>
            <li>
              Choose <strong>Extract every page as separate PDF</strong> to
              split all pages, or select <strong>Custom page ranges</strong> and
              enter comma-separated ranges like <code>1-3, 4-6</code>.
            </li>
            <li>
              Click <strong>Split PDF</strong>. Single outputs download directly
              as a <code>.pdf</code>; multiple outputs are packaged into a clean{" "}
              <code>.zip</code> archive.
            </li>
          </ol>
          <p className="border-t border-border pt-3 text-xs">
            <strong>Privacy guarantee:</strong> Your PDF never leaves your
            device. Splitting and ZIP packaging run 100% locally.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
