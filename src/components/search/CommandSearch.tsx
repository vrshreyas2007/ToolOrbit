"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { getCategoryBySlug } from "@/data/categories";
import { searchToolOrbit } from "@/lib/search";
import { useShortcutLabel } from "@/lib/use-shortcut-label";
import { ToolIcon } from "@/components/tools/ToolIcon";

export function CommandSearch() {
  const router = useRouter();
  const shortcutLabel = useShortcutLabel();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);

  const results = React.useMemo(() => searchToolOrbit(query), [query]);
  const tools = results.tools;

  React.useEffect(() => {
    function handleGlobalKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (tools.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % tools.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + tools.length) % tools.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = tools[activeIndex] ?? tools[0];
      if (target) {
        setOpen(false);
        setQuery("");
        router.push(`/tools/${target.slug}`);
      }
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="h-9 gap-2.5 rounded-lg border-border bg-card px-3 text-sm font-normal text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label={`Search tools (${shortcutLabel})`}
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <span className="hidden md:inline">Search tools...</span>
        <kbd className="hidden lg:inline-flex items-center rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
          {shortcutLabel}
        </kbd>
      </Button>

      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          setActiveIndex(0);
          if (!nextOpen) setQuery("");
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="gap-0 overflow-hidden p-0 sm:max-w-lg border border-border bg-popover shadow-xl"
        >
          <DialogTitle className="sr-only">Search ToolOrbit tools</DialogTitle>
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            <Search
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleInputKeyDown}
              placeholder="Jump to any tool or category..."
              aria-label="Jump to any tool or category"
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              ESC
            </kbd>
          </div>

          <div className="max-h-80 overflow-y-auto p-2">
            {tools.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No tools matched &ldquo;{query}&rdquo;.
              </div>
            ) : (
              <div className="space-y-0.5">
                {tools.map((tool, index) => {
                  const category = getCategoryBySlug(tool.category);
                  const isActive = index === activeIndex;
                  return (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}`}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => {
                        setOpen(false);
                        setQuery("");
                      }}
                      className={`flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 transition-colors ${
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
          </div>

          <div className="flex items-center justify-between border-t border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
            <span>{tools.length} tools available in directory</span>
            <Link
              href="/tools"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              All Tools
              <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
