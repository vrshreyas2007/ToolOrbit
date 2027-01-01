"use client";

import * as React from "react";
import { AlertCircle, FileUp, UploadCloud } from "lucide-react";
import { cn } from "cn";
import { formatBytes } from "@/lib/browser-utils";
import { MAX_PDF_FILE_SIZE_BYTES } from "@/lib/pdf-processing";

export interface PdfDropzoneProps {
  accept: string;
  multiple?: boolean;
  maxSizeBytes?: number;
  disabled?: boolean;
  label?: string;
  description?: string;
  fileTypeHint?: string;
  onFilesAccepted: (files: File[]) => void;
  onError?: (message: string) => void;
  className?: string;
}

function parseAcceptTokens(accept: string): {
  mimeTypes: string[];
  extensions: string[];
} {
  const mimeTypes: string[] = [];
  const extensions: string[] = [];

  for (const raw of accept.split(",")) {
    const token = raw.trim().toLowerCase();
    if (!token) continue;
    if (token.startsWith(".")) {
      extensions.push(token);
    } else {
      mimeTypes.push(token);
    }
  }

  return { mimeTypes, extensions };
}

function matchesAccept(
  file: File,
  tokens: { mimeTypes: string[]; extensions: string[] }
): boolean {
  const fileType = file.type.toLowerCase();
  const fileName = file.name.toLowerCase();

  if (tokens.mimeTypes.length === 0 && tokens.extensions.length === 0) {
    return true;
  }

  if (fileType) {
    for (const mime of tokens.mimeTypes) {
      if (mime === fileType) return true;
      if (mime.endsWith("/*")) {
        const prefix = mime.slice(0, -1);
        if (fileType.startsWith(prefix)) return true;
      }
    }
  }

  for (const ext of tokens.extensions) {
    if (fileName.endsWith(ext)) return true;
  }

  // Fallback when browsers report empty MIME type for PDFs or images
  if (!fileType) {
    if (
      tokens.mimeTypes.includes("application/pdf") &&
      fileName.endsWith(".pdf")
    ) {
      return true;
    }
    if (
      tokens.mimeTypes.includes("image/jpeg") &&
      (fileName.endsWith(".jpg") || fileName.endsWith(".jpeg"))
    ) {
      return true;
    }
    if (tokens.mimeTypes.includes("image/png") && fileName.endsWith(".png")) {
      return true;
    }
  }

  return false;
}

export function PdfDropzone({
  accept,
  multiple = false,
  maxSizeBytes = MAX_PDF_FILE_SIZE_BYTES,
  disabled = false,
  label = "Drop files here or click to browse",
  description = "Processed 100% locally in your browser. Nothing is uploaded.",
  fileTypeHint,
  onFilesAccepted,
  onError,
  className,
}: PdfDropzoneProps) {
  const inputId = React.useId();
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [validationError, setValidationError] = React.useState<string | null>(
    null
  );

  const acceptTokens = React.useMemo(() => parseAcceptTokens(accept), [accept]);

  function reportError(message: string) {
    setValidationError(message);
    onError?.(message);
  }

  function processFileList(fileList: FileList | null) {
    if (!fileList || fileList.length === 0 || disabled) return;

    const incoming = Array.from(fileList);
    const candidates = multiple ? incoming : [incoming[0]];
    const accepted: File[] = [];
    const errors: string[] = [];

    for (const file of candidates) {
      if (!matchesAccept(file, acceptTokens)) {
        errors.push(`"${file.name}" is not a supported file format.`);
        continue;
      }
      if (file.size === 0) {
        errors.push(`"${file.name}" is empty (0 bytes).`);
        continue;
      }
      if (file.size > maxSizeBytes) {
        errors.push(
          `"${file.name}" (${formatBytes(file.size)}) exceeds the ${formatBytes(maxSizeBytes)} limit.`
        );
        continue;
      }
      accepted.push(file);
    }

    if (errors.length > 0) {
      reportError(errors[0]);
    } else {
      setValidationError(null);
    }

    if (accepted.length > 0) {
      onFilesAccepted(accepted);
    }
  }

  function handleDragOver(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (!disabled && !isDragging) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return;
    }
    setIsDragging(false);
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    processFileList(event.dataTransfer.files);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (disabled) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      inputRef.current?.click();
    }
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-labelledby={`${inputId}-label`}
        onClick={() => {
          if (!disabled) inputRef.current?.click();
        }}
        onKeyDown={handleKeyDown}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20",
          isDragging
            ? "border-primary bg-primary/5 dark:bg-primary/10"
            : "border-border bg-muted/30 hover:border-primary/60 hover:bg-muted/50",
          disabled && "pointer-events-none cursor-not-allowed opacity-60"
        )}
      >
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="sr-only"
          onChange={(event) => {
            processFileList(event.target.files);
            event.target.value = "";
          }}
        />

        <span
          className={cn(
            "mb-3 inline-flex size-12 items-center justify-center rounded-full border border-border bg-background text-primary shadow-xs transition-transform group-hover:scale-105",
            isDragging && "scale-105 border-primary bg-primary/10"
          )}
        >
          {isDragging ? (
            <UploadCloud className="size-6" aria-hidden="true" />
          ) : (
            <FileUp className="size-6" aria-hidden="true" />
          )}
        </span>

        <p
          id={`${inputId}-label`}
          className="text-sm font-medium text-foreground sm:text-base"
        >
          {label}
        </p>
        <p className="mt-1 max-w-md text-xs text-muted-foreground sm:text-sm">
          {description}
        </p>
        {fileTypeHint && (
          <p className="mt-2 rounded-full border border-border bg-background px-3 py-0.5 text-[11px] font-medium text-muted-foreground">
            {fileTypeHint}
          </p>
        )}
      </div>

      {validationError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive sm:text-sm"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}
    </div>
  );
}
