"use client";

import * as React from "react";
import {
  BookOpen,
  Check,
  Copy,
  Download,
  Mic,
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
import {
  READING_WORDS_PER_MINUTE,
  SPEAKING_WORDS_PER_MINUTE,
  analyzeText,
} from "@/lib/word-counter";

const USAGE_EXAMPLES = [
  {
    label: "Blog Intro",
    text: "ToolOrbit runs everyday text, math, and file utilities directly in your browser. Because nothing is uploaded to external servers, your drafts and documents remain private.",
  },
  {
    label: "Multiline Notes",
    text: "Project Kickoff Agenda:\n\n1. Confirm core scope and zero-budget architecture.\n2. Review mobile responsiveness across light and dark modes.\n3. Verify static export compatibility for Cloudflare Pages!",
  },
  {
    label: "Unicode & Emoji",
    text: "Café résumé — naïve façade! 🌍\n日本語のテスト文です。\nNumbers & symbols: 100% ready (v2.0).",
  },
];

export function WordCounterTool() {
  const [text, setText] = React.useState("");
  const [copied, setCopied] = React.useState(false);

  const stats = React.useMemo(() => analyzeText(text), [text]);
  const hasText = text.length > 0;

  async function handleCopy() {
    if (!hasText) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for restricted clipboard permissions
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  function handleClear() {
    setText("");
    setCopied(false);
  }

  function handleDownloadTxt() {
    if (!hasText) return;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "toolorbit-word-counter.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const statCards = [
    { label: "Words", value: stats.words, testId: "stat-words" },
    { label: "Characters", value: stats.characters, testId: "stat-characters" },
    {
      label: "No Spaces",
      value: stats.charactersWithoutSpaces,
      testId: "stat-no-spaces",
    },
    { label: "Sentences", value: stats.sentences, testId: "stat-sentences" },
    { label: "Paragraphs", value: stats.paragraphs, testId: "stat-paragraphs" },
  ];

  return (
    <div className="space-y-8">
      {/* Primary Interactive Workspace */}
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Text Input</CardTitle>
              <CardDescription>
                Type or paste your text below. Counts update instantly in your
                browser.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopy}
                disabled={!hasText}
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
                    <span>Copy Text</span>
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDownloadTxt}
                disabled={!hasText}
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
                disabled={!hasText}
                className="gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span>Clear Text</span>
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-5">
          {/* Live Metric Strip */}
          <div
            aria-label="Live text statistics"
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
          >
            {statCards.map((item) => (
              <div
                key={item.label}
                data-testid={item.testId}
                className="rounded-xl border border-border bg-muted/40 px-4 py-3"
              >
                <div className="text-xs font-medium text-muted-foreground">
                  {item.label}
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                  {item.value.toLocaleString("en-US")}
                </div>
              </div>
            ))}
          </div>

          {/* Large Accessible Textarea */}
          <div>
            <label htmlFor="word-counter-input" className="sr-only">
              Enter or paste text to analyze
            </label>
            <textarea
              id="word-counter-input"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (copied) setCopied(false);
              }}
              rows={10}
              placeholder="Start typing or paste your article, essay, notes, or Unicode text here..."
              className="min-h-[240px] w-full resize-y rounded-xl border border-input bg-background px-4 py-3.5 text-sm sm:text-base leading-relaxed text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/15"
            />
          </div>

          {/* Time Estimates & Assumptions */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div
              data-testid="stat-reading-time"
              className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-3"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-accent text-primary">
                  <BookOpen className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <div className="text-xs font-medium text-muted-foreground">
                    Estimated Reading Time
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    Assumes {READING_WORDS_PER_MINUTE} words/min
                  </div>
                </div>
              </div>
              <span className="font-mono text-sm font-semibold text-foreground">
                {stats.readingTimeLabel}
              </span>
            </div>

            <div
              data-testid="stat-speaking-time"
              className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-3"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-accent text-primary">
                  <Mic className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <div className="text-xs font-medium text-muted-foreground">
                    Estimated Speaking Time
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    Assumes {SPEAKING_WORDS_PER_MINUTE} words/min
                  </div>
                </div>
              </div>
              <span className="font-mono text-sm font-semibold text-foreground">
                {stats.speakingTimeLabel}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Instructions & Usage Examples */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="text-base">How to Use Word Counter</CardTitle>
            <CardDescription>
              Quick steps and counting methodology
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <ol className="list-decimal space-y-2 pl-4">
              <li>
                Type directly or paste content from any document into the text
                area above.
              </li>
              <li>
                Review live counts for words, total characters, characters
                excluding whitespace, sentences, and paragraphs.
              </li>
              <li>
                Use <strong>Copy Text</strong> to place your text on the
                clipboard, <strong>Download TXT</strong> to save a{" "}
                <code>.txt</code> file locally, or <strong>Clear Text</strong>{" "}
                to reset.
              </li>
            </ol>
            <p className="border-t border-border pt-3 text-xs">
              <strong>Calculation notes:</strong> Word and grapheme segmentation
              uses your browser&apos;s Unicode-aware{" "}
              <code>Intl.Segmenter</code> API so accented letters, emojis, and
              multilingual scripts are counted accurately. Reading time assumes{" "}
              {READING_WORDS_PER_MINUTE} WPM and speaking time assumes{" "}
              {SPEAKING_WORDS_PER_MINUTE} WPM.
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="text-base">Try Usage Examples</CardTitle>
            <CardDescription>
              Load a sample snippet to test multiline and Unicode counting
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {USAGE_EXAMPLES.map((example) => (
                <Button
                  key={example.label}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setText(example.text);
                    setCopied(false);
                  }}
                >
                  Load: {example.label}
                </Button>
              ))}
            </div>
            <ul className="space-y-2 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
              <li>
                <strong>Essays &amp; Articles:</strong> Verify word-count
                targets and reading duration before publishing.
              </li>
              <li>
                <strong>Social &amp; Meta Descriptions:</strong> Check exact
                character lengths with or without spaces.
              </li>
              <li>
                <strong>Speeches &amp; Scripts:</strong> Estimate delivery time
                at a steady {SPEAKING_WORDS_PER_MINUTE} words-per-minute pace.
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
