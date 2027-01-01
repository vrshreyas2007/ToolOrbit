"use client";

import * as React from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  RefreshCw,
  ShieldCheck,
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

const UPPERCASE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE_CHARS = "abcdefghijklmnopqrstuvwxyz";
const NUMBER_CHARS = "0123456789";
const SYMBOL_CHARS = "!@#$%^&*()-_=+[]{}|;:,.<>?";
const AMBIGUOUS_PATTERN = /[0O1lI]/g;

const MIN_LENGTH = 8;
const MAX_LENGTH = 64;
const DEFAULT_LENGTH = 16;

interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

interface StrengthInfo {
  label: "Weak" | "Fair" | "Strong" | "Very Strong";
  percent: number;
  barClass: string;
  badgeClass: string;
}

function getUnbiasedRandomInt(max: number): number {
  if (max <= 1) return 0;
  // Rejection sampling eliminates modulo bias over 32-bit unsigned integers.
  const limit = Math.floor(0x100000000 / max) * max;
  const buffer = new Uint32Array(1);
  let value = 0;
  do {
    window.crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % max;
}

function getEnabledCharsets(options: PasswordOptions): string[] {
  const rawSets: string[] = [];
  if (options.uppercase) rawSets.push(UPPERCASE_CHARS);
  if (options.lowercase) rawSets.push(LOWERCASE_CHARS);
  if (options.numbers) rawSets.push(NUMBER_CHARS);
  if (options.symbols) rawSets.push(SYMBOL_CHARS);

  if (!options.excludeAmbiguous) return rawSets;
  return rawSets
    .map((charset) => charset.replace(AMBIGUOUS_PATTERN, ""))
    .filter((charset) => charset.length > 0);
}

function generateSecurePassword(options: PasswordOptions): string {
  const charsets = getEnabledCharsets(options);
  if (charsets.length === 0) return "";

  const clampedLength = Math.max(
    MIN_LENGTH,
    Math.min(MAX_LENGTH, Math.floor(options.length))
  );
  const fullPool = charsets.join("");
  const chars: string[] = [];

  if (clampedLength >= charsets.length) {
    for (const charset of charsets) {
      chars.push(charset[getUnbiasedRandomInt(charset.length)]);
    }
  }

  while (chars.length < clampedLength) {
    chars.push(fullPool[getUnbiasedRandomInt(fullPool.length)]);
  }

  // Fisher-Yates shuffle with unbiased CSPRNG indices.
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = getUnbiasedRandomInt(i + 1);
    const temp = chars[i];
    chars[i] = chars[j];
    chars[j] = temp;
  }

  return chars.join("");
}

function getStrengthInfo(entropyBits: number): StrengthInfo {
  if (entropyBits < 45) {
    return {
      label: "Weak",
      percent: 25,
      barClass: "bg-destructive",
      badgeClass: "border-destructive/30 bg-destructive/10 text-destructive",
    };
  }
  if (entropyBits < 65) {
    return {
      label: "Fair",
      percent: 50,
      barClass: "bg-amber-500",
      badgeClass:
        "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    };
  }
  if (entropyBits < 90) {
    return {
      label: "Strong",
      percent: 78,
      barClass: "bg-primary",
      badgeClass: "border-primary/30 bg-primary/10 text-primary",
    };
  }
  return {
    label: "Very Strong",
    percent: 100,
    barClass: "bg-success",
    badgeClass: "border-success/30 bg-success/10 text-success",
  };
}

export function SecurePasswordGeneratorTool() {
  const [options, setOptions] = React.useState<PasswordOptions>({
    length: DEFAULT_LENGTH,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
  });
  const [batchCount, setBatchCount] = React.useState<1 | 5>(1);
  const [passwords, setPasswords] = React.useState<string[]>([]);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const enabledSets = React.useMemo(
    () => getEnabledCharsets(options),
    [options]
  );
  const hasEnabledSets = enabledSets.length > 0;
  const poolSize = React.useMemo(
    () => enabledSets.reduce((sum, set) => sum + set.length, 0),
    [enabledSets]
  );
  const entropyBits = React.useMemo(() => {
    if (poolSize <= 1) return 0;
    return Math.round(options.length * Math.log2(poolSize));
  }, [options.length, poolSize]);

  const strength = React.useMemo(
    () => getStrengthInfo(entropyBits),
    [entropyBits]
  );

  const regenerate = React.useCallback(
    (nextOptions: PasswordOptions, nextBatch: 1 | 5) => {
      if (getEnabledCharsets(nextOptions).length === 0) {
        setPasswords([]);
        setCopiedKey(null);
        return;
      }
      const nextList = Array.from({ length: nextBatch }, () =>
        generateSecurePassword(nextOptions)
      );
      setPasswords(nextList);
      setCopiedKey(null);
    },
    []
  );

  // Schedule initial CSPRNG generation on mount to avoid SSR hydration mismatch
  // and keep setState outside synchronous effect execution.
  React.useEffect(() => {
    const timerId = window.setTimeout(() => {
      regenerate(
        {
          length: DEFAULT_LENGTH,
          uppercase: true,
          lowercase: true,
          numbers: true,
          symbols: true,
          excludeAmbiguous: false,
        },
        1
      );
    }, 0);
    return () => window.clearTimeout(timerId);
  }, [regenerate]);

  function updateOptions(patch: Partial<PasswordOptions>) {
    const next = { ...options, ...patch };
    setOptions(next);
    regenerate(next, batchCount);
  }

  function handleBatchChange(nextCount: 1 | 5) {
    setBatchCount(nextCount);
    regenerate(options, nextCount);
  }

  function handleLengthInput(raw: string) {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.max(MIN_LENGTH, Math.min(MAX_LENGTH, Math.round(parsed)));
    updateOptions({ length: clamped });
  }

  async function handleCopyValue(value: string, key: string) {
    if (!value) return;
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    }
  }

  const toggleItems: Array<{
    key: keyof Omit<PasswordOptions, "length">;
    label: string;
    detail: string;
  }> = [
    { key: "uppercase", label: "Uppercase", detail: "A–Z" },
    { key: "lowercase", label: "Lowercase", detail: "a–z" },
    { key: "numbers", label: "Numbers", detail: "0–9" },
    {
      key: "symbols",
      label: "Symbols",
      detail: "!@#$%^&*()-_=+[]{}|;:,.<>?",
    },
    {
      key: "excludeAmbiguous",
      label: "Exclude Ambiguous",
      detail: "Omit 0, O, 1, l, I",
    },
  ];

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">
                Cryptographic Password Generator
              </CardTitle>
              <CardDescription>
                Generated locally via{" "}
                <code>window.crypto.getRandomValues()</code> with unbiased
                rejection sampling.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Password count"
                className="inline-flex rounded-lg border border-border bg-muted/50 p-0.5"
              >
                <Button
                  type="button"
                  size="xs"
                  variant={batchCount === 1 ? "default" : "ghost"}
                  onClick={() => handleBatchChange(1)}
                >
                  1 Password
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant={batchCount === 5 ? "default" : "ghost"}
                  onClick={() => handleBatchChange(5)}
                >
                  Batch (5)
                </Button>
              </div>

              <Button
                type="button"
                size="sm"
                onClick={() => regenerate(options, batchCount)}
                disabled={!hasEnabledSets}
                className="gap-1.5"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                <span>Generate Password</span>
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-5">
          {/* Output Area */}
          {!hasEnabledSets ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              <AlertTriangle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <div>
                <div className="font-medium">No character sets selected</div>
                <p className="text-xs">
                  Enable at least one character set (Uppercase, Lowercase,
                  Numbers, or Symbols) to generate a password.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {passwords.length === 0 ? (
                <div className="rounded-xl border border-border bg-muted/40 px-4 py-4 font-mono text-sm text-muted-foreground">
                  Preparing secure password...
                </div>
              ) : (
                <div className="space-y-2.5">
                  {passwords.map((pwd, index) => {
                    const rowKey = `pwd-${index}`;
                    const isCopied = copiedKey === rowKey;
                    return (
                      <div
                        key={rowKey}
                        className="flex flex-col gap-2 rounded-xl border border-border bg-muted/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <code className="break-all font-mono text-base sm:text-lg font-semibold tracking-wide text-foreground select-all">
                          {pwd}
                        </code>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleCopyValue(pwd, rowKey)}
                          className="shrink-0 gap-1.5 self-end sm:self-auto"
                        >
                          {isCopied ? (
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
                              <span>Copy</span>
                            </>
                          )}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}

              {passwords.length > 1 && (
                <div className="flex justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      handleCopyValue(passwords.join("\n"), "copy-all")
                    }
                    className="gap-1.5"
                  >
                    {copiedKey === "copy-all" ? (
                      <>
                        <Check
                          className="size-3.5 text-success"
                          aria-hidden="true"
                        />
                        <span>Copied All</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" aria-hidden="true" />
                        <span>Copy All (5)</span>
                      </>
                    )}
                  </Button>
                </div>
              )}

              {/* Strength & Entropy Meter */}
              <div className="rounded-xl border border-border bg-muted/25 px-4 py-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      Estimated Strength:
                    </span>
                    <Badge
                      variant="outline"
                      className={strength.badgeClass}
                    >
                      {strength.label}
                    </Badge>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {entropyBits} bits of entropy · Pool: {poolSize} chars
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Password strength"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={strength.percent}
                  className="h-2 w-full overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${strength.barClass}`}
                    style={{ width: `${strength.percent}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Length Controls */}
          <div className="space-y-3 rounded-xl border border-border bg-background p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <label
                  htmlFor="password-length-range"
                  className="text-sm font-medium text-foreground"
                >
                  Password Length
                </label>
                <p className="text-xs text-muted-foreground">
                  Choose between {MIN_LENGTH} and {MAX_LENGTH} characters (16+
                  recommended).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="password-length-number" className="sr-only">
                  Exact password length
                </label>
                <Input
                  id="password-length-number"
                  type="number"
                  min={MIN_LENGTH}
                  max={MAX_LENGTH}
                  value={options.length}
                  onChange={(e) => handleLengthInput(e.target.value)}
                  className="w-20 font-mono text-center"
                />
                <span className="text-xs text-muted-foreground">chars</span>
              </div>
            </div>

            <input
              id="password-length-range"
              type="range"
              min={MIN_LENGTH}
              max={MAX_LENGTH}
              value={options.length}
              onChange={(e) => handleLengthInput(e.target.value)}
              className="h-2 w-full cursor-pointer accent-primary"
            />
            <div className="flex justify-between font-mono text-[11px] text-muted-foreground">
              <span>{MIN_LENGTH}</span>
              <span>24</span>
              <span>40</span>
              <span>{MAX_LENGTH}</span>
            </div>
          </div>

          {/* Character Set Toggles */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {toggleItems.map((item) => {
              const checked = options[item.key];
              return (
                <label
                  key={item.key}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition-colors ${
                    checked
                      ? "border-primary/40 bg-accent/50"
                      : "border-border bg-background hover:bg-muted/40"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      updateOptions({ [item.key]: e.target.checked })
                    }
                    className="mt-0.5 size-4 rounded border-input accent-primary"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-foreground">
                      {item.label}
                    </div>
                    <div className="truncate font-mono text-xs text-muted-foreground">
                      {item.detail}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Instructions & Security Notes */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck
                className="size-4 text-primary"
                aria-hidden="true"
              />
              <span>Security &amp; CSPRNG Notes</span>
            </CardTitle>
            <CardDescription>
              How ToolOrbit guarantees unbiased, offline randomness
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <ul className="list-disc space-y-2 pl-4">
              <li>
                Passwords are generated exclusively on your device using{" "}
                <code>window.crypto.getRandomValues()</code>—never{" "}
                <code>Math.random()</code> and never sent over the network.
              </li>
              <li>
                Each random pick uses 32-bit rejection sampling to prevent
                modulo bias across character sets.
              </li>
              <li>
                At least one character from every enabled character group is
                guaranteed, followed by a cryptographic Fisher-Yates shuffle.
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="text-base">Recommended Guidelines</CardTitle>
            <CardDescription>
              Practical defaults for everyday accounts and API keys
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <ul className="space-y-2 text-xs leading-relaxed">
              <li>
                <strong>Standard Logins:</strong> 16+ characters with all four
                character sets enabled (~100+ bits of entropy).
              </li>
              <li>
                <strong>Manual Entry / Verbal Sharing:</strong> Enable{" "}
                <strong>Exclude Ambiguous</strong> to remove lookalike
                characters (<code>0</code>, <code>O</code>, <code>1</code>,{" "}
                <code>l</code>, <code>I</code>).
              </li>
              <li>
                <strong>Batch Generation:</strong> Switch to{" "}
                <strong>Batch (5)</strong> when provisioning multiple service
                credentials or test accounts at once.
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
