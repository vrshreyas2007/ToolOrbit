"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getCategoryBySlug } from "@/data/categories";
import { searchToolOrbit } from "@/lib/search";
import { useShortcutLabel } from "@/lib/use-shortcut-label";
import { CategoryIcon, ToolIcon } from "@/components/tools/ToolIcon";

export function HeroSearch() {
  const router = useRouter();
  const shortcutLabel = useShortcutLabel();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const [query, setQuery] = React.useState("");
  const [isOpen, setIsOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);

  const results = React.useMemo(() => searchToolOrbit(query), [query]);
  const visibleTools = React.useMemo(
    () => results.tools.slice(0, 7),
    [results.tools]
  );
  const visibleCategories = React.useMemo(
    () => (query.trim().length > 0 ? results.categories.slice(0, 2) : []),
    [query, results.categories]
  );

  const navigableItems = React.useMemo(() => {
    const items: Array<{ href: string; label: string }> = [
      ...visibleTools.map((t) => ({
        href: `/tools/${t.slug}`,
        label: t.name,
      })),
      ...visibleCategories.map((c) => ({
        href: `/category/${c.slug}`,
        label: c.name,
      })),
    ];
    return items;
  }, [visibleTools, visibleCategories]);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  React.useEffect(() => {
    if (!isOpen) return;

    function handleDocumentEscape(event: KeyboardEvent) {
      if (
        event.key === "Escape" ||
        event.key === "Esc" ||
        event.code === "Escape" ||
        event.keyCode === 27
      ) {
        event.preventDefault();
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleDocumentEscape, true);
    document.addEventListener("keyup", handleDocumentEscape, true);
    return () => {
      document.removeEventListener("keydown", handleDocumentEscape, true);
      document.removeEventListener("keyup", handleDocumentEscape, true);
    };
  }, [isOpen]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen && (event.key === "ArrowDown" || event.key === "Enter")) {
      setIsOpen(true);
    }

    if (
      event.key === "Escape" ||
      event.key === "Esc" ||
      event.code === "Escape" ||
      event.keyCode === 27
    ) {
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      return;
    }

    if (navigableItems.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % navigableItems.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex(
        (prev) => (prev - 1 + navigableItems.length) % navigableItems.length
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = navigableItems[activeIndex] ?? navigableItems[0];
      if (target) {
        setIsOpen(false);
        router.push(target.href);
      }
    }
  }

  return (
    <div
      ref={containerRef}
      onKeyDown={(event) => {
        if (
          (event.key === "Escape" ||
            event.key === "Esc" ||
            event.code === "Escape" ||
            event.keyCode === 27) &&
          isOpen
        ) {
          event.preventDefault();
          setIsOpen(false);
        }
      }}
      className="relative mx-auto w-full max-w-2xl"
    >
      {/* Search bar inspired by 21st.dev command-search-input, styled with ToolOrbit tokens */}
      <div className="group relative flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-xs transition-all duration-150 focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/15">
        <Search
          className="size-4.5 shrink-0 text-muted-foreground transition-colors group-focus-within:text-primary"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls="hero-search-listbox"
          aria-label="Search tools"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onClick={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search for a tool..."
          className="w-full bg-transparent text-sm sm:text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveIndex(0);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : (
          <kbd className="hidden sm:inline-flex shrink-0 items-center gap-1 rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
            {shortcutLabel}
          </kbd>
        )}
      </div>

      {isOpen && (
        <div
          id="hero-search-listbox"
          role="listbox"
          aria-label="Search results"
          className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-border bg-popover shadow-lg"
        >
          {navigableItems.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm font-medium text-foreground">
                No matching tools found for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try searching for PDF, image, calculator, JSON, or QR code.
              </p>
              <Link
                href="/tools"
                onClick={() => setIsOpen(false)}
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                Browse all 20 planned tools
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto p-1.5">
              {visibleTools.length > 0 && (
                <div>
                  <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {query.trim() ? "Matching Tools" : "Suggested Tools"}
                  </div>
                  {visibleTools.map((tool, index) => {
                    const category = getCategoryBySlug(tool.category);
                    const isActive = index === activeIndex;
                    return (
                      <Link
                        key={tool.slug}
                        href={`/tools/${tool.slug}`}
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors ${
                          isActive ? "bg-accent text-foreground" : "hover:bg-muted/70"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-primary">
                            <ToolIcon name={tool.iconName} className="size-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium text-foreground">
                              {tool.name}
                            </div>
                            <div className="truncate text-xs text-muted-foreground">
                              {category?.name}
                            </div>
                          </div>
                        </div>
                        {tool.status === "ready" ? (
                          <Badge className="shrink-0 border border-success/30 bg-success/15 text-[11px] text-success">
                            Available
                          </Badge>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="shrink-0 border border-border bg-muted text-[11px] text-muted-foreground"
                          >
                            Coming Soon
                          </Badge>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}

              {visibleCategories.length > 0 && (
                <div className="mt-1 border-t border-border/70 pt-1">
                  <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Categories
                  </div>
                  {visibleCategories.map((category, idx) => {
                    const itemIndex = visibleTools.length + idx;
                    const isActive = itemIndex === activeIndex;
                    return (
                      <Link
                        key={category.slug}
                        href={`/category/${category.slug}`}
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(itemIndex)}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors ${
                          isActive ? "bg-accent text-foreground" : "hover:bg-muted/70"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-primary">
                            <CategoryIcon
                              name={category.iconName}
                              className="size-4"
                            />
                          </span>
                          <div>
                            <div className="text-sm font-medium text-foreground">
                              {category.name}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              View category
                            </div>
                          </div>
                        </div>
                        <ArrowRight
                          className="size-4 text-muted-foreground"
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            <span>Use ↑ ↓ to navigate, Enter to open</span>
            <Link
              href="/tools"
              onClick={() => setIsOpen(false)}
              className="font-medium text-primary hover:underline"
            >
              View all tools
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
