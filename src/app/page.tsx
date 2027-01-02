import Link from "next/link";
import { ArrowRight, Lock, ShieldCheck, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/seo/JsonLd";
import { AdSlot } from "@/components/monetization/AdSlot";
import { HeroSearch } from "@/components/search/HeroSearch";
import { CategoryGrid } from "@/components/tools/CategoryGrid";
import { ToolCard } from "@/components/tools/ToolCard";
import { CATEGORIES } from "@/data/categories";
import { getPopularTools } from "@/data/tools";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site-config";

const PRIVACY_PILLARS = [
  {
    title: "Local Browser Processing",
    description:
      "Supported files and inputs are processed directly on your device using modern Web APIs—nothing is uploaded to remote servers.",
    icon: ShieldCheck,
  },
  {
    title: "No Accounts or Paywalls",
    description:
      "Every utility is accessible immediately without registration, email verification, watermarks, or subscription gates.",
    icon: Lock,
  },
  {
    title: "Built for Instant Speed",
    description:
      "Statically exported pages and lightweight client-side modules deliver fast initial loads and responsive interactions on any screen.",
    icon: Zap,
  },
];

export default function HomePage() {
  const popularTools = getPopularTools();

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    description: SITE_TAGLINE,
    url: `${SITE_URL}/`,
  };

  return (
    <div>
      <JsonLd data={websiteSchema} />
      {/* Hero Section */}
      <section className="border-b border-border bg-card/60">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-22">
          <div className="mx-auto max-w-3xl text-center">
            <Badge
              variant="secondary"
              className="mb-5 inline-flex items-center gap-2 border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground"
            >
              <span
                className="size-2 rounded-full bg-success"
                aria-hidden="true"
              />
              Browser-local utilities &middot; No sign-up required
            </Badge>

            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl sm:leading-[1.12]">
              All your everyday tools{" "}
              <span className="text-primary">in one orbit.</span>
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Clean, fast utilities for PDFs, images, calculations, and daily
              formatting—designed to run directly inside your browser with full
              privacy.
            </p>

            <div className="mt-8">
              <HeroSearch />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Categories:
              </span>
              {CATEGORIES.map((category) => (
                <Link
                  key={category.slug}
                  href={`/category/${category.slug}`}
                  className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Popular Tools Section */}
      <section
        aria-labelledby="popular-tools-heading"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="popular-tools-heading"
              className="text-2xl font-semibold tracking-tight text-foreground"
            >
              Popular Tools
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Frequently used browser-local utilities across PDF, image,
              calculator, and general text workflows.
            </p>
          </div>
          <Button variant="outline" asChild className="w-fit rounded-lg">
            <Link href="/tools" className="inline-flex items-center gap-1.5">
              Browse all 21 tools
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popularTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      {/* Category-Based Tool Navigation */}
      <section
        aria-labelledby="categories-heading"
        className="border-y border-border bg-card/40"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="max-w-2xl">
            <h2
              id="categories-heading"
              className="text-2xl font-semibold tracking-tight text-foreground"
            >
              Browse by Category
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Explore focused tool collections organized by workflow.
            </p>
          </div>

          <div className="mt-7">
            <CategoryGrid />
          </div>
        </div>
      </section>

      {/* Privacy & Performance Section */}
      <section
        aria-labelledby="privacy-performance-heading"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16"
      >
        <div className="max-w-2xl">
          <h2
            id="privacy-performance-heading"
            className="text-2xl font-semibold tracking-tight text-foreground"
          >
            Designed for Privacy &amp; Speed
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            ToolOrbit keeps your workflow simple, transparent, and local to your
            device.
          </p>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {PRIVACY_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-xl border border-border bg-card p-6"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-lg bg-success/10 text-success">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-foreground">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Hidden in production until AdSense is explicitly enabled */}
        <AdSlot slotName="home-bottom" className="mt-10" />
      </section>
    </div>
  );
}
