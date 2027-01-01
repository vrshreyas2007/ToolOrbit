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
  processImage,
} from "@/lib/image-processing";

interface ConvertedItem {
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  outputFilename: string;
  outputSize: number;
}

interface JpgEntry {
  id: string;
  file: File;
  status: "processing" | "done" | "error";
  result?: ConvertedItem;
  error?: string;
}

const ACCEPTED_MIMES = ["image/jpeg"] as const;

export function JpgToPngTool() {
  const [entries, setEntries] = React.useState<JpgEntry[]>([]);
  const [isZipping, setIsZipping] = React.useState(false);
  const [zipError, setZipError] = React.useState<string | null>(null);

  const activeUrlsRef = React.useRef<Set<string>>(new Set());
  const sessionIdRef = React.useRef<number>(0);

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
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  async function convertFiles(items: Array<{ id: string; file: File }>, sessionId: number) {
    await Promise.all(
      items.map(async ({ id, file }) => {
        try {
          const processed = await processImage(file, {
            outputMime: "image/png",
          });
          if (sessionId !== sessionIdRef.current) return;

          const previewUrl = registerUrl(createPreviewUrl(processed.blob));
          const outputFilename = buildOutputFilename(file.name, "image/png");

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
            err instanceof Error ? err.message : "Failed to convert JPG to PNG.";
          setEntries((prev) =>
            prev.map((entry) =>
              entry.id === id ? { ...entry, status: "error", error: message } : entry
            )
          );
        }
      })
    );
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
    void convertFiles(queued, sessionId);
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
    sessionIdRef.current += 1;
    entries.forEach((e) => revokeUrl(e.result?.previewUrl));
    setEntries([]);
    setZipError(null);
    setIsZipping(false);
  }

  async function handleDownloadAllZip() {
    const ready = entries
      .filter(
        (e): e is JpgEntry & { result: ConvertedItem } =>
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
      downloadBlob(zipBlob, "toolorbit-jpg-to-png.zip");
    } catch (err) {
      setZipError(
        err instanceof Error ? err.message : "Failed to bundle ZIP archive."
      );
    } finally {
      setIsZipping(false);
    }
  }

  const readyEntries = entries.filter(
    (e): e is JpgEntry & { result: ConvertedItem } =>
      e.status === "done" && Boolean(e.result)
  );
  const isAnyProcessing = entries.some((e) => e.status === "processing");

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Convert JPG to PNG</CardTitle>
              <CardDescription>
                Transform one or more JPG/JPEG images into lossless PNG files
                inside your browser.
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
          <ImageDropzone
            accept="image/jpeg,.jpg,.jpeg"
            allowedMimes={ACCEPTED_MIMES}
            multiple
            maxFiles={20}
            currentFileCount={entries.length}
            supportedFormatsLabel="JPG or JPEG"
            title="Drop JPG/JPEG images here or click to browse"
            onFilesSelected={handleFilesSelected}
          />

          {zipError && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {zipError}
            </p>
          )}

          {entries.length > 0 && (
            <ul className="space-y-3" aria-label="Converted PNG files">
              {entries.map((entry) => (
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
                          alt={`PNG preview of ${entry.file.name}`}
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
                          PNG (Lossless)
                        </Badge>
                      </div>

                      {entry.status === "processing" && (
                        <p className="text-xs text-muted-foreground">
                          Converting to PNG...
                        </p>
                      )}

                      {entry.status === "error" && (
                        <p className="text-xs text-destructive">{entry.error}</p>
                      )}

                      {entry.status === "done" && entry.result && (
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-muted-foreground tabular-nums">
                          <span>
                            {formatBytes(entry.file.size)} (JPG) &rarr;{" "}
                            <strong className="text-foreground">
                              {formatBytes(entry.result.outputSize)} (PNG)
                            </strong>
                          </span>
                          <span>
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
                        <span>Download PNG</span>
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
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="border border-border bg-card ring-0">
        <CardHeader>
          <CardTitle className="text-base">How to Use JPG to PNG</CardTitle>
          <CardDescription>
            Instant browser-local conversion at full original resolution
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <ol className="list-decimal space-y-2 pl-4">
            <li>
              Drop or browse up to 20 <code>.jpg</code> or <code>.jpeg</code>{" "}
              files (up to 30 MB each).
            </li>
            <li>
              Each image is decoded and exported to lossless PNG at its exact
              original resolution inside your browser.
            </li>
            <li>
              Click <strong>Download PNG</strong> on any file, or{" "}
              <strong>Download All (.zip)</strong> to save multiple files at
              once.
            </li>
          </ol>
          <p className="border-t border-border pt-3 text-xs">
            <strong>Note:</strong> Because PNG is lossless while JPG is lossy,
            converted PNG files are often larger in bytes than the source JPEG.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
