import Link from "next/link";
import { AlertTriangle, BookOpen, CheckCircle2, HelpCircle, ListChecks } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToolSeoContentData } from "@/lib/tool-content-types";

interface ToolSeoSectionProps {
  toolName: string;
  content: ToolSeoContentData;
}

export function ToolSeoSection({ toolName, content }: ToolSeoSectionProps) {
  return (
    <section
      aria-labelledby="tool-guide-heading"
      className="mt-14 space-y-8 border-t border-border pt-10"
    >
      {/* Overview */}
      <div className="max-w-3xl space-y-3">
        <h2
          id="tool-guide-heading"
          className="text-2xl font-semibold tracking-tight text-foreground"
        >
          About {toolName}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {content.overview}
        </p>
      </div>

      {/* How to Use & Practical Examples */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ListChecks className="size-4.5 text-primary" aria-hidden="true" />
              <span>How to Use {toolName}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-muted-foreground">
              {content.howToSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BookOpen className="size-4.5 text-primary" aria-hidden="true" />
              <span>Practical Examples</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {content.examples.map((example) => (
              <div
                key={example.title}
                className="rounded-lg border border-border bg-muted/30 p-3.5 text-xs sm:text-sm"
              >
                <div className="font-semibold text-foreground">
                  {example.title}
                </div>
                <div className="mt-1.5 text-muted-foreground">
                  <span className="font-medium text-foreground">Input:</span>{" "}
                  {example.input}
                </div>
                <div className="mt-1 text-muted-foreground">
                  <span className="font-medium text-foreground">Output:</span>{" "}
                  {example.output}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Assumptions / Formats & Limitations */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CheckCircle2
                className="size-4.5 text-success"
                aria-hidden="true"
              />
              <span>Supported Formats &amp; Calculation Assumptions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
              {content.assumptions.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card ring-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle
                className="size-4.5 text-muted-foreground"
                aria-hidden="true"
              />
              <span>Limitations &amp; Notes</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
              {content.limitations.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-muted-foreground"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* FAQs */}
      <div className="space-y-4">
        <h3 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-foreground">
          <HelpCircle className="size-5 text-primary" aria-hidden="true" />
          <span>Frequently Asked Questions</span>
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {content.faqs.map((faq) => (
            <article
              key={faq.question}
              className="rounded-xl border border-border bg-card p-5"
            >
              <h4 className="text-sm font-semibold text-foreground">
                {faq.question}
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {faq.answer}
              </p>
            </article>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        All processing occurs locally in your web browser. Review our{" "}
        <Link
          href="/privacy-policy"
          className="font-medium text-primary hover:underline"
        >
          Privacy Policy
        </Link>{" "}
        for details.
      </p>
    </section>
  );
}
