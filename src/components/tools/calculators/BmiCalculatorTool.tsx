"use client";

import * as React from "react";
import {
  Activity,
  AlertCircle,
  Check,
  Copy,
  Info,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { copyToClipboard } from "@/lib/browser-utils";

type UnitSystem = "metric" | "imperial";

interface BmiCategory {
  label: "Underweight" | "Normal weight" | "Overweight" | "Obese";
  rangeText: string;
  badgeClass: string;
}

interface BmiResult {
  bmi: number;
  bmiFormatted: string;
  category: BmiCategory;
  markerPercent: number;
  healthyMinKg: number;
  healthyMaxKg: number;
  healthyMinLbs: number;
  healthyMaxLbs: number;
  weightStatusNote: string;
}

const KG_TO_LBS = 2.2046226218;
const INCH_TO_CM = 2.54;

const SCALE_MIN = 12;
const SCALE_MAX = 42;

const BMI_SEGMENTS = [
  {
    label: "Underweight",
    range: "< 18.5",
    from: 12,
    to: 18.5,
    colorClass: "bg-sky-500/80 dark:bg-sky-400/80",
  },
  {
    label: "Normal",
    range: "18.5–24.9",
    from: 18.5,
    to: 25,
    colorClass: "bg-emerald-500/85 dark:bg-emerald-400/85",
  },
  {
    label: "Overweight",
    range: "25.0–29.9",
    from: 25,
    to: 30,
    colorClass: "bg-amber-500/85 dark:bg-amber-400/85",
  },
  {
    label: "Obese",
    range: ">= 30.0",
    from: 30,
    to: 42,
    colorClass: "bg-rose-500/85 dark:bg-rose-400/85",
  },
];

function classifyBmi(bmi: number): BmiCategory {
  if (bmi < 18.5) {
    return {
      label: "Underweight",
      rangeText: "< 18.5",
      badgeClass:
        "border-sky-500/30 bg-sky-500/15 text-sky-700 dark:text-sky-300",
    };
  }
  if (bmi < 25) {
    return {
      label: "Normal weight",
      rangeText: "18.5–24.9",
      badgeClass: "border-success/30 bg-success/15 text-success",
    };
  }
  if (bmi < 30) {
    return {
      label: "Overweight",
      rangeText: "25.0–29.9",
      badgeClass:
        "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
    };
  }
  return {
    label: "Obese",
    rangeText: ">= 30.0",
    badgeClass: "border-destructive/30 bg-destructive/10 text-destructive",
  };
}

function parsePositiveNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) return null;
  return parsed;
}

export function BmiCalculatorTool() {
  const [unitSystem, setUnitSystem] = React.useState<UnitSystem>("metric");

  // Metric inputs
  const [weightKg, setWeightKg] = React.useState("70");
  const [heightCm, setHeightCm] = React.useState("175");

  // Imperial inputs
  const [weightLbs, setWeightLbs] = React.useState("154");
  const [heightFt, setHeightFt] = React.useState("5");
  const [heightIn, setHeightIn] = React.useState("9");

  const [copied, setCopied] = React.useState(false);

  function handleUnitChange(next: string) {
    if (next !== "metric" && next !== "imperial") return;
    if (next === unitSystem) return;

    if (next === "imperial") {
      const kg = parsePositiveNumber(weightKg);
      const cm = parsePositiveNumber(heightCm);
      if (kg !== null && kg > 0) {
        setWeightLbs(String(Math.round(kg * KG_TO_LBS * 10) / 10));
      }
      if (cm !== null && cm > 0) {
        const totalInches = cm / INCH_TO_CM;
        const feet = Math.floor(totalInches / 12);
        const inches = Math.round((totalInches - feet * 12) * 10) / 10;
        if (inches >= 12) {
          setHeightFt(String(feet + 1));
          setHeightIn("0");
        } else {
          setHeightFt(String(feet));
          setHeightIn(String(inches));
        }
      }
    } else {
      const lbs = parsePositiveNumber(weightLbs);
      const ft = parsePositiveNumber(heightFt) ?? 0;
      const inc = parsePositiveNumber(heightIn) ?? 0;
      if (lbs !== null && lbs > 0) {
        setWeightKg(String(Math.round((lbs / KG_TO_LBS) * 10) / 10));
      }
      const totalInches = ft * 12 + inc;
      if (totalInches > 0) {
        setHeightCm(String(Math.round(totalInches * INCH_TO_CM * 10) / 10));
      }
    }

    setUnitSystem(next);
    setCopied(false);
  }

  const analysis = React.useMemo<{
    result: BmiResult | null;
    error: string | null;
  }>(() => {
    let kg = 0;
    let meters = 0;

    if (unitSystem === "metric") {
      if (!weightKg.trim() || !heightCm.trim()) {
        return {
          result: null,
          error: "Enter both weight (kg) and height (cm) to compute BMI.",
        };
      }
      const w = parsePositiveNumber(weightKg);
      const h = parsePositiveNumber(heightCm);
      if (w === null || h === null) {
        return { result: null, error: "Please enter valid numeric values." };
      }
      if (w <= 0 || h <= 0) {
        return {
          result: null,
          error: "Weight and height must both be greater than 0.",
        };
      }
      if (w > 700 || h < 30 || h > 300) {
        return {
          result: null,
          error:
            "Please enter realistic human measurements (weight <= 700 kg, height 30–300 cm).",
        };
      }
      kg = w;
      meters = h / 100;
    } else {
      if (!weightLbs.trim() || (!heightFt.trim() && !heightIn.trim())) {
        return {
          result: null,
          error: "Enter weight (lbs) and height (ft / in) to compute BMI.",
        };
      }
      const lbs = parsePositiveNumber(weightLbs);
      const ft = heightFt.trim() === "" ? 0 : parsePositiveNumber(heightFt);
      const inc = heightIn.trim() === "" ? 0 : parsePositiveNumber(heightIn);
      if (lbs === null || ft === null || inc === null) {
        return { result: null, error: "Please enter valid numeric values." };
      }
      if (lbs <= 0) {
        return { result: null, error: "Weight must be greater than 0 lbs." };
      }
      if (ft < 0 || inc < 0 || inc >= 12) {
        return {
          result: null,
          error:
            "Feet must be 0 or greater, and inches must be between 0 and 11.9.",
        };
      }
      const totalInches = ft * 12 + inc;
      if (totalInches <= 0) {
        return {
          result: null,
          error: "Total height must be greater than 0 inches.",
        };
      }
      if (lbs > 1540 || totalInches < 12 || totalInches > 120) {
        return {
          result: null,
          error:
            "Please enter realistic human measurements (weight <= 1,540 lbs, height 1–10 ft).",
        };
      }
      kg = lbs / KG_TO_LBS;
      meters = (totalInches * INCH_TO_CM) / 100;
    }

    const bmi = kg / (meters * meters);
    if (!Number.isFinite(bmi) || bmi <= 0 || bmi > 200) {
      return {
        result: null,
        error: "Unable to compute a valid BMI from these measurements.",
      };
    }

    const category = classifyBmi(bmi);
    const clamped = Math.min(SCALE_MAX, Math.max(SCALE_MIN, bmi));
    const markerPercent =
      ((clamped - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;

    const healthyMinKg = 18.5 * meters * meters;
    const healthyMaxKg = 24.9 * meters * meters;
    const healthyMinLbs = healthyMinKg * KG_TO_LBS;
    const healthyMaxLbs = healthyMaxKg * KG_TO_LBS;

    let weightStatusNote = "Your weight is within the healthy WHO BMI range.";
    if (kg < healthyMinKg) {
      const diffKg = healthyMinKg - kg;
      const diffLbs = healthyMinLbs - kg * KG_TO_LBS;
      weightStatusNote =
        unitSystem === "metric"
          ? `${diffKg.toFixed(1)} kg below the 18.5 BMI threshold.`
          : `${diffLbs.toFixed(1)} lbs below the 18.5 BMI threshold.`;
    } else if (kg > healthyMaxKg) {
      const diffKg = kg - healthyMaxKg;
      const diffLbs = kg * KG_TO_LBS - healthyMaxLbs;
      weightStatusNote =
        unitSystem === "metric"
          ? `${diffKg.toFixed(1)} kg above the 24.9 BMI threshold.`
          : `${diffLbs.toFixed(1)} lbs above the 24.9 BMI threshold.`;
    }

    return {
      result: {
        bmi,
        bmiFormatted: bmi.toFixed(1),
        category,
        markerPercent,
        healthyMinKg,
        healthyMaxKg,
        healthyMinLbs,
        healthyMaxLbs,
        weightStatusNote,
      },
      error: null,
    };
  }, [unitSystem, weightKg, heightCm, weightLbs, heightFt, heightIn]);

  const summaryText = React.useMemo(() => {
    const r = analysis.result;
    if (!r) return "";
    const heightLabel =
      unitSystem === "metric"
        ? `${heightCm} cm`
        : `${heightFt || 0} ft ${heightIn || 0} in`;
    const weightLabel =
      unitSystem === "metric" ? `${weightKg} kg` : `${weightLbs} lbs`;
    const healthyRange =
      unitSystem === "metric"
        ? `${r.healthyMinKg.toFixed(1)}–${r.healthyMaxKg.toFixed(1)} kg`
        : `${r.healthyMinLbs.toFixed(1)}–${r.healthyMaxLbs.toFixed(1)} lbs`;

    return [
      `BMI: ${r.bmiFormatted} (${r.category.label})`,
      `Measurements: ${weightLabel}, ${heightLabel}`,
      `Healthy Weight Range (BMI 18.5–24.9): ${healthyRange}`,
    ].join("\n");
  }, [
    analysis.result,
    unitSystem,
    heightCm,
    heightFt,
    heightIn,
    weightKg,
    weightLbs,
  ]);

  async function handleCopy() {
    if (!summaryText) return;
    const ok = await copyToClipboard(summaryText);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  function handleReset() {
    setWeightKg("");
    setHeightCm("");
    setWeightLbs("");
    setHeightFt("");
    setHeightIn("");
    setCopied(false);
  }

  const { result, error } = analysis;

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Body Mass Index (BMI)</CardTitle>
              <CardDescription>
                Switch between Metric and Imperial units to check your BMI and
                healthy reference weight range.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopy}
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
                    <span>Copy Summary</span>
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
          <Tabs value={unitSystem} onValueChange={handleUnitChange}>
            <TabsList className="h-9">
              <TabsTrigger value="metric" className="px-3">
                Metric (kg / cm)
              </TabsTrigger>
              <TabsTrigger value="imperial" className="px-3">
                Imperial (lbs / ft + in)
              </TabsTrigger>
            </TabsList>

            <TabsContent value="metric" className="pt-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="bmi-weight-kg"
                    className="text-sm font-medium text-foreground"
                  >
                    Weight (kg)
                  </label>
                  <Input
                    id="bmi-weight-kg"
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    placeholder="e.g. 70"
                    value={weightKg}
                    onChange={(e) => {
                      setWeightKg(e.target.value);
                      if (copied) setCopied(false);
                    }}
                    aria-invalid={Boolean(error)}
                    className="h-10 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="bmi-height-cm"
                    className="text-sm font-medium text-foreground"
                  >
                    Height (cm)
                  </label>
                  <Input
                    id="bmi-height-cm"
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    placeholder="e.g. 175"
                    value={heightCm}
                    onChange={(e) => {
                      setHeightCm(e.target.value);
                      if (copied) setCopied(false);
                    }}
                    aria-invalid={Boolean(error)}
                    className="h-10 font-mono"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="imperial" className="pt-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="bmi-weight-lbs"
                    className="text-sm font-medium text-foreground"
                  >
                    Weight (lbs)
                  </label>
                  <Input
                    id="bmi-weight-lbs"
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    placeholder="e.g. 154"
                    value={weightLbs}
                    onChange={(e) => {
                      setWeightLbs(e.target.value);
                      if (copied) setCopied(false);
                    }}
                    aria-invalid={Boolean(error)}
                    className="h-10 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="bmi-height-ft"
                    className="text-sm font-medium text-foreground"
                  >
                    Height (ft)
                  </label>
                  <Input
                    id="bmi-height-ft"
                    type="number"
                    inputMode="numeric"
                    step="1"
                    min="0"
                    placeholder="e.g. 5"
                    value={heightFt}
                    onChange={(e) => {
                      setHeightFt(e.target.value);
                      if (copied) setCopied(false);
                    }}
                    aria-invalid={Boolean(error)}
                    className="h-10 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="bmi-height-in"
                    className="text-sm font-medium text-foreground"
                  >
                    Height (in)
                  </label>
                  <Input
                    id="bmi-height-in"
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    max="11.9"
                    placeholder="e.g. 9"
                    value={heightIn}
                    onChange={(e) => {
                      setHeightIn(e.target.value);
                      if (copied) setCopied(false);
                    }}
                    aria-invalid={Boolean(error)}
                    className="h-10 font-mono"
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>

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
              {/* BMI Score & Healthy Range */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-muted/40 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Your BMI Score
                    </span>
                    <Badge className={`border ${result.category.badgeClass}`}>
                      {result.category.label}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2.5">
                    <span className="font-mono text-4xl font-bold tracking-tight text-foreground tabular-nums">
                      {result.bmiFormatted}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      kg/m&sup2; ({result.category.rangeText})
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-muted/40 p-5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <Activity className="size-3.5 text-primary" aria-hidden="true" />
                    <span>Healthy Weight Range</span>
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
                    {unitSystem === "metric"
                      ? `${result.healthyMinKg.toFixed(1)} – ${result.healthyMaxKg.toFixed(1)} kg`
                      : `${result.healthyMinLbs.toFixed(1)} – ${result.healthyMaxLbs.toFixed(1)} lbs`}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {result.weightStatusNote}
                  </p>
                </div>
              </div>

              {/* Visual Range Bar */}
              <div className="rounded-xl border border-border bg-muted/30 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">
                    WHO BMI Scale
                  </span>
                  <span className="font-mono text-muted-foreground">
                    BMI {result.bmiFormatted}
                  </span>
                </div>

                <div className="relative pt-3 pb-1">
                  {/* Marker */}
                  <div
                    className="absolute top-0 -translate-x-1/2 transition-all duration-200"
                    style={{ left: `${result.markerPercent}%` }}
                  >
                    <div className="mx-auto h-5 w-1 rounded-full bg-foreground ring-2 ring-background" />
                  </div>

                  {/* Segments */}
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
                    {BMI_SEGMENTS.map((seg) => {
                      const widthPct =
                        ((seg.to - seg.from) / (SCALE_MAX - SCALE_MIN)) * 100;
                      return (
                        <div
                          key={seg.label}
                          style={{ width: `${widthPct}%` }}
                          className={seg.colorClass}
                          title={`${seg.label}: ${seg.range}`}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                  {BMI_SEGMENTS.map((seg) => (
                    <div key={seg.label} className="flex items-center gap-1.5">
                      <span
                        className={`size-2.5 shrink-0 rounded-full ${seg.colorClass}`}
                        aria-hidden="true"
                      />
                      <span className="font-medium text-foreground">
                        {seg.label}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {seg.range}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Medical Disclaimer */}
              <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/20 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <p>
                  <strong>Medical disclaimer:</strong> BMI is a general adult
                  screening index based on height and weight. It does not
                  distinguish between muscle and body fat or account for age,
                  sex, bone density, or ethnicity. Consult a qualified
                  healthcare professional for personalized health guidance.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Examples */}
      <Card className="border border-border bg-card ring-0">
        <CardHeader>
          <CardTitle className="text-base">Quick Sample Presets</CardTitle>
          <CardDescription>
            Load example measurements to explore BMI categories
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setUnitSystem("metric");
              setWeightKg("70");
              setHeightCm("175");
              setCopied(false);
            }}
          >
            Normal (70 kg, 175 cm)
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setUnitSystem("metric");
              setWeightKg("52");
              setHeightCm("172");
              setCopied(false);
            }}
          >
            Underweight (52 kg, 172 cm)
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setUnitSystem("imperial");
              setWeightLbs("195");
              setHeightFt("5");
              setHeightIn("10");
              setCopied(false);
            }}
          >
            Overweight (195 lbs, 5&apos;10&quot;)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
