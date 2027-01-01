"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowDownAZ,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Minimize2,
  RotateCcw,
  Sparkles,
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
import {
  copyToClipboard,
  downloadBlob,
  formatBytes,
} from "@/lib/browser-utils";

type IndentMode = "2" | "4" | "minify";

interface JsonErrorLocation {
  line: number;
  column: number;
}

interface JsonAnalysisResult {
  status: "empty" | "valid" | "invalid";
  output: string;
  errorMessage: string | null;
  errorLocation: JsonErrorLocation | null;
  rootType: string | null;
  totalKeys: number;
  outputBytes: number;
}

const SAMPLE_VALID_JSON = `{
  "service": "ToolOrbit",
  "version": 2,
  "privacy": {
    "uploads": false,
    "processing": "browser-only"
  },
  "features": [
    "instant validation",
    "key sorting",
    "pretty print & minify"
  ]
}`;

const SAMPLE_NESTED_JSON = `{
  "zebra": "last-alphabetically",
  "alpha": {
    "zKey": 10,
    "aKey": true,
    "items": [
      { "d": 4, "b": 2, "a": 1 }
    ]
  },
  "meta": null
}`;

const SAMPLE_INVALID_JSON = `{
  "project": "ToolOrbit",
  "active": true,
  "tags": ["json", "formatter",],
  "count": 42
}`;

function extractJsonErrorLocation(
  source: string,
  message: string
): JsonErrorLocation | null {
  const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColMatch) {
    return {
      line: Number(lineColMatch[1]),
      column: Number(lineColMatch[2]),
    };
  }

  const positionMatch = message.match(/position\s+(\d+)/i);
  if (positionMatch) {
    const pos = Math.max(
      0,
      Math.min(Number(positionMatch[1]), source.length)
    );
    const prefix = source.slice(0, pos);
    const lines = prefix.split("\n");
    return {
      line: lines.length,
      column: lines[lines.length - 1].length + 1,
    };
  }

  return null;
}

function sortJsonKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortJsonKeys);
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      sorted[key] = sortJsonKeys(record[key]);
    }
    return sorted;
  }
  return value;
}

function countTotalKeys(value: unknown): number {
  if (Array.isArray(value)) {
    return value.reduce<number>(
      (sum, item) => sum + countTotalKeys(item),
      0
    );
  }
  if (value !== null && typeof value === "object") {
    const entries = Object.values(value as Record<string, unknown>);
    return (
      entries.length +
      entries.reduce<number>((sum, item) => sum + countTotalKeys(item), 0)
    );
  }
  return 0;
}

function describeRootType(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return `Array (${value.length})`;
  if (typeof value === "object") {
    return `Object (${Object.keys(value as Record<string, unknown>).length})`;
  }
  return typeof value;
}

function analyzeJson(
  rawInput: string,
  indentMode: IndentMode,
  sortKeys: boolean
): JsonAnalysisResult {
  if (!rawInput.trim()) {
    return {
      status: "empty",
      output: "",
      errorMessage: null,
      errorLocation: null,
      rootType: null,
      totalKeys: 0,
      outputBytes: 0,
    };
  }

  try {
    const parsed: unknown = JSON.parse(rawInput);
    const transformed = sortKeys ? sortJsonKeys(parsed) : parsed;
    const indent =
      indentMode === "minify" ? undefined : indentMode === "4" ? 4 : 2;
    const formatted = JSON.stringify(transformed, null, indent);
    const outputBytes = new TextEncoder().encode(formatted).length;

    return {
      status: "valid",
      output: formatted,
      errorMessage: null,
      errorLocation: null,
      rootType: describeRootType(parsed),
      totalKeys: countTotalKeys(parsed),
      outputBytes,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Invalid JSON syntax.";
    return {
      status: "invalid",
      output: "",
      errorMessage,
      errorLocation: extractJsonErrorLocation(rawInput, errorMessage),
      rootType: null,
      totalKeys: 0,
      outputBytes: 0,
    };
  }
}

export function JsonFormatterTool() {
  const [input, setInput] = React.useState("");
  const [indentMode, setIndentMode] = React.useState<IndentMode>("2");
  const [sortKeys, setSortKeys] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const analysis = React.useMemo(
    () => analyzeJson(input, indentMode, sortKeys),
    [input, indentMode, sortKeys]
  );

  const hasInput = input.length > 0;
  const isValid = analysis.status === "valid";

  async function handleCopyOutput() {
    if (!isValid || !analysis.output) return;
    const ok = await copyToClipboard(analysis.output);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  function handleDownloadJson() {
    if (!isValid || !analysis.output) return;
    const blob = new Blob([analysis.output], {
      type: "application/json;charset=utf-8",
    });
    downloadBlob(
      blob,
      indentMode === "minify"
        ? "toolorbit-minified.json"
        : "toolorbit-formatted.json"
    );
  }

  function handleClear() {
    setInput("");
    setCopied(false);
  }

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle className="text-lg">JSON Workspace</CardTitle>
              <CardDescription>
                Validate, format, minify, and sort JSON keys locally with live
                syntax diagnostics.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant={indentMode === "2" ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setIndentMode("2");
                  setCopied(false);
                }}
              >
                Format (2 spaces)
              </Button>
              <Button
                type="button"
                variant={indentMode === "4" ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setIndentMode("4");
                  setCopied(false);
                }}
              >
                Format (4 spaces)
              </Button>
              <Button
                type="button"
                variant={indentMode === "minify" ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setIndentMode("minify");
                  setCopied(false);
                }}
                className="gap-1.5"
              >
                <Minimize2 className="size-3.5" aria-hidden="true" />
                <span>Minify</span>
              </Button>
              <Button
                type="button"
                variant={sortKeys ? "secondary" : "outline"}
                size="sm"
                aria-pressed={sortKeys}
                onClick={() => {
                  setSortKeys((prev) => !prev);
                  setCopied(false);
                }}
                className="gap-1.5"
              >
                <ArrowDownAZ className="size-3.5" aria-hidden="true" />
                <span>{sortKeys ? "Sorted Keys: On" : "Sort Keys"}</span>
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pt-5">
          {/* Validation Status Bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              {analysis.status === "empty" && (
                <Badge variant="outline" className="text-muted-foreground">
                  Waiting for JSON input
                </Badge>
              )}
              {analysis.status === "valid" && (
                <>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs font-medium text-success">
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    <span>Valid JSON</span>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">
                    Root: {analysis.rootType} · Keys:{" "}
                    {analysis.totalKeys.toLocaleString("en-US")} · Size:{" "}
                    {formatBytes(analysis.outputBytes)}
                  </span>
                </>
              )}
              {analysis.status === "invalid" && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/10 px-3 py-1 text-xs font-medium text-destructive">
                  <AlertCircle className="size-3.5" aria-hidden="true" />
                  <span>Invalid JSON</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyOutput}
                disabled={!isValid}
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
                    <span>Copy Output</span>
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDownloadJson}
                disabled={!isValid}
                className="gap-1.5"
              >
                <Download className="size-3.5" aria-hidden="true" />
                <span>Download .json</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClear}
                disabled={!hasInput}
                className="gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span>Clear</span>
              </Button>
            </div>
          </div>

          {/* Parse Error Alert */}
          {analysis.status === "invalid" && analysis.errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <div className="font-medium">
                  JSON Syntax Error
                  {analysis.errorLocation
                    ? ` (Line ${analysis.errorLocation.line}, Column ${analysis.errorLocation.column})`
                    : ""}
                </div>
                <p className="font-mono text-xs leading-relaxed">
                  {analysis.errorMessage}
                </p>
              </div>
            </div>
          )}

          {/* Input & Output Editors */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="json-formatter-input"
                  className="text-sm font-medium text-foreground"
                >
                  Raw JSON Input
                </label>
                <span className="font-mono text-xs text-muted-foreground">
                  {formatBytes(new TextEncoder().encode(input).length)}
                </span>
              </div>
              <textarea
                id="json-formatter-input"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (copied) setCopied(false);
                }}
                spellCheck={false}
                rows={13}
                placeholder='Paste JSON here, e.g. {"hello": "world"}'
                className="min-h-[300px] w-full resize-y rounded-xl border border-input bg-background px-4 py-3 font-mono text-xs sm:text-sm leading-relaxed text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/15"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="json-formatter-output"
                  className="text-sm font-medium text-foreground"
                >
                  Formatted Output
                </label>
                <span className="font-mono text-xs text-muted-foreground">
                  {indentMode === "minify"
                    ? "Minified"
                    : `${indentMode}-space indent`}
                  {sortKeys ? " · Sorted" : ""}
                </span>
              </div>
              <textarea
                id="json-formatter-output"
                value={analysis.output}
                readOnly
                spellCheck={false}
                rows={13}
                placeholder={
                  analysis.status === "invalid"
                    ? "Fix the syntax error in Raw JSON Input to view formatted output."
                    : "Valid formatted JSON will appear here..."
                }
                className="min-h-[300px] w-full resize-y rounded-xl border border-border bg-muted/40 px-4 py-3 font-mono text-xs sm:text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/15"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Instructions & Samples */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="text-base">
              How to Use JSON Formatter
            </CardTitle>
            <CardDescription>
              Strict RFC 8259 JSON parsing with zero data leaving your device
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <ol className="list-decimal space-y-2 pl-4">
              <li>
                Paste raw or minified JSON into <strong>Raw JSON Input</strong>.
              </li>
              <li>
                Choose <strong>Format (2 spaces)</strong>,{" "}
                <strong>Format (4 spaces)</strong>, or <strong>Minify</strong>,
                and toggle <strong>Sort Keys</strong> to order object keys
                alphabetically.
              </li>
              <li>
                If there is a syntax issue, inspect the exact error banner and
                line/column location, then copy or download once valid.
              </li>
            </ol>
            <p className="border-t border-border pt-3 text-xs">
              <strong>Common pitfalls:</strong> Trailing commas, single-quoted
              strings, and JavaScript comments are invalid in standard JSON and
              will trigger an error indicator.
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="size-4 text-primary" aria-hidden="true" />
              <span>Try Sample JSON</span>
            </CardTitle>
            <CardDescription>
              Test valid formatting, nested key sorting, and syntax error
              detection
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setInput(SAMPLE_VALID_JSON);
                  setCopied(false);
                }}
              >
                Load: Valid JSON
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setInput(SAMPLE_NESTED_JSON);
                  setSortKeys(true);
                  setCopied(false);
                }}
              >
                Load: Unsorted Keys
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setInput(SAMPLE_INVALID_JSON);
                  setCopied(false);
                }}
              >
                Load: Invalid JSON
              </Button>
            </div>
            <ul className="space-y-2 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
              <li>
                <strong>API Debugging:</strong> Inspect deeply nested API
                payloads with clean 2-space or 4-space indentation.
              </li>
              <li>
                <strong>Diff Preparation:</strong> Enable{" "}
                <strong>Sort Keys</strong> before comparing two JSON configs.
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
