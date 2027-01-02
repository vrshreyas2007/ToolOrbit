"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToolCard } from "@/components/tools/ToolCard";
import { CATEGORIES, CategorySlug } from "@/data/categories";
import { TOOLS } from "@/data/tools";
import { searchToolOrbit } from "@/lib/search";

type FilterTab = "all" | CategorySlug;

export function ToolsDirectoryClient() {
  const [query, setQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] =
    React.useState<FilterTab>("all");

  const filteredTools = React.useMemo(() => {
    const { tools } = searchToolOrbit(query);
    if (selectedCategory === "all") return tools;
    return tools.filter((tool) => tool.category === selectedCategory);
  }, [query, selectedCategory]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Tabs
          value={selectedCategory}
          onValueChange={(value) => setSelectedCategory(value as FilterTab)}
          className="w-full md:w-auto"
        >
          <TabsList className="h-auto flex-wrap justify-start gap-1 bg-muted p-1">
            <TabsTrigger value="all" className="px-3 py-1.5 text-xs sm:text-sm">
              All Tools ({TOOLS.length})
            </TabsTrigger>
            {CATEGORIES.map((category) => (
              <TabsTrigger
                key={category.slug}
                value={category.slug}
                className="px-3 py-1.5 text-xs sm:text-sm"
              >
                {category.shortName}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full md:w-80">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tools by name or keyword..."
            aria-label="Filter tools"
            className="h-10 rounded-lg bg-card pl-9 pr-9"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {filteredTools.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="text-base font-medium text-foreground">
            No tools match &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try clearing your filter or switching to &ldquo;All Tools&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
}
