"use client";

import * as React from "react";
import {
  Check,
  Copy,
  Download,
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
import { copyToClipboard, downloadBlob } from "@/lib/browser-utils";

type CaseModeId =
  | "upper"
  | "lower"
  | "title"
  | "sentence"
  | "camel"
  | "pascal"
  | "snake"
  | "kebab";

interface CaseModeOption {
  id: CaseModeId;
  label: string;
  preview: string;
  description: string;
}

const CASE_MODES: readonly CaseModeOption[] = [
  {
    id: "upper",
    label: "UPPERCASE",
    preview: "HELLO WORLD",
    description: "Converts all letters to capitals.",
  },
  {
    id: "lower",
    label: "lowercase",
    preview: "hello world",
    description: "Converts all letters to lowercase.",
  },
  {
    id: "title",
    label: "Title Case",
    preview: "Hello World",
    description: "Capitalizes the first letter of each word.",
  },
  {
    id: "sentence",
    label: "Sentence case",
    preview: "Hello world. Next line.",
    description: "Capitalizes the start of each sentence or line.",
  },
  {
    id: "camel",
    label: "camelCase",
    preview: "helloWorld",
    description: "Joins words with lowercase first word.",
  },
  {
    id: "pascal",
    label: "PascalCase",
    preview: "HelloWorld",
    description: "Capitalizes every joined word.",
  },
  {
    id: "snake",
    label: "snake_case",
    preview: "hello_world",
    description: "Lowercase words joined by underscores.",
  },
  {
    id: "kebab",
    label: "kebab-case",
    preview: "hello-world",
    description: "Lowercase words joined by hyphens.",
  },
];

const SAMPLE_SNIPPETS = [
  {
    label: "Article Headline",
    text: "the quick brown fox jumps over the lazy dog. built for speed and privacy!",
  },
  {
    label: "Variable Names",
    text: "user_first_name\napiResponseCode\nHTTPRequestHeader\nmax-retry-count",
  },
  {
    label: "Unicode & Punctuation",
    text: "Café résumé — naïve façade! don't stop at 2nd place.\nNew section: ready for v2.0.",
  },
];

function capitalizeFirstLetter(token: string): string {
  const chars = Array.from(token);
  if (chars.length === 0) return "";
  const [first, ...rest] = chars;
  return `${first.toLocaleUpperCase()}${rest.join("").toLocaleLowerCase()}`;
}

function toTitleCase(text: string): string {
  if (!text) return "";
  return text
    .toLocaleLowerCase()
    .replace(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu, (word) => {
      const chars = Array.from(word);
      if (chars.length === 0) return word;
      if (/^\p{L}$/u.test(chars[0])) {
        chars[0] = chars[0].toLocaleUpperCase();
      }
      return chars.join("");
    });
}

function toSentenceCase(text: string): string {
  if (!text) return "";
  return text
    .toLocaleLowerCase()
    .replace(
      /(^|[.!?…\u3002\uff01\uff1f]\s+|\r?\n\s*)(["'“‘(\[]*\s*)(\p{L})/gu,
      (_, prefix: string, opening: string, letter: string) =>
        `${prefix}${opening}${letter.toLocaleUpperCase()}`
    );
}

function extractIdentifierTokens(line: string): string[] {
  const normalized = line
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2")
    .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, "$1 $2");
  return normalized.match(/[\p{L}\p{N}]+/gu) ?? [];
}

function convertLineIdentifier(
  line: string,
  mode: "camel" | "pascal" | "snake" | "kebab"
): string {
  const tokens = extractIdentifierTokens(line);
  if (tokens.length === 0) return "";

  switch (mode) {
    case "camel":
      return tokens
        .map((token, index) =>
          index === 0
            ? token.toLocaleLowerCase()
            : capitalizeFirstLetter(token)
        )
        .join("");
    case "pascal":
      return tokens.map((token) => capitalizeFirstLetter(token)).join("");
    case "snake":
      return tokens.map((token) => token.toLocaleLowerCase()).join("_");
    case "kebab":
      return tokens.map((token) => token.toLocaleLowerCase()).join("-");
  }
}

function convertTextCase(text: string, mode: CaseModeId): string {
  if (!text) return "";

  switch (mode) {
    case "upper":
      return text.toLocaleUpperCase();
    case "lower":
      return text.toLocaleLowerCase();
    case "title":
      return toTitleCase(text);
    case "sentence":
      return toSentenceCase(text);
    case "camel":
    case "pascal":
    case "snake":
    case "kebab":
      return text
        .split(/\r?\n/)
        .map((line) => convertLineIdentifier(line, mode))
        .join("\n");
  }
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
    let count = 0;
    for (const part of segmenter.segment(trimmed)) {
      if (part.isWordLike) count += 1;
    }
    return count;
  }

  const matches = trimmed.match(/[\p{L}\p{N}]+/gu);
  return matches ? matches.length : 0;
}

function countCharacters(text: string): number {
  if (!text) return 0;
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, {
      granularity: "grapheme",
    });
    let count = 0;
    for (const item of segmenter.segment(text)) {
      void item;
      count += 1;
    }
    return count;
  }
  return Array.from(text).length;
}

export function TextCaseConverterTool() {
  const [input, setInput] = React.useState("");
  const [activeMode, setActiveMode] = React.useState<CaseModeId>("title");
  const [copied, setCopied] = React.useState(false);

  const output = React.useMemo(
    () => convertTextCase(input, activeMode),
    [input, activeMode]
  );

  const inputWords = React.useMemo(() => countWords(input), [input]);
  const inputChars = React.useMemo(() => countCharacters(input), [input]);
  const outputWords = React.useMemo(() => countWords(output), [output]);
  const outputChars = React.useMemo(() => countCharacters(output), [output]);

  const hasInput = input.length > 0;
  const hasOutput = output.length > 0;
  const selectedModeMeta =
    CASE_MODES.find((item) => item.id === activeMode) ?? CASE_MODES[0];

  async function handleCopyOutput() {
    if (!hasOutput) return;
    const ok = await copyToClipboard(output);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  function handleDownloadOutput() {
    if (!hasOutput) return;
    const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
    downloadBlob(blob, `toolorbit-${activeMode}-case.txt`);
  }

  function handleClear() {
    setInput("");
    setCopied(false);
  }

  return (
    <div className="space-y-8">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Case Converter</CardTitle>
              <CardDescription>
                Paste or type text, pick a target case, and copy or download
                the converted result instantly.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyOutput}
                disabled={!hasOutput}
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
                onClick={handleDownloadOutput}
                disabled={!hasOutput}
                className="gap-1.5"
              >
                <Download className="size-3.5" aria-hidden="true" />
                <span>Download TXT</span>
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
        </CardHeader>

        <CardContent className="space-y-6 pt-5">
          {/* Case Mode Buttons */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Target Case Format
              </span>
              <span className="text-xs text-muted-foreground">
                {selectedModeMeta.description}
              </span>
            </div>
            <div
              role="group"
              aria-label="Case conversion options"
              className="grid grid-cols-2 gap-2 sm:grid-cols-4"
            >
              {CASE_MODES.map((mode) => {
                const isActive = activeMode === mode.id;
                return (
                  <Button
                    key={mode.id}
                    type="button"
                    variant={isActive ? "default" : "outline"}
                    onClick={() => {
                      setActiveMode(mode.id);
                      setCopied(false);
                    }}
                    aria-pressed={isActive}
                    className="h-auto flex-col items-start gap-0.5 px-3 py-2.5 text-left"
                  >
                    <span className="text-xs font-semibold">{mode.label}</span>
                    <span
                      className={
                        isActive
                          ? "truncate text-[11px] font-mono text-primary-foreground/80"
                          : "truncate text-[11px] font-mono text-muted-foreground"
                      }
                    >
                      {mode.preview}
                    </span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Input & Output Panes */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="case-converter-input"
                  className="text-sm font-medium text-foreground"
                >
                  Source Text
                </label>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {inputWords.toLocaleString("en-US")} words ·{" "}
                  {inputChars.toLocaleString("en-US")} chars
                </span>
              </div>
              <textarea
                id="case-converter-input"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (copied) setCopied(false);
                }}
                rows={9}
                placeholder="Type or paste text here (supports multiline, Unicode, and punctuation)..."
                className="min-h-[220px] w-full resize-y rounded-xl border border-input bg-background px-4 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/15"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="case-converter-output"
                    className="text-sm font-medium text-foreground"
                  >
                    Converted Output
                  </label>
                  <Badge variant="secondary" className="font-mono text-[11px]">
                    {selectedModeMeta.label}
                  </Badge>
                </div>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {outputWords.toLocaleString("en-US")} words ·{" "}
                  {outputChars.toLocaleString("en-US")} chars
                </span>
              </div>
              <textarea
                id="case-converter-output"
                value={output}
                readOnly
                rows={9}
                placeholder="Your converted text will appear here automatically..."
                className="min-h-[220px] w-full resize-y rounded-xl border border-border bg-muted/40 px-4 py-3 font-mono text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/15"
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
              How to Use Text Case Converter
            </CardTitle>
            <CardDescription>
              Instant client-side formatting for prose and code identifiers
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <ol className="list-decimal space-y-2 pl-4">
              <li>
                Enter or paste any text into <strong>Source Text</strong>.
              </li>
              <li>
                Click any of the eight case options above to switch formats with
                one click.
              </li>
              <li>
                Copy the result with <strong>Copy Output</strong> or save it as
                a plain text file via <strong>Download TXT</strong>.
              </li>
            </ol>
            <p className="border-t border-border pt-3 text-xs">
              <strong>Smart identifier splitting:</strong>{" "}
              <code>camelCase</code>, <code>PascalCase</code>,{" "}
              <code>snake_case</code>, and <code>kebab-case</code> process each
              line separately and split existing camel/acronym boundaries while
              preserving Unicode letters and numbers.
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="size-4 text-primary" aria-hidden="true" />
              <span>Try Sample Snippets</span>
            </CardTitle>
            <CardDescription>
              Load example text to test prose, identifiers, and Unicode handling
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {SAMPLE_SNIPPETS.map((sample) => (
                <Button
                  key={sample.label}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setInput(sample.text);
                    setCopied(false);
                  }}
                >
                  Load: {sample.label}
                </Button>
              ))}
            </div>
            <ul className="space-y-2 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
              <li>
                <strong>Headlines &amp; Copy:</strong> Fix accidental{" "}
                <code>CAPS LOCK</code> or standardize blog titles with{" "}
                <strong>Title Case</strong> and <strong>Sentence case</strong>.
              </li>
              <li>
                <strong>Code &amp; CSS Slugs:</strong> Convert multi-line
                field lists between <code>camelCase</code>,{" "}
                <code>snake_case</code>, and URL-friendly{" "}
                <code>kebab-case</code>.
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
