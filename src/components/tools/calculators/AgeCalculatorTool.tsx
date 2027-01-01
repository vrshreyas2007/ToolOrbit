"use client";

import * as React from "react";
import {
  AlertCircle,
  Cake,
  Calendar,
  Check,
  Copy,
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
import { copyToClipboard } from "@/lib/browser-utils";

interface ParsedDate {
  year: number;
  month: number;
  day: number;
  utcMs: number;
}

interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalWeeks: number;
  remainingWeekDays: number;
  totalDays: number;
  totalHours: number;
  isBirthdayToday: boolean;
  isLeapDayBirth: boolean;
  nextBirthdayFormatted: string;
  nextBirthdayDayOfWeek: string;
  daysUntilNextBirthday: number;
  nextLeapBirthdayFormatted: string | null;
  daysUntilNextLeapBirthday: number | null;
}

const MS_PER_DAY = 86_400_000;

const WEEKDAY_FORMATTER = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  timeZone: "UTC",
});

const LONG_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function parseIsoDate(value: string): ParsedDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1 || year > 9999 || month < 1 || month > 12 || day < 1) {
    return null;
  }

  const utcMs = Date.UTC(year, month - 1, day);
  const check = new Date(utcMs);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day, utcMs };
}

function addMonthsClamped(
  dob: ParsedDate,
  monthsToAdd: number
): ParsedDate {
  const zeroBasedMonth = dob.month - 1 + monthsToAdd;
  const year = dob.year + Math.floor(zeroBasedMonth / 12);
  const month = ((zeroBasedMonth % 12) + 12) % 12 + 1;
  const day = Math.min(dob.day, daysInMonth(year, month));
  return {
    year,
    month,
    day,
    utcMs: Date.UTC(year, month - 1, day),
  };
}

function getObservedBirthdayForYear(
  dob: ParsedDate,
  year: number
): ParsedDate {
  const month = dob.month;
  const day =
    dob.month === 2 && dob.day === 29 && !isLeapYear(year) ? 28 : dob.day;
  return {
    year,
    month,
    day,
    utcMs: Date.UTC(year, month - 1, day),
  };
}

function findNextTrueLeapBirthday(
  target: ParsedDate
): { date: ParsedDate; daysRemaining: number } {
  const year = target.year;
  for (let i = 0; i <= 8; i += 1) {
    const candidateYear = year + i;
    if (!isLeapYear(candidateYear)) continue;
    const candidateMs = Date.UTC(candidateYear, 1, 29);
    if (candidateMs >= target.utcMs) {
      return {
        date: { year: candidateYear, month: 2, day: 29, utcMs: candidateMs },
        daysRemaining: Math.round((candidateMs - target.utcMs) / MS_PER_DAY),
      };
    }
  }
  const fallbackYear = year + 8;
  const fallbackMs = Date.UTC(fallbackYear, 1, 29);
  return {
    date: { year: fallbackYear, month: 2, day: 29, utcMs: fallbackMs },
    daysRemaining: Math.round((fallbackMs - target.utcMs) / MS_PER_DAY),
  };
}

function calculateAge(dob: ParsedDate, target: ParsedDate): AgeResult {
  let totalMonths =
    (target.year - dob.year) * 12 + (target.month - dob.month);
  let anchor = addMonthsClamped(dob, totalMonths);

  if (anchor.utcMs > target.utcMs) {
    totalMonths -= 1;
    anchor = addMonthsClamped(dob, totalMonths);
  }

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const days = Math.round((target.utcMs - anchor.utcMs) / MS_PER_DAY);

  const totalDays = Math.round((target.utcMs - dob.utcMs) / MS_PER_DAY);
  const totalWeeks = Math.floor(totalDays / 7);
  const remainingWeekDays = totalDays % 7;
  const totalHours = totalDays * 24;

  const isLeapDayBirth = dob.month === 2 && dob.day === 29;
  const thisYearBirthday = getObservedBirthdayForYear(dob, target.year);
  const isBirthdayToday = thisYearBirthday.utcMs === target.utcMs;

  const nextBirthday =
    thisYearBirthday.utcMs >= target.utcMs
      ? thisYearBirthday
      : getObservedBirthdayForYear(dob, target.year + 1);

  const daysUntilNextBirthday = Math.round(
    (nextBirthday.utcMs - target.utcMs) / MS_PER_DAY
  );

  const nextBirthdayDateObj = new Date(nextBirthday.utcMs);
  const nextBirthdayFormatted = LONG_DATE_FORMATTER.format(nextBirthdayDateObj);
  const nextBirthdayDayOfWeek = WEEKDAY_FORMATTER.format(nextBirthdayDateObj);

  let nextLeapBirthdayFormatted: string | null = null;
  let daysUntilNextLeapBirthday: number | null = null;

  if (isLeapDayBirth) {
    const leapInfo = findNextTrueLeapBirthday(target);
    nextLeapBirthdayFormatted = LONG_DATE_FORMATTER.format(
      new Date(leapInfo.date.utcMs)
    );
    daysUntilNextLeapBirthday = leapInfo.daysRemaining;
  }

  return {
    years,
    months,
    days,
    totalMonths,
    totalWeeks,
    remainingWeekDays,
    totalDays,
    totalHours,
    isBirthdayToday,
    isLeapDayBirth,
    nextBirthdayFormatted,
    nextBirthdayDayOfWeek,
    daysUntilNextBirthday,
    nextLeapBirthdayFormatted,
    daysUntilNextLeapBirthday,
  };
}

function getDefaultTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function shiftIsoDays(baseIso: string, deltaDays: number): string {
  const parsed = parseIsoDate(baseIso);
  if (!parsed) return baseIso;
  return new Date(parsed.utcMs + deltaDays * MS_PER_DAY)
    .toISOString()
    .slice(0, 10);
}

export function AgeCalculatorTool() {
  const [todayIso] = React.useState(getDefaultTodayIso);
  const [dobInput, setDobInput] = React.useState("1995-06-15");
  const [targetInput, setTargetInput] = React.useState(getDefaultTodayIso);
  const [copied, setCopied] = React.useState(false);

  const analysis = React.useMemo<{
    result: AgeResult | null;
    error: string | null;
  }>(() => {
    if (!dobInput.trim()) {
      return {
        result: null,
        error: "Please enter a Date of Birth to calculate age.",
      };
    }
    if (!targetInput.trim()) {
      return {
        result: null,
        error: "Please enter a target date (Age at date).",
      };
    }

    const dob = parseIsoDate(dobInput);
    if (!dob) {
      return {
        result: null,
        error: "Date of Birth is not a valid calendar date.",
      };
    }

    const target = parseIsoDate(targetInput);
    if (!target) {
      return {
        result: null,
        error: "Target date is not a valid calendar date.",
      };
    }

    if (dob.utcMs > target.utcMs) {
      return {
        result: null,
        error:
          "Date of Birth cannot be later than the target date. Choose an earlier birth date or a later target date.",
      };
    }

    return {
      result: calculateAge(dob, target),
      error: null,
    };
  }, [dobInput, targetInput]);

  const summaryText = React.useMemo(() => {
    const r = analysis.result;
    if (!r) return "";
    const lines = [
      `Date of Birth: ${dobInput}`,
      `Target Date: ${targetInput}`,
      `Exact Age: ${r.years} years, ${r.months} months, ${r.days} days`,
      `Total Months: ${r.totalMonths.toLocaleString("en-US")}`,
      `Total Weeks: ${r.totalWeeks.toLocaleString("en-US")} weeks, ${r.remainingWeekDays} days`,
      `Total Days: ${r.totalDays.toLocaleString("en-US")}`,
      `Total Hours: ${r.totalHours.toLocaleString("en-US")}`,
      r.isBirthdayToday
        ? `Next Birthday: Today (${r.nextBirthdayDayOfWeek}, ${r.nextBirthdayFormatted})`
        : `Next Birthday: ${r.daysUntilNextBirthday.toLocaleString("en-US")} days (${r.nextBirthdayDayOfWeek}, ${r.nextBirthdayFormatted})`,
    ];
    if (r.isLeapDayBirth && r.nextLeapBirthdayFormatted !== null) {
      lines.push(
        `Next True Feb 29 Leap Birthday: ${r.nextLeapBirthdayFormatted} (${r.daysUntilNextLeapBirthday?.toLocaleString("en-US")} days)`
      );
    }
    return lines.join("\n");
  }, [analysis.result, dobInput, targetInput]);

  async function handleCopySummary() {
    if (!summaryText) return;
    const ok = await copyToClipboard(summaryText);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  function handleReset() {
    setDobInput("");
    setTargetInput(todayIso);
    setCopied(false);
  }

  const examples = [
    {
      label: "1995-06-15 (Today)",
      dob: "1995-06-15",
      target: todayIso,
    },
    {
      label: "Leap Day (2000-02-29)",
      dob: "2000-02-29",
      target: todayIso,
    },
    {
      label: "100 Days Old",
      dob: shiftIsoDays(todayIso, -100),
      target: todayIso,
    },
  ];

  const { result, error } = analysis;

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Age &amp; Birthday Calculator</CardTitle>
              <CardDescription>
                Compute exact chronological age and your upcoming birthday
                countdown locally in your browser.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopySummary}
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
          {/* Date Inputs */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="age-dob-input"
                className="flex items-center gap-1.5 text-sm font-medium text-foreground"
              >
                <Calendar className="size-4 text-primary" aria-hidden="true" />
                <span>Date of Birth</span>
              </label>
              <Input
                id="age-dob-input"
                type="date"
                value={dobInput}
                max={targetInput || undefined}
                onChange={(e) => {
                  setDobInput(e.target.value);
                  if (copied) setCopied(false);
                }}
                aria-invalid={Boolean(error)}
                className="h-10 [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="age-target-input"
                  className="flex items-center gap-1.5 text-sm font-medium text-foreground"
                >
                  <Calendar
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span>Age at Date</span>
                </label>
                {targetInput !== todayIso && (
                  <button
                    type="button"
                    onClick={() => {
                      setTargetInput(todayIso);
                      if (copied) setCopied(false);
                    }}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Use Today
                  </button>
                )}
              </div>
              <Input
                id="age-target-input"
                type="date"
                value={targetInput}
                onChange={(e) => {
                  setTargetInput(e.target.value);
                  if (copied) setCopied(false);
                }}
                aria-invalid={Boolean(error)}
                className="h-10 [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Primary Results */}
          {result && (
            <div className="space-y-5" aria-live="polite">
              {/* Headline Exact Age */}
              <div className="rounded-xl border border-border bg-muted/40 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Exact Age
                  </span>
                  {result.isBirthdayToday && (
                    <Badge className="border border-success/30 bg-success/15 text-success">
                      <Cake className="mr-1 size-3" aria-hidden="true" />
                      Birthday Today
                    </Badge>
                  )}
                </div>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  <div className="rounded-lg border border-border bg-card px-3.5 py-3">
                    <div className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">
                      {result.years.toLocaleString("en-US")}
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-muted-foreground">
                      {result.years === 1 ? "Year" : "Years"}
                    </div>
                  </div>
                  <div className="rounded-lg border border-border bg-card px-3.5 py-3">
                    <div className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">
                      {result.months.toLocaleString("en-US")}
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-muted-foreground">
                      {result.months === 1 ? "Month" : "Months"}
                    </div>
                  </div>
                  <div className="rounded-lg border border-border bg-card px-3.5 py-3">
                    <div className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">
                      {result.days.toLocaleString("en-US")}
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-muted-foreground">
                      {result.days === 1 ? "Day" : "Days"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Totals Grid */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-xl border border-border bg-muted/30 px-4 py-3">
                  <div className="text-xs font-medium text-muted-foreground">
                    Total Months
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold text-foreground tabular-nums">
                    {result.totalMonths.toLocaleString("en-US")}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    +{result.days} {result.days === 1 ? "day" : "days"}
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-muted/30 px-4 py-3">
                  <div className="text-xs font-medium text-muted-foreground">
                    Total Weeks
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold text-foreground tabular-nums">
                    {result.totalWeeks.toLocaleString("en-US")}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    +{result.remainingWeekDays}{" "}
                    {result.remainingWeekDays === 1 ? "day" : "days"}
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-muted/30 px-4 py-3">
                  <div className="text-xs font-medium text-muted-foreground">
                    Total Days
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold text-foreground tabular-nums">
                    {result.totalDays.toLocaleString("en-US")}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    Exact calendar days
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-muted/30 px-4 py-3">
                  <div className="text-xs font-medium text-muted-foreground">
                    Total Hours
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold text-foreground tabular-nums">
                    {result.totalHours.toLocaleString("en-US")}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    24 hours per day
                  </div>
                </div>
              </div>

              {/* Next Birthday Card */}
              <div className="flex flex-col gap-3 rounded-xl border border-border bg-accent/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <Cake className="size-4.5" aria-hidden="true" />
                  </span>
                  <div className="space-y-0.5">
                    <div className="text-xs font-medium text-muted-foreground">
                      Next Birthday Countdown
                    </div>
                    <div className="text-sm font-semibold text-foreground">
                      {result.nextBirthdayDayOfWeek},{" "}
                      {result.nextBirthdayFormatted}
                    </div>
                    {result.isLeapDayBirth && (
                      <p className="text-xs text-muted-foreground">
                        Feb 29 leap-year birthday: observed on Feb 28 in
                        non-leap years. Next true Feb 29 is{" "}
                        <span className="font-medium text-foreground">
                          {result.nextLeapBirthdayFormatted}
                        </span>{" "}
                        ({result.daysUntilNextLeapBirthday?.toLocaleString("en-US")}{" "}
                        {result.daysUntilNextLeapBirthday === 1 ? "day" : "days"}{" "}
                        away).
                      </p>
                    )}
                  </div>
                </div>
                <div className="shrink-0 text-left sm:text-right">
                  <div className="font-mono text-2xl font-bold text-primary tabular-nums">
                    {result.isBirthdayToday
                      ? "Today!"
                      : `${result.daysUntilNextBirthday.toLocaleString("en-US")}d`}
                  </div>
                  {!result.isBirthdayToday && (
                    <div className="text-xs text-muted-foreground">
                      {result.daysUntilNextBirthday === 1
                        ? "day remaining"
                        : "days remaining"}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Instructions & Examples */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="text-base">How to Use Age Calculator</CardTitle>
            <CardDescription>
              Exact calendar rules and leap-year handling
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <ol className="list-decimal space-y-2 pl-4">
              <li>
                Select your <strong>Date of Birth</strong> using the date picker
                or keyboard.
              </li>
              <li>
                Keep <strong>Age at Date</strong> set to today, or pick any past
                or future target date to check your age on that day.
              </li>
              <li>
                Click <strong>Copy Summary</strong> to copy the full breakdown
                for sharing or notes.
              </li>
            </ol>
            <p className="border-t border-border pt-3 text-xs">
              <strong>Calendar notes:</strong> Calculations account for varying
              month lengths (28–31 days) and leap years. For February 29 births,
              non-leap-year birthdays map to February 28 while also displaying the
              countdown to your next true February 29.
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="text-base">Try Example Dates</CardTitle>
            <CardDescription>
              Load sample birth dates to test standard and leap-year behavior
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {examples.map((ex) => (
                <Button
                  key={ex.label}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDobInput(ex.dob);
                    setTargetInput(ex.target);
                    setCopied(false);
                  }}
                >
                  {ex.label}
                </Button>
              ))}
            </div>
            <ul className="space-y-2 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
              <li>
                <strong>Milestones:</strong> Check exact days alive for 10,000-day
                or 100-day celebrations.
              </li>
              <li>
                <strong>Future Planning:</strong> Set <em>Age at Date</em> to a
                future graduation, retirement, or travel date.
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
