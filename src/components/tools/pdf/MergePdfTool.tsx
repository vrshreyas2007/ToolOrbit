"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileText,
  Layers,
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
import { PdfDropzone } from "@/components/tools/pdf/PdfDropzone";
import { downloadBlob, formatBytes } from "@/lib/browser-utils";
import {
  mergePdfs,
  pdfBytesToBlob,
  readPdfPageCount,
} from "@/lib/pdf-processing";

interface QueuedPdf {
  id: string;
  file: File;
  pageCount: number;
}

interface MergedResult {
  blob: Blob;
  filename: string;
  totalPages: number;
  fileCount: number;
}

const DEFAULT_OUTPUT_FILENAME = "merged-document.pdf";

function normalizePdfFilename(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return DEFAULT_OUTPUT_FILENAME;
  return trimmed.toLowerCase().endsWith(".pdf") ? trimmed : `${trimmed}.pdf`;
}

export function MergePdfTool() {
  const [items, setItems] = React.useState<QueuedPdf[]>([]);
  const [outputFilename, setOutputFilename] = React.useState(
    DEFAULT_OUTPUT_FILENAME
  );
  const [isReadingFiles, setIsReadingFiles] = React.useState(false);
  const [isMerging, setIsMerging] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<MergedResult | null>(null);
  const filenameInputId = React.useId();

  const totalPages = React.useMemo(
    () => items.reduce((sum, item) => sum + item.pageCount, 0),
    [items]
  );

  const totalInputSize = React.useMemo(
    () => items.reduce((sum, item) => sum + item.file.size, 0),
    [items]
  );

  async function handleFilesAccepted(files: File[]) {
    setError(null);
    setResult(null);
    setIsReadingFiles(true);

    const added: QueuedPdf[] = [];
    const errors: string[] = [];

    for (const file of files) {
      try {
        const pageCount = await readPdfPageCount(file);
        added.push({
          id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
          file,
          pageCount,
        });
      } catch (err) {
        errors.push(
          err instanceof Error
            ? err.message
            : `"${file.name}" could not be read as a PDF.`
        );
      }
    }

    if (added.length > 0) {
      setItems((prev) => [...prev, ...added]);
    }
    if (errors.length > 0) {
      setError(errors[0]);
    }
    setIsReadingFiles(false);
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
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function handleReset() {
    setItems([]);
    setOutputFilename(DEFAULT_OUTPUT_FILENAME);
    setResult(null);
    setError(null);
    setIsReadingFiles(false);
    setIsMerging(false);
  }

  async function handleMerge() {
    if (items.length < 2) {
      setError("Add at least 2 PDF files to merge.");
      return;
    }

    setError(null);
    setIsMerging(true);

    try {
      const mergedBytes = await mergePdfs(items.map((item) => item.file));
      const blob = pdfBytesToBlob(mergedBytes);
      const filename = normalizePdfFilename(outputFilename);

      setResult({
        blob,
        filename,
        totalPages,
        fileCount: items.length,
      });
      downloadBlob(blob, filename);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to merge the selected PDF files."
      );
    } finally {
      setIsMerging(false);
    }
  }

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Merge PDF Files</CardTitle>
              <CardDescription>
                Upload multiple PDFs, arrange their order, and combine them into
                a single document directly in your browser.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {items.length > 0 && (
                <Badge variant="secondary" className="font-mono">
                  {items.length} {items.length === 1 ? "file" : "files"} •{" "}
                  {totalPages} {totalPages === 1 ? "page" : "pages"}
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
            accept="application/pdf,.pdf"
            multiple
            disabled={isMerging}
            label="Drop PDF files here or click to add"
            description="Add two or more PDFs. Everything stays private on your device."
            fileTypeHint="PDF files • up to 50 MB each"
            onFilesAccepted={handleFilesAccepted}
            onError={(msg) => setError(msg)}
          />

          {isReadingFiles && (
            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
              <span>Reading PDF page counts...</span>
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

          {items.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>
                  Files are combined from top to bottom. Total input size:{" "}
                  <strong className="text-foreground">
                    {formatBytes(totalInputSize)}
                  </strong>
                </span>
                {items.length === 1 && (
                  <span className="text-amber-600 dark:text-amber-400">
                    Add at least 1 more PDF to enable merging.
                  </span>
                )}
              </div>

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
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                        <FileText className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {item.file.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatBytes(item.file.size)} •{" "}
                          {item.pageCount}{" "}
                          {item.pageCount === 1 ? "page" : "pages"}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-auto">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        aria-label={`Move ${item.file.name} up`}
                        disabled={index === 0 || isMerging}
                        onClick={() => moveItem(index, -1)}
                      >
                        <ArrowUp className="size-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        aria-label={`Move ${item.file.name} down`}
                        disabled={index === items.length - 1 || isMerging}
                        onClick={() => moveItem(index, 1)}
                      >
                        <ArrowDown className="size-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${item.file.name}`}
                        disabled={isMerging}
                        onClick={() => removeItem(item.id)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-4">
                <label
                  htmlFor={filenameInputId}
                  className="block text-sm font-medium text-foreground"
                >
                  Output Filename
                </label>
                <Input
                  id={filenameInputId}
                  type="text"
                  value={outputFilename}
                  disabled={isMerging}
                  onChange={(event) => {
                    setOutputFilename(event.target.value);
                    setResult(null);
                  }}
                  placeholder={DEFAULT_OUTPUT_FILENAME}
                  className="bg-background font-mono"
                />
                <p className="text-xs text-muted-foreground">
                  The <code>.pdf</code> extension is added automatically if
                  omitted.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  type="button"
                  size="lg"
                  onClick={handleMerge}
                  disabled={items.length < 2 || isMerging || isReadingFiles}
                  className="gap-2"
                >
                  {isMerging ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      <span>Merging PDFs...</span>
                    </>
                  ) : (
                    <>
                      <Layers className="size-4" aria-hidden="true" />
                      <span>Merge PDF</span>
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
                    <span>Download Merged PDF</span>
                  </Button>
                )}
              </div>
            </div>
          )}

          {result && (
            <div className="flex flex-col gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-foreground">
                <CheckCircle2
                  className="size-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>
                  Merged <strong>{result.fileCount}</strong> files (
                  <strong>{result.totalPages}</strong> pages,{" "}
                  {formatBytes(result.blob.size)}) as{" "}
                  <code className="font-mono text-xs">{result.filename}</code>.
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border border-border bg-card ring-0">
        <CardHeader>
          <CardTitle className="text-base">How to Merge PDFs</CardTitle>
          <CardDescription>
            Combine reports, invoices, or scanned pages in three quick steps
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <ol className="list-decimal space-y-2 pl-4">
            <li>
              Drop two or more PDF files into the upload zone above (or click to
              select them from your device).
            </li>
            <li>
              Use the <strong>Up</strong> and <strong>Down</strong> arrows next
              to any file to change its position in the final document, or
              remove unwanted files.
            </li>
            <li>
              Click <strong>Merge PDF</strong> to generate and download your
              combined <code>.pdf</code> file immediately.
            </li>
          </ol>
          <p className="border-t border-border pt-3 text-xs">
            <strong>Privacy &amp; security:</strong> All PDF parsing and merging
            happens locally inside your browser using WebAssembly/JavaScript.
            Your documents never leave your computer. Password-protected PDFs
            must be unlocked before merging.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
