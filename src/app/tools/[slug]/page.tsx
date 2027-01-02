import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "@/components/monetization/AdSlot";
import { JsonLd } from "@/components/seo/JsonLd";
import { ToolCard } from "@/components/tools/ToolCard";
import { ToolIcon } from "@/components/tools/ToolIcon";
import { ToolSeoSection } from "@/components/tools/ToolSeoSection";
import { ToolWorkspaceRenderer } from "@/components/tools/ToolWorkspaceRenderer";
import { getCategoryBySlug } from "@/data/categories";
import { getToolContent } from "@/data/tool-content";
import { TOOLS, getToolBySlug, getToolsByCategory } from "@/data/tools";
import { SITE_NAME, SITE_URL } from "@/lib/site-config";

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.map((tool) => ({
    slug: tool.slug,
  }));
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  const content = getToolContent(slug);

  if (!tool) {
    return {
      title: "Tool Not Found",
    };
  }

  const title = content?.seoTitle || tool.name;
  const description = content?.seoDescription || tool.shortDescription;
  const canonicalPath = `/tools/${tool.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalPath,
      siteName: SITE_NAME,
      images: ["/og-image.png"],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: ["/og-image.png"],
    },
  };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    notFound();
  }

  const category = getCategoryBySlug(tool.category);
  const content = getToolContent(tool.slug);

  const relatedTools = (
    content?.relatedSlugs
      .map((relatedSlug) => getToolBySlug(relatedSlug))
      .filter((item): item is NonNullable<typeof item> => Boolean(item)) ??
    getToolsByCategory(tool.category).filter((item) => item.slug !== tool.slug)
  ).slice(0, 3);

  const toolUrl = `${SITE_URL}/tools/${tool.slug}`;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_URL}/`,
      },
      ...(category
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: category.name,
              item: `${SITE_URL}/category/${category.slug}`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: category ? 3 : 2,
        name: tool.name,
        item: toolUrl,
      },
    ],
  };

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${tool.name} — ${SITE_NAME}`,
    url: toolUrl,
    description: content?.seoDescription || tool.shortDescription,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  const faqSchema =
    content && content.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: content.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={webAppSchema} />
      {faqSchema && <JsonLd data={faqSchema} />}

      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          {category && (
            <>
              <li>
                <Link
                  href={`/category/${category.slug}`}
                  className="hover:text-foreground transition-colors"
                >
                  {category.name}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
            </>
          )}
          <li className="font-medium text-foreground">{tool.name}</li>
        </ol>
      </nav>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex size-11 items-center justify-center rounded-xl border border-border bg-accent text-primary">
            <ToolIcon name={tool.iconName} className="size-5.5" />
          </span>
          <Badge className="border border-success/30 bg-success/15 text-success font-medium">
            <CheckCircle2 className="mr-1 size-3" aria-hidden="true" />
            Available &middot; Runs Locally
          </Badge>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {tool.name}
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          {tool.shortDescription}
        </p>
      </header>

      <section aria-label="Tool workspace" className="mt-8">
        <ToolWorkspaceRenderer slug={tool.slug} />
      </section>

      {content && <ToolSeoSection toolName={tool.name} content={content} />}

      {relatedTools.length > 0 && (
        <section
          aria-labelledby="related-tools-heading"
          className="mt-14 border-t border-border pt-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="related-tools-heading"
              className="text-lg font-semibold text-foreground"
            >
              Related Tools
            </h2>
            {category && (
              <Link
                href={`/category/${category.slug}`}
                className="text-xs font-medium text-primary hover:underline"
              >
                View all {category.name}
              </Link>
            )}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {relatedTools.map((item) => (
              <ToolCard key={item.slug} tool={item} />
            ))}
          </div>
        </section>
      )}

      {/* AdSense container kept strictly below guides and related tools */}
      <AdSlot slotName={`tool-${tool.slug}-bottom`} className="mt-10" />
    </div>
  );
}
