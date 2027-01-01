"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  Copy,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { copyToClipboard } from "@/lib/browser-utils";

type CategoryId =
  | "length"
  | "weight"
  | "temperature"
  | "area"
  | "volume"
  | "speed"
  | "storage";

type StorageBase = "binary" | "decimal";

interface UnitDef {
  id: string;
  symbol: string;
  label: string;
  factorToBase?: number;
}

interface CategoryConfig {
  id: CategoryId;
  label: string;
  defaultFrom: string;
  defaultTo: string;
  defaultValue: string;
  units: UnitDef[];
}

const CATEGORIES: CategoryConfig[] = [
  {
    id: "length",
    label: "Length",
    defaultFrom: "km",
    defaultTo: "mi",
    defaultValue: "10",
    units: [
      { id: "mm", symbol: "mm", label: "Millimeter (mm)", factorToBase: 0.001 },
      { id: "cm", symbol: "cm", label: "Centimeter (cm)", factorToBase: 0.01 },
      { id: "m", symbol: "m", label: "Meter (m)", factorToBase: 1 },
      { id: "km", symbol: "km", label: "Kilometer (km)", factorToBase: 1000 },
      { id: "in", symbol: "in", label: "Inch (in)", factorToBase: 0.0254 },
      { id: "ft", symbol: "ft", label: "Foot (ft)", factorToBase: 0.3048 },
      { id: "yd", symbol: "yd", label: "Yard (yd)", factorToBase: 0.9144 },
      { id: "mi", symbol: "mi", label: "Mile (mi)", factorToBase: 1609.344 },
    ],
  },
  {
    id: "weight",
    label: "Weight",
    defaultFrom: "kg",
    defaultTo: "lb",
    defaultValue: "70",
    units: [
      { id: "mg", symbol: "mg", label: "Milligram (mg)", factorToBase: 1e-6 },
      { id: "g", symbol: "g", label: "Gram (g)", factorToBase: 0.001 },
      { id: "kg", symbol: "kg", label: "Kilogram (kg)", factorToBase: 1 },
      { id: "t", symbol: "t", label: "Metric Tonne (t)", factorToBase: 1000 },
      {
        id: "oz",
        symbol: "oz",
        label: "Ounce (oz)",
        factorToBase: 0.028349523125,
      },
      {
        id: "lb",
        symbol: "lb",
        label: "Pound (lb)",
        factorToBase: 0.45359237,
      },
      {
        id: "st",
        symbol: "st",
        label: "Stone (st)",
        factorToBase: 6.35029318,
      },
    ],
  },
  {
    id: "temperature",
    label: "Temperature",
    defaultFrom: "C",
    defaultTo: "F",
    defaultValue: "25",
    units: [
      { id: "C", symbol: "°C", label: "Celsius (°C)" },
      { id: "F", symbol: "°F", label: "Fahrenheit (°F)" },
      { id: "K", symbol: "K", label: "Kelvin (K)" },
    ],
  },
  {
    id: "area",
    label: "Area",
    defaultFrom: "m2",
    defaultTo: "ft2",
    defaultValue: "100",
    units: [
      { id: "m2", symbol: "m²", label: "Square Meter (m²)", factorToBase: 1 },
      {
        id: "km2",
        symbol: "km²",
        label: "Square Kilometer (km²)",
        factorToBase: 1_000_000,
      },
      {
        id: "ft2",
        symbol: "ft²",
        label: "Square Foot (ft²)",
        factorToBase: 0.09290304,
      },
      {
        id: "yd2",
        symbol: "yd²",
        label: "Square Yard (yd²)",
        factorToBase: 0.83612736,
      },
      {
        id: "acre",
        symbol: "acre",
        label: "Acre (acre)",
        factorToBase: 4046.8564224,
      },
      {
        id: "hectare",
        symbol: "ha",
        label: "Hectare (hectare)",
        factorToBase: 10_000,
      },
    ],
  },
  {
    id: "volume",
    label: "Volume",
    defaultFrom: "L",
    defaultTo: "gal",
    defaultValue: "5",
    units: [
      { id: "mL", symbol: "mL", label: "Milliliter (mL)", factorToBase: 1 },
      { id: "L", symbol: "L", label: "Liter (L)", factorToBase: 1000 },
      {
        id: "tsp",
        symbol: "tsp",
        label: "US Teaspoon (tsp)",
        factorToBase: 4.92892159375,
      },
      {
        id: "tbsp",
        symbol: "tbsp",
        label: "US Tablespoon (tbsp)",
        factorToBase: 14.78676478125,
      },
      {
        id: "fl oz",
        symbol: "fl oz",
        label: "US Fluid Ounce (fl oz)",
        factorToBase: 29.5735295625,
      },
      {
        id: "cup",
        symbol: "cup",
        label: "US Cup (cup)",
        factorToBase: 236.5882365,
      },
      {
        id: "pt",
        symbol: "pt",
        label: "US Pint (pt)",
        factorToBase: 473.176473,
      },
      {
        id: "gal",
        symbol: "gal",
        label: "US Gallon (gal)",
        factorToBase: 3785.411784,
      },
    ],
  },
  {
    id: "speed",
    label: "Speed",
    defaultFrom: "km/h",
    defaultTo: "mph",
    defaultValue: "100",
    units: [
      {
        id: "m/s",
        symbol: "m/s",
        label: "Meters / second (m/s)",
        factorToBase: 1,
      },
      {
        id: "km/h",
        symbol: "km/h",
        label: "Kilometers / hour (km/h)",
        factorToBase: 1 / 3.6,
      },
      {
        id: "mph",
        symbol: "mph",
        label: "Miles / hour (mph)",
        factorToBase: 0.44704,
      },
      {
        id: "kn",
        symbol: "kn",
        label: "Knots (kn)",
        factorToBase: 1852 / 3600,
      },
    ],
  },
  {
    id: "storage",
    label: "Digital Storage",
    defaultFrom: "GB",
    defaultTo: "MB",
    defaultValue: "4",
    units: [
      { id: "B", symbol: "B", label: "Bytes (B)" },
      { id: "KB", symbol: "KB", label: "Kilobytes (KB)" },
      { id: "MB", symbol: "MB", label: "Megabytes (MB)" },
      { id: "GB", symbol: "GB", label: "Gigabytes (GB)" },
      { id: "TB", symbol: "TB", label: "Terabytes (TB)" },
    ],
  },
];

const STORAGE_POWER: Record<string, number> = {
  B: 0,
  KB: 1,
  MB: 2,
  GB: 3,
  TB: 4,
};

const QUICK_PRESETS: Array<{
  label: string;
  category: CategoryId;
  from: string;
  to: string;
  value: string;
  storageBase?: StorageBase;
}> = [
  { label: "100 km/h → mph", category: "speed", from: "km/h", to: "mph", value: "100" },
  { label: "72 °F → °C", category: "temperature", from: "F", to: "C", value: "72" },
  { label: "175 cm → ft", category: "length", from: "cm", to: "ft", value: "175" },
  { label: "150 lb → kg", category: "weight", from: "lb", to: "kg", value: "150" },
  {
    label: "16 GB → MB (1024)",
    category: "storage",
    from: "GB",
    to: "MB",
    value: "16",
    storageBase: "binary",
  },
];

function convertTemperature(value: number, from: string, to: string): number {
  if (from === to) return value;
  let celsius = value;
  if (from === "F") celsius = ((value - 32) * 5) / 9;
  else if (from === "K") celsius = value - 273.15;

  if (to === "C") return celsius;
  if (to === "F") return (celsius * 9) / 5 + 32;
  return celsius + 273.15;
}

function convertValue(
  value: number,
  category: CategoryConfig,
  fromId: string,
  toId: string,
  storageBase: StorageBase
): number {
  if (fromId === toId) return value;

  if (category.id === "temperature") {
    return convertTemperature(value, fromId, toId);
  }

  if (category.id === "storage") {
    const base = storageBase === "binary" ? 1024 : 1000;
    const fromPow = STORAGE_POWER[fromId] ?? 0;
    const toPow = STORAGE_POWER[toId] ?? 0;
    return value * Math.pow(base, fromPow - toPow);
  }

  const fromUnit = category.units.find((u) => u.id === fromId);
  const toUnit = category.units.find((u) => u.id === toId);
  if (!fromUnit?.factorToBase || !toUnit?.factorToBase) return value;

  const inBase = value * fromUnit.factorToBase;
  return inBase / toUnit.factorToBase;
}

function formatPrecisionNumber(value: number): string {
  if (!Number.isFinite(value)) return "";
  const normalized = Object.is(value, -0) ? 0 : value;
  if (normalized === 0) return "0";

  const abs = Math.abs(normalized);
  if (abs >= 1e12 || (abs > 0 && abs < 1e-6)) {
    return normalized.toExponential(6).replace(/\.?0+e/, "e");
  }

  // Strip floating-point representation noise (10 significant digits)
  const clean = Number(normalized.toPrecision(10));
  return new Intl.NumberFormat("en-US", {
    maximumSignificantDigits: 10,
  }).format(clean);
}

function formatPlainPrecision(value: number): string {
  if (!Number.isFinite(value)) return "";
  const normalized = Object.is(value, -0) ? 0 : value;
  if (normalized === 0) return "0";
  const abs = Math.abs(normalized);
  if (abs >= 1e12 || (abs > 0 && abs < 1e-6)) {
    return normalized.toExponential(6).replace(/\.?0+e/, "e");
  }
  return String(Number(normalized.toPrecision(10)));
}

export function UnitConverterTool() {
  const [categoryId, setCategoryId] = React.useState<CategoryId>("length");
  const [inputValue, setInputValue] = React.useState("10");
  const [fromUnit, setFromUnit] = React.useState("km");
  const [toUnit, setToUnit] = React.useState("mi");
  const [storageBase, setStorageBase] = React.useState<StorageBase>("binary");
  const [copied, setCopied] = React.useState(false);

  const category = React.useMemo(
    () => CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[0],
    [categoryId]
  );

  function handleCategoryChange(nextId: string) {
    const nextCat = CATEGORIES.find((c) => c.id === nextId);
    if (!nextCat) return;
    setCategoryId(nextCat.id);
    setFromUnit(nextCat.defaultFrom);
    setToUnit(nextCat.defaultTo);
    setInputValue(nextCat.defaultValue);
    setCopied(false);
  }

  function handleSwapUnits() {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    setCopied(false);
  }

  function handleReset() {
    setInputValue("");
    setFromUnit(category.defaultFrom);
    setToUnit(category.defaultTo);
    setCopied(false);
  }

  const analysis = React.useMemo(() => {
    const trimmed = inputValue.trim();
    if (!trimmed) {
      return {
        converted: null,
        allUnits: [] as Array<{ unit: UnitDef; value: number }>,
        error: null,
      };
    }

    const num = Number(trimmed);
    if (!Number.isFinite(num)) {
      return {
        converted: null,
        allUnits: [] as Array<{ unit: UnitDef; value: number }>,
        error: "Please enter a valid finite number.",
      };
    }

    if (category.id === "storage" && num < 0) {
      return {
        converted: null,
        allUnits: [] as Array<{ unit: UnitDef; value: number }>,
        error: "Digital storage size cannot be negative.",
      };
    }

    if (category.id === "temperature") {
      const kelvin = convertTemperature(num, fromUnit, "K");
      if (kelvin < 0) {
        return {
          converted: null,
          allUnits: [] as Array<{ unit: UnitDef; value: number }>,
          error:
            "Temperature cannot be below absolute zero (0 K / -273.15 °C / -459.67 °F).",
        };
      }
    }

    const converted = convertValue(
      num,
      category,
      fromUnit,
      toUnit,
      storageBase
    );
    const allUnits = category.units.map((unit) => ({
      unit,
      value: convertValue(num, category, fromUnit, unit.id, storageBase),
    }));

    return { converted, allUnits, error: null };
  }, [inputValue, category, fromUnit, toUnit, storageBase]);

  const toUnitMeta = category.units.find((u) => u.id === toUnit);
  const fromUnitMeta = category.units.find((u) => u.id === fromUnit);

  async function handleCopyResult() {
    if (analysis.converted === null || !toUnitMeta) return;
    const text = `${formatPlainPrecision(analysis.converted)} ${toUnitMeta.symbol}`;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  const selectClassName =
    "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 [color-scheme:light] dark:bg-card dark:[color-scheme:dark]";

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">
                Multi-Category Unit Converter
              </CardTitle>
              <CardDescription>
                High-precision conversions across 7 measurement categories,
                running 100% locally.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyResult}
                disabled={analysis.converted === null}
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
                    <span>Copy Result</span>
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
          {/* Category Tabs */}
          <Tabs value={categoryId} onValueChange={handleCategoryChange}>
            <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 p-1">
              {CATEGORIES.map((cat) => (
                <TabsTrigger
                  key={cat.id}
                  value={cat.id}
                  className="flex-none px-3 py-1.5 text-xs sm:text-sm"
                >
                  {cat.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {/* Storage Binary vs Decimal Toggle */}
          {category.id === "storage" && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 px-4 py-2.5 text-xs">
              <span className="font-medium text-muted-foreground">
                Byte Base Standard:
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="xs"
                  variant={storageBase === "binary" ? "default" : "outline"}
                  onClick={() => setStorageBase("binary")}
                >
                  Binary (1,024-based)
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant={storageBase === "decimal" ? "default" : "outline"}
                  onClick={() => setStorageBase("decimal")}
                >
                  Decimal (1,000-based)
                </Button>
              </div>
            </div>
          )}

          {/* Input + Unit Selectors */}
          <div className="grid items-end gap-3 md:grid-cols-[1fr_1fr_auto_1fr]">
            <div className="space-y-1.5">
              <label
                htmlFor="unit-input-value"
                className="text-sm font-medium text-foreground"
              >
                Value
              </label>
              <Input
                id="unit-input-value"
                type="number"
                inputMode="decimal"
                step="any"
                placeholder="Enter value"
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  if (copied) setCopied(false);
                }}
                aria-invalid={Boolean(analysis.error)}
                className="h-10 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="unit-from-select"
                className="text-sm font-medium text-foreground"
              >
                From Unit
              </label>
              <select
                id="unit-from-select"
                value={fromUnit}
                onChange={(e) => {
                  setFromUnit(e.target.value);
                  if (copied) setCopied(false);
                }}
                className={selectClassName}
              >
                {category.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-center pb-0.5">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleSwapUnits}
                aria-label="Swap From and To units"
                title="Swap units"
                className="size-10"
              >
                <ArrowLeftRight className="size-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="unit-to-select"
                className="text-sm font-medium text-foreground"
              >
                To Unit
              </label>
              <select
                id="unit-to-select"
                value={toUnit}
                onChange={(e) => {
                  setToUnit(e.target.value);
                  if (copied) setCopied(false);
                }}
                className={selectClassName}
              >
                {category.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {analysis.error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{analysis.error}</span>
            </div>
          )}

          {/* Primary Output */}
          <div
            aria-live="polite"
            className="rounded-xl border border-primary/25 bg-accent/50 p-5"
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Converted Output
            </div>
            {analysis.converted !== null && fromUnitMeta && toUnitMeta ? (
              <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                <span className="font-mono text-base text-muted-foreground tabular-nums">
                  {formatPrecisionNumber(Number(inputValue))}{" "}
                  {fromUnitMeta.symbol} =
                </span>
                <span className="font-mono text-3xl font-bold tracking-tight text-foreground tabular-nums">
                  {formatPrecisionNumber(analysis.converted)} {toUnitMeta.symbol}
                </span>
              </div>
            ) : (
              <div className="mt-2 font-mono text-2xl font-bold text-muted-foreground">
                —
              </div>
            )}
          </div>

          {/* All Units Reference Grid */}
          {analysis.allUnits.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                All {category.label} Equivalents
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                {analysis.allUnits.map(({ unit, value }) => (
                  <div
                    key={unit.id}
                    className={`rounded-xl border px-3.5 py-2.5 ${
                      unit.id === toUnit
                        ? "border-primary/40 bg-accent/40"
                        : "border-border bg-muted/30"
                    }`}
                  >
                    <div className="text-[11px] font-medium text-muted-foreground">
                      {unit.label}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-sm font-semibold text-foreground tabular-nums">
                      {formatPrecisionNumber(value)} {unit.symbol}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Presets */}
      <Card className="border border-border bg-card ring-0">
        <CardHeader>
          <CardTitle className="text-base">Quick Conversion Presets</CardTitle>
          <CardDescription>
            Jump directly to popular real-world conversions
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {QUICK_PRESETS.map((preset) => (
            <Button
              key={preset.label}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setCategoryId(preset.category);
                setFromUnit(preset.from);
                setToUnit(preset.to);
                setInputValue(preset.value);
                if (preset.storageBase) setStorageBase(preset.storageBase);
                setCopied(false);
              }}
            >
              {preset.label}
            </Button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
