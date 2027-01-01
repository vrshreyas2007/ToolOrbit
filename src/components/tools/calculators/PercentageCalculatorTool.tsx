"use client";

import * as React from "react";
import { AlertCircle, Check, Copy, Percent, RotateCcw } from "lucide-react";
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
import { copyToClipboard } from "@/lib/browser-utils";

type CopySlot = "percentOf" | "isWhatPercent" | "percentChange" | null;

function parseNumberInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatCleanNumber(value: number, maxDecimals = 6): string {
  if (!Number.isFinite(value)) return "";
  const normalized = Object.is(value, -0) ? 0 : value;
  const abs = Math.abs(normalized);
  const decimals =
    abs > 0 && abs < 1e-4 ? Math.max(maxDecimals, 8) : maxDecimals;
  const rounded = Number(normalized.toFixed(decimals));
  if (Object.is(rounded, -0) || rounded === 0) return "0";
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: decimals,
  }).format(rounded);
}

function formatRawClean(value: number, maxDecimals = 6): string {
  if (!Number.isFinite(value)) return "";
  const normalized = Object.is(value, -0) ? 0 : value;
  const abs = Math.abs(normalized);
  const decimals =
    abs > 0 && abs < 1e-4 ? Math.max(maxDecimals, 8) : maxDecimals;
  const rounded = Number(normalized.toFixed(decimals));
  return Object.is(rounded, -0) || rounded === 0 ? "0" : String(rounded);
}

export function PercentageCalculatorTool() {
  // Card 1: What is X% of Y?
  const [p1Percent, setP1Percent] = React.useState("25");
  const [p1Base, setP1Base] = React.useState("480");

  // Card 2: X is what percent of Y?
  const [p2Part, setP2Part] = React.useState("45");
  const [p2Whole, setP2Whole] = React.useState("180");

  // Card 3: Percentage change from X to Y
  const [p3From, setP3From] = React.useState("120");
  const [p3To, setP3To] = React.useState("150");

  const [copiedSlot, setCopiedSlot] = React.useState<CopySlot>(null);

  const calc1 = React.useMemo(() => {
    if (!p1Percent.trim() || !p1Base.trim()) {
      return { value: null, error: null };
    }
    const x = parseNumberInput(p1Percent);
    const y = parseNumberInput(p1Base);
    if (x === null || y === null) {
      return { value: null, error: "Enter valid finite numbers." };
    }
    return { value: (x / 100) * y, error: null };
  }, [p1Percent, p1Base]);

  const calc2 = React.useMemo(() => {
    if (!p2Part.trim() || !p2Whole.trim()) {
      return { value: null, error: null };
    }
    const x = parseNumberInput(p2Part);
    const y = parseNumberInput(p2Whole);
    if (x === null || y === null) {
      return { value: null, error: "Enter valid finite numbers." };
    }
    if (y === 0) {
      return {
        value: null,
        error: "Whole value (Y) cannot be 0 because division by zero is undefined.",
      };
    }
    return { value: (x / y) * 100, error: null };
  }, [p2Part, p2Whole]);

  const calc3 = React.useMemo(() => {
    if (!p3From.trim() || !p3To.trim()) {
      return { value: null, diff: null, error: null };
    }
    const x = parseNumberInput(p3From);
    const y = parseNumberInput(p3To);
    if (x === null || y === null) {
      return { value: null, diff: null, error: "Enter valid finite numbers." };
    }
    if (x === 0) {
      return {
        value: null,
        diff: null,
        error:
          "Starting value (X) cannot be 0 when computing percentage change.",
      };
    }
    const diff = y - x;
    const pct = (diff / Math.abs(x)) * 100;
    return { value: pct, diff, error: null };
  }, [p3From, p3To]);

  async function handleCopy(slot: Exclude<CopySlot, null>, text: string) {
    if (!text) return;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedSlot(slot);
      window.setTimeout(() => setCopiedSlot(null), 1800);
    }
  }

  function handleResetAll() {
    setP1Percent("");
    setP1Base("");
    setP2Part("");
    setP2Whole("");
    setP3From("");
    setP3To("");
    setCopiedSlot(null);
  }

  const workedExamples = [
    {
      label: "15% tip on $84.50",
      apply: () => {
        setP1Percent("15");
        setP1Base("84.50");
      },
    },
    {
      label: "38 out of 40 test score",
      apply: () => {
        setP2Part("38");
        setP2Whole("40");
      },
    },
    {
      label: "Price drop $250 → $187.50",
      apply: () => {
        setP3From("250");
        setP3To("187.50");
      },
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Percent className="size-4 text-primary" aria-hidden="true" />
          <span>All three percentage modes update live as you type.</span>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleResetAll}
          className="w-fit gap-1.5"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span>Reset All</span>
        </Button>
      </div>

      {/* 3 Calculator Cards */}
      <div className="space-y-5">
        {/* Calculator 1: What is X% of Y? */}
        <Card className="border border-border bg-card ring-0">
          <CardHeader className="border-b border-border pb-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">
                  1. What is X% of Y?
                </CardTitle>
                <CardDescription>
                  Find a percentage portion of any number (e.g., tips, taxes,
                  commissions).
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={calc1.value === null}
                  onClick={() =>
                    calc1.value !== null &&
                    handleCopy("percentOf", formatRawClean(calc1.value))
                  }
                  className="gap-1.5"
                >
                  {copiedSlot === "percentOf" ? (
                    <>
                      <Check
                        className="size-3.5 text-success"
                        aria-hidden="true"
                      />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" aria-hidden="true" />
                      <span>Copy Result</span>
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setP1Percent("");
                    setP1Base("");
                    if (copiedSlot === "percentOf") setCopiedSlot(null);
                  }}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Reset
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 pt-5">
            <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
              <div className="space-y-1.5">
                <label
                  htmlFor="pct1-x"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Percentage (X%)
                </label>
                <div className="relative">
                  <Input
                    id="pct1-x"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    placeholder="e.g. 25"
                    value={p1Percent}
                    onChange={(e) => setP1Percent(e.target.value)}
                    className="h-10 pr-7 font-mono"
                  />
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    %
                  </span>
                </div>
              </div>

              <div className="hidden pb-2.5 text-sm font-medium text-muted-foreground sm:block">
                of
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="pct1-y"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Base Value (Y)
                </label>
                <Input
                  id="pct1-y"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  placeholder="e.g. 480"
                  value={p1Base}
                  onChange={(e) => setP1Base(e.target.value)}
                  className="h-10 font-mono"
                />
              </div>

              <div className="hidden pb-2.5 text-sm font-medium text-muted-foreground sm:block">
                =
              </div>

              <div
                aria-live="polite"
                className="rounded-xl border border-border bg-muted/40 px-4 py-2.5"
              >
                <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Result
                </div>
                <div className="mt-0.5 font-mono text-xl font-bold text-foreground tabular-nums">
                  {calc1.value !== null ? formatCleanNumber(calc1.value) : "—"}
                </div>
              </div>
            </div>

            {calc1.error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
              >
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{calc1.error}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Calculator 2: X is what percent of Y? */}
        <Card className="border border-border bg-card ring-0">
          <CardHeader className="border-b border-border pb-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">
                  2. X is what percent of Y?
                </CardTitle>
                <CardDescription>
                  Express one number as a percentage ratio of another (e.g.,
                  quiz scores, completion rates).
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={calc2.value === null}
                  onClick={() =>
                    calc2.value !== null &&
                    handleCopy(
                      "isWhatPercent",
                      `${formatRawClean(calc2.value)}%`
                    )
                  }
                  className="gap-1.5"
                >
                  {copiedSlot === "isWhatPercent" ? (
                    <>
                      <Check
                        className="size-3.5 text-success"
                        aria-hidden="true"
                      />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" aria-hidden="true" />
                      <span>Copy Result</span>
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setP2Part("");
                    setP2Whole("");
                    if (copiedSlot === "isWhatPercent") setCopiedSlot(null);
                  }}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Reset
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 pt-5">
            <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
              <div className="space-y-1.5">
                <label
                  htmlFor="pct2-x"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Part Value (X)
                </label>
                <Input
                  id="pct2-x"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  placeholder="e.g. 45"
                  value={p2Part}
                  onChange={(e) => setP2Part(e.target.value)}
                  className="h-10 font-mono"
                />
              </div>

              <div className="hidden pb-2.5 text-sm font-medium text-muted-foreground sm:block">
                of
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="pct2-y"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Whole Value (Y)
                </label>
                <Input
                  id="pct2-y"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  placeholder="e.g. 180"
                  value={p2Whole}
                  onChange={(e) => setP2Whole(e.target.value)}
                  aria-invalid={Boolean(calc2.error)}
                  className="h-10 font-mono"
                />
              </div>

              <div className="hidden pb-2.5 text-sm font-medium text-muted-foreground sm:block">
                =
              </div>

              <div
                aria-live="polite"
                className="rounded-xl border border-border bg-muted/40 px-4 py-2.5"
              >
                <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Percentage
                </div>
                <div className="mt-0.5 font-mono text-xl font-bold text-foreground tabular-nums">
                  {calc2.value !== null
                    ? `${formatCleanNumber(calc2.value)}%`
                    : "—"}
                </div>
              </div>
            </div>

            {calc2.error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
              >
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{calc2.error}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Calculator 3: Percentage Change from X to Y */}
        <Card className="border border-border bg-card ring-0">
          <CardHeader className="border-b border-border pb-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">
                  3. Percentage Change (From X to Y)
                </CardTitle>
                <CardDescription>
                  Measure percentage increase or decrease between an initial and
                  final value.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={calc3.value === null}
                  onClick={() =>
                    calc3.value !== null &&
                    handleCopy(
                      "percentChange",
                      `${calc3.value > 0 ? "+" : ""}${formatRawClean(calc3.value)}%`
                    )
                  }
                  className="gap-1.5"
                >
                  {copiedSlot === "percentChange" ? (
                    <>
                      <Check
                        className="size-3.5 text-success"
                        aria-hidden="true"
                      />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" aria-hidden="true" />
                      <span>Copy Result</span>
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setP3From("");
                    setP3To("");
                    if (copiedSlot === "percentChange") setCopiedSlot(null);
                  }}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Reset
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 pt-5">
            <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto_1fr_auto_1.2fr]">
              <div className="space-y-1.5">
                <label
                  htmlFor="pct3-from"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Initial Value (X)
                </label>
                <Input
                  id="pct3-from"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  placeholder="e.g. 120"
                  value={p3From}
                  onChange={(e) => setP3From(e.target.value)}
                  aria-invalid={Boolean(calc3.error)}
                  className="h-10 font-mono"
                />
              </div>

              <div className="hidden pb-2.5 text-sm font-medium text-muted-foreground sm:block">
                to
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="pct3-to"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Final Value (Y)
                </label>
                <Input
                  id="pct3-to"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  placeholder="e.g. 150"
                  value={p3To}
                  onChange={(e) => setP3To(e.target.value)}
                  className="h-10 font-mono"
                />
              </div>

              <div className="hidden pb-2.5 text-sm font-medium text-muted-foreground sm:block">
                =
              </div>

              <div
                aria-live="polite"
                className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-4 py-2.5"
              >
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Change
                  </div>
                  <div className="mt-0.5 font-mono text-xl font-bold text-foreground tabular-nums">
                    {calc3.value !== null
                      ? `${calc3.value > 0 ? "+" : ""}${formatCleanNumber(calc3.value)}%`
                      : "—"}
                  </div>
                </div>
                {calc3.value !== null && (
                  <Badge
                    variant="secondary"
                    className={
                      calc3.value > 0
                        ? "border border-success/30 bg-success/15 text-success"
                        : calc3.value < 0
                          ? "border border-destructive/30 bg-destructive/10 text-destructive"
                          : ""
                    }
                  >
                    {calc3.value > 0
                      ? "Increase"
                      : calc3.value < 0
                        ? "Decrease"
                        : "No change"}
                  </Badge>
                )}
              </div>
            </div>

            {calc3.error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
              >
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{calc3.error}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Formulas & Worked Examples */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="text-base">Formulas Used</CardTitle>
            <CardDescription>
              Standard formulas with clean decimal formatting
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs leading-relaxed text-muted-foreground">
            <p>
              <strong>1. Percentage of a number:</strong>{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-foreground">
                (X / 100) × Y
              </code>
            </p>
            <p>
              <strong>2. Ratio as percentage:</strong>{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-foreground">
                (X / Y) × 100
              </code>
            </p>
            <p>
              <strong>3. Percentage change:</strong>{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-foreground">
                ((Y − X) / |X|) × 100
              </code>
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="text-base">Try Worked Examples</CardTitle>
            <CardDescription>
              Click any preset to populate the matching calculator card
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {workedExamples.map((ex) => (
                <Button
                  key={ex.label}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={ex.apply}
                >
                  {ex.label}
                </Button>
              ))}
            </div>
            <p className="border-t border-border pt-3 text-xs text-muted-foreground">
              Trailing decimal zeros (such as <code>25.00</code>) are stripped
              automatically while preserving up to 6 decimal places of
              precision.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
