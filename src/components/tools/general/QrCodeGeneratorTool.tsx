"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  Copy,
  Download,
  QrCode,
  RotateCcw,
} from "lucide-react";
import type { QRCodeErrorCorrectionLevel } from "qrcode";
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
import {
  copyToClipboard,
  downloadBlob,
  downloadDataUrl,
} from "@/lib/browser-utils";

type QrSizeOption = 256 | 512 | 1024;
type QrEcLevel = Extract<QRCodeErrorCorrectionLevel, "L" | "M" | "Q" | "H">;

const SIZE_OPTIONS: readonly QrSizeOption[] = [256, 512, 1024];

const EC_LEVELS: ReadonlyArray<{
  value: QrEcLevel;
  label: string;
  hint: string;
}> = [
  { value: "L", label: "L (7%)", hint: "Smallest matrix" },
  { value: "M", label: "M (15%)", hint: "Balanced default" },
  { value: "Q", label: "Q (25%)", hint: "Higher resilience" },
  { value: "H", label: "H (30%)", hint: "Maximum recovery" },
];

const QR_PRESETS = [
  {
    label: "Website URL",
    value: "https://toolorbitapp.pages.dev",
  },
  {
    label: "Email (mailto:)",
    value: "mailto:hello@example.com?subject=Quick%20Question",
  },
  {
    label: "Wi-Fi Network",
    value: "WIFI:T:WPA;S:OfficeGuest;P:OrbitPass2026;;",
  },
  {
    label: "Plain Text",
    value: "Hello from ToolOrbit! Scanned directly from your browser.",
  },
];

const DEFAULT_DARK_COLOR = "#0F172A";
const DEFAULT_LIGHT_COLOR = "#FFFFFF";
const MAX_QR_UTF8_BYTES = 2953;

interface QrRenderState {
  renderKey: string;
  dataUrl: string;
  svgString: string;
  error: string | null;
}

function isValidHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

export function QrCodeGeneratorTool() {
  const [text, setText] = React.useState("https://toolorbitapp.pages.dev");
  const [size, setSize] = React.useState<QrSizeOption>(512);
  const [ecLevel, setEcLevel] = React.useState<QrEcLevel>("M");
  const [fgColor, setFgColor] = React.useState(DEFAULT_DARK_COLOR);
  const [bgColor, setBgColor] = React.useState(DEFAULT_LIGHT_COLOR);
  const [copiedSvg, setCopiedSvg] = React.useState(false);
  const [renderState, setRenderState] = React.useState<QrRenderState>({
    renderKey: "",
    dataUrl: "",
    svgString: "",
    error: null,
  });

  const trimmedText = text.trim();
  const byteLength = React.useMemo(
    () => new TextEncoder().encode(text).length,
    [text]
  );

  const safeFg = isValidHexColor(fgColor) ? fgColor : DEFAULT_DARK_COLOR;
  const safeBg = isValidHexColor(bgColor) ? bgColor : DEFAULT_LIGHT_COLOR;
  const sameColors = safeFg.toLowerCase() === safeBg.toLowerCase();

  const requestKey = React.useMemo(
    () => `${text}|${size}|${ecLevel}|${safeFg}|${safeBg}`,
    [text, size, ecLevel, safeFg, safeBg]
  );

  React.useEffect(() => {
    if (!trimmedText) return;

    let cancelled = false;

    async function renderQr() {
      try {
        const QRCode = (await import("qrcode")).default;
        const commonOptions = {
          errorCorrectionLevel: ecLevel,
          margin: 2,
          width: size,
          color: {
            dark: safeFg,
            light: safeBg,
          },
        };

        const [dataUrl, svgString] = await Promise.all([
          QRCode.toDataURL(text, {
            ...commonOptions,
            type: "image/png",
          }),
          QRCode.toString(text, {
            ...commonOptions,
            type: "svg",
          }),
        ]);

        if (!cancelled) {
          setRenderState({
            renderKey: requestKey,
            dataUrl,
            svgString,
            error: null,
          });
        }
      } catch (err) {
        if (!cancelled) {
          const rawMessage =
            err instanceof Error ? err.message : "Unable to generate QR code.";
          const friendlyMessage =
            rawMessage.toLowerCase().includes("too big") ||
            byteLength > MAX_QR_UTF8_BYTES
              ? `Input exceeds maximum QR code capacity (${byteLength.toLocaleString("en-US")} bytes). Shorten the text or lower the error correction level.`
              : rawMessage;

          setRenderState({
            renderKey: requestKey,
            dataUrl: "",
            svgString: "",
            error: friendlyMessage,
          });
        }
      }
    }

    void renderQr();

    return () => {
      cancelled = true;
    };
  }, [trimmedText, text, size, ecLevel, safeFg, safeBg, requestKey, byteLength]);

  const hasPreview =
    Boolean(trimmedText) &&
    renderState.renderKey === requestKey &&
    Boolean(renderState.dataUrl) &&
    !renderState.error;

  const activeError =
    Boolean(trimmedText) && renderState.renderKey === requestKey
      ? renderState.error
      : null;

  function handleDownloadPng() {
    if (!hasPreview) return;
    downloadDataUrl(renderState.dataUrl, `toolorbit-qr-${size}px.png`);
  }

  function handleDownloadSvg() {
    if (!hasPreview || !renderState.svgString) return;
    const blob = new Blob([renderState.svgString], {
      type: "image/svg+xml;charset=utf-8",
    });
    downloadBlob(blob, "toolorbit-qr-code.svg");
  }

  async function handleCopySvg() {
    if (!hasPreview || !renderState.svgString) return;
    const ok = await copyToClipboard(renderState.svgString);
    if (ok) {
      setCopiedSvg(true);
      window.setTimeout(() => setCopiedSvg(false), 1800);
    }
  }

  function handleSwapColors() {
    setFgColor(safeBg);
    setBgColor(safeFg);
  }

  function handleReset() {
    setText("");
    setSize(512);
    setEcLevel("M");
    setFgColor(DEFAULT_DARK_COLOR);
    setBgColor(DEFAULT_LIGHT_COLOR);
    setCopiedSvg(false);
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls Column */}
        <Card className="border border-border bg-card ring-0 lg:col-span-7">
          <CardHeader className="border-b border-border pb-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-lg">QR Code Content</CardTitle>
                <CardDescription>
                  Encode URLs, Wi-Fi credentials, emails, or plain text locally
                  in your browser.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="gap-1.5 self-start text-muted-foreground hover:text-foreground sm:self-auto"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span>Reset</span>
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 pt-5">
            {/* Quick Presets */}
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Quick Templates
              </span>
              <div className="flex flex-wrap gap-2">
                {QR_PRESETS.map((preset) => (
                  <Button
                    key={preset.label}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setText(preset.value);
                      setCopiedSvg(false);
                    }}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Textarea Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="qr-text-input"
                  className="text-sm font-medium text-foreground"
                >
                  URL or Text
                </label>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {byteLength.toLocaleString("en-US")} /{" "}
                  {MAX_QR_UTF8_BYTES.toLocaleString("en-US")} bytes
                </span>
              </div>
              <textarea
                id="qr-text-input"
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  if (copiedSvg) setCopiedSvg(false);
                }}
                rows={4}
                placeholder="Enter a URL (https://...) or any text to generate a QR code..."
                className="min-h-[116px] w-full resize-y rounded-xl border border-input bg-background px-4 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/15"
              />
            </div>

            {/* Size & Error Correction */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <span className="text-sm font-medium text-foreground">
                  PNG Export Size
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {SIZE_OPTIONS.map((option) => (
                    <Button
                      key={option}
                      type="button"
                      variant={size === option ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSize(option)}
                      className="font-mono"
                    >
                      {option}px
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-sm font-medium text-foreground">
                  Error Correction
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {EC_LEVELS.map((level) => (
                    <Button
                      key={level.value}
                      type="button"
                      variant={ecLevel === level.value ? "default" : "outline"}
                      size="sm"
                      title={level.hint}
                      onClick={() => setEcLevel(level.value)}
                      className="font-mono"
                    >
                      {level.value}
                    </Button>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {
                    EC_LEVELS.find((item) => item.value === ecLevel)?.label
                  }{" "}
                  —{" "}
                  {EC_LEVELS.find((item) => item.value === ecLevel)?.hint}
                </p>
              </div>
            </div>

            {/* Foreground & Background Colors */}
            <div className="space-y-2.5 rounded-xl border border-border bg-muted/25 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-foreground">
                  Colors
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={handleSwapColors}
                  className="gap-1.5 text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeftRight className="size-3" aria-hidden="true" />
                  <span>Swap</span>
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="qr-fg-color"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Foreground (Modules)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="qr-fg-color"
                      type="color"
                      value={safeFg}
                      onChange={(e) => setFgColor(e.target.value.toUpperCase())}
                      className="h-8 w-10 cursor-pointer rounded-md border border-input bg-background p-0.5"
                    />
                    <Input
                      aria-label="Foreground hex color"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      maxLength={7}
                      className="font-mono uppercase"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="qr-bg-color"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Background
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="qr-bg-color"
                      type="color"
                      value={safeBg}
                      onChange={(e) => setBgColor(e.target.value.toUpperCase())}
                      className="h-8 w-10 cursor-pointer rounded-md border border-input bg-background p-0.5"
                    />
                    <Input
                      aria-label="Background hex color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      maxLength={7}
                      className="font-mono uppercase"
                    />
                  </div>
                </div>
              </div>

              {sameColors && (
                <p className="text-xs text-destructive">
                  Foreground and background colors match—choose contrasting
                  colors so scanners can read the QR code.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Live Preview & Downloads Column */}
        <Card className="border border-border bg-card ring-0 lg:col-span-5">
          <CardHeader className="border-b border-border pb-4">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-lg">Live Preview</CardTitle>
              <Badge variant="secondary" className="font-mono">
                {size}px · EC {ecLevel}
              </Badge>
            </div>
            <CardDescription>
              Export crisp vector SVG or high-resolution PNG
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col items-center justify-between gap-5 pt-6">
            {!trimmedText ? (
              <div className="flex min-h-[260px] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 p-6 text-center">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
                  <QrCode className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-medium text-foreground">
                  Enter text or a URL to preview
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Your QR code updates automatically as you type.
                </p>
              </div>
            ) : activeError ? (
              <div
                role="alert"
                className="flex min-h-[260px] w-full flex-col items-center justify-center rounded-2xl border border-destructive/40 bg-destructive/10 p-6 text-center text-destructive"
              >
                <AlertCircle className="size-6" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold">
                  Could not encode QR code
                </p>
                <p className="mt-1 text-xs leading-relaxed">{activeError}</p>
              </div>
            ) : hasPreview ? (
              <div className="flex min-h-[260px] w-full items-center justify-center rounded-2xl border border-border bg-muted/25 p-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={renderState.dataUrl}
                  alt={`Generated QR code for ${trimmedText.slice(0, 60)}`}
                  className="aspect-square w-full max-w-[260px] rounded-xl border border-border shadow-sm"
                />
              </div>
            ) : (
              <div className="flex min-h-[260px] w-full items-center justify-center rounded-2xl border border-border bg-muted/25 p-5 text-xs text-muted-foreground">
                Generating QR code...
              </div>
            )}

            <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-3">
              <Button
                type="button"
                onClick={handleDownloadPng}
                disabled={!hasPreview}
                className="gap-1.5"
              >
                <Download className="size-3.5" aria-hidden="true" />
                <span>Download PNG</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleDownloadSvg}
                disabled={!hasPreview}
                className="gap-1.5"
              >
                <Download className="size-3.5" aria-hidden="true" />
                <span>Download SVG</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleCopySvg}
                disabled={!hasPreview}
                className="gap-1.5"
              >
                {copiedSvg ? (
                  <>
                    <Check
                      className="size-3.5 text-success"
                      aria-hidden="true"
                    />
                    <span>Copied SVG</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" aria-hidden="true" />
                    <span>Copy SVG</span>
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Instructions & Tips */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="text-base">
              How to Use QR Code Generator
            </CardTitle>
            <CardDescription>
              Create scannable vector and raster QR codes in seconds
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <ol className="list-decimal space-y-2 pl-4">
              <li>
                Type a URL, Wi-Fi string, email link, or plain text—or click a{" "}
                <strong>Quick Template</strong> above.
              </li>
              <li>
                Adjust export resolution (<code>256px</code>–<code>1024px</code>
                ), error correction level, and high-contrast colors.
              </li>
              <li>
                Download a lossless <strong>SVG</strong> for print/design tools
                or a ready-to-share <strong>PNG</strong> image.
              </li>
            </ol>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="text-base">Scanning Best Practices</CardTitle>
            <CardDescription>
              Keep codes reliable across phone cameras and print sizes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs leading-relaxed text-muted-foreground">
            <p>
              <strong>High Contrast:</strong> Keep a dark foreground on a light
              background. Inverted or low-contrast palettes may fail on older
              camera scanners.
            </p>
            <p>
              <strong>Error Correction:</strong> Level <code>M</code> (15%) is
              ideal for screens and links. Use <code>Q</code> or <code>H</code>{" "}
              for printed labels or stickers that may get scuffed.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
