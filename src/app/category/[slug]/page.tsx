import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { JsonLd } from "@/components/seo/JsonLd";
import { AdSlot } from "@/components/monetization/AdSlot";
import { ToolCard } from "@/components/tools/ToolCard";
import { CategoryIcon } from "@/components/tools/ToolIcon";
import { CATEGORIES, getCategoryBySlug } from "@/data/categories";
import { getToolsByCategory } from "@/data/tools";
import { SITE_URL } from "@/lib/site-config";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({
    slug: category.slug,
  }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    return {
      title: "Category Not Found",
    };
  }

  return {
    title: `${category.name} — Free Browser Utilities`,
    description: category.longDescription,
    alternates: {
      canonical: `/category/${category.slug}`,
    },
    openGraph: {
      title: `${category.name} | ToolOrbit`,
      description: category.longDescription,
      url: `/category/${category.slug}`,
      siteName: "ToolOrbit",
      images: ["/og-image.png"],
    },
    twitter: {
      card: "summary_large_image",
      title: `${category.name} | ToolOrbit`,
      description: category.longDescription,
      images: ["/og-image.png"],
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const tools = getToolsByCategory(category.slug);
  const otherCategories = CATEGORIES.filter((c) => c.slug !== category.slug);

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
      {
        "@type": "ListItem",
        position: 2,
        name: category.name,
        item: `${SITE_URL}/category/${category.slug}`,
      },
    ],
  };

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${category.name} — ToolOrbit`,
    description: category.longDescription,
    url: `${SITE_URL}/category/${category.slug}`,
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={collectionSchema} />
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted-foreground">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href="/tools"
              className="hover:text-foreground transition-colors"
            >
              All Tools
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-foreground">{category.name}</li>
        </ol>
      </nav>

      <header className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-accent text-primary">
              <CategoryIcon name={category.iconName} className="size-6" />
            </span>
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {category.name}
                </h1>
                <Badge className="border border-success/30 bg-success/15 text-success font-medium">
                  {tools.length} Available Tools
                </Badge>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {category.longDescription}
              </p>
            </div>
          </div>
        </div>
      </header>

      <section aria-labelledby="category-tools-heading" className="mt-10">
        <div className="flex items-center justify-between">
          <h2
            id="category-tools-heading"
            className="text-lg font-semibold text-foreground"
          >
            Tools in {category.name} ({tools.length})
          </h2>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} showCategory={false} />
          ))}
        </div>
      </section>

      <AdSlot slotName={`category-${category.slug}-bottom`} className="mt-10" />

      <section
        aria-labelledby="other-categories-heading"
        className="mt-14 border-t border-border pt-10"
      >
        <h2
          id="other-categories-heading"
          className="text-lg font-semibold text-foreground"
        >
          Explore Other Categories
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {otherCategories.map((item) => (
            <Link
              key={item.slug}
              href={`/category/${item.slug}`}
              className="group flex items-center justify-between rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-primary">
                  <CategoryIcon name={item.iconName} className="size-4.5" />
                </span>
                <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                  {item.name}
                </span>
              </div>
              <ArrowRight
                className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
