"use client";

import * as React from "react";
import { AlertCircle, Upload, X } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  MAX_IMAGE_FILE_SIZE_BYTES,
  validateImageFiles,
} from "@/lib/image-processing";

export interface ImageDropzoneProps {
  onFilesSelected: (files: File[]) => void;
  accept?: string;
  allowedMimes?: readonly string[];
  multiple?: boolean;
  maxFiles?: number;
  maxFileSize?: number;
  currentFileCount?: number;
  disabled?: boolean;
  title?: string;
  description?: string;
  supportedFormatsLabel?: string;
  className?: string;
}

export function ImageDropzone({
  onFilesSelected,
  accept = "image/jpeg,image/png,image/webp",
  allowedMimes,
  multiple = true,
  maxFiles = 20,
  maxFileSize = MAX_IMAGE_FILE_SIZE_BYTES,
  currentFileCount = 0,
  disabled = false,
  title,
  description,
  supportedFormatsLabel = "JPG, PNG, or WebP",
  className,
}: ImageDropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [errors, setErrors] = React.useState<string[]>([]);

  const effectiveMaxFiles = multiple ? maxFiles : 1;
  const maxMb = Math.round(maxFileSize / (1024 * 1024));

  const processIncomingFiles = React.useCallback(
    (rawList: FileList | null) => {
      if (!rawList || rawList.length === 0 || disabled) return;

      const incoming = Array.from(rawList);
      const filesToCheck = multiple ? incoming : incoming.slice(0, 1);

      const { validFiles, errors: validationErrors } = validateImageFiles(
        filesToCheck,
        {
          allowedMimes,
          maxFileSize,
          maxFiles: effectiveMaxFiles,
          existingCount: multiple ? currentFileCount : 0,
        }
      );

      setErrors(validationErrors);
      if (validFiles.length > 0) {
        onFilesSelected(validFiles);
      }
    },
    [
      allowedMimes,
      currentFileCount,
      disabled,
      effectiveMaxFiles,
      maxFileSize,
      multiple,
      onFilesSelected,
    ]
  );

  function handleBrowseClick() {
    if (disabled) return;
    inputRef.current?.click();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (disabled) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputRef.current?.click();
    }
  }

  function handleDragEnter(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled && !isDragging) setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    processIncomingFiles(e.dataTransfer.files);
  }

  const defaultTitle = multiple
    ? "Drop images here or click to browse"
    : "Drop an image here or click to browse";

  const defaultDescription = multiple
    ? `Select up to ${effectiveMaxFiles} files (${supportedFormatsLabel}, max ${maxMb} MB each).`
    : `Supports ${supportedFormatsLabel} up to ${maxMb} MB.`;

  return (
    <div className={cn("space-y-3", className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-label={title ?? defaultTitle}
        onClick={handleBrowseClick}
        onKeyDown={handleKeyDown}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/20",
          isDragging
            ? "border-primary bg-accent/60"
            : "border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/50",
          disabled && "pointer-events-none cursor-not-allowed opacity-50"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          onChange={(e) => {
            processIncomingFiles(e.target.files);
            e.target.value = "";
          }}
        />

        <span className="mb-3 inline-flex size-11 items-center justify-center rounded-xl border border-border bg-background text-primary">
          <Upload className="size-5" aria-hidden="true" />
        </span>

        <p className="text-sm font-semibold text-foreground">
          {title ?? defaultTitle}
        </p>
        <p className="mt-1 max-w-md text-xs text-muted-foreground">
          {description ?? defaultDescription}
        </p>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          tabIndex={-1}
          className="mt-4 pointer-events-none"
        >
          Choose {multiple ? "Images" : "Image"}
        </Button>
      </div>

      {errors.length > 0 && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <ul className="space-y-1">
              {errors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => setErrors([])}
            aria-label="Dismiss validation errors"
            className="rounded-md p-0.5 hover:bg-destructive/15"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
