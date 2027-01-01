"use client";

import * as React from "react";
import { AlertCircle, Check, Copy, RotateCcw, Tag } from "lucide-react";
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

type CurrencySymbol = "$" | "€" | "£" | "₹" | "¥" | "";

interface CurrencyOption {
  symbol: CurrencySymbol;
  label: string;
}

const CURRENCY_OPTIONS: CurrencyOption[] = [
  { symbol: "$", label: "$ USD" },
  { symbol: "€", label: "€ EUR" },
  { symbol: "£", label: "£ GBP" },
  { symbol: "₹", label: "₹ INR" },
  { symbol: "¥", label: "¥ JPY" },
  { symbol: "", label: "None" },
];

interface DiscountResult {
  originalPrice: number;
  discountedSubtotal: number;
  totalSavings: number;
  effectiveDiscountPct: number;
  taxAmount: number;
  finalPrice: number;
  hasStackedDiscount: boolean;
  hasTax: boolean;
}

function parseOptionalNumber(raw: string, fallback = 0): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatMoney(value: number, symbol: CurrencySymbol): string {
  const normalized = Object.is(value, -0) ? 0 : value;
  const decimals = symbol === "¥" && Number.isInteger(normalized) ? 0 : 2;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(normalized);
  return symbol ? `${symbol}${formatted}` : formatted;
}

function formatPercent(value: number): string {
  const rounded = Number(value.toFixed(2));
  return `${Object.is(rounded, -0) ? 0 : rounded}%`;
}

export function DiscountCalculatorTool() {
  const [currency, setCurrency] = React.useState<CurrencySymbol>("$");
  const [priceInput, setPriceInput] = React.useState("120");
  const [discountInput, setDiscountInput] = React.useState("25");
  const [extraDiscountInput, setExtraDiscountInput] = React.useState("10");
  const [taxInput, setTaxInput] = React.useState("8");
  const [copied, setCopied] = React.useState(false);

  const analysis = React.useMemo<{
    result: DiscountResult | null;
    error: string | null;
  }>(() => {
    if (!priceInput.trim()) {
      return {
        result: null,
        error: "Please enter an original price to calculate savings.",
      };
    }

    const originalPrice = parseOptionalNumber(priceInput);
    const discount1 = parseOptionalNumber(discountInput, 0);
    const discount2 = parseOptionalNumber(extraDiscountInput, 0);
    const taxRate = parseOptionalNumber(taxInput, 0);

    if (
      originalPrice === null ||
      discount1 === null ||
      discount2 === null ||
      taxRate === null
    ) {
      return {
        result: null,
        error: "All fields must contain valid finite numbers.",
      };
    }

    if (originalPrice < 0) {
      return {
        result: null,
        error: "Original price cannot be negative.",
      };
    }

    if (discount1 < 0 || discount1 > 100) {
      return {
        result: null,
        error: "Discount percentage must be between 0% and 100%.",
      };
    }

    if (discount2 < 0 || discount2 > 100) {
      return {
        result: null,
        error: "Extra stacked discount must be between 0% and 100%.",
      };
    }

    if (taxRate < 0 || taxRate > 100) {
      return {
        result: null,
        error: "Sales tax percentage must be between 0% and 100%.",
      };
    }

    const afterFirst = originalPrice * (1 - discount1 / 100);
    const discountedSubtotal = afterFirst * (1 - discount2 / 100);
    const totalSavings = originalPrice - discountedSubtotal;
    const effectiveDiscountPct =
      originalPrice > 0 ? (totalSavings / originalPrice) * 100 : 0;
    const taxAmount = discountedSubtotal * (taxRate / 100);
    const finalPrice = discountedSubtotal + taxAmount;

    return {
      result: {
        originalPrice,
        discountedSubtotal,
        totalSavings,
        effectiveDiscountPct,
        taxAmount,
        finalPrice,
        hasStackedDiscount: discount2 > 0,
        hasTax: taxRate > 0,
      },
      error: null,
    };
  }, [priceInput, discountInput, extraDiscountInput, taxInput]);

  const breakdownText = React.useMemo(() => {
    const r = analysis.result;
    if (!r) return "";
    const lines = [
      `Original Price: ${formatMoney(r.originalPrice, currency)}`,
      `Primary Discount: ${discountInput.trim() || "0"}%`,
    ];
    if (r.hasStackedDiscount) {
      lines.push(`Extra Discount: ${extraDiscountInput.trim() || "0"}%`);
    }
    lines.push(
      `Effective Discount: ${formatPercent(r.effectiveDiscountPct)}`,
      `Total Savings: ${formatMoney(r.totalSavings, currency)}`,
      `Price After Discount: ${formatMoney(r.discountedSubtotal, currency)}`
    );
    if (r.hasTax) {
      lines.push(
        `Sales Tax (${taxInput.trim() || "0"}%): ${formatMoney(r.taxAmount, currency)}`
      );
    }
    lines.push(`Final Price: ${formatMoney(r.finalPrice, currency)}`);
    return lines.join("\n");
  }, [
    analysis.result,
    currency,
    discountInput,
    extraDiscountInput,
    taxInput,
  ]);

  async function handleCopyBreakdown() {
    if (!breakdownText) return;
    const ok = await copyToClipboard(breakdownText);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  function handleReset() {
    setPriceInput("");
    setDiscountInput("");
    setExtraDiscountInput("");
    setTaxInput("");
    setCopied(false);
  }

  const workedExamples = [
    {
      label: "25% + Extra 10% + 8% Tax",
      currency: "$" as CurrencySymbol,
      price: "120",
      d1: "25",
      d2: "10",
      tax: "8",
    },
    {
      label: "40% Clearance (€89.99)",
      currency: "€" as CurrencySymbol,
      price: "89.99",
      d1: "40",
      d2: "0",
      tax: "0",
    },
    {
      label: "Festival 15% Off + 18% GST (₹2,499)",
      currency: "₹" as CurrencySymbol,
      price: "2499",
      d1: "15",
      d2: "0",
      tax: "18",
    },
  ];

  const { result, error } = analysis;
  const savedBarWidth =
    result && result.originalPrice > 0
      ? Math.min(100, Math.max(0, result.effectiveDiscountPct))
      : 0;

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">
                Sale Price &amp; Savings Breakdown
              </CardTitle>
              <CardDescription>
                Calculate single or stacked discounts with optional sales tax
                and currency formatting.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyBreakdown}
                disabled={!result}
                className="gap-1.5"
              >
                {copied ? (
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
                    <span>Copy Breakdown</span>
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span>Reset</span>
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-5">
          {/* Currency Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-medium text-muted-foreground">
              Currency:
            </span>
            {CURRENCY_OPTIONS.map((opt) => (
              <Button
                key={opt.label}
                type="button"
                size="xs"
                variant={currency === opt.symbol ? "default" : "outline"}
                onClick={() => {
                  setCurrency(opt.symbol);
                  if (copied) setCopied(false);
                }}
              >
                {opt.label}
              </Button>
            ))}
          </div>

          {/* Numeric Inputs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <label
                htmlFor="discount-original-price"
                className="text-sm font-medium text-foreground"
              >
                Original Price
              </label>
              <div className="relative">
                {currency && (
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                    {currency}
                  </span>
                )}
                <Input
                  id="discount-original-price"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="0"
                  placeholder="0.00"
                  value={priceInput}
                  onChange={(e) => {
                    setPriceInput(e.target.value);
                    if (copied) setCopied(false);
                  }}
                  aria-invalid={Boolean(error)}
                  className={`h-10 font-mono ${currency ? "pl-7" : ""}`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="discount-primary-pct"
                className="text-sm font-medium text-foreground"
              >
                Discount (%)
              </label>
              <div className="relative">
                <Input
                  id="discount-primary-pct"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="0"
                  max="100"
                  placeholder="0"
                  value={discountInput}
                  onChange={(e) => {
                    setDiscountInput(e.target.value);
                    if (copied) setCopied(false);
                  }}
                  aria-invalid={Boolean(error)}
                  className="h-10 pr-7 font-mono"
                />
                <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  %
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="discount-extra-pct"
                className="text-sm font-medium text-foreground"
              >
                Extra Discount (%){" "}
                <span className="text-xs font-normal text-muted-foreground">
                  optional
                </span>
              </label>
              <div className="relative">
                <Input
                  id="discount-extra-pct"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="0"
                  max="100"
                  placeholder="0"
                  value={extraDiscountInput}
                  onChange={(e) => {
                    setExtraDiscountInput(e.target.value);
                    if (copied) setCopied(false);
                  }}
                  aria-invalid={Boolean(error)}
                  className="h-10 pr-7 font-mono"
                />
                <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  %
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="discount-tax-pct"
                className="text-sm font-medium text-foreground"
              >
                Sales Tax (%){" "}
                <span className="text-xs font-normal text-muted-foreground">
                  optional
                </span>
              </label>
              <div className="relative">
                <Input
                  id="discount-tax-pct"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="0"
                  max="100"
                  placeholder="0"
                  value={taxInput}
                  onChange={(e) => {
                    setTaxInput(e.target.value);
                    if (copied) setCopied(false);
                  }}
                  aria-invalid={Boolean(error)}
                  className="h-10 pr-7 font-mono"
                />
                <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  %
                </span>
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {result && (
            <div className="space-y-5" aria-live="polite">
              {/* Result Cards */}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-primary/25 bg-accent/50 px-4 py-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <Tag className="size-3.5 text-primary" aria-hidden="true" />
                    <span>Final Price</span>
                  </div>
                  <div className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
                    {formatMoney(result.finalPrice, currency)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {result.hasTax ? "Includes sales tax" : "Pre-tax / no tax"}
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-muted/40 px-4 py-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Total Savings
                  </div>
                  <div className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-success tabular-nums">
                    {formatMoney(result.totalSavings, currency)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    Saved off original price
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-muted/40 px-4 py-4">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Effective Discount
                    </span>
                    {result.hasStackedDiscount && (
                      <Badge variant="secondary" className="text-[10px]">
                        Stacked
                      </Badge>
                    )}
                  </div>
                  <div className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
                    {formatPercent(result.effectiveDiscountPct)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    Subtotal:{" "}
                    {formatMoney(result.discountedSubtotal, currency)}
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-muted/40 px-4 py-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Tax Amount
                  </div>
                  <div className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
                    {formatMoney(result.taxAmount, currency)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {result.hasTax
                      ? `Applied to discounted price`
                      : "Enter tax % if applicable"}
                  </div>
                </div>
              </div>

              {/* Savings Visual Bar */}
              <div className="rounded-xl border border-border bg-muted/25 p-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">
                    Pre-tax Price vs. Savings
                  </span>
                  <span className="font-mono text-muted-foreground">
                    {formatPercent(100 - savedBarWidth)} paid &middot;{" "}
                    {formatPercent(savedBarWidth)} saved
                  </span>
                </div>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="bg-primary transition-all duration-200"
                    style={{ width: `${100 - savedBarWidth}%` }}
                  />
                  <div
                    className="bg-success transition-all duration-200"
                    style={{ width: `${savedBarWidth}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Instructions & Worked Examples */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="text-base">
              How Stacked Discounts &amp; Tax Work
            </CardTitle>
            <CardDescription>
              Sequential retail pricing math explained
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs leading-relaxed text-muted-foreground">
            <p>
              <strong>Stacked Discounts:</strong> An extra discount applies to
              the already-discounted price, not the original price. For example,{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-foreground">
                25% + 10%
              </code>{" "}
              off equals an effective discount of{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-foreground">
                32.5%
              </code>{" "}
              (not 35%).
            </p>
            <p>
              <strong>Sales Tax:</strong> Optional sales tax is applied to the
              discounted subtotal after all coupons.
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="text-base">Load Worked Example</CardTitle>
            <CardDescription>
              Test common shopping scenarios with one click
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {workedExamples.map((ex) => (
              <Button
                key={ex.label}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setCurrency(ex.currency);
                  setPriceInput(ex.price);
                  setDiscountInput(ex.d1);
                  setExtraDiscountInput(ex.d2);
                  setTaxInput(ex.tax);
                  setCopied(false);
                }}
              >
                {ex.label}
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
